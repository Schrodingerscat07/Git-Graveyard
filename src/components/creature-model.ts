import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { disposeScene } from './graveyard-geometry';

export function mountCreature(parent: T.Group, name: string, signal: AbortSignal, offset = 0,
  onReady?: (model: T.Group) => void) {
  const fallback = parent.children.slice();
  let mixer: T.AnimationMixer | undefined;
  let current: T.AnimationAction | undefined;
  const actions = new Map<string, T.AnimationAction>();
  new GLTFLoader().load('/creatures/' + name + '.glb', asset => {
    if (signal.aborted) { disposeScene(asset.scene); return; }
    asset.scene.position.y = offset;
    mixer = new T.AnimationMixer(asset.scene);
    for (const clip of asset.animations) actions.set(clip.name, mixer.clipAction(clip));
    fallback.forEach(child => { child.visible = false; });
    parent.add(asset.scene);
    onReady?.(asset.scene);
  }, undefined, () => { /* Keep the built-in encounter if the model is unavailable. */ });
  return (clip: string, dt: number) => {
    const action = actions.get(clip);
    if (!action || !mixer) return;
    if (action !== current) {
      current?.fadeOut(.12);
      action.reset().fadeIn(.12).play();
      current = action;
    }
    mixer.update(dt);
  };
}
