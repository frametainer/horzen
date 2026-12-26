(()=>{
 const canvas=document.getElementById('waves'),ctx=canvas.getContext('2d')
 let w,h,frame,visible=true,previous
 const {sin,cos,exp}=Math
 function draw(t){
  ctx.clearRect(0,0,w,h)
  const light=document.documentElement.classList.contains('light')
  ctx.globalCompositeOperation=light?'source-over':'lighter'
  for(let i=1;i<=210;i++){
   const x=(i*129.17%w),y=(i*221.73%h)
   ctx.fillStyle='rgba(72,162,255,'+Math.abs(x/w-.5)*(.8+.6*sin(t+i))+')'
   ctx.fillRect(x,y,1.5,1.5)
  }
  for(const side of [0,1]){
   ctx.save()
   if(side){ctx.translate(w,0);ctx.scale(-1,1)}
   const width=w*.56, base=h-210, m=w<740 ? .48 : 1
   const grad=ctx.createLinearGradient(0,0,width,0)
   grad.addColorStop(0,side?'#218dc9':'#246dff')
   grad.addColorStop(.24,side?'#28cffa':'#408aff')
   grad.addColorStop(.65,'#165cf643')
   grad.addColorStop(1,'#005aff00')
   ctx.strokeStyle=grad
   const glow=ctx.createRadialGradient(0,base*.68,0,0,base*.68,width*.75)
   glow.addColorStop(0,side?'#007cff29':'#124aff3b');glow.addColorStop(1,'#0033ff00')
   ctx.fillStyle=glow;ctx.fillRect(0,0,width,h)
   for(let j=0;j<62;j++){
    const a=j/61,phase=side*1.7+t*.68
    ctx.beginPath()
    for(let x=0;x<=width;x+=4){
     const u=x/width
     const y=base+25+75*u+m*((a-.5)*240*(1-u)-190*(1-u)+sin(7*u+phase+a*3)*30+cos(u*8-a*4+side)*52-100*exp(-((u-.18-.07*sin(phase))**2)/.018)*sin(a*3.9+side*.6))
     ctx.lineTo(x,y)
     if(j%7===0 && (x+j*4)%124===0 && u<.63){
      ctx.fillStyle=side?'#76faff':'#7cbeff'
      ctx.fillRect(x,y,2,2)
     }
    }
    ctx.lineWidth=j%9===0?1.35:.8
    ctx.globalAlpha=(light ? .45 : 1)*(j%9===0 ? .68 : .16+.15*sin(a*3.14))
    ctx.stroke()
   }
   ctx.restore()
  }
 }
 function refresh(){
  cancelAnimationFrame(frame)
  const paused=!visible||document.hidden
  canvas.style.animationPlayState=paused?'paused':'running'
  if(paused)return
  frame=requestAnimationFrame(()=>{
   const ratio=Math.min(devicePixelRatio,1.5)
   w=canvas.clientWidth;h=canvas.clientHeight
   const state=[w,h,ratio,document.documentElement.classList.contains('light')].join('/')
   if(state===previous)return
   previous=state
   canvas.width=w*ratio;canvas.height=h*ratio;ctx.scale(ratio,ratio)
   draw(1.1)
  })
 }
 new ResizeObserver(refresh).observe(canvas)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(canvas)
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
 document.addEventListener('visibilitychange',refresh)
})()
