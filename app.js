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

 cc.director.runSceneImmediate(scene)
 cc.view.resizeWithBrowserSize(false)
 cc.view.setCanvasSize(720,1280)
 cc.view.setDesignResolutionSize(720,1280,cc.ResolutionPolicy.EXACT_FIT)
 camera.orthoHeight=640
 const {ParticleSystem2D,Color,Vec4,Texture2D}=cc
 const glsl=await (await fetch('./shaders/illustration.glsl')).text()
    function buildUnifiedEffect() {
      const base = cc.EffectAsset.get('for2d/builtin-sprite');
      const ef = new cc.EffectAsset();
      ef.name = 'motion-preview';
      ef.techniques = structuredClone(base.techniques);
      ef.shaders = JSON.parse(JSON.stringify(base.shaders));
      const s = ef.shaders[0];
      const pass = ef.techniques[0].passes[0];
      pass.program = s.name = s.name.replace('for2d/builtin-sprite', ef.name);
      s.hash = 1501220;
      delete pass.defines;
      delete pass.stateOverrides;
      const d = s.descriptors.find((x) => x.rate === 1);
      pass.properties = {};
      const uniformNames = ['sceneInfo', 'clockData', 'waterData', 'ambientTint', 'ambientData', 'shiftR', 'shiftG', 'shiftB', 'waveR', 'waveG', 'waveB', 'driftR', 'driftG', 'driftB', 'beamAxis', 'beamShape', 'beamTint', 'rainData', 'rainTint', 'fogData', 'fogTint', 'flashTime', 'flashTint', 'rackFrom', 'rackTo', 'rackInfo'];
      s.blocks = d.blocks = [
        {
          name: 'BgFx',
          binding: 0,
          stageFlags: 16,
          members: uniformNames.map((name) => ({ name, type: 16, count: 1 })),
        },
      ];
      s.defines.push(...['USE_RACK','USE_BACKGROUND'].map(name=>({name,type:'boolean'})));
      const maps = ['fieldMap','matteMap','coverMap','noiseMap'];
      s.samplerTextures = d.samplerTextures = maps.map((name,i)=>({name,type:28,count:1,stageFlags:16,binding:i+1}));
      maps.forEach((name,i)=>pass.properties[name]={type:28,value:i<2?'black':'white'});
      for (const b of s.blocks[0].members) pass.properties[b.name] = { type: 16, value: [0, 0, 0, 0] };

      pass.properties.ambientTint.value = [1,1,1,1];
      const uboDecl3 = 'in vec2 uv0;\nlayout(std140) uniform BgFx {\n' +
        uniformNames.map((n) => '  vec4 ' + n + ';').join('\n') + '\n};';
      const uboDecl1 = 'varying vec2 uv0;\n' +
        uniformNames.map((n) => 'uniform vec4 ' + n + ';').join('\n');

      for (const modern of [true, false]) {
        const src = modern ? s.glsl3 : s.glsl1;
        src.frag =
          'precision highp float;\n' +
          (modern ? uboDecl3 : uboDecl1) +
          '\nuniform sampler2D cc_spriteTexture;\n' +
          maps.map(name=>'uniform sampler2D '+name+';\n').join('') +
          (modern ? glsl.replaceAll('texture2D(', 'texture(') : glsl) +
          (modern
            ? '\nlayout(location=0) out vec4 cc_FragColor; void main() { cc_FragColor = frag(); }'
            : '\nvoid main() { gl_FragColor = frag(); }');
      }
      ef.onLoaded(); return ef;
    }
  function makeStampCanvas(kind) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    if (kind === 'petal') {
      ctx.translate(32, 32);
      ctx.rotate(-0.4);
      const g = ctx.createRadialGradient(-4, -4, 2, 0, 0, 26);
      g.addColorStop(0, 'rgba(255,255,255,0.98)');
      g.addColorStop(0.65, 'rgba(255,220,232,0.82)');
      g.addColorStop(1, 'rgba(255,200,220,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'bubble') {
      const g = ctx.createRadialGradient(24, 22, 2, 32, 32, 28);
      g.addColorStop(0, 'rgba(255,255,255,0.88)');
      g.addColorStop(0.35, 'rgba(200,240,255,0.22)');
      g.addColorStop(0.82, 'rgba(210,245,255,0.68)');
      g.addColorStop(1, 'rgba(210,245,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(32, 32, 28, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'rain_splash') {
      const g = ctx.createLinearGradient(32, 4, 32, 60);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.85)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(29, 4, 6, 56);
    } else if (kind === 'smoke') {
      const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,0.52)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.22)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    } else {
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.36, 'rgba(255,255,255,0.45)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    }
    return c;
  }
    function texFromImg(img) {
      const t = new cc.Texture2D();
      t.image = new cc.ImageAsset(img);
      return t;
    }
    function frameFromTex(t) {
      const f = new cc.SpriteFrame();
      f.texture = t;
      return f;
    }
    const stamps = {
      default: frameFromTex(texFromImg(makeStampCanvas('default'))),
      petal: frameFromTex(texFromImg(makeStampCanvas('petal'))),
      bubble: frameFromTex(texFromImg(makeStampCanvas('bubble'))),
      rain_splash: frameFromTex(texFromImg(makeStampCanvas('rain_splash'))),
      smoke: frameFromTex(texFromImg(makeStampCanvas('smoke'))),
    };
const clamp= (u)=> Math.max(0, Math.min(1, u));
const smooth= (u)=> u * u * (3 - 2 * u);
const curves= {
    creep: (u)=> smooth(u ** 1.45),
    float: (u)=> 0.5 - 0.5 * Math.cos(Math.PI * u),
    settle: (u)=> smooth(1 - (1 - u) ** 2),
    snap: (u)=> 1 - (1 - u) ** 4,
    overshoot: (u)=> 1 + 2.25 * (u - 1) ** 3 + 1.25 * (u - 1) ** 2,
    ramp: (u)=> smooth(u * u),
    burst: (u, length, hit)=> {
        const w= Math.min(0.18, length / 2);
        const center= Math.min(length - w, Math.max(w, hit));
        return smooth(clamp((length * u - center + w) / (2 * w)));
    },
};

// Camera time stops at the end of the last shot. Weather and particles use the live clock.
function sampleCamera(scene, elapsed) {
    const t= Math.min(elapsed, scene.duration);
    const { segments, initial }= scene.camera;
    let i= 0;
    while (i + 1 < segments.length && t >= segments[i].end) ++i;
    const s= segments[i], prev= i ? segments[i - 1] : initial;
    const length= s.end - s.start - (s.hold ?? 0);
    const hit= s.impact ?? s.start + length * 0.5;
    const f= curves[s.curve](clamp((t - s.start) / length), length, hit - s.start);
    const mix= (a, b)=> a + (b - a) * f;
    const [width, height]= scene.size;
    const roll= mix(prev.roll ?? 0, s.roll ?? 0), radians= roll * Math.PI / 180;
    const cos= Math.cos(radians), sin= Math.sin(radians);
    const w= Math.abs(cos) + Math.abs(sin) * height / width;
    const h= Math.abs(cos) + Math.abs(sin) * width / height;
    const zoom= Math.max(w, h, Math.min(2, mix(prev.z, s.z) + 0.004 * Math.sin(1.62 * t)));
    let x= mix(prev.uv[0], s.uv[0]) + 1.6 * Math.sin(1.19 * t) / (width * zoom);
    let y= mix(prev.uv[1], s.uv[1]) + 2 * Math.sin(1.64 * t) / (height * zoom);
    const d= t - hit;
    if ((s.impact != null || s.shot=== 'shake') && d >= 0 && d < 0.4) {
        const amp= Math.exp(-9 * d) * (1 - smooth(d / 0.4));
        x += amp * 6 * Math.sin(56 * d) / (width * zoom);
        y += amp * 4 * Math.sin(73 * d) / (height * zoom);
    }
    let depth= clamp((zoom - 1) / 0.65);
    if (s.shot=== 'parallax' || s.shot=== 'orbit') {
        const arc= Math.sin(Math.PI * clamp(f)) ** 2;
        depth -= arc * 1.2;
        if (s.shot=== 'orbit') y -= arc * 0.012;
    }
    // Clamp in the rotated source frame before converting top-left UV to Cocos coordinates.
    x= Math.max(w / (2 * zoom), Math.min(1 - w / (2 * zoom), x));
    y= Math.max(h / (2 * zoom), Math.min(1 - h / (2 * zoom), y));
    const dx= (0.5 - x) * width * zoom, dy= (y - 0.5) * height * zoom;
    return { x: cos * dx - sin * dy, y: sin * dx + cos * dy, zoom, roll, depth,
        rack: clamp(mix(prev.rack ?? 0, s.rack ?? 0)) };
}
const tau= 2 * Math.PI;

function fillNoise(texture)       {
    const data= new Uint8Array(256 * 256 * 4);
    let seed= 17;
    for (let i= 0; i < data.length; ++i) {
        seed= (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        data[i]= seed >>> 24;
    }
    texture.reset({ width: 256, height: 256, format: Texture2D.PixelFormat.RGBA8888 });
    texture.uploadData(data);
}

function unit([x, y], length= 1) {
    const scale= length / Math.hypot(x, y);
    return [x * scale, y * scale];
}

function bindBackgroundMaterial(material, effect, scene, noise) {
    const { fog, rain, lightning, rays, water, flicker, tint, vignette }= scene.flow.consts;
    material.initialize({ effectAsset: effect, defines: { USE_BACKGROUND: true } });
    if (!material.passes[0]?.getShaderVariant()) throw Error('Background shader unavailable');
    if (noise) material.setProperty('noiseMap', noise);
    const set= vectorSetter(material);
    if (fog?.factor) set('fogData', fog.factor, fog.bandY, fog.bandH, fog.speed);
    if (rain?.factor) set('rainData', rain.factor, rain.slant, 0, 0);
    if (lightning?.factor) set('flashTime', lightning.factor, lightning.period, 0, 0);
    if (rays?.factor) set('beamAxis', rays.factor, rays.originX, rays.slope, 0);
    if (water?.factor) set('waterData', water.factor, water.startX, water.startY, water.speed);
    if (tint) set('ambientTint', ...tint);
    set('ambientData', flicker?.factor ?? 0, vignette ?? 0, ...scene.size);
}

function vectorSetter(material) {
    return (key, x, y, z, w)=> {
        if (![x, y, z, w].every(Number.isFinite)) throw Error('Invalid scene parameter ' + key);
        material.setProperty(key, new Vec4(x, y, z, w));
    };
}

function bindIllustrationMaterial(material, effect, scene,
    mov, mask, cover, noise, foreground) {
    const { displace, advect, rays, rain, fog, lightning, rack }= scene.flow.consts;
    material.initialize({ effectAsset: effect, defines: { USE_RACK: !!rack } });
    if (!material.passes[0]?.getShaderVariant()) throw Error('Illustration shader unavailable');
    material.setProperty('fieldMap', mov);
    material.setProperty('matteMap', mask);
    if (cover) material.setProperty('coverMap', cover);
    if (noise) material.setProperty('noiseMap', noise);
    const set= vectorSetter(material);
    function tint(key, light) {
        const [r, g, b]= light.color;
        set(key, r / 255, g / 255, b / 255, light.factor);
    }
    set('sceneInfo', ...scene.size, foreground ? 1 : 0, scene.flow.parallax ?? 0);
    for (const channel of ['r', 'g', 'b']) {
        const suffix= channel.toUpperCase(), shift= displace?.[channel], drift= advect?.[channel];
        if (shift) {
            set('shift' + suffix, ...unit(shift.direction, shift.amplitude), tau / shift.period, shift.phase ?? 0);
            set('wave' + suffix, shift.wave?.[0] ?? 0, shift.wave?.[1] ?? 0, 0, 0);
        }
        if (drift) {
            set('drift' + suffix, ...unit(drift.direction, drift.amplitude), 1 / drift.period, (drift.phase ?? 0) / tau);
        }
    }
    if (rays) {
        if (rays.width <= 0 || rays.length <= 0) throw Error('Invalid light beam');
        set('beamAxis', ...rays.origin, ...unit(rays.direction));
        set('beamShape', rays.width, rays.length, tau / rays.period, 0);
        tint('beamTint', rays);
    }
    for (const [key, weather] of [['rain', rain], ['fog', fog]]) {
        if (!weather) continue;
        const angle= weather.angle * Math.PI / 180;
        const scale= key=== 'fog' ? fog?.scale ?? 160 : 1;
        if (scale <= 0) throw Error('Invalid fog scale');
        set(key + 'Data', Math.cos(angle), -Math.sin(angle), weather.speed, scale);
        tint(key + 'Tint', weather);
    }
    if (lightning) {
        set('flashTime', lightning.trigger_at, lightning.echoDelay ?? 0, lightning.echoGain ?? 0, lightning.duration ?? 0.68);
        tint('flashTint', lightning);
    }
    if (rack) {
        set('rackFrom', ...rack.from);
        set('rackTo', ...rack.to);
        set('rackInfo', rack.radius, 0, 0, 0);
    }
}
class IllustrationParticles extends ParticleSystem2D {
            paused= false;
            emitter;
            halfWidth= 0;
            halfHeight= 0;
            started= false;
            burstRemaining= 0;

    configure(p, size, near, count, frame)       {
        this.emitter= p;
        this.halfWidth= size[0] / 2;
        this.halfHeight= size[1] / 2;
        this.custom= true;
        this.playOnLoad= false;
        this.positionType= ParticleSystem2D.PositionType.GROUPED;
        this.totalParticles= count;
        this.emissionRate= 0;
        this.life= p.life;
        this.lifeVar= p.life * 0.16;
        // Background emitters already have authored layers, speeds and sizes.
        this.speed= p.speed * (near=== null ? 1 : near ? 1.26 : 0.83);
        this.speedVar= this.speed * (p.preset=== 'spark_burst' ? 0.64 : 0.26);
        this.angle= p.angle;
        this.angleVar= p.angleVar;
        this.gravity.set(0, 0);
        this.tangentialAccel= this.tangentialAccelVar= this.radialAccel= this.radialAccelVar= 0;
        this.startSize= near=== null ? p.startSize : p.startSize * (near ? 1.56 : 0.82) * (p.preset=== 'ember' ? 1.45 : 1);
        if (p.preset=== 'petal') {
            this.startSpinVar= 180;
            this.endSpinVar= 540;
            this.tangentialAccelVar= p.speed * 0.35;
        } else if (p.preset=== 'rain_splash') {
            this.startSpin= this.endSpin= 90 - p.angle;
        }
        this.startSizeVar= this.startSize * 0.35;
        this.endSize= p.preset=== 'smoke' ? this.startSize * 4
            : p.style=== 'ash' || ['magic', 'ember', 'spark_burst'].includes(p.preset) ? 0 : this.startSize * 0.76;
        this.startColor= new Color(...p.color, p.alpha * 255 * (near=== false ? 0.78 : 1));
        this.endColor= new Color(...p.color, 0);
        if (p.origins?.length) this.posVar.set(5, 6);
        else {
            const down= p.direction.startsWith('down');
            const dx= p.direction=== 'right' ? -1 : p.direction=== 'left' ? 1 : 0;
            const dy= down ? 1 : p.direction=== 'up' ? -1 : 0;
            this.sourcePos.set(this.halfWidth * dx, this.halfHeight * dy);
            this.posVar.set(dx ? 0 : this.halfWidth, dy ? 0 : this.halfHeight);
        }
        this.spriteFrame= frame;
    }

    advance(time, paused)       {
        this.paused= paused;
        const p= this.emitter;
        if (paused || this.started || time < (p.trigger_at ?? 0)) return;
        this.started= true;
        if (p.preset=== 'petal') this.aspectRatio= 0.54;
        if (p.preset=== 'rain_splash') this.aspectRatio= 0.32;
        this.resetSystem();
        if (p.preset=== 'spark_burst') {
            this.burstRemaining= 0.045;
            this.emissionRate= this.totalParticles / this.burstRemaining;
        } else this.emissionRate= this.totalParticles / this.life;
    }

    lateUpdate() {}
    step(dt)       {
        if (!this.started || this.paused) return;
        const origins= this.emitter.origins;
        if (origins?.length) {
            const [x, y]= origins[Math.floor(nextRandom() * origins.length)];
            this.sourcePos.set(x - this.halfWidth, this.halfHeight - y);
        }
        super.lateUpdate(dt);
        // Setting the rate to zero keeps the existing burst visible until its particles die.
        if (this.burstRemaining > 0) {
            this.burstRemaining -= dt;
            if (this.burstRemaining <= 0 || this.isFull()) this.emissionRate= 0;
        }
    }
}

 cc._decorator.ccclass('IllustrationParticles')(IllustrationParticles)
 const effect=buildUnifiedEffect(), noise=new Texture2D()
 fillNoise(noise)
  function loadImage(url) {
    if (!url) return Promise.resolve(null);
    const p = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load ' + url));
      img.src = url;
    });
    return p;
  }
  const auxImg = $('aux-img');
  const state = {
    manifest: null,
    bookId: 'ALL',
    typeFilter: 'all',
    search: '',
    filtered: [],
    currentIndex: -1,
    currentItem: null,
    currentScene: null,

    playing: true,
    compareToggle: false,
    holdCompare: false,
    viewMode: 'live', // live | original | mask | mov | cover | json
    elapsed: 0,
    loadToken: 0,
  };

  function isStaticActive() {
    return state.compareToggle || state.holdCompare || state.viewMode === 'original';
  }

  function updateModePill() {
    const compare = isStaticActive() && state.currentItem;
    $('original').classList.toggle('hidden', !compare);
    if(compare) $('original').src = state.currentItem.imageUrl;
    const pill = $('mode-pill');
    if (state.viewMode === 'mask') {
      pill.textContent = '辅助贴图：mask';
      pill.className = 'mode-pill static';
    } else if (state.viewMode === 'mov') {
      pill.textContent = '辅助贴图：mov';
      pill.className = 'mode-pill static';
    } else if (state.viewMode === 'cover') {
      pill.textContent = '辅助贴图：cover_alpha';
      pill.className = 'mode-pill static';
    } else if (isStaticActive()) {
      pill.textContent = '静态原图对比';
      pill.className = 'mode-pill static';
    } else {
      pill.textContent = state.playing ? '实时动态' : '实时动态（已暂停）';
      pill.className = 'mode-pill live';
    }
    $('btn-compare').classList.toggle('active-toggle', state.compareToggle);
    $('btn-play').textContent = state.playing ? '暂停' : '播放';
  }

  function applyViewMode(mode) {
    state.viewMode = mode;
    document.querySelectorAll('#inspector-tabs .tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === mode);
    });
    const item = state.currentItem;
    if (!item) return;

    if (mode === 'mask' && item.maskUrl) {
      auxImg.src = item.maskUrl;
      auxImg.classList.remove('hidden');
    } else if (mode === 'mov' && item.movUrl) {
      auxImg.src = item.movUrl;
      auxImg.classList.remove('hidden');
    } else if (mode === 'cover' && item.coverUrl) {
      auxImg.src = item.coverUrl;
      auxImg.classList.remove('hidden');
    } else {
      auxImg.classList.add('hidden');
    }
    updateModePill();
  }

let ready=false, systems=[], owned=[], surface, materials=[], spawn, seed
const errors=[]
function own(asset){owned.push(asset);return asset}
function clearScene(){
 ready=false
 if(surface){surface.active=false;surface.destroy();surface=null}
 for(const asset of owned.reverse()) asset.destroy()
 owned=[]; systems=[]; materials=[]
 $('caption').textContent=''
}
function mount(scene,art,mask,mov,cover){
 clearScene()
 const bg=state.currentItem.type==='bg'
 const [w,h]=scene.size
 const ratio=art.naturalWidth/art.naturalHeight*1280/720
 const x=bg?Math.max(1,ratio):1,y=bg?Math.max(1,1/ratio):1
 const texture=img=>{
   if(!img)return
   const image=own(new cc.ImageAsset(img)), tex=own(new Texture2D())
   tex.image=image
   return tex
 }
 const frame=own(frameFromTex(texture(art)))
 frame.packable=false
 const maps=[texture(mov),texture(mask),scene.layers?.overlay?texture(cover):undefined]
 surface=node('Artwork',root)
 function draw(n,front){
   const sprite=n.addComponent(cc.Sprite)
   sprite.sizeMode=cc.Sprite.SizeMode.CUSTOM
   sprite.spriteFrame=frame
   n.getComponent(cc.UITransform).setContentSize(720*x,1280*y)
   const mat=own(new cc.Material())
   if(bg){
     bindBackgroundMaterial(mat,effect,scene,noise)
     mat.setProperty('sceneInfo',new Vec4(x,y,0,0))
   }else{
     bindIllustrationMaterial(mat,effect,scene,...maps,noise,front)
     if(front&&!maps[2])mat.setProperty('sceneInfo',new Vec4(w,h,2,scene.flow.parallax??0))
   }
   sprite.customMaterial=mat
   materials.push(mat)
 }
 draw(surface,false)
 const back=node('ParticlesBack',surface), front=bg?node('ParticlesFront',surface):null
 for(const n of [back,front]) if(n)n.setScale(720/w,1280/h,1)
 if(!bg&&scene.particles.length)draw(node('IllustrationCover',surface),true)
 const edges=[]
 function edge(i){
   if(!edges[i]){
     const n=edges[i]=node('Edge',front)
     n.setPosition((i-.5)*w*.88,0)
     n.addComponent(cc.UITransform).setContentSize(w*.12,h)
     n.addComponent(cc.Mask).type=cc.Mask.Type.GRAPHICS_RECT
   }
   return edges[i]
 }
 spawn=()=>{
   for(const ps of systems){ps.node.active=false;ps.node.destroy()}
   systems=[]
   seed=17
   for(const p of scene.particles){
     const rawCount=p.totalParticles ?? p.count ?? 0
     function emit(parent,count,near,area=scene.size){
       if(!count)return
       const n=node(p.preset,parent)
       n.active=false
       const ps=n.addComponent(IllustrationParticles)
       ps.configure(p,area,near,count,stamps[p.preset]||stamps.default)
       systems.push(ps)
       n.active=true
     }
     if(!bg){
       const near=Math.round(rawCount*.34)
       emit(back,rawCount-near,false)
       emit(back,near,true)
     }else if(p.layer==='front'){
       const left=Math.ceil(rawCount/2)
       emit(edge(0),left,null,[w*.12,h])
       emit(edge(1),rawCount-left,null,[w*.12,h])
     }else emit(back,rawCount,null)
   }
 }
}
// Scope the seeded Cocos generator to synchronous particle simulation.
function nextRandom(){ return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296 }
function simulate(time,dt){
 cc.setRandGenerator(nextRandom)
 try{for(const ps of systems){ps.advance(time,false);ps.step(dt)}}
 finally{cc.setRandGenerator(Math.random)}
}
const clock=new Vec4()
function pose(t){
 state.elapsed=t
 const scene=state.currentScene
 clock.set(t,0,0,0)
 if(state.currentItem.type==='illustration'){
   const p=sampleCamera(scene,t)
   surface.setPosition(p.x*720/scene.size[0],p.y*1280/scene.size[1],0)
   surface.setScale(p.zoom,p.zoom,1)
   surface.angle=p.roll
   clock.set(t,scene.flow.movement*(1-clamp((p.zoom-1.12)/.37)*.1),p.depth,p.rack)
 }
 for(const mat of materials)mat.setProperty('clockData',clock)
 const c=scene.caption
 $('caption').textContent=c && t>=(c.start??0)&&t<(c.end??Infinity)?c.text??String(c):''
 $('time-readout').textContent='t = '+t.toFixed(1)+'s'
}
function renderAt(t){
 if(!Number.isFinite(t)||t<0)throw Error('Invalid seek time')
 spawn()
 for(let i=0;i<Math.ceil(t*60);i++){
   const time=Math.min((i+1)/60,t)
   simulate(time,time-i/60)
 }
 pose(t)
 return new Promise(resolve=>cc.director.once(cc.Director.EVENT_AFTER_DRAW,resolve))
}
cc.director.on(cc.Director.EVENT_BEFORE_UPDATE,()=>{
 if(!ready||!state.playing)return
 const dt=Math.min(.1,cc.director.getDeltaTime())
 simulate(state.elapsed+dt,dt)
 pose(state.elapsed+dt)
})
function pause(){state.playing=false;updateModePill()}
function play(){state.playing=true;updateModePill()}
window.__preview={
 get ready(){return ready},
 async selectItem(id){
   if(!state.manifest.books.some(b=>b.items.some(i=>i.id===id)))throw Error('Unknown item '+id)
   state.bookId=$('book-select').value='ALL'
   state.search=$('search-input').value=''
   state.typeFilter='all'
   document.querySelectorAll('#type-filters .pill').forEach(b=>b.classList.toggle('active',b.dataset.type==='all'))
   applyViewMode('live');state.compareToggle=false
   await rebuildList(id)
 },
 seek(t){if(!ready)throw Error('Scene unavailable');pause();return renderAt(t)},pause,play,
 getState(){return {ready,engine:'cocos-4.0',itemId:state.currentItem?.id,type:state.currentItem?.type,t:state.elapsed,
 particleSystems:systems.length,activeParticles:systems.reduce((n,p)=>n+p.particleCount,0),errors:[...errors]}}
}
  function rebuildList(id, time=0) {
    const books = state.manifest.books;
    const q = state.search.trim().toLowerCase();
    const out = [];
    for (const b of books) {
      if (state.bookId !== 'ALL' && b.id !== state.bookId) continue;
      for (const item of b.items) {
        if (state.typeFilter !== 'all' && item.type !== state.typeFilter) continue;
        if (q && !item.name.toLowerCase().includes(q) && !b.title.toLowerCase().includes(q)) continue;
        out.push({ ...item, bookTitle: b.title });
      }
    }
    state.filtered = out;
    $('list-meta').textContent = `当前匹配：${out.length} 张`;

    const listEl = $('item-list');
    listEl.innerHTML = '';
    const frag = document.createDocumentFragment();
    out.forEach((item, idx) => {
      const div = document.createElement('div');
      div.className = 'item-row';
      div.dataset.idx = String(idx);
      const tag = document.createElement('span');
      tag.className = 'tag ' + (item.type === 'illustration' ? 'ill' : 'bg');
      tag.textContent = item.type === 'illustration' ? '插画' : '背景';
      const name = document.createElement('span');
      name.className = 'row-name';
      name.textContent = item.name;
      name.title = item.bookTitle + ' / ' + item.name;
      div.append(tag, name);
      div.addEventListener('click', () => selectIndex(idx));
      frag.appendChild(div);
    });
    listEl.appendChild(frag);

    if (out.length > 0) {
      const index = id ? out.findIndex(i=>i.id===id) : 0;
      if(index<0) throw Error('Unknown item '+id);
      return selectIndex(index,time);
    } else {
      ++state.loadToken;
      clearScene();
      $('loading-overlay').classList.add('hidden');
      state.currentIndex = -1;
      state.currentItem = null;
      $('item-counter').textContent = '0 / 0';
    }
  }

  async function selectIndex(idx,startTime=0) {
    if (idx < 0 || idx >= state.filtered.length) return;
    ready=false;
    state.currentIndex = idx;
    const item = state.filtered[idx];
    state.currentItem = item;
    const token = ++state.loadToken;

    // Highlight sidebar item
    const prevActive = document.querySelector('.item-row.active');
    if (prevActive) prevActive.classList.remove('active');
    const row = document.querySelector(`.item-row[data-idx="${idx}"]`);
    if (row) {
      row.classList.add('active');
      row.scrollIntoView({ block: 'nearest' });
    }

    // Header UI
    const typeBadge = $('type-badge');
    typeBadge.textContent = item.type === 'illustration' ? '动态插画' : '动态背景';
    typeBadge.className = 'badge ' + (item.type === 'illustration' ? 'ill' : 'bg');
    $('book-title').textContent = item.bookTitle;
    $('item-name').textContent = item.name;
    $('item-counter').textContent = `${idx + 1} / ${state.filtered.length}`;
    $('cover-badge').classList.toggle('hidden', !item.coverUrl);

    // Inspector tab visibility
    const hasIllAux = item.type === 'illustration';
    document.querySelector('[data-view="mask"]').classList.toggle('hidden', !hasIllAux || !item.maskUrl);
    document.querySelector('[data-view="mov"]').classList.toggle('hidden', !hasIllAux || !item.movUrl);
    document.querySelector('[data-view="cover"]').classList.toggle('hidden', !item.coverUrl);

    if (
      (state.viewMode === 'mask' && !item.maskUrl) ||
      (state.viewMode === 'mov' && !item.movUrl) ||
      (state.viewMode === 'cover' && !item.coverUrl)
    ) {
      applyViewMode('live');
    } else {
      applyViewMode(state.viewMode);
    }

    $('loading-overlay').classList.remove('hidden');

    try {
      const [sceneResp, artImg, maskImg, movImg, coverImg] = await Promise.all([
        fetch(item.sceneUrl).then((r) => {
          if (!r.ok) throw new Error('scene.json HTTP ' + r.status);
          return r.json();
        }),
        loadImage(item.imageUrl),
        item.maskUrl ? loadImage(item.maskUrl) : Promise.resolve(null),
        item.movUrl ? loadImage(item.movUrl) : Promise.resolve(null),
        item.coverUrl ? loadImage(item.coverUrl) : Promise.resolve(null),
      ]);

      if (token !== state.loadToken) return;

      state.currentScene = sceneResp;
      state.elapsed = 0;
      $('json-view').textContent = JSON.stringify(sceneResp, null, 2);
      mount(sceneResp, artImg, maskImg, movImg, coverImg);
      await renderAt(startTime);
      if(token === state.loadToken) ready = true;
      updateModePill();
    } catch (err) {
      if(token!==state.loadToken)return;
      errors.push(err.message);
      console.error('Load item error:', err);
      $('json-view').textContent = '加载失败：' + err.message;
    } finally {
      if (token === state.loadToken) {
        $('loading-overlay').classList.add('hidden');
      }
    }
  }
  // ---------- Wire Events ----------
  $('book-select').addEventListener('change', (e) => {
    state.bookId = e.target.value;
    rebuildList();
  });

  document.querySelectorAll('#type-filters .pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#type-filters .pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.typeFilter = btn.dataset.type;
      rebuildList();
    });
  });

  $('search-input').addEventListener('input', (e) => {
    state.search = e.target.value;
    rebuildList();
  });

  $('btn-prev').addEventListener('click', () => {
    if (state.currentIndex > 0) selectIndex(state.currentIndex - 1);
  });
  $('btn-next').addEventListener('click', () => {
    if (state.currentIndex < state.filtered.length - 1) selectIndex(state.currentIndex + 1);
  });
  $('btn-play').addEventListener('click', () => {
    state.playing = !state.playing;
    updateModePill();
  });
  $('btn-replay').addEventListener('click', () => {
    state.elapsed = 0;
    if (ready) renderAt(0);
    state.playing = true;
    updateModePill();
  });
  $('btn-compare').addEventListener('click', () => {
    state.compareToggle = !state.compareToggle;
    updateModePill();
  });
  let isImmersive = false;
  const setImmersive = (on) => {
    isImmersive = !!on;
    document.body.classList.toggle('immersive-fs', isImmersive);
    $('btn-fullscreen').textContent = isImmersive ? '⛶ 退出全屏' : '⛶ 全屏';
  };
  const toggleFullscreen = () => setImmersive(!isImmersive);
  $('btn-fullscreen').addEventListener('click', toggleFullscreen);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isImmersive) {
      e.preventDefault();
      setImmersive(false);
    }
  });

  $('btn-inspector').addEventListener('click', () => {
    $('inspector').classList.toggle('hidden');
  });

  document.querySelectorAll('#inspector-tabs .tab').forEach((btn) => {
    btn.addEventListener('click', () => applyViewMode(btn.dataset.view));
  });

  const stageWrap = $('stage-wrap');
  stageWrap.addEventListener('pointerdown', () => {
    state.holdCompare = true;
    updateModePill();
  });
  const endHold = () => {
    if (state.holdCompare) {
      state.holdCompare = false;
      updateModePill();
    }
  };
  window.addEventListener('pointerup', endHold);
  window.addEventListener('pointercancel', endHold);

  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (state.currentIndex > 0) selectIndex(state.currentIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (state.currentIndex < state.filtered.length - 1) selectIndex(state.currentIndex + 1);
    } else if (e.key === ' ') {
      e.preventDefault();
      state.playing = !state.playing;
      updateModePill();
    } else if (e.key === 'c' || e.key === 'C') {
      state.compareToggle = !state.compareToggle;
      updateModePill();
    } else if (e.key === 'f' || e.key === 'F') {
      toggleFullscreen();
    } else if (e.key === 'r' || e.key === 'R') {
      state.elapsed = 0;
      if (ready) renderAt(0);
    }
  });

  // ---------- Init ----------
  async function init() {
    const resp = await fetch('./manifest.json');
    const manifest = await resp.json();
    state.manifest = manifest;
    const s = manifest.summary;
    $('summary').textContent = `${s.books} 部作品 · ${s.illustrations} 动态插画 · ${s.backgrounds} 动态背景`;

    const sel = $('book-select');
    const allOpt = document.createElement('option');
    allOpt.value = 'ALL';
    allOpt.textContent = `全部作品（${s.books} 部 · 共 ${s.total} 张）`;
    sel.appendChild(allOpt);

    const batches = ['主推四部', '示例剧', '后续六部'];
    for (const batch of batches) {
      const groupBooks = manifest.books.filter((b) => b.batch === batch);
      if (!groupBooks.length) continue;
      const og = document.createElement('optgroup');
      og.label = batch;
      for (const b of groupBooks) {
        const opt = document.createElement('option');
        opt.value = b.id;
        opt.textContent = `${b.title}（插画 ${b.illustrationCount} / 背景 ${b.bgCount}）`;
        og.appendChild(opt);
      }
      sel.appendChild(og);
    }

 const params=new URLSearchParams(location.search)
 state.playing=params.get('pause')!=='1'
 await rebuildList(params.get('item'),Number(params.get('t')))
 window.__MOTION_PREVIEW_READY__=ready
 }
 await init()
}).catch(err=>{console.error(err.stack);$('summary').textContent=err.message})
