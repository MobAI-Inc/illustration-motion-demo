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
 float phaseH=secs*tau/3.+p.y*.027+p.x*.017;
 float phaseC=secs*tau/5.+p.y*.015+p.x*.008;
 vec2 v=w.r*vec2(5.2*sin(phaseH),3.6*cos(phaseH))+w.b*vec2(1.8*sin(phaseC),.9*cos(phaseC));
 vec3 col=advect(q-px*v,w.g*vec2(5.+5.*sin(p.y*.045+secs*2.),-23.),secs/2.);
 col+=w.g*.055*sin(p.y*.05+secs*3.14);
 col+=m.g*.055*sin(secs*tau/3.);
 // Project a soft cone from the skylight, fading into the shoulders.
 float h=p.y-106.,phase=tau*secs/cam.z;
 float u=(p.x-356.+.11*h)/(157.+.39*max(h,0.))+.045*sin(phase);
 float beams=.68+.19*cos(13.*u+.4*sin(phase))+.09*cos(26.*u-phase);
 float light=progress*beams*(.94+.11*sin(phase))*smoothstep(-6.,26.,h)
   *(1.-smoothstep(.33,1.1,abs(u)))*(1.-smoothstep(190.,750.,h));
 col+=(1.-col)*vec3(1.,.69,.27)*light*m.r;
 return col;
}


vec4 frag(){
 float a=params.w>.5?max(texture2D(plate,uv0).a,texture2D(matte,uv0).b):1.;
 return vec4(regional(uv0),a);
}
