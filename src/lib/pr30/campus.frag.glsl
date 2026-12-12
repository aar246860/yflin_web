varying vec2 coords;
  uniform sampler2D photo;
  uniform float focus, opacity, sill[13];
  uniform vec2 drift, pixel;
  uniform vec3 ink, paper, blue;
  #ifdef NIGHT_EXHIBIT
    uniform float exposure;
  #endif
  void main(){
    float column=min(11.999,coords.x*12.);
    int i=int(column);
    float foot=mix(sill[i],sill[i+1],fract(column));
    vec2 uv=vec2(coords.x,mix(foot,1.,coords.y));
    // A tapered displacement holds both the foundation and silhouette in place.
    float depth=sin(3.14159*uv.x)*sin(3.14159*coords.y);
    uv+=drift*depth*focus;
    vec4 src=texture2D(photo,uv);
    vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
    float surround=.25*(texture2D(photo,uv+dx).a+texture2D(photo,uv-dx).a+
                        texture2D(photo,uv+dy).a+texture2D(photo,uv-dy).a);
    float a=smoothstep(.075,.95,src.a);
    float halo=max(0.,surround-a)*.32*focus;
    if(a+halo<.003) discard;
    float l=dot(src.rgb,vec3(.2126,.7152,.0722));
    vec3 silver=mix(ink*.13,paper,pow(l,.81));
    vec3 color=mix(silver,src.rgb,.15);
    color+=max(a-surround,0.)*focus*(.45*blue+.12*paper);
    color=mix(color,blue+.18*paper,halo/max(.001,halo+a));
    color=mix(mix(vec3(.37,.41,.51),paper,l*.63),color,focus);
    #ifdef NIGHT_EXHIBIT
      // The backlit tower and the black stone gate require different exposures.
      float tone=clamp(pow(l,.40)*exposure,0.,1.);
      vec3 frost=mix(vec3(.045,.074,.135),vec3(.94,.977,1.),tone);
      color=mix(frost,src.rgb,.07);
      float rim = pow(clamp(1.-abs(dot(normalize(vec3(drift,1.)),vec3(0.,0.,1.))),0.,1.),2.);
      color+=max(a-surround,0.)*vec3(.30,.61,.79)*(1.+rim);
      color*=1.-.085*dot(coords-.5,coords-.5);
      color=mix(color,vec3(.36,.81,1.),halo/max(.001,halo+a));
    #endif
    float contact=smoothstep(0.,.029,coords.y);
    gl_FragColor=vec4(color*mix(.68,1.,contact),opacity*min(1.,a+halo)*mix(.68,1.,contact));
  }
