"""Build textured, skinned GLBs from the three approved character studies."""
import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter

ROOT = Path(__file__).resolve().parents[1]
# Anatomical landmarks in source image coordinates, expressed as UV from top left.
CONFIG = {
    "zombie": (1.92, (.567, .106), [
        ("ArmL", .35, .16), ("ArmR", .68, .19), ("LegL", .36, .54), ("LegR", .55, .54)]),
    "white-lady": (1.76, (.502, .10), [
        ("ArmL", .353, .22), ("ArmR", .648, .22), ("Hem", .50, .49)]),
    "stone-angel": (2.24, (.502, .062), [
        ("WingL", .32, .23), ("WingR", .70, .23), ("Hand", .36, .21)]),
}


def build(name, height, face, limbs):
    image = Image.open(ROOT / "assets/characters" / (name + ".png")).convert("RGBA")
    w, h = image.size
    alpha = np.asarray(image.getchannel("A").resize((w // 6, h // 6))) > 110
    rows, cols = alpha.shape
    yy, xx = np.indices(alpha.shape)
    u, v = xx / (cols - 1), yy / (rows - 1)
    unit = height / h
    def bulge(cx, cy, rx, ry):
        return np.exp(-((u - cx) / rx)**2 - ((v - cy) / ry)**2)
    radius = distance_transform_edt(alpha) * 6 * unit
    # Rounded cross-sections transition into thinner fabric, wing and finger edges.
    depth = np.sqrt(np.maximum(0, radius) * .22).clip(0, .20)
    fx, fy = face
    nose = .048 * bulge(fx, fy + .014, .019, .021)
    chest = .052 * bulge(.51, .31, .15, .15)
    relief = (depth + nose + chest) * alpha
    if name == "stone-angel":
        relief += .19 * bulge(.34, .215, .075, .055)
    if name == "zombie":
        relief += .18 * bulge(.21, .41, .09, .08) + .13 * bulge(.84, .49, .09, .08)
    rgb = np.asarray(image.convert("L").resize((cols, rows)), dtype=float) / 255
    relief += .006 * (rgb - gaussian_filter(rgb, 2))
    ids = np.full(alpha.shape, -1)
    ids[alpha] = np.arange(alpha.sum())
    front = np.stack(((u-.5)*w*unit, (1-v)*height, relief), axis=-1)[alpha]
    back = front.copy()
    back[:, 2] = -depth[alpha] * .92
    n = len(front)
    positions = np.vstack((front, back))
    uv = np.stack((u, v), axis=-1)[alpha]
    # Sample hair, cloth, or stone for unseen surfaces, excluding facial features.
    rear = uv.copy()
    rear[:, 0] = .49 + .055 * np.sin(uv[:, 0] * 11)
    rear[:, 1] = np.clip(uv[:, 1], .32, .78)
    head = uv[:, 1] < fy + .065
    rear[head, 0] = fx + .014 * np.sin(uv[head, 0] * 20)
    rear[head, 1] = max(.022, fy - .058)
    faces = []
    boundary = set()
    def tri(a,b,c):
        faces.append((a,b,c))
        for edge in ((a,b),(b,c),(c,a)):
            reverse = edge[::-1]
            if reverse in boundary: boundary.remove(reverse)
            else: boundary.add(edge)
    for y,x in zip(*np.nonzero(alpha[:-1,:-1])):
        a,b,c,d = ids[y,x],ids[y,x+1],ids[y+1,x],ids[y+1,x+1]
        if min(a,c,b) >= 0: tri(a,c,b)
        if min(b,c,d) >= 0: tri(b,c,d)
    faces += [(c+n,b+n,a+n) for a,b,c in faces[:]]
    for a,b in boundary:
        faces.extend(((b,a,a+n),(b,a+n,b+n)))
    faces = np.asarray(faces)
    normals = np.zeros_like(positions)
    crosses = np.cross(positions[faces[:,1]]-positions[faces[:,0]],positions[faces[:,2]]-positions[faces[:,0]])
    for i in range(3): np.add.at(normals, faces[:,i], crosses)
    normals /= np.maximum(1e-12, np.linalg.norm(normals,axis=1)[:,None])
    blob = bytearray()
    views, accessors = [], []
    def buffer(data):
        blob.extend(bytes((-len(blob)) % 4))
        offset = len(blob)
        blob.extend(data)
        views.append(dict(buffer=0,byteOffset=offset,byteLength=len(data)))
        return len(views)-1
    def accessor(array, dtype, kind, component, bounds=False):
        array = np.asarray(array,dtype=dtype)
        item = dict(bufferView=buffer(array.tobytes()),componentType=component,count=len(array),type=kind)
        if bounds:
            item.update(min=np.atleast_1d(array.min(axis=0)).tolist(),max=np.atleast_1d(array.max(axis=0)).tolist())
        accessors.append(item)
        return len(accessors)-1
    bones = [("Spine", .5, .5), ("Head", fx, fy+.067)] + limbs
    origins = np.array([[(x-.5)*w*unit,(1-y)*height,0] for _,x,y in bones])
    nodes = [dict(name=name,mesh=0,skin=0),dict(name="Armature",children=list(range(2,len(bones)+2)))]
    nodes.extend(dict(name=b[0],translation=o.tolist()) for b,o in zip(bones,origins))
    weights = np.zeros((n,len(bones)))
    weights[:,0] = 1
    for j,(label,x,y) in enumerate(bones[1:],1):
        X,Y = uv.T
        if label=="Head": influence = np.exp(-((X-fx)/.14)**4)*np.clip((y+.023-Y)/.045,0,1)
        elif label=="Hem": influence = np.clip((Y-y)/.26,0,1)
        elif label.startswith("Wing"): influence=np.clip(((.36-X) if label.endswith("L") else (X-.64))/.12,0,1)
        elif label=="Hand": influence=np.exp(-((X-x)/.085)**2-((Y-y)/.058)**2)
        elif label.startswith("Leg"): influence=np.clip((Y-y)/.12,0,1)*np.clip(((.47-X) if label.endswith("L") else (X-.46))/.05,0,1)
        else:
            side = (x-X+.03) if label.endswith("L") else (X-x+.03)
            influence=np.clip(side/.065,0,1)*np.clip((Y-y)/.12,0,1)*np.clip((.61-Y)/.07,0,1)
        weights[:,0] *= 1-influence
        weights[:,j] = influence
    joints = np.argsort(-weights,axis=1)[:,:4]
    selected=np.take_along_axis(weights,joints,axis=1)
    selected/=selected.sum(axis=1)[:,None]
    attrs=dict(POSITION=accessor(positions,'<f4','VEC3',5126,True),NORMAL=accessor(normals,'<f4','VEC3',5126),
               TEXCOORD_0=accessor(np.vstack((uv,rear)),'<f4','VEC2',5126),
               JOINTS_0=accessor(np.tile(joints,(2,1)),'<u2','VEC4',5123),
               WEIGHTS_0=accessor(np.tile(selected,(2,1)),'<f4','VEC4',5126))
    indices=accessor(faces.ravel(),'<u4','SCALAR',5125)
    inv=np.tile(np.eye(4),(len(bones),1,1))
    inv[:,3,:3]=-origins
    bind=accessor(inv,'<f4','MAT4',5126)
    photo=io.BytesIO()
    image.convert('RGB').save(photo,'JPEG',quality=95,subsampling=0)
    tex=buffer(photo.getvalue())
    clips=[]
    def clip(title,duration,angles):
        times=accessor(np.linspace(0,duration,5),'<f4','SCALAR',5126,True)
        samplers,channels=[],[]
        for label,(axis,amount) in angles.items():
            rotation=np.zeros((5,4))
            half=np.array([0,1,0,-1,0])*amount/2
            rotation[:,axis]=np.sin(half)
            rotation[:,3]=np.cos(half)
            channels.append(dict(sampler=len(samplers),target=dict(node=2+next(i for i,b in enumerate(bones) if b[0]==label),path='rotation')))
            samplers.append(dict(input=times,output=accessor(rotation,'<f4','VEC4',5126),interpolation='LINEAR'))
        clips.append(dict(name=title,samplers=samplers,channels=channels))
    if name=='zombie':
        clip('Stagger',1.15,dict(LegL=(0,.29),LegR=(0,-.29),ArmL=(0,-.17),ArmR=(0,.21),Head=(2,.08)))
        clip('Seize',.87,dict(ArmL=(0,-.33),ArmR=(0,-.31),Head=(0,.13)))
    elif name=='white-lady':
        clip('Drift',3.1,dict(Head=(2,.047),Hem=(2,.037),ArmL=(0,.045),ArmR=(0,-.045)))
    else: clip('SilentStep',2.2,dict(Head=(1,.07),Hand=(0,.10),WingL=(1,.045),WingR=(1,-.045)))
    gltf=dict(asset=dict(version='2.0',generator='GitGraveyard character builder'),scene=0,scenes=[dict(nodes=[0,1])],
              nodes=nodes,skins=[dict(joints=list(range(2,len(bones)+2)),inverseBindMatrices=bind,skeleton=1)],
              animations=clips,meshes=[dict(primitives=[dict(attributes=attrs,indices=indices,material=0)])],
              materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.9))],
              textures=[dict(source=0)],images=[dict(bufferView=tex,mimeType='image/jpeg')],
              buffers=[dict(byteLength=len(blob))],bufferViews=views,accessors=accessors)
    js=json.dumps(gltf,separators=(',',':')).encode()
    js+=b' '*((-len(js))%4)
    blob.extend(bytes((-len(blob))%4))
    out=ROOT/'public'/'creatures'/f'{name}.glb'
    out.parent.mkdir(exist_ok=True)
    out.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(js)+len(blob))+struct.pack('<I4s',len(js),b'JSON')+js+
                    struct.pack('<I4s',len(blob),b'BIN\0')+blob)
    print(out.name,len(front)*2,'vertices',len(faces),'triangles')

for character,(height,face,limbs) in CONFIG.items():
    build(character,height,face,limbs)
