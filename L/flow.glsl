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
 col+=w.g*.055*sin(p.y*.05+secs*3.14);
 float phase=tau*secs/cam.z;
 float ray=p.x+.82*p.y-433.+11.*sin(phase);
 float band=exp(-ray*ray/13500.)*(.7+.16*cos(ray*.069+phase)+.09*cos(ray*.18));
 col+=(1.-col)*vec3(1.,.68,.29)*progress*band*m.r*m.g;
 float d=secs-cam.x;
 float pulse=exp(-abs(d)*10.)+cam.w*exp(-abs(d-cam.y)*17.);
 vec2 a=p-vec2(568.,692.);
 float u=dot(a,vec2(.955,-.297)),crossAxis=dot(a,vec2(.297,.955));
 float halo=exp(-length(a)/32.);
 float spike=exp(-abs(crossAxis)/2.1-abs(u)/45.)+.65*exp(-abs(u)/1.35-abs(crossAxis)/24.);
 float sweep=exp(-abs(u-210.*d)/6.-abs(crossAxis)/26.);
 col+=(1.-col)*vec3(.36,.82,1.)*m.g*halo*(.27+.12*cos(phase));
 col+=vec3(.59,.91,1.)*pulse*m.g*(.65*halo+1.12*spike*(1.-smoothstep(54.,87.,abs(u)))+.54*sweep);
 return col;
}
vec4 frag(){
 float a=params.w>.5?max(texture2D(plate,uv0).a,texture2D(matte,uv0).b):1.;
 return vec4(regional(uv0),a);
}
