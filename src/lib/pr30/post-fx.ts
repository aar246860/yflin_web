import * as T from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

// The night exhibit pass from fbc51ab, without the slide-turn compositor.
export function postFX(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.Camera,
) {
  const composer = new EffectComposer(renderer);
  let pixelRatio = renderer.getPixelRatio();
  const base = new RenderPass(scene, camera);
  const glow = new UnrealBloomPass(new T.Vector2(360, 200), 0.25, 0.36, 0.85);
  const highPass = glow.materialHighPassFilter;
  highPass.fragmentShader = highPass.fragmentShader.replace(
    "float v = luminance( texel.xyz );",
    `
    float peak=max(texel.r,max(texel.g,texel.b));
    float v=max(luminance(texel.xyz),.70*texel.b)*smoothstep(1.,1.21,peak);
    texel.rgb*=min(1.,1.45/max(.001,peak));`,
  );
  const film = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      paper: { value: new T.Color("#091621") },
    },
    vertexShader:
      "varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec3 paper;varying vec2 uv0;
    void main(){vec3 c=texture2D(tDiffuse,uv0).rgb;
    float mask=smoothstep(.005,.24,length(c-paper));
    float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    vec2 xy=uv0-.5;
    float r=length(xy*vec2(.98,1.14));
    float halo=1.-smoothstep(.16,.54,r);
    float f=length(xy*vec2(1.,1.28))+.013*sin(21.*xy.x+4.*xy.y);
    float isoline=1.-smoothstep(.01,.01+fwidth(f)*83.,abs(sin(83.*f)));
    vec3 field=paper+vec3(.009,.024,.038)*halo*(.63+.32*isoline);
    gl_FragColor.rgb=mix(field,gl_FragColor.rgb,mask);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=grain*.012*halo-mask*dot(xy,xy)*.07;}`,
  });
  composer.addPass(base);
  composer.addPass(glow);
  composer.addPass(film);
  return {
    draw: () => composer.render(),
    resize(w: number, h: number) {
      if (pixelRatio !== renderer.getPixelRatio()) {
        pixelRatio = renderer.getPixelRatio();
        composer.setPixelRatio(pixelRatio);
      }
      composer.setSize(w, h);
      glow.setSize(Math.ceil(w * 0.55), Math.ceil(h * 0.55));
    },
    dispose() {
      film.dispose();
      glow.dispose();
      highPass.dispose();
      base.dispose();
      composer.dispose();
    },
  };
}
