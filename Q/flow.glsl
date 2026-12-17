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
// RGB motion channels: hair, smoke, fabric. Matte: background, light, skin.
vec3 regional(vec2 q){
 vec3 w=texture2D(field,q).rgb*movement,m=texture2D(matte,q).rgb;
 vec2 p=q/px;
 vec3 original=texture2D(art,q).rgb;
 if(m.b>.01)return original;
 float phaseH=secs*tau/4.+p.y*.024;
 float phaseC=secs*tau/5.+p.y*.015+p.x*.008;
 vec2 v=w.r*vec2(2.6*sin(phaseH),.85*cos(phaseH))+w.b*vec2(1.8*sin(phaseC),.9*cos(phaseC));
 vec3 col=advect(q-px*v,w.g*vec2(5.+5.*sin(p.y*.045+secs*2.),-23.),secs/2.);
 float phase=tau*secs/cam.z;
 float u=(p.x-125.-.39*p.y+9.*sin(phase))/(110.+.21*p.y);
 float beams=.68+.2*cos(13.*u+.45*sin(phase))+.09*cos(26.*u-phase);
 float light=progress*beams*(.91+.15*sin(phase))*(1.-smoothstep(.29,1.12,abs(u)))*(1.-smoothstep(260.,845.,p.y));
 col+=(1.-col)*vec3(1.,.64,.29)*light*m.r;
 float shimmer=.5+.5*cos(tau*secs/3.8+p.y*.053+p.x*.026);
 col+=(1.-col)*vec3(.35,.96,1.)*m.g*(.06+.64*shimmer*shimmer);
 return col;
}
vec4 frag(){
 float a=params.w>.5?max(texture2D(plate,uv0).a,texture2D(matte,uv0).b):1.;
 return vec4(regional(uv0),a);
}
