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
vec4 frag(){
 vec2 q=uv0,p=q/px;
 vec3 m=texture2D(matte,q).rgb;
 float alpha=params.w>.5?max(texture2D(plate,q).a,m.b):1.;
 if(m.b>.001)return vec4(texture2D(art,q).rgb,alpha);
 vec3 w=texture2D(field,q).rgb;
 float ripple=sin(p.x*.042-secs*tau/2.6);
 vec2 v=vec2(6.*progress*m.r,3.6*w.r*ripple);
 v.x+=w.g*5.*sin(p.y*.032+secs*tau/4.);
 vec3 col=advect(q-px*v,w.g*vec2(6.,-29.),secs/2.4);
 float pulse=pow(.5+.5*cos(p.x*.032-secs*tau/2.6+1.6),5.);
 col+=vec3(.74,.91,1.)*(m.g*(.10+.31*pulse)+w.g*(.035+.03*sin(p.y*.045+secs*tau/2.4)));
 return vec4(col,alpha);
}
