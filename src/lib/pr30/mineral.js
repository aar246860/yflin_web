// Cut sample finish from CYCU_promotion, fbc51ab.
import * as T from "three";

import { createNoise3D } from "simplex-noise";

export function crystalMap() {
  let seed = 401;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const noise = createNoise3D(random);

  const side = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side;
  const ctx = canvas.getContext("2d");
  const data = ctx.createImageData(side, side);
  for (let i = 0; i < side * side; i++) {
    const x = 2 * (i % side),
      y = 2 * Math.floor(i / side);
    const facet =
      noise(x * 0.024, y * 0.041, 1) * 0.52 +
      noise(x * 0.1, y * 0.13, 5) * 0.24;
    const c = 172 + Math.floor(facet * 7) * 9 + random() * 37;
    const j = i * 4;
    data.data[j] = data.data[j + 1] = data.data[j + 2] = c;
    data.data[j + 3] = 255;
  }
  ctx.putImageData(data, 0, 0);
  const texture = new T.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  return texture;
}

// Physical properties for the three cut samples, top to bottom.
const finishes = [
  { roughness: 0.21, transmission: 0.72, tint: 0xd8e5ef, thickness: 0.34 },
  { roughness: 0.15, transmission: 0.82, tint: 0x9ccde1, thickness: 0.64 },
  { roughness: 0.26, transmission: 0.55, tint: 0x89a6c0, thickness: 0.74 },
];

export function mineral(color, layer, height, crystal, radius) {
  const finish = finishes[layer];
  const material = new T.MeshPhysicalMaterial({
    color: color,
    metalness: 0.035,
    roughness: finish.roughness,
    clearcoat: 0.55,
    clearcoatRoughness: 0.115,
    transmission: finish.transmission,
    ior: 1.46,
    thickness: finish.thickness,
    attenuationColor: finish.tint,
    attenuationDistance: 2.8,
    roughnessMap: crystal,
    bumpMap: crystal,
    bumpScale: 0.0015,
    transparent: true,
    opacity: 0.74,
    depthWrite: true,
  });
  const bore = { value: radius };
  const serviceTone = { value: 0 };
  Object.assign(material.userData, { bore, serviceTone, finish });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      bore,
      serviceTone,
      halfHeight: { value: height / 2 },
    });
    shader.vertexShader =
      "varying vec3 vRock;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvRock=position;",
      );
    shader.fragmentShader =
      "varying vec3 vRock; uniform float bore, serviceTone, halfHeight;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        if (distance(vRock.xz, vec2(0.)) < bore) discard;
        ${shaderDetail}
        #include <opaque_fragment>`,
      );
  };
  return material;
}

// Internal scattering on sawn faces, with a narrow highlight on the polished bevel.
const shaderDetail = `
  vec3 cutNormal = normalize(cross(dFdx(vRock),dFdy(vRock)));
  float side = 1. - smoothstep(.04,.95,abs(cutNormal.y));
  float grain = texture2D(bumpMap, vec2(vRock.x+vRock.z,vRock.y)*.23).r;
  float fresnel = pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),3.);
  float bevel = 4.*side*(1.-side);
  // Two elongated softbox reflections follow the view down the polished sides.
  vec3 V=normalize(vViewPosition);
  float across=dot(vRock,vec3(.73,.27,-.46))+2.*(V.x-V.z);
  float strip=exp(-pow(abs(across+2.9)*1.3,2.))+.46*exp(-pow(abs(across-1.9)*3.,2.));
  float depthTint=smoothstep(-halfHeight,halfHeight,vRock.y);
  float lip=1.-smoothstep(.012,.038,halfHeight-abs(vRock.y));
  outgoingLight *= mix(.95,.33+.08*grain+.29*depthTint+.18*abs(cutNormal.x),side);
  // Fine subhorizontal bedding is visible in the sawn section.
  float bedding=vRock.y*24.+1.2*sin(vRock.x*2.+vRock.z*1.4)+.38*sin(vRock.z*4.-vRock.x);
  float lamina=pow(.5+.5*cos(bedding),10.) * (.42+.58*grain);
  outgoingLight += side*lamina*vec3(.012,.025,.047);
  outgoingLight += vec3(.63,.81,1.)*strip*(.044+.20*side);
  outgoingLight += vec3(.36,.54,.86)*side*pow(1.-depthTint,6.)*.045;
  outgoingLight += vec3(.41,.76,.96)*fresnel*(.26+.23*lip+.09*side);
  outgoingLight += vec3(.42,.63,.97)*(bevel*.25+lip*side*.04);
  vec3 smoke=mix(vec3(.12,.26,.48),vec3(.46,.64,.84),clamp(length(diffuse),0.,1.));
  outgoingLight *= mix(vec3(1.),smoke,.83*side);
  outgoingLight = mix(outgoingLight, outgoingLight / (1. + 1.75 * outgoingLight), serviceTone);
`;
