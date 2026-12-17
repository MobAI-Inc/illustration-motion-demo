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
float stormSeed(float x){return fract(sin(x*34.71+12.7)*43758.545);}
float stormNoise(vec2 p){
 float i=floor(p.x)+p.y*77.;
 return mix(stormSeed(i),stormSeed(i+1.),smoothstep(0.,1.,fract(p.x)));
}
vec3 strike(vec3 col,vec2 q,float pulse,float boltX){
 if(pulse<=0.)return col;
 vec2 p=q/px;
 vec3 m=texture2D(matte,q).rgb;
  float bolt=0.;
  if(boltX>=0.){
   float h=p.y;
   float wiggle=(stormNoise(vec2(h*.019,1.))-.5)*61.+(stormNoise(vec2(h*.13,6.))-.5)*16.;
   float x=p.x-boltX*720.-wiggle;
   float fork=abs(x-clamp((h-242.)*.44,0.,60.)+sin(h*.11)*4.);
   float dist=min(abs(x),fork+1.2+(1.-smoothstep(237.,242.,h)+smoothstep(358.,398.,h))*50.);
   bolt=(1.-smoothstep(480.,705.,h))*(1.9*exp(-dist*.48)+.51*exp(-dist*.047));
  }

 // Let the flash catch existing streaks and backlight a moving sheet of rain.
 float lane=p.x+.194*p.y;
 float id=floor(lane/18.);
 float seed=stormSeed(id);
 float drop=fract((p.y-secs*(580.+240.*seed))/156.+seed);
 float rain=(1.-smoothstep(.1,1.35,abs(mod(lane,18.)-2.-14.*seed)))*(1.-smoothstep(.01,.16,abs(drop-.5)));
 vec3 side=.5*(texture2D(art,q+vec2(px.x*2.,0.)).rgb+texture2D(art,q-vec2(px.x*2.,0.)).rgb);
 float glint=clamp((col.g-side.g)*3.,0.,.4);
 float skin=smoothstep(.01,.45,m.b);
 float sky=m.r*(1.-skin);
 float glow=(.43*(.44+.56*sky)*(1.-.63*q.y)+sky*(bolt+.37*rain+glint));
 vec3 cold=vec3(189.,218.,255.)/255.;
 return col+(1.-col)*cold*min(1.,pulse*mix(glow,.046,skin));
}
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
 col+=m.g*.055*sin(secs*tau/3.);
 return col;
}

vec3 local(vec2 q){
 vec3 w=texture2D(field,q).rgb*movement,m=texture2D(matte,q).rgb;
 float T=fract(secs*.1)*tau;
 vec2 p=q/px;
 vec2 off=w.r*vec2(3.4*sin(2.*T+p.y*.022)+.7*sin(T*5.+p.x*.071),1.45*cos(T*2.+p.x*.04));
 vec3 col;
 if(fire==1){
  float plume=smoothstep(478.,519.,p.x);
  float wave=sin(7.*T+p.y*.055+sin(p.x*.04+T*3.))+.43*sin(11.*T+p.y*.099);
  vec2 curl=vec2((plume*2.8+2.1)*wave,2.8*cos(T*5.+p.x*.061));
  vec2 v=vec2(7.*sin(p.y*.034+T*3.)+3.,-mix(12.,25.,plume));
  col=advect(q-px*(off+curl*w.g),v*w.g,secs*(plume>.5?.7:1.));
  float flick=.075*sin(5.*T)+.042*sin(13.*T+.026*p.y)+.061*wave;
  col+=w.g*(col+.16)*flick*vec3(1.,.62,.92);
 }else{
  off+=w.g*vec2(2.3*sin(6.*T+.053*p.x+.02*p.y),1.8*cos(7.*T+p.y*.062));
  off.x+=w.b*smoothstep(980.,1240.,p.y)*3.*sin(2.*T+.018*p.y);
  col=advect(q-off*px,vec2(31.,-7.)*m.g,secs*.2);
  float haze=.5+.3*sin(p.x*.022-T*2.+sin(.05*p.y))+.2*cos(.036*p.y+.011*p.x-T);
  col+=m.g*(haze-.32)*vec3(.132,.156,.192);
  float lane=floor((p.x+1.8*sin(p.y*.035))/27.);
  float line=fract((p.x+1.8*sin(p.y*.035))/27.)-.5;
  float tail=fract(p.y/173.-secs*(.3+.1*mod(lane,4.))+sin(lane*13.)*25.);
  float drop=exp(-line*line*490.)*smoothstep(.62,.98,tail)*(1.-smoothstep(.98,1.,tail));
  col+=drop*(w.b*.12+m.b*.24)*vec3(.72,.86,1.);
 }
 return col;
}
vec4 frag(){
 vec2 uv=(uv0-cam.xy)*cam.z+.5;
 vec2 q=uv0;
 float cover=1.;
 if(params.w>5.5){if(texture2D(plate,q).r<.5)discard;}else if(params.w>2.5){
  float r=texture2D(matte,q).r;
  cover=fire==2?1.-r:r;
  if(cover<.001)discard;
 }
 if(fire==2){return vec4(strike(regional(q),q,cam.w,params.z),cover);}
 vec3 col=local(q);
 if(kind==2){
  vec3 m=texture2D(matte,q).rgb;
  vec2 back=q+px*progress*(fire==1?vec2(-6.,5.):vec2(10.,-8.));
  vec3 mb=texture2D(matte,back).rgb;
  float hole=smoothstep(.0,.35,mb.r);
  vec3 bg=mix(local(back),texture2D(plate,back).rgb,hole);
  col=mix(bg,col,m.r);
  float shift=focus;
  float radius=(1.-m.r)*(fire==1?.52+.6*shift:1.35);
  if(fire==1)radius+=m.r*2.55*mix(shift,1.-shift,smoothstep(.32,.49,q.y));
  if(fire==0)radius+=m.r*(.95*shift*(1.-smoothstep(.47,.58,q.y))+.9*(1.-shift)*smoothstep(.6,.67,q.y));
  vec2 u=px*vec2(radius,0.),v=px*vec2(0.,radius);
  vec2 z=mix(back,q,m.r);
  vec3 blur=.25*(texture2D(art,z+u).rgb+texture2D(art,z-u).rgb+texture2D(art,z+v).rgb+texture2D(art,z-v).rgb);
  if(fire==1){
   vec2 a=(u+v)*.5,b=(u-v)*.5;
   blur=blur*.36+.16*(texture2D(art,z+a).rgb+texture2D(art,z-a).rgb+texture2D(art,z+b).rgb+texture2D(art,z-b).rgb);
  }
  col=mix(col,blur,(fire==1?.74:.48)*smoothstep(.08,.7,radius)*(1.-hole*(1.-m.r))*(1.-texture2D(field,q).g));
  float vig=smoothstep(.23,.743,length(uv-.5));
  col*=1.-vig*shade;
  if(fire==1)col+=vec3(.045,.009,.027)*exp(-9.*distance(q,vec2(.67,.29)))*(.85+.35*sin(3.14*secs)*step(params.w,5.5));
 }
 return vec4(col,cover);
}