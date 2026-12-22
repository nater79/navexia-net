const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
// Keep the system font stack usable in offline previews.
if(location.protocol.startsWith('http')){
  const fonts = document.createElement('link')
  fonts.rel = 'stylesheet'
  fonts.href = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap'
  document.head.append(fonts)
}
$('#theme').onclick = e => {
  const dark = document.documentElement.classList.toggle('dark')
  e.currentTarget.setAttribute('aria-pressed',dark)
  $('#logo').src = 'assets/navexia-net-logo-'+(dark?'light':'ink')+'.png'
  e.currentTarget.innerHTML = dark ? '☀' : moon
}
const moon = $('#theme').innerHTML
function toggle(id,update){
  const buttons=all(id+' button')
  buttons.forEach((button,index)=>button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
    update(index)
  })
  update(0)
}
let sector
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
  <span class="bezel"><span class="chrome"><span>${domain}</span></span><img alt="${title} concept"></span>
  <span class="enlarge">Enlarge ↗</span>
</button>
<small>Concept Example (Fictional)</small><h3>${title}</h3><p>${description} — Concept Example</p>
<a class="primary" href="./concepts/${slug}/" target="_blank" rel="noopener noreferrer">Open Interactive Concept ↗</a></article>`).join('')+
`<article><small>Navexia LLC / Sourcing</small><h3>Sourcing Capability</h3><p>Request everyday commodities, janitorial and facility consumables, or office and commercial supply fulfillment.</p><button class="quote">Request a Quote ↗</button></article>`
const stages=all('.stage')
toggle('#device',mobile=>{
  $('#gallery').classList.toggle('mobile',Boolean(mobile))
  stages.forEach((stage,i)=>{
    stage.querySelector('img').src='assets/'+examples[i][0]+(mobile?'-mobile':'-desktop')+'.webp?v=5.3'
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
all('.close').forEach(button=>button.onclick=()=>button.parentNode.close())
const drawer=$('#drawer')
all('.quote').forEach(button=>button.onclick=()=>{
  $('select').selectedIndex=button.closest('#gallery')?1:button.closest('#capabilities')?all('#capabilities button').indexOf(button):2
  $('[role=status]').textContent=''
  drawer.showModal()
})
function brief(){
  return ['Quote request — '+sector+' / '+$('select').value,$('input').value,$('textarea').value].join('\n\n')
}
$('#email').href='mailto:navexiateam@gmail.com'
$('#email').onclick=e=>e.currentTarget.href='mailto:navexiateam@gmail.com?subject=Quote%20request&body='+encodeURIComponent(brief())
$('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(brief())
    $('[role=status]').textContent='Brief copied.'
  }catch{prompt('Copy your brief',brief())}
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

// Render fine strands into a texture, then refract them in the fragment shader.
const surface=document.createElement('canvas')
const ctx=surface.getContext('2d')
let canvas=$('canvas'),gl,timeLocation,terrain=false
function fallback(){
  gl=null
  if(canvas!==surface){canvas.replaceWith(surface);canvas=surface;surface.setAttribute('aria-hidden','true')}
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
  canvas.onwebglcontextlost=()=>{fallback();draw(performance.now())}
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
function draw(now){
  const t=reduced.matches?0:now*.00042
  const w=Math.min(2200,Math.round(canvas.clientWidth*1.45)),h=Math.round(canvas.clientHeight*w/canvas.clientWidth)
  if(!w)return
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
}
toggle('#mode',index=>{terrain=!!index;draw(performance.now())})
let last=0
function tick(now){
  if(!reduced.matches&&now-last>40&&canvas.getBoundingClientRect().bottom>0){draw(now);last=now}
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
window.onresize=()=>draw(performance.now())
