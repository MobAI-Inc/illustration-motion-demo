uniform sampler2D field;
vec4 seed(vec2 cell){
 return texture2D(field,(mod(cell,256.)+.5)/256.);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(seed(i).x,seed(i+vec2(1,0)).x,f.x),
 mix(seed(i+vec2(0,1)).x,seed(i+1.).x,f.x),f.y);
}
vec4 frag(){
 vec2 p=uv0*vec2(720.,1280.);
 float t=params.x,a;
 if(params.w>0.){
  float mainFlash=1.-smoothstep(.065,.218,t);
  float echo=smoothstep(.17,params.y,t)*(1.-smoothstep(params.y+.045,params.w,t));
  a=params.z*max(mainFlash,cam.w*echo);
 }else{
  // Separate wind speeds and noise scales for the three depth planes.
  vec3 speeds=vec3(FOG_SPEEDS);
  vec2 wind=vec2(cos(params.y),-sin(params.y))*cam.w*t;
  float farMist=noise((p-wind*speeds.x)/vec2(200.,82.));
  float mid=noise((p-wind*speeds.y)/vec2(123.,43.)+17.);
  float nearMist=noise((p-wind*speeds.z)/vec2(93.,24.)+31.);
  float clouds=smoothstep(.24,.81,.45*farMist+.55*mid);
  float bank=smoothstep(92.,340.,p.y)*(1.-smoothstep(385.,635.,p.y));
  float wisps=smoothstep(.39,.82,.67*nearMist+.33*mid);
  a=params.z*(bank*(.08+.48*clouds)+.28*wisps*smoothstep(260.,460.,p.y)*(1.-smoothstep(520.,785.,p.y)));
 }
 // The authored fog field feathers to zero around the locked silhouettes.
 // Flash is a full-frame exposure pulse and ends before the camera settles.
 if(params.w==0.)a*=texture2D(cc_spriteTexture,uv0).g;
 return vec4(cam.rgb,a);
}
