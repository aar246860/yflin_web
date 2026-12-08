// Survey paths and traveling light from the night exhibit in fbc51ab.
import * as T from "three";

export function sparkTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const light = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  light.addColorStop(0, "#ffffff");
  light.addColorStop(0.15, "#9aeaffc0");
  light.addColorStop(0.5, "#275dff43");
  light.addColorStop(1, "#1a2ffb00");
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}

export function flowPath(
  parent,
  path,
  texture,
  radius = 0.011,
  haloRadius = 0.03,
) {
  const segments = 96,
    sides = 8;
  const tube = new T.TubeGeometry(path, segments, radius, sides, false);
  const uv = tube.getAttribute("uv");
  const colors = [],
    ice = new T.Color(0x94eeff),
    tint = new T.Color();
  for (let i = 0; i < uv.count; i++)
    colors.push(
      ...tint
        .setHex(0x405aff)
        .lerp(ice, uv.getX(i))
        .multiplyScalar(1.6)
        .toArray(),
    );
  tube.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const arc = new T.Mesh(
    tube,
    new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  );
  const halo = new T.Mesh(
    new T.TubeGeometry(path, segments, haloRadius, sides, false),
    new T.MeshBasicMaterial({
      color: 0x1a2ffb,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  const bead = new T.Mesh(
    new T.SphereGeometry(radius * 2.6, 12, 8),
    new T.MeshBasicMaterial({
      color: new T.Color(0xe6fcff).multiplyScalar(2),
      toneMapped: false,
    }),
  );
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      toneMapped: false,
    }),
  );
  glow.scale.setScalar(radius * 37);
  bead.add(glow);
  parent.add(arc, halo, bead);
  return {
    reveal(u) {
      const count = Math.floor(segments * u) * sides * 6;
      tube.setDrawRange(0, count);
      halo.geometry.setDrawRange(0, count);
      bead.visible = u > 0;
    },
    move(u) {
      path.getPointAt(u, bead.position);
    },
  };
}
