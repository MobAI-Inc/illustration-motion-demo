#define art cc_spriteTexture
#define kind 2
#define fire int(mod(params.w,3.)+0.5)
#define secs params.x
#define movement params.y
#define progress params.z
#define shade .18
#define focus cam.w
uniform sampler2D field;
uniform sampler2D matte;
uniform sampler2D plate;
const vec2 px=vec2(1./720.,1./1280.);
const float tau=6.28318530718;
vec3 advect(vec2 q,vec2 v,float p){
 float a=fract(p),b=fract(p+.5);
 return mix(texture2D(art,q-px*v*(b-.5)).rgb,texture2D(art,q-px*v*(a-.5)).rgb,.5-.5*cos(tau*a));
}
float rnd(vec2 p){
 vec3 p3=fract(p.xyx*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float mist(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),f.x),f.y);
}
vec3 regional(vec2 q){
 vec3 m=texture2D(matte,q).rgb;
 if(m.b>.01)return texture2D(art,q).rgb;
 vec3 w=texture2D(field,q).rgb*movement;
 vec2 p=q/px;
 float phase=secs*tau/4.+p.y*.024;
 vec2 v=w.r*vec2(2.7*sin(phase),.8*cos(phase));
 vec2 tide=vec2(11.+9.*sin(p.y*.031+secs*1.2),-28.);
 vec3 col=advect(q-px*v,w.g*tide,secs/2.8);
 float crest=.5+.5*cos(.035*p.y+.016*p.x+secs*2.);
 col+=(1.-col)*vec3(.38,.81,1.)*m.g*(.09+.42*crest);
 vec2 h=(p-vec2(cam.z*secs,0.))/320.;
 float n=mist(h*vec2(1.,2.))*.56+mist(h*vec2(2.,5.)+secs*.065)*.29+mist(h*8.)*.15;
 return mix(col,vec3(.72,.85,.95),progress*m.r*.54*smoothstep(.17,.86,n));
}
vec4 frag(){
 float a=params.w>.5?max(texture2D(plate,uv0).a,texture2D(matte,uv0).b):1.;
 return vec4(regional(uv0),a);
}
