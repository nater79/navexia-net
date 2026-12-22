const $=s=>document.querySelector(s)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
let seed=22
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const line=(d,c,w=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const group=(x,y,s,content,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${content}</g>`
const grain=(id,w,h)=>`<filter id="g${id}"><feTurbulence baseFrequency=".67" numOctaves="3" stitchTiles="stitch"/></filter><rect width="${w}" height="${h}" filter="url(#g${id})" opacity=".36" style="mix-blend-mode:multiply"/>`
const ink='#173e35',cream='#fff0ce',gold='#e7b550',rust='#cc5533'
function tree(x,y,s,c,leaf){
 return group(x,y,s,repeat(50,()=>{let a=rand()*6.28,r=rand()*26;return circle(Math.sin(a)*r,-70+Math.cos(a)*r*1.6,8+rand()*7,c)})+
 path('M-4 0L0 -95L4 0M0 -27L-24 -67L0 -36L23 -79Z',ink)+
 repeat(80,()=>{let a=rand()*6.28,r=rand()*28;return line(`M${Math.sin(a)*r} ${-72+Math.cos(a)*r*1.35}l4 -3`,leaf,1.6)}))
}
function sprig(x,y,s,a,c,f){
 return group(x,y,s,line('M0 0Q-9 -50 0 -98',c,2)+repeat(9,i=>group(-4,-10-i*8,.75,path('M0 0Q-2 -25 32 -30Q24 -5 0 0',c),i%2?0:-94))+
 repeat(9,i=>group(0,-98,1,path('M0 0Q-14 -24 0 -19Q10 -15 0 0',f),i*40))+circle(0,-98,6,gold),a)
}
const windows=(n,step)=>repeat(n,i=>group(i*step,0,1,rect(0,0,18,40,ink)+circle(9,0,9,ink)+line('M9 -8V40M0 5H18M0 20H18',cream,1.6)))
const building=rect(0,0,288,82,'#e9c491')+rect(228,0,60,82,'#b56840')+
 path('M-14 0L21 -50H257L299 0Z',ink)+path('M218 0L257 -50L299 0Z','#49675a')+
 repeat(9,i=>line(`M${20-i*3} ${-46+i*5}h222`,'#62816c'))+
 rect(34,-74,14,36,'#b86140')+rect(31,-76,20,5,ink)+
 group(9,26,1,windows(7,32))+group(238,26,1,windows(2,24))+
 rect(68,-7,96,90,cream)+rect(74,4,84,78,'#a36542')+
 group(107,35,1.2,windows(1,0))+
 repeat(4,i=>group([69,89,135,155][i],0,1,rect(0,0,9,79,cream)+rect(-2,5,13,5,'#dfb486')+rect(-2,73,13,6,cream)))+
 path('M55 1L116 -50L178 1Z',ink)+path('M56 6L116 -42L176 6Z',cream)+path('M73 0L116 -32L159 0Z','#d99f69')+circle(116,-12,8,ink)+
 rect(98,-83,36,48,cream)+group(107,-69,1,windows(1,1))+
 path('M90 -82L116 -115L142 -82Z',ink)+line('M116 -108V-132',ink,2)+circle(116,-131,3,gold)+
 repeat(4,i=>rect(67-i*5,79+i*4,100+i*10,4,i%2?cream:'#bf895b'))
$('#scene').innerHTML=`<svg viewBox="0 0 800 430" preserveAspectRatio="none">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#faf7f2"/><stop offset=".55" stop-color="#f6dfb8"/></linearGradient></defs>
${rect(0,0,800,430,'url(#sky)')+circle(322,135,81,'#e77a4a')}
${repeat(14,i=>rect(rand()*800,55+rand()*122,60+rand()*185,1+rand()*4,'#fff4da'))}
${repeat(6,i=>group(133+i*35,88+Math.sin(i)*19,.65+rand()*.6,path('M0 0Q10 -2 15 5Q21 -2 32 0Q22 1 15 10Q9 2 0 0',ink),-15))}
${path('M0 201Q130 126 299 198Q430 125 560 171T810 112V430H0Z','#b4baa0')}
${path('M0 205Q144 178 295 232Q460 161 800 190V430H0Z','#80977c')}
${repeat(80,i=>circle(i*11,241+25*Math.sin(i/12),10+rand()*20,'#526f57'))}
${path('M0 237Q200 241 351 266Q600 178 800 244V430H0Z','#d5ac55')}
${tree(376,248,1.14,'#aa542e','#f59a44')+tree(687,244,1.54,'#365844','#83924f')+tree(769,257,2.15,'#234c3d','#87985e')}
${group(391,180,.94,building)}
${tree(669,282,1.05,'#ce6335','#ffad51')+tree(729,286,1.34,'#78843f','#d9b755')+tree(411,270,.77,'#495f31','#aca14d')}
${path('M0 319Q180 279 326 278T800 266V430H0Z','#939b50')}
${path('M498 266C374 299 646 308 508 343S311 375 303 430H551C483 359 719 349 557 299Q452 279 498 266',cream)}
${repeat(23,i=>line(`M0 ${292+i*6}Q200 ${250+i*6} ${400-i*6} ${306+i*5}`,'#e8c76d',2))}
${path('M0 290Q260 308 395 430H0ZM400 430Q590 313 800 277V430Z','#385b40')}
${repeat(28,i=>sprig(i*30,465,.65+rand()*1.1,rand()*60-35,i%2?ink:'#779151',[rust,gold,cream][i%3]))}
${repeat(11,i=>sprig(790-i*12,440,1+rand()*1.6,rand()*40-20,ink,i%2?rust:cream))}
${grain('hero',800,430)}</svg>`
const titles=[
 ['The Wild Orchard','Clara Bennett','Books','Nature, family and the inheritance of a hillside orchard.'],
 ['A House of Light','Julian Mercer','E-Books','An architect returns to a forgotten coastal home.'],
 ['Where Rivers Meet','Eliza Hart','Audiobooks','Two sisters trace a river through the northern mountains.'],
 ['The Art of Stillness','Mira Ellis','Books','Essays on quiet moments and creative practice.'],
 ['Night Garden','Sylvia Reed','Books','A midnight mystery unfolds in a botanical garden.'],
 ['Prairie Almanac','Cinderbrook Archives','Research','A field guide to regional plants and local history.']
]
const label=(t,y,size,c)=>`<text x="112" y="${y}" text-anchor="middle" fill="${c}" font-family="Georgia,serif" font-size="${size}" letter-spacing="-.6">${t}</text>`
function cover(i){
 const bg=[ink,'#e96943','#bed1d4','#efcd81','#242942','#eee2bd'][i]
 const fg=[cream,'#321e18','#183c50','#42271b','#ffd195',ink][i]
 const art=[
 repeat(17,j=>sprig(12+j*13,306,rand()+.55,rand()*60-30,j%2?'#809654':'#b0ba75',j%2?'#ed733d':cream))+repeat(10,j=>sprig(j%2?218:7,j*17,.34,j%2?-8:8,'#89a574',gold))+label('THE',45,18,fg)+label('Wild',97,60,fg)+label('Orchard',139,41,fg),
 circle(160,151,45,cream)+path('M0 192L123 108V306H0Z','#9f3426')+path('M123 108L220 161V300H123Z','#ffae69')+repeat(3,j=>group(13+j*34,216-j*12,1,circle(14,0,14,'#302827')+rect(0,0,28,91,'#302827')))+path('M220 193L128 280H220Z',fg)+label('A HOUSE',51,37,fg)+label('of LIGHT',92,37,fg),
 circle(110,159,55,'#fff4d4')+repeat(5,j=>group(0,125+j*29,1,path(`M0 ${j%2?56:0}L46 34L85 15L130 47L181 5L220 28V180H0Z`,['#7e9ca2','#477488','#30566c','#1e4456','#133344'][j])))+path('M113 181Q13 211 120 220T81 283H162Q240 222 131 215T113 181',cream)+label('Where',43,33,fg)+label('Rivers',86,51,fg)+label('Meet',124,42,fg),
 circle(110,201,69,rust)+repeat(16,j=>line(`M0 ${168+j*7}Q80 ${244+j*6} 220 ${153+j*8}`,fg,3))+sprig(132,281,1.35,-20,ink,cream)+label('The Art',53,44,fg)+label('of',81,25,fg)+label('Stillness',124,46,fg),
 repeat(70,()=>circle(rand()*220,rand()*280,rand()*1.7,cream))+circle(110,161,43,gold)+circle(124,150,40,bg)+repeat(12,j=>sprig(j*22,290,.7+rand()*.8,rand()*40-20,j%2?'#599087':'#31605a',j%3?'#db8272':cream))+label('Night',65,56,fg)+label('Garden',113,47,fg),
 sprig(115,274,1.4,-12,ink,rust)+label('Prairie',64,52,fg)+label('Almanac',111,44,fg)
 ][i]
 return `<span class="cover"><svg viewBox="0 0 220 320" aria-hidden="true">${rect(0,0,220,320,bg)+art+rect(0,280,220,40,i===2?fg:bg)+label(titles[i][1].toUpperCase(),306,17,i===2?cream:fg)+grain(i,220,320)}</svg></span>`
}
const dialog=$('dialog')
function show(title,body){
 $('dialog article').innerHTML='<h3>'+title+'</h3>'+body
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
$('#menu').onclick=e=>e.target.setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
const buttons=(selector,items,action)=>{
 const el=$(selector)
 el.innerHTML=items.map(t=>'<button>'+t+'</button>').join('')
 Array.from(el.children).forEach((b,i)=>b.onclick=()=>action(i,b))
}
function filters(selector,items,action){
 buttons(selector,items,(i,b)=>{
  for(const item of $(selector).children)item.setAttribute('aria-pressed',item===b)
  action(items[i])
 })
 $(selector).firstChild.setAttribute('aria-pressed',true)
}
function details(i){
 const [name,author,type,desc]=titles[i]
 show(name,`<p>${author} · ${type}</p><p>${desc}</p><time>${type==='Books'?'Central Branch · FIC '+author.split(' ')[1].slice(0,3).toUpperCase():'Online collection'}</time><div><span class="badge">Available Now</span></div>`)
}
let start=0
const covers=titles.map((_,i)=>cover(i))
function shelf(){
 const ids=Array.from({length:5},(_,i)=>(i+start)%titles.length)
 buttons('#books',ids.map(i=>covers[i]+'<span class="badge">'+(titles[i][2]==='Books'?'● Available Now':titles[i][2]==='E-Books'?'E-Book':titles[i][2])+'</span>'),i=>details(ids[i]))
 ids.forEach((id,i)=>$('#books').children[i].setAttribute('aria-label',titles[id].slice(0,3).join(', ')))
}
shelf()
document.querySelectorAll('.arrows button').forEach((b,i)=>b.onclick=()=>{start=(start+(i?1:5))%6;shelf()})
let format='Books'
const input=$('input'),results=$('#results')
function search(){
 const ids=titles.map((_,i)=>i).filter(i=>titles[i][2]===format&&titles[i].join(' ').toLowerCase().includes(input.value.trim().toLowerCase()))
 buttons('#results',ids.map(i=>titles[i][0]+' · '+titles[i][1]),i=>details(ids[i]))
 if(!ids.length)results.textContent='No matches in '+format+'. Try another format or keyword.'
 results.hidden=false
}
filters('#formats',['Books','Audiobooks','E-Books','Research'],f=>{format=f;search()})
input.oninput=search
$('#search').onsubmit=e=>{e.preventDefault();search()}
document.addEventListener('click',e=>{if(!e.target.closest('#search,#formats,#results'))results.hidden=true})
document.addEventListener('keydown',e=>{if(e.key==='Escape')results.hidden=true})
const branches=['Central Branch','Alderbrook Branch','Northgate Branch','Bookmobile']
buttons('#locations',['Central Branch <span>· Open til 8 PM</span>',...branches.slice(1)],i=>show(branches[i],`<p>${['120 Main Street','46 West Avenue','83 Northgate Road','Market Square · Weekly stop'][i]}</p><time>${['Mon–Fri 9 AM–8 PM','Mon–Fri 10 AM–6 PM','Mon–Fri 9 AM–5 PM','Wed 10 AM–1 PM'][i]}${i<3?'<br>Sat 10 AM–4 PM · Sun Closed':''}</time>`))
const ages=['All Ages','Kids & Storytime','Adults','Tech Help']
const events=['Woodland Storytime','Readers’ Roundtable','Device Help Desk','Puppet Playhouse','Watercolor Workshop','E-Book Basics']
const reserved=new Set()
function programs(age){
 const ids=events.map((_,i)=>i).filter(i=>age===ages[0]||ages[i%3+1]===age)
 $('#events').innerHTML=ids.map(i=>`<article><time>JAN ${8+i*3} · ${['10 AM','4 PM','2 PM'][i%3]}</time><h3>${events[i]}</h3><p>⌖ ${branches[i%3]}</p><button class="solid">${reserved.has(i)?'✓ Reserved · Cancel':'Reserve Spot'}</button></article>`).join('')
 document.querySelectorAll('#events button').forEach((b,j)=>b.onclick=()=>{
 const id=ids[j]
 if(reserved.has(id))reserved.delete(id)
 else{reserved.add(id);show('Spot reserved',`<p>${events[id]} · ${branches[id%3]}</p><p>This demo reservation lasts until you reload the page.</p>`)}
 programs(age)
 })
}
filters('#ages',ages,programs)
programs(ages[0])
$('#card').onclick=()=>show('Get a Card','<p>Visit any branch with photo ID and proof of address to pick up a free library card. Children can sign up with a parent or guardian.</p><button class="solid">Find a branch</button>')
dialog.addEventListener('click',e=>{if(e.target.textContent==='Find a branch'){dialog.close();location.hash='branches'}})
$('#digital button').onclick=()=>show('Digital Library','<p>Browse our digital collections.</p>'+[1,2,5].map(i=>`<button onclick="details(${i})">${titles[i][2]} · ${titles[i][0]} →</button>`).join(''))
$('#digital button:last-child').onclick=()=>{
 show('Reserve a Study Room','<p>Choose a one-hour session for next Monday.</p><select aria-label="Branch"><option>Central Branch</option><option>Alderbrook Branch</option><option>Northgate Branch</option></select> <select aria-label="Time"><option>11 AM</option><option>1 PM</option><option>3 PM</option></select><button class="solid">Reserve Room</button>')
 $('dialog article button').onclick=()=>show('Room reserved','<p>'+ $('select').value+' · Next Monday at '+$('select:last-of-type').value+'</p><p>Demo only. No booking was sent.</p>')
}
