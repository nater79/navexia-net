const $ = s => document.querySelector(s)
const canvas = $('canvas')
function map(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
  canvas.width=w*d
  canvas.height=h*d
  const ctx=canvas.getContext('2d')
  ctx.scale(d,d)
  for(const right of [false,true]){
    ctx.save()
    if(right){ctx.translate(w,h);ctx.rotate(Math.PI)}
    ctx.scale(Math.min(w/1420,h/780),h/780)
    ctx.lineWidth=1
    for(let i=0;i<94;i++){
      ctx.beginPath()
      for(let j=0;j<=400;j++){
        const a=j*Math.PI/200, r=55+i*6.5+15*Math.sin(a*5+i*.043)+26*Math.cos(3*a)+8*Math.sin(9*a)
        const y=r*Math.sin(a)
        ctx.lineTo(-65+r*Math.cos(a)*.88+y*.48+32*Math.sin(y/67),480+y*1.32+(right?80:0))
      }
      ctx.strokeStyle='rgba(68,193,172,'+(.13+.42*(1-i/94)+(i%6===0?.19:0))+')'
      ctx.stroke()
    }
    ctx.strokeStyle='#ccae76'
    ctx.setLineDash([5,6])
    ctx.beginPath()
    ctx.moveTo(-20,175)
    ctx.bezierCurveTo(280,240,36,465,182,562)
    ctx.bezierCurveTo(310,655,390,548,535,810)
    ctx.stroke()
    ctx.setLineDash([])
    for(const radius of [14,4]){
      ctx.beginPath();ctx.arc(182,562,radius,0,Math.PI*2)
      ctx.fillStyle=radius===4?'#ffdb93':'#0a1925'
      ctx.fill();ctx.stroke()
    }
    ctx.restore()
  }
}
new ResizeObserver(map).observe(canvas)

const docs=['Document review','AI implementation','Trace each flag to its source.','AI can extract requirements and point reviewers to the original passage. Staff decide which exceptions need follow-up.','Source references|Review queue|Decision log',['Review / Specification 04','Insurance · p. 2|Verified','Due date · p. 4|Review','Signature · p. 7|Missing']]
const flow=['Routing','Workflow automation','Give every request a next step.','Route incoming forms by department and urgency. A shared queue shows who needs to act and when to escalate.','Intake forms|Routing rules|Status notifications',['Intake / Routing board','Request 084|New','Facilities · 083|Assigned','Finance · 082|Approved']]
const tracks={
 'Public Services':[
 ['Cedar Ridge','Municipal portal','Find a town notice or pay a bill in a few taps.','This fictional town portal shows how Navexia can design for everyday tasks with WCAG 2.1 AA as an accessibility goal. Residents could check alerts, read council agendas or pay a utility bill from the same page.','Resident alerts|Council agendas|Utility bill pay','cedar-ridge',true],
 ['Clearwater County EDC','Economic development','Compare sites and explore the local workforce.','This fictional county website shows how Navexia can bring site listings and workforce data together. A business owner could compare locations and find resources for opening a new facility.','Site selector|Workforce data|Business resources','clearwater-edc',true],
 ['Heartland Regional Library','Library portal','Plan a library visit in one place.','This fictional library portal shows how Navexia can connect a shared catalog with local branch information. A reader could look up a book, check branch hours and find a story time nearby.','Branch hours|Catalog search|Community calendar','heartland-library',true],docs,flow],
 'Private Services':[
 ['Modernization','Web & software','Connect the website to operations.','Pair a commercial website refresh with custom software for handling requests. Staff can follow each inquiry from the first form through scheduling.','Responsive website|Operations dashboard|System integrations',['Requests / Operations','Site visit|Scheduled','Estimate|In review','Service call|New']],docs,flow],
 'Public Sourcing':[
 ['Commodities','RFQ fulfillment','Turn an item list into a clear quote.','We match everyday supplies to requested units and specifications. Buyers can review substitutions and delivery requirements before ordering.','Line-item quote|Availability check|Delivery coordination',['RFQ 024 / Quote worksheet','Copy paper · A4|20 cases','Hand soap · 1 L|48 units','Waste liners · 33 gal|12 boxes']]],
 'Private Sourcing':[
 ['Restocking','Supply fulfillment','Keep every location in view.','Consolidate recurring orders while keeping quantities and receiving instructions specific to each site. Track exceptions by destination.','Site order lists|Shipment tracking|Receipt reconciliation',['Restock / Shipment status','North · 12 cases|Received','Central · 8 cases|In transit','West · 15 cases|Packing']]]
}
let group,items
function filter(){
 group=Array.from(document.querySelectorAll('.filters [aria-pressed=true]'),b=>b.textContent).join(' ')
 items=tracks[group]
 $('#tabs').innerHTML=items.map(([name,type])=>`<button>${name}<span>${type}</span></button>`).join('')
 Array.from($('#tabs').children).forEach((b,i)=>b.onclick=()=>select(i))
 select(0)
}
document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{
 for(const other of b.parentElement.children)other.setAttribute('aria-pressed',other===b)
 filter()
})
function select(i){
 Array.from($('#tabs').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 const [name,type,title,body,list,data,hasPreview]=items[i]
 const stage=hasPreview?`<img class="desktop" src="img/${data}-desktop.webp" alt="${name} desktop concept"><img class="mobile" src="img/${data}-mobile.webp" alt="${name} mobile concept">
 <div class="tools"><button aria-pressed="true">Desktop</button><button aria-pressed="false">Mobile</button><button id="expand">Enlarge ⤢</button></div>`:
 `<div class="sheet"><small>Example · Sample data</small><h3>${data[0]}</h3>${data.slice(1).map(line=>'<div>'+line.replace('|','<b>')+'</b></div>').join('')}</div>`
 $('#panel').innerHTML=`<div class="stage">${stage}</div><article><small>${hasPreview?'Example concept · Fictional sample':'Capability track · '+group}</small>
 <h3>${title}</h3><p>${body}</p><ul>${list.split('|').map(x=>'<li>'+x+'</li>').join('')}</ul>
 <button id="discuss">Discuss this track ↗</button> ${hasPreview?'<button id="enlarge-preview">Enlarge preview ⤢</button>':''}</article>`
 $('#discuss').onclick=()=>ask(group+' — '+name+' / '+type)
 if(!hasPreview)return
 let mobile=false
 const buttons=$('.tools').children
 for(let j=0;j<2;j++)buttons[j].onclick=()=>{
   mobile=!!j
   $('.stage').classList.toggle('phone',mobile)
   for(let k=0;k<2;k++)buttons[k].setAttribute('aria-pressed',k===j)
 }
 $('#expand').onclick=$('#enlarge-preview').onclick=()=>{
   const source=$(mobile?'.mobile':'.desktop')
   $('#zoom img').src=source.src
   $('#zoom img').alt=source.alt
   $('#zoom').showModal()
 }
}
filter()
function ask(topic){
 $('#subject').value=topic
 $('#inquiry').showModal()
}
document.querySelectorAll('.ask,[data-track]').forEach(b=>b.onclick=()=>ask(b.dataset.track||'General inquiry'))
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#email').onclick=()=>location.href='mailto:navexiateam@gmail.com?subject='+encodeURIComponent($('#subject').value)+'&body='+encodeURIComponent($('textarea').value)
function copy(selector,get){
 const button=$(selector),label=button.textContent
 button.onclick=async()=>{
   const value=get()
   try{await navigator.clipboard.writeText(value);button.textContent='Copied';setTimeout(()=>button.textContent=label,1800)}
   catch{prompt('Copy this text',value)}
 }
}
copy('#copy',()=>$('#ids').textContent)
copy('#brief',()=>$('#subject').value+'\n'+$('textarea').value)
