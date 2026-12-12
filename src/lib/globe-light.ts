// Project the same tangent planes as the DOM sphere. Only the mounts and
// background are drawn in GL. Original figures never pass through a texture.
import vertex from "./globe.vert.glsl?raw";
import fragment from "./globe.frag.glsl?raw";

type Seat = { lon: number; lat: number; width: number; height: number };
export function globeLight(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const gl = canvas.getContext("webgl2", {
    alpha: true, antialias: false, powerPreference: "low-power",
    depth: false, stencil: false,
  });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.info("Using mineral fallback", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const phase = gl.getUniformLocation(program, "phase");
  const angle = gl.getUniformLocation(program, "angle");
  const projection = gl.getUniformLocation(program, "projection");
  const focus = gl.getUniformLocation(program, "focus");
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(0, 1);
  let count = 0;
  signal.addEventListener("abort", () => {
    gl.deleteVertexArray(vao);
    gl.deleteBuffer(buffer);
    gl.useProgram(null);
    gl.deleteProgram(program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }, {once:true});
  return {
    layout(seats: Seat[], tiles: HTMLElement[], size: number) {
      const side = Math.round(size * Math.min(1.5, devicePixelRatio));
      if (canvas.width !== side) canvas.width = canvas.height = side;
      gl.viewport(0, 0, side, side);
      gl.uniform1f(projection, size / 1850);
      count = seats.length;
      const table = seats.flatMap(({lon,lat,width,height}, i) =>
        [lon, lat, tiles[i].hidden ? 0 : width, height]);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(table), gl.STATIC_DRAW);
    },
    draw(yaw: number, pitch: number, index: number) {
      if (!count || signal.aborted || gl.isContextLost()) return;
      gl.uniform2f(angle, yaw, pitch);
      gl.uniform1i(focus, index);
      gl.disable(gl.BLEND);
      gl.uniform1i(phase, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1i(phase, 1);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    },
  };
}
