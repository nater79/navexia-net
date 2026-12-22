const parks=[
 ['Clearwater Commerce Park North',620,'Rail-Served · Advanced Mfg',650,162,1.8,'Two rail sidings serve a divisible manufacturing parcel with a dedicated substation.'],
 ['Riverbend Intermodal Hub',480,'Rail-Served · Logistics',482,365,1.2,'A loop track and separate truck entrance connect the transfer yard to the interstate.'],
 ['Oakridge Tech Campus',320,'Advanced Mfg',770,463,0.9,'Three building pads share a redundant fiber loop and a dedicated utility corridor.']
]
const $=s=>document.querySelector(s)
const canvas=$('canvas'), c=canvas.getContext('2d')
const terrain=document.createElement('canvas')
terrain.width=1800;terrain.height=1170
const ctx=terrain.getContext('2d'), pixels=ctx.createImageData(1800,1170)
const {sin,cos,hypot}=Math
function height(x,y){
 const u=x+y*.6+26*sin(y/52)+12*cos(x/29+y/38),v=y+17*cos(x/52)
 return (sin(u/44)+cos(v/41)+.55*sin(u/23+v/27)+.24*cos(u/14-v/18)+.11*sin(x/8+y/9))*(.28+.72*Math.min(1,Math.abs(x+y*.67-835)/260))+cos((x-y)/160)
}
let above=new Float32Array(1800)
for(let j=0,k=0;j<1170;j++){
 let last=0
 for(let i=0;i<1800;i++){
  const x=i/1.8,y=j/1.8,z=height(x,y),dx=z-last,dy=z-above[i]
  const edge=Math.abs(z*5-Math.round(z*5))/Math.max(.001,5*hypot(dx,dy))
  const light= Math.max(-12,Math.min(38,(dx+dy)*415+z*4)) + (Math.random()-.5)*12 + Math.max(0,1-edge)*39
  pixels.data.set([20+light*.77,46+light,38+light*.87,255],k)
  k+=4;last=above[i]=z
 }
}
ctx.putImageData(pixels,0,0)
function line(d,color,width,dash=[]){
 c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke(new Path2D(d));c.setLineDash([])
}
function fill(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
function draw(){
 const mobile=innerWidth<=800,w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(devicePixelRatio,2)
 canvas.width=w*r;canvas.height=h*r
 const sx=w/(mobile?680:1000),sy=h/650
 c.scale(r*sx,r*sy);if(mobile)c.translate(-295,0)
 c.drawImage(terrain,0,0,1000,650)
 for(let i=-1000;i<2000;i+=72){
  line(`M${i} 0l1150 650M${i} 0l-1150 650`,'#bedac01a',.8)
 }
 const river='M990 -50 C850 115 1015 146 824 223 S879 338 670 392 S715 550 456 597 Q390 600 330 700'
 for(const [width,color] of [[44,'#091713'],[41,'#729184'],[39,'#173639'],[34,'#295354'],[28,'#214a4c'],[20,'#1e4548']])line(river,color,width)
 for(let i=0;i<15;i++){c.save();c.translate(0,i*2-14);line(river,'#8eccc921',.6,[23+i,11+i]);c.restore()}
 for(const d of ['M240 135L800 453L942 372','M305 494L914 148','M524 0L897 213','M754 650L287 380','M341 0L505 96L320 205L985 592']){
 line(d,'#08150f',5);line(d,'#879080',2)}
 const rail='M215 690 Q237 536 373 455 L680 276 Q810 209 807 120 L809 -10'
 for(const d of [rail,'M333 482Q418 426 499 428T754 475','M734 241Q764 213 650 161']){
 line(d,'#0b1613',9);line(d,'#c2bd9d',6,[1.4,5]);line(d,'#bcbaa6',3);line(d,'#16261f',1.5)}
 const road='M107 673 Q133 527 310 424 L617 244 C740 175 664 102 790 32 L895 -25'
 for(const d of ['M536 289c-49 29 -74 -14 -39 -23s36 38 79 38 34 -45 -12 -30','M320 415c54 -31 62 23 28 23s-29 -51 -66 -48 -30 64 38 25']){
 line(d,'#081411',6);line(d,'#ddd7ba',2)}
 line(road,'#091411',16);line(road,'#e5dfc8',10);line(road,'#34423b',7);line(road,'#faf2d5',1.4)
 c.save();c.translate(401,371);c.scale(1, sx/sy)
 const shield='M-17 -16Q-10 -12 0 -17Q10 -12 17 -16Q24 9 0 18Q-24 9 -17 -16'
 fill(shield,'#254053');line(shield,'#eee7cf',1.4);line('M-17 -10H17','#bd714f',5)
 c.fillStyle='white';c.font='bold 16px Arial';c.textAlign='center';c.fillText('84',0,7);c.restore()
 parks.forEach(([name,,tags,x,y],i)=>{
 c.save();c.translate(x,y)
 const polygon=['M-93 4L-4 -48L67 -8L60 25L-12 64Z','M-82 15L17 -44L94 1L-8 59Z','M-86 -7L-9 -53L97 9L21 53Z'][i]
 c.shadowColor='#ffb938';c.shadowBlur=16;fill(polygon,'#dbab4655');line(polygon,'#ffd577',2.5)
 c.shadowBlur=0;c.clip(new Path2D(polygon))
 for(let n=-120;n<120;n+=7)line(`M${n} -60l50 120`,'#ffe49255',1)
 c.transform(1,.56,-1,.56,0,1)
 for(let a=-48;a<45;a+=34)for(let b=-38;b<38;b+=27){
 c.fillStyle='#14231d';c.fillRect(a+4,b+4,27,19);c.fillStyle='#ac9e72';c.fillRect(a,b,27,19);c.strokeStyle='#f5df98';c.lineWidth=1;c.strokeRect(a,b,27,19)}
 c.restore()
 })
 const shade=c.createLinearGradient(0,0,0,650);shade.addColorStop(0,'#09141155');shade.addColorStop(.5,'transparent');shade.addColorStop(1,'#09141199');c.fillStyle=shade;c.fillRect(0,0,1000,650)
 parks.forEach(([name,,,x,y],i)=>{
 const pin=$('#pin'+i)
 pin.style.left=(x-(mobile?295:0))*sx+'px';pin.style.top=y*sy+'px'
 })
}
const specs=p=>p[5]+' MGD water · Dual fiber · 138kV power'
function parcel(i, prefix="card"){
 const path=['M43 124L179 45L315 123L179 202Z','M34 134L201 37L322 107L272 113L297 139L180 207Z','M42 109L162 40L324 133L216 196L124 143L111 151Z'][i]
 return `<svg viewBox="0 0 360 234" aria-label="Parcel plan" role="img"><defs><pattern id="grid${prefix}${i}" width="40" height="23" patternUnits="userSpaceOnUse"><path d="M0 0L40 23M0 23L40 0" stroke="#91b09c" opacity=".22"/></pattern></defs><rect width="360" height="234" fill="#162f27"/><rect width="360" height="234" fill="url(#grid${prefix}${i})"/><path d="M-20 125L220 -14M-20 149L160 253M190 245L390 129" fill="none" stroke="#9baf9c" stroke-width="5"/><path d="${path}" stroke="#edc170" stroke-width="2" fill="#d4a85333"/><g transform="matrix(1 .575 -1 .575 180 121)">${Array.from({length:6+i*3},(_,n)=>`<rect x="${-55+n%3*39}" y="${-47+Math.floor(n/3)*100/(i+2)}" width="30" height="${80/(i+2)}" fill="#8e8866" stroke="#f4d896"/>`).join('')}</g><text x="16" y="25" fill="#edc170" font-family="monospace">CW / 0${i+1}</text></svg>`
}
parks.forEach(([name,acres,type],i)=>{
 $('.atlas').insertAdjacentHTML('beforeend',`<button id="pin${i}" class="pin" data-info="${i}" aria-label="${name}">${['Commerce North','Riverbend','Oakridge'][i]}</button>`)
 $('#cards').insertAdjacentHTML('beforeend',`<article>${parcel(i)}<section><label>${acres} acres · ${type}</label><h3>${name}</h3><p>${specs(parks[i])}</p><button data-info="${i}">View site details <span>↗</span></button></section></article>`)
})
for(const title of ['All Sites','Rail-Served','Logistics','Advanced Mfg']){
 const button=document.createElement('button')
 button.textContent=title;button.setAttribute('aria-pressed',title==='All Sites')
 button.onclick=()=>{
 for(const item of $('#filters').children)item.setAttribute('aria-pressed',item===button)
 Array.from($('#cards').children).forEach((card,i)=>card.style.display=title==='All Sites'||parks[i][2].includes(title)?'':'none')
 }
 $('#filters').append(button)
}
const dialog=$('dialog')
const info={
 work:['Workforce','The regional labor pool includes 48,200 skilled workers. Local training partners support industrial maintenance, precision machining and warehouse operations.'],
 fund:['Incentives','Projects can request a review for equipment tax credits, workforce training grants and utility extension support. Eligibility depends on capital investment, wages and new jobs.'],
 desk:['Request Site Brief','Select a park to download its site brief. This fictional demonstration generates the brief locally and sends no information.']
}
function show(id){
 const p=parks[id]
 const [title,copy]=p?[p[0],p[1]+' certified acres · '+p[2]+'<br>'+p[6]+'<br>'+specs(p)]:info[id]
 $('#content').innerHTML=`<div class="eyebrow">Concept data</div><h2>${title}</h2>${p?parcel(id,"modal"):''}<p>${copy}</p>`
 if(id==='desk'||p){
 const select=document.createElement('select')
 parks.forEach(([name],i)=>select.add(new Option(name,i)))
 if(!p)$('#content').append(select)
 select.value=p?id:"0"
 const link=document.createElement('a')
 link.className='gold';link.textContent='Download site brief ↓'
 select.onchange=()=>{
 const site=parks[select.value]
 link.download=site[0]+'.txt'
 link.href='data:text/plain;charset=utf-8,'+encodeURIComponent(['Clearwater County EDC | Fictional Concept Example by Navexia LLC',site[0],site[1]+' certified acres',site[2],site[6],specs(site),info.work[1],info.fund[1]].join('\n\n'))
 }
 select.onchange();$('#content').append(link)
 }else $('#content').insertAdjacentHTML('beforeend','<button class="gold" data-info="desk">Request Site Brief ↗</button>')
 dialog.showModal()
}
document.onclick=e=>{
 const target=e.target.closest('[data-info]')
 if(target)show(target.dataset.info)
 if(e.target===dialog||e.target===$('#close'))dialog.close()
 const menu=$('#menu')
 menu.setAttribute('aria-expanded',e.target===menu&&menu.getAttribute('aria-expanded')==='false')
}
window.addEventListener('resize',draw)
draw()
