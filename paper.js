const $=(s,el=document)=>el.querySelector(s)
const all=(s,el=document)=>[...el.querySelectorAll(s)]
const english=document.documentElement.lang==='en'

for (const table of all('table')) {
  const names=all('thead th',table).map(h=>h.textContent)
  for (const cell of all('td',table)) cell.dataset.col=names[cell.cellIndex]
}

const menu=$('.menu')
document.addEventListener('click',event=>{
  if (!event.target.closest('.menu summary')) menu.open=false
})
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && menu.open) {
    menu.open=false
    $('summary',menu).focus()
  }
})

const sections=all('main section')
const links=all('aside nav a')
let current=-1
function updateNav() {
  let index=sections.findLastIndex(el=>el.getBoundingClientRect().top < innerHeight*.35)
  if(scrollY+innerHeight>=document.body.scrollHeight-6) index=sections.length-1
  if(current===index || index<0) return
  current=index
  for (const link of links) link.removeAttribute('aria-current')
  links[index].setAttribute('aria-current','location')
  $('.lng').hash= index ? links[index].hash : ''
}
window.addEventListener('scroll',updateNav,{passive:true})
window.addEventListener('resize',updateNav)
updateNav()

const regs=all('.stagebox details')
const expand=$('#all')
function updateLink() {
  const opened=regs.every(el=>el.open)
  expand.textContent=english ? (opened?'Collapse all':'Expand all') : (opened?'全部收起':'全部展开')
}
expand.hidden=false
expand.onclick=()=>{
  const next=regs.some(el=>!el.open)
  regs.forEach(el=>el.open=next)
  updateLink()
}
for(const reg of regs) reg.addEventListener('toggle',updateLink)
let state
window.addEventListener('beforeprint',()=>{
  state=regs.map(r=>r.open)
  regs.forEach(r=>r.open=true)
})
window.addEventListener('afterprint',()=>regs.forEach((r,i)=>r.open=state[i]))

const viewer=$('dialog')
const canvas=$('.canvas')
const image=$('img',canvas)
let scale=1
let drag=null
function resize(zoom=1) {
  if(!viewer.open || !image.naturalWidth) return
  const x=(canvas.scrollLeft+canvas.clientWidth/2)/Math.max(canvas.scrollWidth,1)
  const y=(canvas.scrollTop+canvas.clientHeight/2)/Math.max(canvas.scrollHeight,1)
  const ratio=image.naturalWidth/image.naturalHeight
  scale=Math.max(1,Math.min(5,zoom))
  image.style.width=Math.floor(Math.min(canvas.clientWidth-12,(canvas.clientHeight-12)*ratio)*scale)+'px'
  canvas.scrollLeft=canvas.scrollWidth*x-canvas.clientWidth/2
  canvas.scrollTop=canvas.scrollHeight*y-canvas.clientHeight/2
}
for(const link of all('.zoom,.plate')) link.onclick=e=>{
  if(!viewer.showModal || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  const art=$('.plate',link.closest('figure'))
  $('#viewtitle').textContent=art.dataset.label
  image.alt=$('img',art).alt
  viewer.showModal()
  image.onload=()=>{
    resize(1)
    if(canvas.clientWidth<730) {
      resize(Math.min(3.8,image.naturalWidth/canvas.clientWidth))
      canvas.scrollTo(0,0)
    }
  }
  image.src=art.href
}
viewer.addEventListener('close',()=>{image.removeAttribute('src');image.style.width='';drag=null})
viewer.onclick=e=>{if(e.target===viewer || e.target.closest('[data-close]'))viewer.close()}
all('[data-size]').forEach(button=>button.onclick=()=>{
  const v=button.dataset.size
  resize(v==='0'?1:scale*(v==='+'?1.4:1/1.4))
})
window.addEventListener('resize',()=>resize(scale))
image.draggable=false
image.addEventListener('pointerdown',e=>{
  if (e.pointerType!=='mouse'||e.button!==0) return
  image.setPointerCapture(e.pointerId)
  drag={x:e.clientX+canvas.scrollLeft,y:e.clientY+canvas.scrollTop}
})
image.addEventListener('pointermove',e=>{
  if(drag) canvas.scrollTo(drag.x-e.clientX,drag.y-e.clientY)
})
image.addEventListener('lostpointercapture',()=>{drag=null})
