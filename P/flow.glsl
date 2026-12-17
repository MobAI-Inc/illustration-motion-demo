#define art cc_spriteTexture
uniform sampler2D field;
uniform sampler2D matte;
uniform sampler2D plate;
const vec2 px=vec2(1./720.,1./1280.);
const float tau=6.28318530718;
vec3 regional(vec2 q){
 vec3 m=texture2D(matte,q).rgb;
 if(m.b>.01)return texture2D(art,q).rgb;
 vec3 w=texture2D(field,q).rgb;
 vec2 p=q/px;
 float t=params.x, arc=clamp((cam.z-1.)/.65,0.,1.)-params.z;
 vec2 delta=vec2(5.,1.5)*arc*m.r;
 float wave=p.y*.068+t*tau/1.6;
 float pulse=sin(p.y*.042+t*tau/2.4);
 delta+=vec2(6.*sin(wave)+2.6*pulse,4.*cos(wave*.5+p.x*.03))*w.g;
 delta.x+=sin(p.y*.032+t*tau/4.)*w.r*1.3*params.y;
 vec3 col=texture2D(art,q+px*delta).rgb;
 col+=m.g*vec3(.14,.044,.027)*(.64+.36*pulse);
 col+=w.b*vec3(.13,.054,.22)*(.55+.45*sin(wave+p.x*.04));
 return col;
}
vec4 frag(){
 float a=params.w>.5?max(texture2D(plate,uv0).a,texture2D(matte,uv0).b):1.;
 return vec4(regional(uv0),a);
}
