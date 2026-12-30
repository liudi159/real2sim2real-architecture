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
  $('.lng').hash= index ? links[index].hash : (location.hash==='#fig-1'?'fig-1':'')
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

// Public dependency inspector. The native runner decides reuse separately.
const lang=(zh,en)=>english?en:zh
const step=$('#step')
const stages=Array.from(step.options)
const dependencies=new Map(stages.map(o=>[o.value,o.dataset.parents.split(' ').filter(Boolean)]))
function inspect() {
  const active=step.value
  $('.trace .role').textContent=all('.stage>span')[step.selectedIndex].textContent
  all('#fig-2 .hit').forEach((node,i)=>node.setAttribute('aria-pressed',String(i===step.selectedIndex)))
  const direct=[...dependencies.keys()].filter(k=>dependencies.get(k).includes(active))
  const reached=new Set([active])
  for (const [name,parents] of dependencies) if (parents.some(p=>reached.has(p))) reached.add(name)
  const further=[...reached].filter(k=>k!==active&&!direct.includes(k))
  const list=(sel,names)=>{
    const el=$(sel)
    el.replaceChildren()
    if(!names.length) el.textContent=lang('无','None')
    stages.forEach(o=>{
      if(!names.includes(o.value)) return
      const item=document.createElement('button')
      item.type='button'
      item.textContent=o.textContent
      item.onclick=()=>{
        step.value=o.value
        inspect()
        step.focus({preventScroll:true})
      }
      el.append(item)
    })
  }
  list('#inflow',dependencies.get(active))
  list('#outflow',direct)
  list('#later',further)
}
step.onchange=inspect
inspect()
$('.trace').hidden=false

// Browser-only policy selection example. There is no simulation or execution endpoint.
const experiment=$('#router')
const needs={
  code:['robot_state','calibrated_rgbd','kinematics','reference'],
  agent:['robot_state','calibrated_rgbd','skills','recovery_monitor'],
  ppo:['robot_state','simulator','reward','rollout_budget'],
  act:['robot_state','paired_demos','calibrated_rgbd']
}
function choose(goal,reason,available,inputs){
  const candidates=reason==='recovery'?['agent','code','ppo','act']
    :reason==='contact'||goal==='train'?['ppo','act','code','agent']
    :goal==='execute'&&reason!=='pre_release_drift'?['act','code','agent','ppo']
    :['code','agent','ppo','act']
  const rows=candidates.map(key=>({key,enabled:available.has(key),missing:needs[key].filter(x=>!inputs.has(x))}))
  const selected=rows.find(r=>r.enabled&&!r.missing.length)?.key??null
  return {selected,rows}
}
function preview(){
  const checked=name=>new Set(all('input[name='+name+']:checked',experiment).map(i=>i.value))
  const label=id=>$('input[value="'+id+'"]',experiment).parentNode.textContent
  const {selected,rows}=choose($('#goal').value,$('#reason').value,checked('available'),checked('given'))
  const rank=$('#ranking')
  rank.replaceChildren()
  for(const r of rows){
    const el=document.createElement('li')
    const title=document.createElement('b')
    title.textContent=label(r.key)
    const reason=document.createElement('span')
    reason.textContent=!r.enabled?lang('未启用','Disabled')
      :r.missing.length?lang('缺少','Missing ')+r.missing.map(label).join(lang('、',', '))
      :r.key===selected?lang('优先选中','Selected'):lang('条件齐备，优先级较低','Eligible, lower priority')
    if(r.key===selected) el.className='match'
    el.append(title,reason)
    rank.append(el)
  }
  const out=$('#chosen')
  out.dataset.route=selected||'none'
  out.textContent=selected?lang('路由结果　','Route    ')+label(selected):lang('暂停选择。没有启用且输入完整的策略。','No enabled route meets the input requirements.')
}
experiment.onchange=preview
experiment.onreset=()=>setTimeout(preview,0)
experiment.onsubmit=e=>e.preventDefault()
$('#include').onclick=()=>{
  all('input',experiment).forEach(el=>el.checked=true)
  preview()
}
preview()
experiment.hidden=false


// Clickable regions are expressed in the SVG's own coordinates.
const overview=$('#fig-1 .art')
const matrix=$('#fig-2 .art')
const panel=$('#reading')
const positions=[
  [31,273,140,62],[215,159,144,62],[215,233,144,62],[401,196,158,62],
  [215,323,144,62],[401,323,173,62],[621,323,156,62],[621,196,156,62],
  [215,422,144,62],[621,422,156,62],[827,323,153,62],[412,518,979,73],
  [32,635,258,69],[367,635,275,69],[719,635,281,69],[1077,635,269,69],
  ...Array.from({length:4},(_,i)=>[1034,185+i*74,357,74])
]
const narrow=[
  ...Array.from({length:10},(_,i)=>[12+233*(i%2),140+52*Math.floor(i/2),229,48]),
  [12,479,470,48],[15,810,464,89],
  ...Array.from({length:4},(_,i)=>[12,936+i*50,470,48]),
  ...Array.from({length:4},(_,i)=>[12,578+i*42,470,42])
]
function hit(container,caption,coords,mobile){
  const button=document.createElement('button')
  button.type='button'
  button.setAttribute('aria-label',caption)
  button.className='hit'
  const set=(data,tag,width,height)=>data.forEach((v,i)=>{
    button.style.setProperty('--'+tag+['left','top','w','h'][i],(v/(i%2?height:width))*100+'%')
  })
  set(coords,'',...(container===overview?[1450,783]:[960,734]))
  if(mobile)set(mobile,'m',500,1196)
  container.append(button)
  return button
}
const summaryRows=all('.stage')
const routes=all('#policy tbody tr')
function reveal(i,trigger){
  if(trigger.getAttribute('aria-pressed')==='true'){hideDetails();return}
  all('.hit',overview).forEach(el=>el.setAttribute('aria-pressed',String(el===trigger)))
  const link=$('a',panel)
  const description=$('p',panel)
  if(i<16){
    step.selectedIndex=i
    inspect()
    $('b',panel).textContent=stages[i].textContent
    description.textContent=$('span',summaryRows[i]).textContent
    const related=document.createElement('small')
    const ids=list=>list.map(name=>String(stages.findIndex(o=>o.value===name)+1).padStart(2,'0')).join(' · ')||'—'
    const readers=stages.filter(o=>dependencies.get(o.value).includes(step.value)).map(o=>o.value)
    related.textContent=lang('输入 ','From ')+ids(dependencies.get(step.value))+lang('　/　直接使用者 ','   /   Read by ')+ids(readers)
    description.append(related)
    link.textContent=lang('查看完整依赖 ↓','See dependencies ↓')
    link.href='#step'
  }else{
    const row=routes[i-16]
    $('b',panel).textContent=row.cells[0].textContent
    description.textContent=row.cells[2].textContent+lang('。','. ')+lang('所需输入为 ','Requires ')+row.cells[1].textContent+lang('。','.')
    link.textContent=lang('试用策略选择 ↓','Explore selection ↓')
    link.href='#router'
  }
  panel.hidden=false
  panel.scrollIntoView({block:'nearest'})
}
function hideDetails(){
  const active=$('.hit[aria-pressed=true]',overview)
  panel.hidden=true
  if(active){active.setAttribute('aria-pressed','false');active.focus({preventScroll:true})}
}
positions.forEach((coords,i)=>{
  const label=i<16?stages[i].textContent:routes[i-16].cells[0].textContent
  const button=hit(overview,label,coords,narrow[i])
  button.setAttribute('aria-controls','reading')
  button.setAttribute('aria-pressed','false')
  button.onclick=()=>reveal(i,button)
  if(i>=16)return
  const band=hit(matrix,label,[17,98+36*i,929,36])
  band.setAttribute('aria-controls','step')
  band.onclick=()=>{step.selectedIndex=i;inspect();$('.trace').scrollIntoView({block:'nearest'})}
})
$('button',panel).onclick=hideDetails
$('#fig-1 .use').hidden=false
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!viewer.open&&!panel.hidden && $('#fig-1').contains(document.activeElement))hideDetails()
})
inspect()


// The overview and the execution graph have separate shareable links.
const panels=all('#overview .atlas')
const showFigure=(id,refocus=false)=>{
  panels.forEach((el,i)=>{
    el.hidden=i!==id
    $('.fig-name',el).hidden=true
    $('.views',el).hidden=false
  })
  const active=panels[id]
  if(refocus)$('[aria-pressed=true]',active).focus({preventScroll:true})
  if(current===0)$('.lng').hash=id?'fig-1':''
}
function syncFigure(){
  if(['','#overview','#top','#fig-0','#fig-1'].includes(location.hash)||!$('.views:not([hidden])'))showFigure(location.hash==='#fig-1'?1:0)
}
for(const button of all('button[data-figure]')){
  button.onclick=()=>{
    const id=Number(button.dataset.figure)
    const next=id?'#fig-1':'#overview'
    if(location.hash!==next)history.pushState(null,'',next)
    showFigure(id,true)
  }
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]')
  if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
    if(a.hash==='#fig-1')showFigure(1)
    if(['#top','#overview','#fig-0'].includes(a.hash))showFigure(0)
  }
})
window.addEventListener('hashchange',syncFigure)
syncFigure()
