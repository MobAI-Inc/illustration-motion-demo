// Original canvas stamps, CC0. The cropped flower is separate.
function stamp(k,near=false,cut){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=c.height=128
 g.translate(64,64)
 if(near)g.filter='blur(3px)'
 g.fillStyle=g.strokeStyle='white'
 if(cut){
  let s=110/Math.max(cut.width,cut.height)
  g.drawImage(cut,-cut.width*s/2,-cut.height*s/2,cut.width*s,cut.height*s)
 }else if(k==='smoke'){
  for(let j=0;j<14;j++){
   const x=22*Math.cos(j*2.4),y=16*Math.sin(j*2.4),r=29+11*Math.cos(j)
   const a=g.createRadialGradient(x,y,0,x,y,r)
   a.addColorStop(0,'#ffffff32');a.addColorStop(1,'#ffffff00')
   g.fillStyle=a;g.fillRect(-64,-64,128,128)
  }
 }else if(k==='bubble'){
  g.lineWidth=3;g.beginPath();g.arc(0,0,53,0,7);g.stroke()
  g.lineWidth=7;g.lineCap='round';g.beginPath();g.arc(0,0,43,3.65,4.4);g.stroke()
  g.fillStyle='#ffffff24';g.fill()
 }else if(['petal','leaf','ash'].includes(k)){
  let leaf=k==='leaf'
  g.beginPath();g.moveTo(-48,34)
  g.bezierCurveTo(-53,-22,8,-24,47,-46)
  g.bezierCurveTo(leaf?25:75,14,12,41,-48,34);g.fill()
  g.strokeStyle='#0003';g.lineWidth=4;g.beginPath();g.moveTo(-48,34);g.quadraticCurveTo(-5,8,38,-34);g.stroke()
 }else{
  if(k==='spark_burst')g.scale(.5,1)
  if(k==='ember')g.scale(.58,1)
  let f=g.createRadialGradient(0,0,0,0,0,62)
  f.addColorStop(0,'white');f.addColorStop(k==='snow'?.45:k==='spark_burst'?.3:.17,'#ffffffed')
  f.addColorStop(.65,'#ffffff44');f.addColorStop(1,'#ffffff00')
  g.fillStyle=f;g.fillRect(-64,-64,128,128)
  if(k==='magic'){
   g.fillStyle='white';g.beginPath()
   for(let j=0;j<8;j++){let r=j%2?10:62;g.lineTo(r*Math.cos(j*Math.PI/4),r*Math.sin(j*Math.PI/4))}
   g.fill()
  }
 }
 return c
}
function surface(random){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=random?256:720;c.height=random?256:1280
 if(random){
  const im=g.createImageData(256,256)
  for(let i=0;i<im.data.length;i+=65536)crypto.getRandomValues(im.data.subarray(i,i+65536))
  g.putImageData(im,0,0)
 }else{
  let f=g.createRadialGradient(410,530,0,410,530,820)
  f.addColorStop(0,'#293451');f.addColorStop(1,'#080b16')
  g.fillStyle=f;g.fillRect(0,0,720,1280)
 }
 return c
}
