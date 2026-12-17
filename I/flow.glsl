uniform sampler2D plate;
uniform sampler2D field;
vec4 seed(vec2 cell){
 return texture2D(plate,(mod(cell,256.)+.5)/256.);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(seed(i).x,seed(i+vec2(1,0)).x,f.x),
 mix(seed(i+vec2(0,1)).x,seed(i+1.).x,f.x),f.y);
}
// Shear along rain direction. Independent lane clocks and per-drop jitter.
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
uniform sampler2D matte;
const vec2 px=vec2(1./720.,1./1280.);
vec4 frag(){
 vec2 q=uv0,p=q/px;
 vec3 m=texture2D(matte,q).rgb;
 if(m.b>.001)return texture2D(cc_spriteTexture,q);
 float t=params.x;
 vec3 w=texture2D(field,q).rgb*params.y;
 vec2 v=w.r*vec2(2.7*sin(t*1.5708+p.y*.022),.65*cos(t*1.5708+p.y*.02))
 +w.b*vec2(1.7*sin(t*1.25664+p.y*.018),.65*cos(t*1.25664+p.x*.03))
 +w.g*vec2(1.5*sin(p.y*.43+3.14*t),.67*sin(p.x*.13+t*6.28+p.y*.19));
 vec3 col=texture2D(cc_spriteTexture,q-px*v).rgb;
 float turn=cam.x+.009*sin(t*1.17)+.005*sin(t*.61);
 vec2 u=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*(p-vec2(360,640))+vec2(360,640);
 float rain=.34*sheet(u,17.,184.,cam.w*.59,1.1,29.,21.)
   +.49*sheet(u,31.,239.,cam.w,1.75,56.,93.)
   +.24*sheet(u,69.,466.,cam.w*1.52,4.9,105.,170.);
 float d=params.w;
 float pulse=d<0.?0.:exp(-d*9.)+.44*exp(-abs(d-.235)*32.);
 col=mix(col,(vec3(213.0,233.0,244.0)/255.),rain*m.r);
 col+=(1.-col)*(vec3(185.0,213.0,246.0)/255.)*pulse*cam.y*(.36-.21*q.y)*m.g;
 return vec4(col,1.);
}
