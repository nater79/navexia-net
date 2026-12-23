const $=s=>document.querySelector(s)
const paths={
 arrow:'M3 12h18m-7-7 7 7-7 7',up:'M5 19 19 5M5 5h14v14',
 bell:'M3 17h18l-2-4V9a7 7 0 0 0-14 0v4zm7 3q2 3 4 0',
 menu:'M2 6h20M2 12h20M2 18h20',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6',
 water:'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13ZM8 15q0 3 3 4',
 permit:'M14 21H4V2h11l4 4v4m-5-8v5h5M8 10h6m-6 4h3m2 7 1-4 6-6 3 3-6 6z',
 hall:'M2 8l10-6 10 6H2zm3 3v7m5-7v7m4-7v7m5-7v7M3 19h18M1 22h22',
 parks:'M9 2 3 11h3l-5 7h16l-5-7h3zM9 18v4m8-15 5 7h-3l4 5h-4m-2 0v3'
}
const icon=k=>`<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
document.querySelectorAll('i').forEach(i=>i.outerHTML=icon(i.dataset.icon))
const info={
 'City alerts':'River Road lane closure · January 5–8\nWater crews will close the eastbound lane between Pine and Mill streets from 9 AM to 3 PM. Follow the marked detour via Oak Avenue.',
 'Contact City Hall':'100 Civic Plaza, Veridian Falls\nMonday–Friday · 8:00 AM – 5:00 PM\nMain desk · (555) 010-0100',
 'Pay Water & Utility':'Utility billing accepts water and sewer payments at City Hall, counter 2. Bring your account number and service address. After hours, use the payment drop box at the north entrance.\nBilling desk · (555) 010-0110',
 'Building Permits':'Bring a site plan, project description and estimated construction cost to Development Services on the second floor of City Hall. Permit intake closes at 4 PM on weekdays.',
 'City Council & Agendas':'Council meets in Council Chambers at 100 Civic Plaza. Select a session under Upcoming Meetings to read its agenda. Public comment sign-up opens 30 minutes before each session.',
 'Parks & Recreation':'Alderbrook River Trail and Larkspur Park are open from sunrise to sunset. Reserve picnic shelters and register for youth programs at the Recreation Center, 24 Pine Street.',
 'Budget & spending':'FY 2027 proposed general fund · $24.8 million\nPublic safety · $10.2 million\nPublic works · $7.6 million\nParks and library · $4.1 million\nAdministration · $2.9 million',
 'Public records requests':'Submit a written request at the City Clerk’s office, 100 Civic Plaza. Include the record type, relevant dates and your preferred delivery method.',
 'Council minutes':'December 14 · Regular session\nCouncil approved the River Road water main contract and referred the trail extension proposal to the Parks Advisory Board.',
 'Public Works':'Street maintenance, water service and waste collection\n(555) 010-0120 · 18 Mill Street',
 'City Clerk':'Elections, meeting minutes and records\n(555) 010-0130 · 100 Civic Plaza',
 'Development Services':'Zoning, permits and inspections\n(555) 010-0140 · 100 Civic Plaza'
}
const names=Object.keys(info)
const link=(name,body=name)=>`<button data-info="${name}">${body}${icon('up')}</button>`
$('#services').innerHTML=names.slice(2,6).map((n,i)=>link(n,icon(['water','permit','hall','parks'][i])+n)).join('')
$('#records').innerHTML=names.slice(6,9).map(n=>link(n)).join('')
$('#directory').innerHTML+=names.slice(9).map(n=>link(n)).join('')
const news=[
 ['22','Public Works','Water main repairs scheduled for River Road',info['City alerts']],
 ['18','Council','Public hearing on the proposed 2027 city budget','Council will hear resident comments on January 11 at 6 PM in Council Chambers. Printed copies of the proposed budget are available at City Hall.'],
 ['15','Community','Winter recreation registration opens January 4','Visit the Recreation Center at 24 Pine Street from 8 AM on January 4 to enroll in skating, indoor soccer and winter art workshops.']
]
function filter(category){
 $('#filters').innerHTML=['All',...news.map(n=>n[1])].map(c=>`<button aria-pressed="${category===c}">${c}</button>`).join('')
 $('#stories').innerHTML=news.map(([day,c,n,detail])=>{
 info[n]=detail
 return category==='All'||category===c?`<article><time>DEC ${day}, 2026 · ${c}</time>${link(n)}</article>`:''
 }).join('')
}
filter('All')
$('#filters').onclick=e=>{if(e.target.matches('button')){filter(e.target.textContent);$('#filters [aria-pressed=true]').focus()}}
$('#dates').innerHTML=[
 ['11','City Council Regular Session','6:00 PM','Council Chambers','Budget hearing and water infrastructure update'],
 ['14','Planning & Zoning Commission','7:00 PM','Council Chambers','Review of the Mill Street mixed-use proposal'],
 ['19','Parks Advisory Board','5:30 PM','Recreation Center','Trail extension and spring program planning']
].map(([day,n,t,room,agenda])=>{
 info[n]=`January ${day}, 2027 · ${t}\n${room}\n\nAgenda · ${agenda}, followed by public comment and adjournment.`
 return link(n,`<time>JAN<b>${day}</b></time><span>${n}<span class="code">${t} · ${room}</span></span>`)
}).join('')
const menu=$('#menu'),input=$('input'),results=$('#results'),modal=$('dialog')
function suggest(){
 const q=input.value.toLowerCase().trim()
 const matches=Object.keys(info).filter(n=>(n+' '+info[n]).toLowerCase().includes(q)).slice(0,5)
 results.innerHTML=matches.map(n=>link(n)).join('')||'No matches. Try “parks” or “billing”.'
 results.hidden=false
}
input.oninput=input.onfocus=suggest
$('form').onsubmit=e=>{e.preventDefault();suggest();results.querySelector('button')?.click()}
$('form').onfocusout=e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))results.hidden=true}
document.onkeydown=e=>{if(e.key==='Escape'){results.hidden=true;menu.setAttribute('aria-expanded','false')}}
document.onclick=e=>{
 menu.setAttribute('aria-expanded',!!e.target.closest('#menu')&&menu.getAttribute('aria-expanded')==='false')
 if(!e.target.closest('form'))results.hidden=true
 const n=e.target.closest('[data-info]')?.dataset.info
 if(n){
 results.hidden=true
 $('#title').textContent=n
 $('dialog p').textContent=info[n]
 modal.showModal()
 }
 if(e.target.closest('#close')||e.target===modal)modal.close()
}

function paint(){
 const canvas=$('canvas'),c=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
 canvas.width=w*d
 canvas.height=h*d
 let seed=157
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
 function poly(color,...points){
 c.beginPath()
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.fillStyle=color;c.fill()
 }
 function gradient(x,y,colors){
 const g=c.createLinearGradient(0,0,x,y)
 colors.forEach(([t,color])=>g.addColorStop(t,color))
 return g
 }
 const mobile=w<=740,scale=mobile?Math.min(.64,w/690):w/1440
 c.setTransform(d*scale,0,0,d*(mobile?scale:h/520),d*(w-scale*1440),mobile?d*(h-520*scale):0)
 const navy='#0f2233',shadow='#102335',light='#ffcd81'
 rect(0,0,1440,520,gradient(0,340,[[0,'#193450'],[.35,'#606788'],[.6,'#c08783'],[.8,'#ffb474'],[1,'#fadb99']]))
 for(let i=0;i<180;i++)rect(500+rand()*940,rand()*150,1.3,1.3,'#fff6d966')
 for(let i=0;i<110;i++){
 const x=600+rand()*870,y=95+rand()*145
 poly('#ffdec01c',x,y,x+rand()*150,y-6,x+rand()*210,y-4,x+70,y+rand()*3)
 }
 const glow=c.createRadialGradient(932,232,5,932,232,151)
 glow.addColorStop(0,'#ffdf96');glow.addColorStop(1,'#ffae6300')
 rect(770,70,320,320,glow)
 c.beginPath();c.arc(932,232,32,0,7);c.fillStyle='#fff1bf';c.fill()
 for(let j=0;j<4;j++){
 let p=[0,390],noise=0
 for(let x=0;x<=1440;x+=2){
 noise=noise*.94+(rand()-.5)*4
 const y=251+j*30-48*Math.abs(x-960)/470+17*Math.sin(x/72+j*2)+8*Math.sin(x/35+j)+noise
 p.push(x,y-rand()*(j*2))
 }
 poly(['#986d76','#705d70','#39475d','#20374b'][j],...p,1440,395)
 }
 function pine(x,y,size,color){
 rect(x-size*.014,y-size,size*.028,size,color)
 for(let i=1;i<13;i++){
 const a=y-size+i*size/14,b=size*(.03+i*.013)
 poly(color,x,a-size*.14,x-b,a+rand()*5,x,a-2,x+b,a+rand()*5)
 }
 }
 for(let i=0;i<170;i++){
 const x=590+rand()*870,y=365-rand()*54
 rect(x,y,30,386-y,rand()<.5?'#233448':'#172c40')
 for(let k=0;k<4;k++)rect(x+rand()*24,y+rand()*24,3,4,rand()<.45?light:'#ad7661')
 }
 // Lantern, copper dome and illuminated colonnade
 c.save();c.translate(1134,0)
 rect(-1,62,2,54,shadow)
 poly('#d8a155',0,63,26,68,0,74)
 poly(shadow,-11,99,0,82,11,99)
 rect(-10,98,20,22,shadow)
 for(let x=-7;x<9;x+=6)rect(x,101,3,12,light)
 for(let i=0;i<12;i++){
 const a=Math.cos(i*Math.PI/12),b=Math.cos((i+1)*Math.PI/12)
 c.beginPath();c.moveTo(58*a,190);c.bezierCurveTo(58*a,140,17*a,141,14*a,116)
 c.lineTo(14*b,116);c.bezierCurveTo(17*b,141,58*b,140,58*b,190)
 c.fillStyle=['#112438','#16293d','#182d43','#20374a','#243d52','#2e4555','#3d5460','#50616a','#706968','#957766','#d99763','#ffcb81'][i];c.fill()
 }
 rect(-62,186,124,56,shadow)
 for(let x=-55;x<=55;x+=11){
 rect(x,194,5,31,'#816051');rect(x,198,3,24,light);rect(x-3,192,1,37,'#dfa36a')
 }
 for(const y of [187,229,235])rect(-65,y,130,2,'#c08a5f')
 rect(-147,270,294,92,shadow)
 for(let x=-140;x<140;x+=13)rect(x,279,5,31,light)
 poly('#102237',-101,275,0,231,101,275)
 poly('#ba8058',-93,272,0,234,93,272)
 poly('#293343',-82,269,0,239,82,269)
 rect(-92,274,184,67,shadow)
 for(let x=-81;x<=81;x+=18){
 rect(x,278,8,47,'#856350');rect(x,278,3,47,'#f0b779');rect(x+11,284,4,30,light)
 }
 c.restore()
 for(let i=0;i<95;i++){
 let x=710+rand()*770
 pine(x,363,24+rand()*45+Math.max(0,x-1240)*.58,shadow)
 }
 rect(0,375,1440,145,gradient(0,520,[[0,navy],[.72,'#755e62'],[.84,'#35475a'],[1,'#12273b']]))
 // Stone viaduct
 for(let x=600;x<1500;x+=194){
 c.beginPath();c.moveTo(x,333);c.lineTo(x+194,333);c.lineTo(x+194,390);c.lineTo(x+180,390)
 c.bezierCurveTo(x+178,333,x+16,333,x+14,390);c.lineTo(x,390);c.fillStyle='#0b1d2d';c.fill()
 c.strokeStyle='#ce8858';c.lineWidth=1.6;c.stroke()
 rect(x-14,355,30,36,shadow)
 rect(x-20,385,40,7,shadow)
 }
 rect(600,331,840,8,shadow)
 for(let x=600;x<1450;x+=6)rect(x,324,2,9,shadow)
 rect(600,324,850,2,shadow)
 for(let x=600;x<1450;x+=48.5){
 rect(x,307,2,23,shadow)
 rect(x-1,305,4,6,'#fff4ae')
 const g=c.createRadialGradient(x,308,1,x,308,14)
 g.addColorStop(0,'#ffbe65aa');g.addColorStop(1,'#ffa75200');rect(x-14,294,28,28,g)
 for(let i=0;i<42;i++){
 const dy=rand()*117
 rect(x+(rand()-.5)*(9+dy*.37),392+dy,rand()*11,1.2,'#ffc47166')
 }
 }
 for(let i=0;i<1800;i++)rect(600+rand()*840,380+rand()*140,rand()*37,rand()*2,rand()<.6?'#081c324d':'#ffdfb525')
 for(let i=0;i<45;i++)pine(1440-rand()*120,535,rand()*130,'#091d2d')
 rect(0,0,1440,520,mobile?gradient(0,280,[[0,navy],[.18,navy],[.85,'#10223500']]):gradient(1440,0,[[0,navy],[.28,'#0e2235fa'],[.46,'#10243adb'],[.65,'#10243a00']]))
 c.strokeStyle='#92b6cc24';c.lineWidth=.8
 for(let i=0;i<29;i++){
 c.beginPath();c.moveTo(-20,410+i*9);c.bezierCurveTo(175,300+i*12,420,590+i*4,555+i*9,390+i*7);c.bezierCurveTo(700+i*7,175+i*4,360+i*12,110,620+i*10,-20);c.stroke()
 }
}
new ResizeObserver(paint).observe($('canvas'))
