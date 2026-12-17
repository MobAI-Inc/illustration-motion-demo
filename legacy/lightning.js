const lightning={"preset": "lightning", "name": "闪电闪光", "source": "Weather Overlays (Unity Asset Store), lightning concept, original GLSL", "renderer": "EffectAsset", "count": 0, "speed": 0, "life": 0, "startSize": 0, "angleVar": 0, "alpha": 0.6, "direction": "down", "color": [189, 218, 255], "trigger_at": 2.3, "bolt": 0.32}
function pulseAt(time){
 const t=time-lightning.trigger_at
 return t<0||t>=.65?0:Math.exp(-9*t)+.44*Math.exp(-32*Math.abs(t-.235))
}
