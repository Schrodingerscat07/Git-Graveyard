import * as T from 'three';

// Original dusk landscapes. The pale marks share the palette of the moon and water.
export function landscape(panel: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 724;
  canvas.height = 724;
  const c = canvas.getContext('2d')!;
  const map = new T.CanvasTexture(canvas);
  const image = new Image();
  image.onload = () => {
    c.drawImage(image, 0, 0, canvas.width, canvas.height);
  // A threefold horizontal stretch compresses into a skull at a grazing angle.
  if (panel === 1) {
    c.save();
    c.translate(362, 623);
    c.globalAlpha = .42;
    c.scale(3, 1);
    function oval(x: number, y: number, w: number, h: number, color: string) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
      c.fill();
    }
    oval(0, -5, 26, 24, '#ad9c82');
    oval(0, 13, 16, 14, '#a5957c');
    oval(-10, -2, 7, 6, '#423f3a');
    oval(10, -2, 7, 6, '#423f3a');
    oval(0, 8, 3, 5, '#50463c');
    c.restore();
  }
  map.needsUpdate = true;
  };
  image.src = "/gallery/" + panel + ".webp";
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({ map, roughness: .95 });
}
