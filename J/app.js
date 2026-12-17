function sequence(story,t){
 const plan=multiPlans[story],clamp=u=>Math.min(1,Math.max(0,u)),S=u=>u*u*(3-2*u)
 let prev=plan.initial
 for(const s of plan.segments){
  if(t>=s.t_end_s&&s!==plan.segments.at(-1)){prev=s;continue}
  const len=s.t_end_s-s.t_start_s-s.hold_s,u=clamp((t-s.t_start_s)/len)
  const hit=s.impact??(s.t_start_s+len/2),d=t-hit
  const w=Math.min(.18,len/2),center=Math.min(len-w,Math.max(w,hit-s.t_start_s))
  const f=({creep:()=>S(u**1.45),float:()=>.5-.5*Math.cos(Math.PI*u),
   settle:()=>S(1-(1-u)**2),snap:()=>1-(1-u)**4,
   overshoot:()=>1+2.25*(u-1)**3+1.25*(u-1)**2,
   burst:()=>S(clamp((len*u-center+w)/(2*w))),ramp:()=>S(u*u)})[s.curve]()
  const mix=(a,b)=>a+(b-a)*f
  let x=mix(s.uv_start[0],s.uv_end[0]),y=mix(s.uv_start[1],s.uv_end[1])
  const roll=mix(prev.roll,s.roll),r=roll*Math.PI/180
  const c=Math.abs(Math.cos(r)),b=Math.abs(Math.sin(r)),W=c+b*16/9,H=c+b*9/16
  const z=Math.min(2,Math.max(W,H,mix(s.z_start,s.z_end)+.004*Math.sin(1.62*t)))
  x+=1.6*Math.sin(1.19*t)/(720*z);y+=2*Math.sin(1.64*t)/(1280*z)
  if((s.impact!=null||s.shot_type==='shake')&&d>=0&&d<.4){
   const amp=Math.exp(-9*d)*(1-S(d/.4))
   x+=amp*6*Math.sin(56*d)/(720*z);y+=amp*4*Math.sin(73*d)/(1280*z)
  }
  let depth=clamp((z-1)/.65)
  if(['parallax','orbit'].includes(s.shot_type)){
   const arc=Math.sin(Math.PI*clamp(f))**2
   depth-=arc*1.2
   if(s.shot_type==='orbit')y-=arc*.012
  }
  x=Math.max(W/(2*z),Math.min(1-W/(2*z),x))
  y=Math.max(H/(2*z),Math.min(1-H/(2*z),y))
  return [x,y,z,.18,1,1,clamp(mix(prev.rack,s.rack)),roll,depth]
 }
}
const $=id=>document.getElementById(id)
System.import('cc').then(async cc=>{
 window.C=cc
 await cc.game.init({debugMode:cc.DebugMode.INFO,settingsPath:'src/settings.json'})
 cc.game.run();cc.view.resizeWithBrowserSize(true)
 const scene=new cc.Scene('Illustrations')
 function node(name,parent=scene){
  const n=new cc.Node(name);n.layer=cc.Layers.Enum.UI_2D;n.parent=parent;return n
 }
 const root=node('Canvas'),canvas=root.addComponent(cc.Canvas)
 const view=node('Camera',root),camera=view.addComponent(cc.Camera)
 camera.projection=cc.Camera.ProjectionType.ORTHO;camera.orthoHeight=640
 camera.near=.1;camera.far=2000;camera.visibility=cc.Layers.Enum.UI_2D
 view.setPosition(0,0,1000);canvas.cameraComponent=camera
 const panel=node('Artwork',root),sprite=panel.addComponent(cc.Sprite)
 sprite.sizeMode=cc.Sprite.SizeMode.CUSTOM
 panel.getComponent(cc.UITransform).setContentSize(720,1280)
 cc.director.runSceneImmediate(scene)
 // The stage owns CSS sizing. Cocos converts CSS pixels to backing pixels once.
 const stage=document.querySelector('section')
 let fitFrame
 function syncSize(){
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  cc.view.setCanvasSize(w,h)
  cc.view.setDesignResolutionSize(720,1280,cc.ResolutionPolicy.EXACT_FIT)
  camera.orthoHeight=640
 }
 function scheduleFit(){
  cancelAnimationFrame(fitFrame)
  fitFrame=requestAnimationFrame(syncSize)
 }
 new ResizeObserver(scheduleFit).observe(stage)
 window.addEventListener('resize',scheduleFit)
 document.addEventListener('fullscreenchange',scheduleFit)
 window.addEventListener('pageshow',scheduleFit)
 syncSize()
 const flow=await (await fetch('flow.glsl?v=23')).text()
 function effect(){
  let base=cc.EffectAsset.get('for2d/builtin-sprite'),ef=new cc.EffectAsset()
  ef.name='nic132-J'
  ef.techniques=structuredClone(base.techniques);ef.shaders=JSON.parse(JSON.stringify(base.shaders))
  let s=ef.shaders[0],pass=ef.techniques[0].passes[0]
  pass.program=s.name=s.name.replace('for2d/builtin-sprite',ef.name)
  s.hash=1328150;delete pass.defines;delete pass.stateOverrides
  const d=s.descriptors.find(x=>x.rate===1)
  pass.properties={}
  s.blocks=d.blocks=[{name:'Motion',binding:0,stageFlags:16,members:['params','cam'].map(name=>({name,type:16,count:1}))}]
  s.samplerTextures=d.samplerTextures=['field','matte','plate'].map((name,i)=>({name,type:28,count:1,stageFlags:16,binding:i+1}))
  for(let b of s.blocks[0].members)pass.properties[b.name]={type:16,value:[0,0,0,0]}
  for(let b of s.samplerTextures)pass.properties[b.name]={type:28,value:'white'}
  for(let modern of [true,false]){
   let src=modern?s.glsl3:s.glsl1
   src.frag='precision highp float;\n'+(modern?'in vec2 uv0; layout(std140) uniform Motion {vec4 params;vec4 cam;};':'varying vec2 uv0;uniform vec4 params;uniform vec4 cam;')+'\nuniform sampler2D cc_spriteTexture;\n'+(modern?flow.replaceAll('texture2D(','texture('):flow)+(modern?'\nlayout(location=0) out vec4 cc_FragColor;void main(){cc_FragColor=frag();}':'\nvoid main(){gl_FragColor=frag();}')
  }
  ef.onLoaded()
  let mat=new cc.Material();mat.initialize({effectAsset:ef,defines:{USE_TEXTURE:true}})
  return mat
 }
 function texture(img){
  let t=new cc.Texture2D();t.image=new cc.ImageAsset(img);return t
 }
 function frame(t){let f=new cc.SpriteFrame();f.texture=t;return f}
 async function load(file){let a=new Image();a.src=file;await a.decode();return texture(a)}
 const mat=effect()
 const cfg=await (await fetch('scene.json')).json(),plan=cfg.camera
 let prev=plan.initial
 window.multiPlans=[{initial:{...prev,roll:0,rack:0},segments:plan.segments.map(s=>{
  const v={...s,t_start_s:s.start,t_end_s:s.end,hold_s:s.hold,shot_type:s.shot,
   uv_start:prev.uv,uv_end:s.uv,z_start:prev.z,z_end:s.z}
  prev=s;return v
 })}]
 const [art,field,matte,plate]=await Promise.all([cfg.art,cfg.flow.field,cfg.flow.matte,cfg.cover].map(load))

 sprite.spriteFrame=frame(art);sprite.customMaterial=mat
 for(const [k,t] of Object.entries({field,matte,plate}))mat.setProperty(k,t)
 const [rain,lightning]=cfg.particles
 let elapsed=0,running=true
 window.state=()=>[elapsed,running,sequence(0,Math.min(elapsed,8))]
 function pose(t=elapsed,env=elapsed){
  const [x,y,z]=sequence(0,Math.min(t,8))
  panel.setScale(z,z,1);panel.setPosition((.5-x)*720*z,(y-.5)*1280*z,0)
  mat.setProperty('params',new cc.Vec4(env,rain.speed,rain.factor,(270-rain.angle)*Math.PI/180))
  mat.setProperty('cam',new cc.Vec4(t-lightning.trigger_at,lightning.factor,lightning.echoDelay,lightning.echoGain))
 }
 const pause=()=>{running=false;cc.director.pause()},play=()=>{running=true;cc.director.resume()}
 function seek(t,env=t){pause();elapsed=env;pose(t,env)}
 function reset(){elapsed=0;pose();play()}
 window.clock=()=>elapsed
 cc.director.on(cc.Director.EVENT_AFTER_UPDATE,()=>{if(running){elapsed+=cc.director.getDeltaTime();pose()}})
 Object.assign(window,{play,pause,reset,seek,stats:()=>[elapsed]})
 pose();cc.director.once(cc.Director.EVENT_AFTER_DRAW,()=>window.ok=true)
}).catch(e=>{console.error(e.stack);$('time').textContent='加载失败'})
