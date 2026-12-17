uniform sampler2D field;
uniform sampler2D matte;
uniform sampler2D plate;
vec4 seed(vec2 v){
 vec4 h=fract(v.xyxy*vec4(.1031,.1030,.0973,.1099));
 h+=dot(h,h.wzxy+33.33);
 return fract((h.xxyz+h.yzzw)*h.zywx);
}
float sheet(vec2 p,float stepX,float height,float v,float w,float len,float salt){
 float lane=floor(p.x/stepX);
 vec4 rnd=seed(vec2(lane,salt));
 float y=p.y-height*rnd.y-params.x*v*(.72+.56*rnd.x);
 vec4 h=seed(vec2(lane+salt,floor(y/height)));
 float dy=mod(y,height)-height*(.5+.115*sin(params.x*v/height+6.283*h.z));
 float dx=mod(p.x,stepX)-stepX*(.19+.62*h.x)-dy*(h.z-.5)*.076;
 float u=dy/(len*(.6+.86*h.y));
 return (1.-smoothstep(0.,w*(.78+.52*h.w),abs(dx)))*(1.-smoothstep(.0,.55,abs(u)))*(.45+.55*h.z)*smoothstep(h.w-.07,h.w+.07,params.z*.72);
}
vec4 frag(){
 vec2 size=vec2(720.,1280.),p=uv0*size;
 vec3 mask=texture2D(matte,uv0).rgb;
 if(mask.b>.001)return texture2D(cc_spriteTexture,uv0);
 vec3 w=texture2D(field,uv0).rgb;
 float t=params.x, tau=6.2831853;
 float wave=sin(.22*p.y+.026*p.x+tau*t/2.)+.48*sin(.41*p.y-.031*p.x-tau*t);
 vec2 shift=w.r*vec2(2.7,.6)*sin(t*tau/4.+.028*p.y)
 +w.g*vec2(1.6,.52)*wave+w.b*vec2(1.9,.85)*sin(.026*p.y+.012*p.x-t*tau/3.);
 vec3 c=texture2D(cc_spriteTexture,uv0+shift/size).rgb;
 c+=w.g*wave*.023;
 float turn=params.w+.008*sin(t*1.17)+.004*sin(t*.61);
 vec2 q=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*(p-vec2(360.,640.));
 float v=params.y;
 float a=.42*sheet(q,17.,184.,v*.59,1.1,29.,21.)
 +.59*sheet(q,31.,239.,v,1.75,56.,93.)
 +.24*sheet(q,69.,466.,v*1.52,4.9,105.,170.);
 c=mix(c,vec3(212.,223.,236.)/255.,a*.98*(1.-mask.r)*(.99-.48*w.g));
 float d=cam.x;
 if(d>=0.&&d<.68){
  float flash=exp(-d*9.)+cam.w*exp(-abs(d-cam.z)*32.);
  c+=(1.-c)*vec3(175.,208.,246.)/255.*flash*cam.y*((.32+.14*mask.g)*pow(max(0.,1.-mask.r),1.4));
 }
 return vec4(c,1.);
}
