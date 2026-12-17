let multiPlans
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
 function effect(flow,weather=false){
  let base=cc.EffectAsset.get('for2d/builtin-sprite'),ef=new cc.EffectAsset()
  ef.name=weather?'mist-weather':'mist-flow'
  ef.techniques=structuredClone(base.techniques);ef.shaders=JSON.parse(JSON.stringify(base.shaders))
  let s=ef.shaders[0],pass=ef.techniques[0].passes[0]
  pass.program=s.name=s.name.replace('for2d/builtin-sprite',ef.name)
  s.hash=weather?131021:131020;delete pass.defines;delete pass.stateOverrides
  const d=s.descriptors.find(x=>x.rate===1)
  pass.properties={}
  s.blocks=d.blocks=[{name:'Motion',binding:0,stageFlags:16,members:['params','cam'].map(name=>({name,type:16,count:1}))}]
  s.samplerTextures=d.samplerTextures=(weather?['field']:['field','matte','plate']).map((name,i)=>({name,type:28,count:1,stageFlags:16,binding:i+1}))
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
 async function load(file){let a=new Image();a.src='art/'+file+'.png';await a.decode();return texture(a)}
 const config=await (await fetch('scene.json')).json()
 const {camera:plan,caption,effects}=config
 let prev=plan.initial
 multiPlans=[{initial:prev,segments:plan.segments.map(s=>{
   const segment={...s,shot_type:s.shot,t_start_s:s.start,t_end_s:s.end,hold_s:s.hold,
     uv_start:prev.uv,uv_end:s.uv,z_start:prev.z,z_end:s.z}
   prev=s
   return segment
 })}]
 const [art,field,matte]=await Promise.all([config.art,config.field,config.matte].map(load))
 const mat=effect(await (await fetch('flow.glsl')).text())
 sprite.spriteFrame=frame(art);sprite.customMaterial=mat
 for(const [k,v] of Object.entries({field,matte,plate:matte}))mat.setProperty(k,v)
 const speeds=effects.find(p=>p.preset==='fog').layerSpeeds
 const shader=await (await fetch('weather.glsl')).text()
 const weather=effect(shader.replace('FOG_SPEEDS',speeds.map(v=>v.toFixed(3)).join(',')),true)
 const noise=texture(surface(true))
 const layers=effects.map(p=>{
   const n=node(p.preset,panel),s=n.addComponent(cc.Sprite),m=new cc.Material()
   m.initialize({effectAsset:weather.effectAsset,defines:{USE_TEXTURE:true}})
   s.sizeMode=cc.Sprite.SizeMode.CUSTOM
   s.spriteFrame=frame(field);s.customMaterial=m
   n.getComponent(cc.UITransform).setContentSize(720,1280)
   m.setProperty('field',noise)
   m.setProperty('cam',new cc.Vec4(...p.color.map(v=>v/255),p.echo??p.speed))
   return {n,m,p}
 })
 $('warning').textContent=caption.lines.join('\n')
 let elapsed=0,running=!location.search.includes('review')
 function pose(time,env=time){
   const [x,y,z,,,,,roll]=sequence(0,Math.min(time,plan.total_duration_s))
   const r=roll*Math.PI/180,c=Math.cos(r),b=Math.sin(r),dx=(.5-x)*720*z,dy=(y-.5)*1280*z
   panel.angle=roll;panel.setScale(z,z,1);panel.setPosition(dx*c-dy*b,dy*c+dx*b,0)
   mat.setProperty('params',new cc.Vec4(env,1,0,0))
   for(const {n,m,p} of layers){
     const flash=p.preset==='lightning',t=env-(p.trigger_at??0)
     n.active=!flash||(t>=0&&t<p.duration)
     if(n.active)m.setProperty('params',new cc.Vec4(t,flash?p.delay:p.angle*Math.PI/180,p.factor,flash?p.duration:0))
   }
   const u=Math.max(0,Math.min(1,(time-caption.start)/caption.fade))
   $('warning').style.opacity=u*u*(3-2*u)
 }
 function seek(t,env=t){running=false;elapsed=t;pose(t,env)}
 function replay(){elapsed=0;running=true;pose(0)}
 window.clock=()=>elapsed
 cc.director.on(cc.Director.EVENT_AFTER_UPDATE,()=>{if(running){elapsed+=cc.director.getDeltaTime();pose(elapsed)}})
 Object.assign(window,{play:()=>running=true,pause:()=>running=false,reset:replay})
 pose(0)
 Object.assign(window,{ok:true,seek,replay,stats:()=>elapsed})
}).catch(e=>{window.failure=e.stack;console.error(e.stack)})
