#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
flat in vec2 halfSize;
flat in float facing, chosen;
flat in vec3 direction;
uniform vec2 angle;
uniform int phase;
out vec4 color;
float line(float d,float w){return 1.-smoothstep(w,w+max(fwidth(d),.0008),abs(d));}
void main(){
  if(phase==0){
    float r=length(uv);
    float shell=sqrt(max(0.,1.-r*r));
    float fresnel=pow(1.-shell,5.)*(1.-smoothstep(.984,1.,r));
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    float phaseLine=length((uv+vec2(.04,.19))*vec2(.96,1.19))+.013*sin(uv.y*13.+uv.x*4.);
    float rings=line(sin(phaseLine*48.),.018);
    float scale=line(r-.984,.0009)+.36*line(r-.962,.001);
    vec2 base=(uv+vec2(0.,.883))*vec2(1.,5.8);
    float pool=exp(-dot(base,base)*5.);
    float plinth=line(length(base)-.42,.003);
    // Project a long grazing strip onto the shell. Its reflection and
    // the refracted bands move only in response to the camera angle.
    vec3 N=normalize(vec3(uv,shell));
    vec3 ray=reflect(vec3(0.,0.,-1.),N);
    float band=dot(ray,normalize(vec3(.82,.21,.09)));
    float sweep=exp(-pow(abs(band-.14*sin(angle.x))*11.,2.));
    vec2 plane=uv+angle*vec2(.06,.08);
    float bend=.12*sin(plane.y*6.+plane.x*4.)+.05*cos(plane.y*9.);
    float shaft=pow(.5+.5*cos((plane.x-.35*plane.y+bend)*19.),6.);
    vec3 silver=vec3(.818,.926,1.);
    vec3 ink=mix(vec3(.014,.031,.047),vec3(.079,.142,.186),shell);
    ink+=silver*(.12*sweep+.78*fresnel+.38*scale+.23*pool+.26*plinth);
    ink+=vec3(.43,.73,.86)*(.051*rings+.046*shaft*(.48+.52*shell))+grain*.011;
    float alpha=1.-smoothstep(.991,1.,r);
    color=vec4(ink*alpha,alpha);
  }else{
    vec2 q=abs(uv)-halfSize+.015;
    float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.015;
    float fog=smoothstep(.16,.992,clamp(facing,0.,1.));
    float fresnel=pow(1.-clamp(facing,0.,1.),5.);
    float edge=line(d-.006,.0025);
    float grazing=clamp(dot(direction,normalize(vec3(.81,1.27,.39))),0.,1.);
    float strip=1.-smoothstep(.015,.19,abs(dot(direction,vec3(.87,.24,.12))));
    float intensity=clamp(.2+.48*fog+.23*grazing+.26*strip+1.32*fresnel,0.,1.);
    vec3 light=mix(vec3(.58,.72,.80),vec3(.88,.96,1.),chosen);
    float alpha=smoothstep(.008,.20,facing)*(1.-smoothstep(.009,.021,d));
    vec3 body=mix(vec3(.016,.035,.051),vec3(.14,.23,.29),fog);
    color=vec4(mix(body,light,edge*intensity)*alpha,alpha);
  }
}
