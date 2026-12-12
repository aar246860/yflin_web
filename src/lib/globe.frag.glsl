#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
flat in vec2 halfSize;
flat in float facing, chosen;
uniform int phase;
out vec4 color;
float line(float d,float w){return 1.-smoothstep(w,w+max(fwidth(d),.0008),abs(d));}
void main(){
  if(phase==0){
    float r=length(uv);
    float shell=sqrt(max(0.,1.-r*r));
    float fresnel=pow(1.-shell,3.)*(1.-smoothstep(.92,.995,r));
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    float phaseLine=length((uv+vec2(.04,.19))*vec2(.96,1.19))+.013*sin(uv.y*13.+uv.x*4.);
    float rings=line(sin(phaseLine*48.),.018);
    float scale=line(r-.984,.0009)+.36*line(r-.962,.001);
    vec2 base=(uv+vec2(0.,.883))*vec2(1.,5.8);
    float pool=exp(-dot(base,base)*5.);
    float plinth=line(length(base)-.42,.003);
    vec3 ink=vec3(.043,.094,.133)+vec3(.099,.170,.210)*(shell*.65+fresnel);
    ink+=vec3(.39,.54,.64)*(.32*scale+.09*rings+.32*pool+.31*plinth)+grain*.017;
    float alpha=1.-smoothstep(.991,1.,r);
    color=vec4(ink*alpha,alpha);
  }else{
    vec2 q=abs(uv)-halfSize+.015;
    float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.015;
    float fog=smoothstep(.02,.99,facing);
    float fresnel=pow(1.-facing,3.);
    float edge=line(d-.006,.0025);
    float silver=.19+.56*fog+.22*fresnel;
    vec3 light=mix(vec3(.29,.51,.64),vec3(.77,.89,.94),chosen);
    float alpha=smoothstep(.01,.32,facing)*(1.-smoothstep(.009,.021,d));
    vec3 body=mix(vec3(.043,.094,.133),vec3(.18,.30,.36),fog);
    color=vec4(mix(body,light,edge*silver)*alpha,alpha);
  }
}
