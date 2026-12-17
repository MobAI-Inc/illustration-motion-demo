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
  ef.name='nic127-flow'
  ef.techniques=structuredClone(base.techniques);ef.shaders=JSON.parse(JSON.stringify(base.shaders))
  let s=ef.shaders[0],pass=ef.techniques[0].passes[0]
  pass.program=s.name=s.name.replace('for2d/builtin-sprite',ef.name)
  s.hash=1278129;delete pass.defines;delete pass.stateOverrides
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
 async function load(file){let a=new Image();a.src='art/'+file+'.png';await a.decode();return texture(a)}
 const mat=effect()
 const veil=new cc.Material();veil.initialize({effectAsset:mat.effectAsset,defines:{USE_TEXTURE:true}})
 let story=2,clock={time:0},elapsed=0,running=false,systems=[],track,loaded=false
 const overlay=node('NB3 occluder',root),fg=overlay.addComponent(cc.Sprite)
 fg.sizeMode=cc.Sprite.SizeMode.CUSTOM
 overlay.getComponent(cc.UITransform).setContentSize(720,1280)
 const cache={}
 function stamp(l){
  if(cache[l])return cache[l]
  const c=document.createElement('canvas');c.width=c.height=128
  const g=c.getContext('2d');g.translate(64,64)
  if(l<3)g.scale([.056,.049,.092][l],1)
  const grad=g.createRadialGradient(0,0,0,0,0,64)
  grad.addColorStop(0,l===3?'#ffdeae':'white');if(l===3)grad.addColorStop(.23,'#ff619c');grad.addColorStop(.48,l===3?'#ed2660a8':'#ffffff80');grad.addColorStop(1,'#ffffff00')
  g.fillStyle=grad;g.fillRect(-64,-64,128,128)
  return cache[l]=frame(texture(c))
 }
 function emitter(l){
  const ember=l===3, [count,v,h,a]=ember?[19,116,16,.7]:rainLayers[l]
  const n=node('Weather'+l,root);n.active=false
  n.setPosition(ember?169:story===2?135:10,ember?156:690,0)
  const ps=n.addComponent(cc.ParticleSystem2D)
  ps.custom=true;ps.spriteFrame=stamp(l);ps.playOnLoad=false
  ps.totalParticles=ember?19:Math.ceil(count*1.45);ps.duration=-1
  ps.life=ember?4:1540/v;ps.lifeVar=ps.life*.13
  ps.posVar=new cc.Vec2(ember?105:510,ember?10:38)
  ps.gravity=new cc.Vec2(0,0);ps.speed=v;ps.speedVar=v*.25
  ps.angle=ember?90:270-lean(story,0);ps.angleVar=ember?3:1.8
  ps.startSize=h;ps.startSizeVar=ember?8:.37*h;ps.endSize=-1
  ps.startSpin=ps.endSpin=ember?0:lean(story,0);ps.startSpinVar=ps.endSpinVar=1
  ps.startColor=ember?new cc.Color(255,255,255,179):new cc.Color(212,231,255,255*a)
  ps.startColorVar=new cc.Color(10,14,0,Math.round(66*a))
  ps.endColor=ember?new cc.Color(255,255,255,0):new cc.Color(193,218,249,Math.round(175*a))
  ps.endColorVar=new cc.Color(0,0,0,0)
  ps.emissionRate=ember?4.85:count/ps.life;n.active=true;ps.resetSystem()
  systems.push({ps,l,rate:ps.emissionRate})
  n.setSiblingIndex((l<3?overlay:pool).getSiblingIndex())
 }
 const pool=node('Particles',root),extra=[]
 const lock=node('FaceHand',root),top=lock.addComponent(cc.Sprite),guard=new cc.Material()
 guard.initialize({effectAsset:mat.effectAsset,defines:{USE_TEXTURE:true}})
 top.sizeMode=cc.Sprite.SizeMode.CUSTOM
 lock.getComponent(cc.UITransform).setContentSize(720,1280)
 function emit(p,near,count,stampFrame){
  if(!count)return
  const n=node(p.preset,pool);n.active=false
  const ps=n.addComponent(cc.ParticleSystem2D)
  const k=p.preset,local=!!p.origins,fall=p.direction.startsWith('down'),rise=p.direction==='up'
  const speed=p.speed*(near?1.26:.83),size=p.startSize*(near?1.56:.82)*(k==="ember"?1.45:k==="ash"?1.6:1)
  ps.custom=true;ps.positionType=cc.ParticleSystem2D.PositionType.GROUPED;ps.spriteFrame=stampFrame;ps.playOnLoad=false
  const burst=k==='spark_burst'
  ps.totalParticles=count;ps.duration=burst?.045:-1
  ps.life=local?(fall?4.6:p.life):Math.max(p.life,(rise||fall)?1550/speed:0)
  ps.lifeVar=.16*ps.life
  ps.posVar=new cc.Vec2(local?5:470,local?6:rise?255:fall?58:680)
  ps.tangentialAccel=ps.tangentialAccelVar=0;ps.gravity=new cc.Vec2(0,0);ps.speed=speed;ps.speedVar=(burst?.64:.26)*speed
  ps.angle=p.angle;ps.angleVar=p.angleVar
  ps.startSize=size;ps.startSizeVar=size*.35
  ps.endSize=k==='smoke'?size*4:burst||['ember','magic'].includes(k)||p.style==='ash'?0:size*.76
  ps.startSpinVar=180;ps.endSpinVar=450
  const alpha=255*p.alpha*(near?1:.78)
  ps.startColor=new cc.Color(...p.color,alpha)
  if(burst){
   ps.startColor=new cc.Color(...p.color,255)
   ps.srcBlendFactor=cc.gfx.BlendFactor.SRC_ALPHA
   ps.dstBlendFactor=cc.gfx.BlendFactor.ONE
  }
  ps.startColorVar=new cc.Color(10,10,12,22)
  ps.endColor=new cc.Color(...p.color,fall&&!local?alpha*.56:0)
  ps.endColorVar=new cc.Color(0,0,0,0)
  ps.emissionRate=burst?0:count/ps.life
  function place(){
   const [x,y]=local?p.origins[Math.floor(Math.random()*p.origins.length)]:[360,fall?-20:rise?1130:640]
   ps.sourcePos=new cc.Vec2(x-360,640-y)
  }
  place();n.active=true;ps.resetSystem()
  if(burst){
   extra.push({ps,p,count,fired:false})
   return
  }
  cc.director.once(cc.Director.EVENT_AFTER_DRAW,()=>{
  if(!n.isValid||!n.active)return
  ps.resetSystem()
  const steps=Math.ceil(ps.life*32)
  for(let j=0;j<steps;j++){place();ps.lateUpdate(ps.life/steps)}
  })
  extra.push({ps,p,place,rate:ps.emissionRate})
 }
 function pose(){
  const wind=.7*Math.sin(elapsed*1.27)+.3*Math.sin(.64*elapsed)
  for(const sys of extra){
   const {ps,p,rate,place}=sys
   if(p.preset==='spark_burst'){
    if(!sys.fired&&elapsed>=p.trigger_at){
     sys.fired=true;ps.resetSystem()
     ps.emissionRate=sys.count*1000
     ps.lateUpdate(.004);ps.emissionRate=0
     ps.gravity=new cc.Vec2(0,-290)
    }
    continue
   }
   place();ps.angle=p.angle+wind*8;ps.emissionRate=rate*(1+.22*wind)
   ps.gravity=new cc.Vec2(wind*(p.preset==='firefly'?14:4),0)
  }

  let [x,y,z,shade,density,movement,rack,roll,depth]=sequence(story,clock.time)
  for(let [k,m] of [mat,veil,guard].entries()){
   const p=[panel,overlay,lock][k]
   const r=roll*Math.PI/180,c=Math.cos(r),b=Math.sin(r),dx=(.5-x)*720*z,dy=(y-.5)*1280*z
   p.angle=roll;p.setScale(z,z,1);p.setPosition(dx*c-dy*b,dy*c+dx*b,0)
   m.setProperty('params',new cc.Vec4(elapsed,movement,story===2?lightning.bolt:depth,story+3*k))
   m.setProperty('cam',new cc.Vec4(x,y,z,story===2?pulseAt(clock.time):rack))
  }
  for(const {ps,l,rate} of systems){
   ps.emissionRate=l===3?rate:rate*density*(1+.22*gust(elapsed))
   if(l===3)ps.startColor=new cc.Color(255,255,255,Math.round(179*density))
   if(l!==3){ps.angle=270-lean(story,elapsed);ps.startSpin=ps.endSpin=lean(story,elapsed)}
  }
  pool.setScale(panel.scale);pool.setPosition(panel.position);pool.angle=panel.angle
  
 }
 function pause(){running=false;cc.director.pause();}
 function play(){if(!loaded)return;running=true;;cc.director.resume()}
 function reset(){
  pause();track?.stop();clock.time=elapsed=0
  for(const sys of extra){sys.fired=false;sys.ps.resetSystem()}
  track=cc.tween(clock).to(8,{time:8},{onUpdate:pose}).start()
  for(const {ps,l} of systems){ps.resetSystem();const steps=l===3?260:60;for(let j=0;j<steps;j++)ps.lateUpdate(l===3?1/60:ps.life/steps)}
  pose()
 }
 async function init(i){
  const [art,field,matte,shield,plate=matte]=await Promise.all([i,i+'-safe-mov',i+'-safe-mask',i+'-lock',...(i===2?[]:[i+'-fill'])].map(load))
  story=i
  sprite.spriteFrame=fg.spriteFrame=top.spriteFrame=frame(art)
  sprite.customMaterial=mat;fg.customMaterial=veil;top.customMaterial=guard
  overlay.active=i!==1
  for(const m of [mat,veil,guard])for(const [k,t] of Object.entries({field,matte,plate:m===guard?shield:plate}))m.setProperty(k,t)
  ;(i===1?[3]:[0,1,2]).forEach(emitter)
  for(const p of extras[i]){
   const n=Math.round(p.totalParticles*.34)
   for(const near of [false,true])emit(p,near,near?n:p.totalParticles-n,frame(texture(window.stamp(p.preset,near))))
  }
  loaded=true
  window.details={plan:multiPlans[i],particles:systems.map(({ps})=>[ps.totalParticles,ps.speed]),extras:extras[i],lightning}
  reset();play()
 }
 cc.director.on(cc.Director.EVENT_AFTER_UPDATE,()=>{if(running){elapsed+=cc.director.getDeltaTime();pose()}})
 Object.assign(window,{play,pause,reset(){reset();play()},clock:()=>clock.time,stats:()=>[elapsed,clock.time],seek(t){
  pause()
  while(elapsed<t){
   const dt=Math.min(1/30,t-elapsed)
   elapsed+=dt;clock.time=Math.min(elapsed,8);pose()
   for(const {ps} of [...systems,...extra])ps.lateUpdate(dt)
  }
 }})
 await init(Number(new URLSearchParams(location.search).get('scene')))
 window.ok=true
}).catch(console.error)
