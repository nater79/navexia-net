const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
$('#theme').onclick = e => {
  const dark = document.documentElement.classList.toggle('dark')
  try { localStorage.setItem('navexia-theme', dark ? 'dark' : 'light') } catch {}
  e.currentTarget.setAttribute('aria-pressed',dark)
  $('#logo').src = '/assets/navexia-net-logo-'+(dark?'light':'ink')+'.png'
  e.currentTarget.innerHTML = dark ? '☀' : moon
}
const moon = $('#theme').innerHTML
try { if (localStorage.getItem('navexia-theme') === 'dark') $('#theme').click() } catch {}
function toggle(id,update){
  const buttons=all(id+' button')
  buttons.forEach((button,index)=>button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
    update(index)
  })
  update(0)
}
let sector
if ($('#gallery')) {
toggle('#sector',privateSector=>{
  sector=privateSector?'Private Sector':'Public Sector'
  const [services,sourcing]=all('#capabilities p')
  services.textContent=privateSector?'Connect customer portals to internal workflows. Start with a discovery call to define a project scope and budget.':'Improve access to public information and simplify agency workflows. Share your statement of work for a scoped proposal.'
  sourcing.textContent=privateSector?'Keep offices and facilities supplied. Send a recurring order list to review quantities and delivery schedules.':'Match supplies to agency specifications. Send an RFQ with line items, delivery locations, and purchasing requirements.'
})
const examples=[
  ['veridian-falls','City of Veridian Falls','Municipal Web Platform','veridianfalls.example'],
  ['valemont-edc','Valemont County EDC','Economic Development Portal','valemontedc.example'],
  ['cinderbrook-library','Cinderbrook Regional Library','Public Library System','cinderbrooklibrary.example']
]
$('#gallery').innerHTML=examples.map(([slug,title,description,domain])=>`
<article><button class="stage" aria-label="Enlarge ${title}">
  <span class="bezel"><span class="chrome"><span>${domain}</span></span><img loading="lazy" decoding="async" alt="${title} concept"></span>
  <span class="enlarge">Enlarge ↗</span>
</button>
<small>Concept Example (Fictional)</small><h3>${title}</h3><p>${description} — Concept Example</p>
<a class="primary" href="/concepts/${slug}/" target="_blank" rel="noopener noreferrer">Open Interactive Concept ↗</a></article>`).join('')+
`<article><small>Navexia LLC / Sourcing</small><h3>Sourcing Capability</h3><p>Request everyday commodities, janitorial and facility consumables, or office and commercial supply fulfillment.</p><button class="quote">Request a Quote ↗</button></article>`
const stages=all('.stage')
toggle('#device',mobile=>{
  $('#gallery').classList.toggle('mobile',Boolean(mobile))
  stages.forEach((stage,i)=>{
    const img=stage.querySelector('img')
    img.width=mobile?780:1920
    img.height=mobile?1688:1200
    img.src='/assets/'+examples[i][0]+(mobile?'-mobile':'-desktop')+'.webp?v=5.3'
  })
})
stages.forEach(stage=>{
  stage.onclick=()=>{
    const img=stage.querySelector('img')
    $('#lightbox img').src=img.src
    $('#lightbox img').alt=img.alt
    $('#lightbox a').href=stage.parentNode.querySelector('a').href
    $('#lightbox').showModal()
  }
})
}
all('.close').forEach(button=>button.onclick=()=>button.parentNode.close())
const menu = $('#menu')
function setMenu(open) {
  menu.setAttribute('aria-expanded', open)
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menu.focus()
  }
})
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
all('[data-print]').forEach(button => button.onclick = () => window.print())

const drawer = $('#drawer')
const quote = $('#drawer form')
all('.quote').forEach(button => button.onclick = () => {
  quote.dataset.started = Date.now()
  quote.dataset.source = 'drawer / ' + button.textContent + (sector ? ' / ' + sector : '')
  quote.elements.division.selectedIndex = button.closest('#gallery') ? 1 :
    button.closest('#capabilities') ? all('#capabilities .quote').indexOf(button) : 2
  drawer.showModal()
})

const campaign = new URLSearchParams(location.search)
for (const form of all('form.lead')) {
  form.dataset.started = Date.now()
  const status = form.querySelector('[role=status]')
  const fallback = form.querySelector('.actions')
  const submit = form.querySelector('.primary')
  form.onsubmit = async event => {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(form))
    if (fields.website_url || !fields.consent || submit.disabled) return
    if (!fields.name.trim() || !fields.message.trim()) {
      status.textContent = 'Enter your name and a message.'
      return
    }
    if (form.dataset.summary) fields.assessment_summary = form.dataset.summary
    const payload = {
      ...fields, consent: true, _startedAt: Number(form.dataset.started),
      source_page: location.pathname, cta_source: form.dataset.source,
      referrer: document.referrer,
      utm_source: campaign.get('utm_source') || '',
      utm_medium: campaign.get('utm_medium') || '',
      utm_campaign: campaign.get('utm_campaign') || ''
    }
    fallback.hidden = true
    submit.disabled = true
    status.textContent = 'Sending…'
    try {
      const response = await fetch('https://navexia-lead-intake.itsgrace.workers.dev/api/leads', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify(payload), signal: AbortSignal.timeout(15000)
      })
      const result = await response.json()
      if (!response.ok || result.error || !result.id) throw Error()
      status.textContent = 'Request received. Reference ' + result.id
      form.reset()
      form.dataset.started = Date.now()
    } catch {
      status.textContent = 'Delivery could not be confirmed. Email or copy your request below.'
      const brief = Object.entries(fields).filter(([,value]) => value)
        .map(([key,value]) => key + ': ' + value).join('\n')
      fallback.querySelector('a').href = 'mailto:navexiateam@gmail.com?subject=Navexia%20request&body=' + encodeURIComponent(brief)
      fallback.querySelector('button').onclick = async () => {
        try {
          await navigator.clipboard.writeText(brief)
          status.textContent = 'Brief copied. Send it to navexiateam@gmail.com.'
        } catch { window.prompt('Copy your brief', brief) }
      }
      fallback.hidden = false
    } finally {
      submit.disabled = false
    }
  }
}
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('visible');observer.unobserve(target)}
}))
all('article').forEach((card,i)=>{
  card.style.setProperty('--delay',i%4*50+'ms')
  observer.observe(card)
  card.onpointermove=e=>{
    if(reduced.matches)return
    const box=card.getBoundingClientRect()
    card.style.setProperty('--x',e.clientX-box.left+'px')
    card.style.setProperty('--y',e.clientY-box.top+'px')
  }
})

if ($('canvas')) {
// Shared by the worker and the main-thread fallback.
function createRenderer(canvas,surface,invalidate){
const ctx=surface.getContext('2d')
let gl,timeLocation
function fallback(){
  gl=null
}
function setup(){
  gl=canvas.getContext('webgl',{alpha:false,antialias:false})
  if(!gl || /swiftshader|llvmpipe/i.test(gl.getExtension('WEBGL_debug_renderer_info')?gl.getParameter(37446):''))return fallback()
  const program=gl.createProgram()
  function shader(type,source){
    const s=gl.createShader(type)
    gl.shaderSource(s,source)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program,s)
  }
  shader(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 uv; void main(){uv=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0.,1.);}')
  shader(gl.FRAGMENT_SHADER,`precision highp float;
  varying vec2 uv;
  uniform sampler2D field;
  uniform float t;
  void main(){
    vec2 q=uv;
    q.y+=.024*sin(10.*q.x+t+sin(8.*q.y+t))+.008*cos(18.*q.x-2.*t);
    vec3 c=texture2D(field,q).rgb;
    c+=.08*c.gbr*sin(17.*q.y+t+4.*q.x);
    gl_FragColor=vec4(c,1.);
  }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return fallback()
  gl.useProgram(program)
  timeLocation=gl.getUniformLocation(program,'t')
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const pos=gl.getAttribLocation(program,'p')
  gl.enableVertexAttribArray(pos)
  gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  canvas.addEventListener('webglcontextlost',()=>{fallback();invalidate()})
}
try{setup()}catch{fallback()}
function waves(t){
  ctx.globalCompositeOperation='lighter'
  function ribbon(y,a,b,end,color,count,weight){
    const grad=ctx.createLinearGradient(300,0,1280,0)
    grad.addColorStop(0,'transparent')
    grad.addColorStop(.54,color[0])
    grad.addColorStop(.78,color[1])
    grad.addColorStop(1,color[2])
    ctx.strokeStyle=grad
    for(let i=0;i<count;i++){
      const f=i/count,s=Math.sin(t+f*3),d=Math.cos(t*.7+f*4)
      ctx.beginPath()
      ctx.moveTo(-50,y+f*150)
      ctx.bezierCurveTo(320,y-300+s*90,510,a+f*300,760,b+f*130+s*55)
      ctx.bezierCurveTo(995,2*b-a+f*(-30)+s*110,1080,end+f*600+d*100,1440,end+f*180)
      ctx.lineWidth=i%11===0?1.4:.72
      ctx.globalAlpha=weight*(.12+.88*(1-f)**3)*(.75+.25*Math.cos(i*1.7))
      ctx.stroke()
    }
  }
  ribbon(350,720,390,-140,['#067bb0','#00caaa','#087eb5'],320,.34)
  ribbon(400,680,450,45,['#0655b9','#14dab9','#19bbc4'],360,.58)
  ribbon(470,610,456,135,['#075780','#ffac55','#ffdb99'],80,.68)
  ribbon(530,800,550,235,['#0a4396','#008dba','#02bd88'],300,.6)
  ctx.globalAlpha=1
  ctx.globalCompositeOperation='source-over'
}
function grid(t){
  ctx.lineWidth=.85
  const c=Math.cos(t*.3),s=Math.sin(t*.3)
  for(let j=0;j<=80;j++){
    ctx.beginPath()
    for(let i=0;i<=120;i++){
      const x=i/12-5,z=j/12-4
      const height=(x,z)=>80*Math.sin(x*c-z*s+t)*Math.cos(x*s+z*c)+110*Math.exp(-x*x-z*z)
      const point=(x,z)=>[940+x*(150+z*15),380+z*85-height(x,z)]
      ctx.lineTo(...point(x,z))
      if(j<80){ctx.lineTo(...point(x,z+1/12));ctx.moveTo(...point(x,z))}
    }
    ctx.strokeStyle=j%10?'#4cdcca88':'#ffca86'
    ctx.stroke()
  }
}
return function draw({t,w,h,terrain}){
  if(surface.width!==w||surface.height!==h){
    surface.width=w;surface.height=h
    if(gl){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
  }
  ctx.setTransform(w/1300,0,0,h/600,0,0)
  const bg=ctx.createRadialGradient(1080,310,0,1080,310,650)
  bg.addColorStop(0,'#07565e');bg.addColorStop(.55,'#042e43');bg.addColorStop(1,'#031426')
  ctx.fillStyle=bg;ctx.fillRect(0,0,1300,600)
  if(w<h)ctx.setTransform(w/840,0,0,h/740,-w*.52,h*.29)
  if(terrain)grid(t);else waves(t)
  if(gl){
    gl.uniform1f(timeLocation,t)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface)
    gl.drawArrays(gl.TRIANGLES,0,3)
    if(gl.getError())fallback()
  }
  return gl?canvas:surface
}
}
function renderWorker(){
  const draw=createRenderer(new OffscreenCanvas(1,1),new OffscreenCanvas(1,1),
    ()=>postMessage(null))
  self.onmessage=({data})=>{
    const bitmap=draw(data).transferToImageBitmap()
    postMessage(bitmap,[bitmap])
  }
}

const canvas=$('canvas')
let worker,draw,output,frame,terrain,last=-Infinity
let started=false,visible=false,busy=false,dirty=true
function schedule(){
  if(started&&visible&&!document.hidden&&!busy&&!frame&&(dirty||!reduced.matches))
    frame=requestAnimationFrame(tick)
}
function invalidate(){
  dirty=true
  schedule()
}
function useMainThread(){
  worker?.terminate()
  worker=null
  busy=false
  draw=createRenderer(document.createElement('canvas'),document.createElement('canvas'),invalidate)
  invalidate()
}
function init(){
  output=canvas.getContext('2d')
  if(!window.Worker||!window.OffscreenCanvas)return useMainThread()
  const source=createRenderer.toString()+'\n('+renderWorker.toString()+')()'
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
  try{
    worker=new Worker(url)
    worker.onerror=worker.onmessageerror=useMainThread
    worker.onmessage=({data})=>{
      if(!data)return invalidate()
      busy=false
      try{
        if(!dirty)present(data)
      }catch{useMainThread()}
      finally{data.close()}
      schedule()
    }
  }catch{useMainThread()}
  finally{URL.revokeObjectURL(url)}
}
function present(image){
  if(canvas.width!==image.width)canvas.width=image.width
  if(canvas.height!==image.height)canvas.height=image.height
  output.drawImage(image,0,0)
}
function tick(now){
  frame=null
  if(!visible||document.hidden)return
  if(!dirty&&now-last<=40)return schedule()
  const w=Math.min(2200,Math.round(canvas.clientWidth*1.45))
  const h=Math.round(canvas.clientHeight*w/canvas.clientWidth)
  if(!w||!h)return
  if(!output){init();if(draw)return}
  dirty=false
  last=now
  const params={w,h,terrain,t:reduced.matches?0:now*.00042}
  if(worker){
    busy=true
    try{worker.postMessage(params)}catch{useMainThread()}
  }else{
    present(draw(params))
    schedule()
  }
}
toggle('#mode',index=>{terrain=!!index;invalidate()})
reduced.addEventListener('change',invalidate)
window.addEventListener('resize',invalidate)
document.addEventListener('visibilitychange',schedule)
if(window.IntersectionObserver){
  new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting
    schedule()
  }).observe(canvas)
}else visible=true
function start(){
  requestAnimationFrame(()=>{
    started=true
    schedule()
  })
}
if(document.readyState==='complete')start()
else window.addEventListener('load',start,{once:true})
}
