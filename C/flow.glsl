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

const vec2 px=vec2(1./720.,1./1280.);
const float tau=6.28318530718;
vec3 advect(vec2 q,vec2 v,float p){
 float a=fract(p),b=fract(p+.5);
 return mix(texture2D(art,q-px*v*(b-.5)).rgb,texture2D(art,q-px*v*(a-.5)).rgb,.5-.5*cos(tau*a));
}
// NIC131 C: replace local motion only. No camera transform.
vec3 local(vec2 q){
 vec3 src=texture2D(art,q).rgb;
 vec3 w=texture2D(field,q).rgb;
 float gold=texture2D(matte,q).g;
 if(max(max(w.r,w.g),gold)==0. || movement==0.)return src;
 vec2 p=q/px;
 float t=secs*tau/8.;
 float rose=smoothstep(478.,493.,p.x);
 float beam=w.g*(1.-rose)*movement;
 float pulse=.5+.5*cos(4.*t-4.);
 float crest=pow(.5+.5*cos(4.*t-(p.x-396.)*.045),4.);
 vec2 hair=vec2(1.75*sin(2.*t+p.y*.023),.6*cos(2.*t+p.x*.04));
 vec2 tangent=vec2(4.,clamp((445.-p.x)*.055,-2.,2.));
 vec3 col=advect(q-px*w.r*hair*movement,beam*tangent,secs*.5);
 col+=vec3(1.,.51,.19)*(beam*.26*crest+w.g*rose*movement*.17*pulse*pulse);
 col+=vec3(1.,.78,.32)*gold*movement*.085*(.5+.5*sin(2.*t+p.y*.034-p.x*.015));
 return col;
}

vec4 frag(){
 vec2 q=uv0,back=q+px*progress*vec2(9.,-5.);
 // NB3 foreground stays registered. Ease the shift out near occlusion edges.
 float front=texture2D(matte,q).r;
 float edge=max(texture2D(matte,back).r,texture2D(matte,mix(q,back,.5)).r);
 // Keep the luminous foreground registered even inside holes in the NB3 silhouette.
 float clear=smoothstep(1.,1.35,length((q/px-vec2(456.,364.))/vec2(120.,85.)));
 float weight=clear*(1.-front)*(1.-smoothstep(0.,.35,edge));
 return vec4(local(mix(q,back,weight)),1.);
}
