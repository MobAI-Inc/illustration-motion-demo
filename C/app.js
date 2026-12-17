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
 const flow=await (await fetch('flow.glsl')).text()
 function effect(){
  let base=cc.EffectAsset.get('for2d/builtin-sprite'),ef=new cc.EffectAsset()
  ef.name='nic131-rose'
  ef.techniques=structuredClone(base.techniques);ef.shaders=JSON.parse(JSON.stringify(base.shaders))
  let s=ef.shaders[0],pass=ef.techniques[0].passes[0]
  pass.program=s.name=s.name.replace('for2d/builtin-sprite',ef.name)
  s.hash=1318143;delete pass.defines;delete pass.stateOverrides
  const d=s.descriptors.find(x=>x.rate===1)
  pass.properties={}
  s.blocks=d.blocks=[{name:'Motion',binding:0,stageFlags:16,members:['params','cam'].map(name=>({name,type:16,count:1}))}]
  s.samplerTextures=d.samplerTextures=['field','matte'].map((name,i)=>({name,type:28,count:1,stageFlags:16,binding:i+1}))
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
 const config=await (await fetch('scene.json')).json()

 multiPlans=[config.camera]
 const list=config.particles
 const url=path=>load(path.slice(4,-4))
 const [art,field,matte,front,skin]=await Promise.all([config.flow.art,config.flow.field,config.flow.matte,config.cover,config.guard].map(url))
 sprite.spriteFrame=frame(art);sprite.customMaterial=mat
 mat.setProperty('field',field);mat.setProperty('matte',matte)
 function layer(name){
  const n=node(name,root),s=n.addComponent(cc.Sprite)
  s.sizeMode=cc.Sprite.SizeMode.CUSTOM
  n.getComponent(cc.UITransform).setContentSize(720,1280)
  return s
 }
 const pool=node('Particles',root),cover=layer('NB3'),impact=node('Impact',root),guard=layer('FaceHands')

 cover.spriteFrame=frame(front);guard.spriteFrame=frame(skin)
 window.state=()=>[elapsed,running,sequence(0,Math.min(elapsed,8))]
 let elapsed=0,running=false,systems=[]
 function emit(p,near,count,stampFrame){
  if(!count)return
  const n=node(p.preset,p.preset==='spark_burst'?impact:pool);n.active=false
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
   systems.push({ps,p,count,fired:false})
   return
  }
  cc.director.once(cc.Director.EVENT_AFTER_DRAW,()=>{
  if(!n.isValid||!n.active)return
  ps.resetSystem()
  const steps=Math.ceil(ps.life*32)
  for(let j=0;j<steps;j++){place();ps.lateUpdate(ps.life/steps)}
  })
  systems.push({ps,p,place,rate:ps.emissionRate})
 }
 function pose(){
  const [x,y,z,,,,,,depth]=sequence(0,Math.min(elapsed,8))
  for(const n of [panel,pool,cover.node,impact,guard.node]){
   n.setScale(z,z,1);n.setPosition((.5-x)*720*z,(y-.5)*1280*z,0)
  }
  const gust=.7*Math.sin(elapsed*1.27)+.3*Math.sin(.64*elapsed)
  for(const sys of systems){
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
   place();ps.angle=p.angle+gust*8;ps.emissionRate=rate*(1+.22*gust)
   ps.gravity=new cc.Vec2(gust*(p.preset==='firefly'?14:4),0)
  }

  mat.setProperty('params',new cc.Vec4(elapsed%8,Math.max(.6,1.9-.85*z),depth,0))
  $('time').textContent=elapsed>=8?'镜头停留 · 环境继续':elapsed.toFixed(1)+' / 8 秒'
 }
 function replay(){
  for(const {ps} of systems){ps.node.active=false;ps.node.destroy()}
  systems=[];elapsed=0
  for(const p of list){
   const close=Math.round(p.totalParticles*.34)
   for(const near of [false,true])emit(p,near,near?close:p.totalParticles-close,frame(texture(stamp(p.preset,near))))
  }
  running=true;cc.director.resume();pose()
 }
 window.clock=()=>elapsed
 cc.director.on(cc.Director.EVENT_AFTER_UPDATE,()=>{
  if(running){elapsed+=cc.director.getDeltaTime();pose()}
 })
 window.play=()=>{running=true;cc.director.resume()}
 window.pause=()=>{running=false;cc.director.pause()}
 window.reset=replay
 window.stats=()=>[elapsed,sequence(0,Math.min(elapsed,8)),systems.map(({ps})=>ps.particleCount)]
 replay();window.ok=true
}).catch(e=>{console.error(e.stack);$('time').textContent='加载失败'})
