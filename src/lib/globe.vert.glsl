#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec4 seat;
uniform vec2 angle;
uniform float projection;
uniform int phase, focus;
out vec2 uv;
flat out vec2 halfSize;
flat out float facing, chosen;
flat out vec3 direction;
void main(){
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1)*2.-1.;
  uv=corner;
  facing=1.;
  chosen=0.;
  direction=vec3(0.,0.,1.);
  halfSize=vec2(1.);
  gl_Position=vec4(corner,0.,1.);
  if (phase==0) return;
  float a=angle.x+seat.x, b=seat.y, p=angle.y;
  vec3 n=vec3(sin(a)*cos(b), -sin(b), cos(a)*cos(b));
  vec3 u=vec3(cos(a),0.,-sin(a));
  vec3 v=vec3(sin(a)*sin(b),cos(b),cos(a)*sin(b));
  mat2 tilt=mat2(cos(p),sin(p),-sin(p),cos(p));
  direction=vec3(n.x,tilt*n.yz);
  facing=direction.z;
  chosen=gl_InstanceID==focus?1.:0.;
  if(facing<=0.||seat.z==0.) { gl_Position=vec4(3.,3.,0.,1.);return; }
  halfSize=seat.zw*.5;
  uv=corner*(halfSize+.024);
  vec3 pos=(n+u*uv.x+v*uv.y)*.459;
  pos.yz=tilt*pos.yz;
  gl_Position=vec4(2.*pos.x,-2.*pos.y,0.,1.-pos.z*projection);
}
