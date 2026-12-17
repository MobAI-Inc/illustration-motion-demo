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
