const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const stage = $('#stage'), doors = all('article'), reset = $('#reset')
const sectors = all('.switch button'), paths = all('.paths button')
const dialog = $('dialog'), fields = all('select,input,textarea')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let sector = 0, path = 0, step = 0, open = -1, pinned = false, timer, toast

const offers = [
  [
    ['Modernize public websites, build custom software and automate agency workflows with AI.', 'From intake forms to case routing, we map agency requirements, prototype a digital service and document acceptance tests.'],
    ['Source everyday commodities and commercial goods for federal, state and municipal buyers.', 'Send quantities, specifications and delivery sites. We check product fit, quote line items and coordinate fulfillment and receiving records.']
  ],
  [
    ['Build custom software, modernize your website and put AI to work in everyday business operations.', 'Connect your sales and operations tools, automate repetitive handoffs and train staff to review AI-assisted work.'],
    ['Buy commercial goods and everyday supplies for your business, from itemized quote to delivery.', 'Consolidate purchasing across locations. We compare pack sizes, flag substitutions and coordinate supply-chain fulfillment.']
  ]
]
const labels = [['Discovery','Prototype','Acceptance','Handoff'],['Item list','Quote','Fulfillment','Receipt']]
const work = [
  [
    [['Share the agency mission, current process and procurement constraints.','A scope with milestones, responsibilities and proposed acceptance criteria.'],
     ['Provide a redacted form and the routing rules for each department.','A working intake prototype with a walkthrough for agency reviewers.'],
     ['Example criteria — Reject incomplete forms and log each submission.','Example test report — Missing address blocked ✓ · Submission timestamp recorded ✓.'],
     ['Identify system owners and confirm agency sign-off.','Deployment files, administrator instructions and a training session.']],
    [['Send item numbers, quantities, required specifications and ship-to locations.','A line-by-line requirements list with questions about allowable equivalents.'],
     ['Confirm the solicitation deadline and required quote format.','An itemized quote with freight, lead times and any proposed exceptions.'],
     ['Provide the purchase order and receiving hours.','Order confirmation, shipment tracking and notice of any backorders.'],
     ['Example order — 20 cases of copy paper for the central office.','Example delivery record — Central office · 20 cases received · 0 outstanding.']]
  ],
  [
    [['Show us a recurring bottleneck and how your team measures it.','A workflow map and a prioritized plan for automation.'],
     ['Share sample transactions and identify staff who will test the workflow.','An interactive prototype using sample data and a list of integration decisions.'],
     ['Example acceptance checklist — Flag duplicate orders and export approved rows.','Example test report — Duplicate flagged ✓ · CSV contains approved rows only ✓.'],
     ['Name the rollout lead and confirm the launch window.','Release notes, staff training and a maintenance guide.']],
    [['List products, pack sizes and expected use by location.','A consolidated buying list with equivalent options for review.'],
     ['Confirm your budget and preferred delivery date.','Example quote — 10 cartons × $24 + $15 freight = $255. Dock delivery within five business days of approval.'],
     ['Approve pricing and share delivery contacts for each site.','A shipment schedule by site with carrier tracking.'],
     ['Example order — 10 cartons for the main warehouse.','Example delivery record — 10 cartons delivered to the main dock · No shortages.']]
  ]
]
function select(group,index){
  group.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
}
function flow(){
  select(paths,path)
  $('#audience').textContent = sector ? 'Private Sector · Businesses, operators and commercial teams' : 'Public Sector · Federal, state and municipal buyers'
  all('#steps button').forEach((button,i)=>button.textContent=labels[path][i])
  select(all('#steps button'),step)
  $('#result').innerHTML=work[sector][path][step].map((value,i)=>
    '<div><small>'+(i?'NAVEXIA DELIVERABLE':'BUYER INPUT')+'</small><p>'+value+'</p></div>').join('')
}
labels[0].forEach((_,i)=>{
  const button=document.createElement('button')
  button.onclick=()=>{step=i;flow()}
  $('#steps').append(button)
})
paths.forEach((button,i)=>button.onclick=()=>{path=i;step=0;flow()})
function update(){
  select(sectors,sector)
  doors.forEach((door,i)=>{
    const [summary,detail]=offers[sector][i]
    door.querySelector('p').textContent=summary
    door.querySelector('div').textContent=detail
  })
  flow()
}
sectors.forEach((button,i)=>button.onclick=()=>{sector=i;update()})
function split(index,lock=false){
  clearTimeout(timer)
  pinned=lock
  open=index
  stage.dataset.open=index
  reset.hidden=index<0
  doors.forEach((door,i)=>{
    door.classList.toggle('compact',index>=0 && i!==index)
    door.querySelector('div').hidden=i!==index
    door.querySelector('h1 button').setAttribute('aria-expanded',i===index)
    door.querySelector('.explore').innerHTML=(i===index?'View engagement flow':'Explore '+paths[i].textContent.toLowerCase())+' <span>→</span>'
  })
  if(index>=0 && index!==path){path=index;step=0;flow()}
}
doors.forEach((door,i)=>{
  door.querySelector('h1 button').onclick=()=>split(i,true)
  door.querySelector('.explore').onclick=()=>{
    if(open===i){
      split(i,true)
      $('#flow').scrollIntoView({behavior:motion.matches?'instant':'smooth'})
      paths[i].focus({preventScroll:true})
    }else split(i,true)
  }
  door.onpointerenter=e=>{
    if(!pinned && e.pointerType==='mouse' && matchMedia('(min-width:760px)').matches)
      timer=setTimeout(()=>split(i),360)
  }
  door.onpointerleave=()=>clearTimeout(timer)
})
reset.onclick=()=>{split(-1);sectors[sector].focus({preventScroll:true})}
stage.onkeydown=e=>{if(e.key==='Escape')reset.click()}
function guides(x,y){
  if(motion.matches)return
  const rect=stage.getBoundingClientRect()
  const [v,h]=all('i')
  v.style.left=Math.min(rect.width-1,32*Math.round((x-rect.left)/32))+'px'
  h.style.top=32*Math.round((y-rect.top)/32)+'px'
  stage.classList.add('tracking')
}
stage.onpointermove=e=>guides(e.clientX,e.clientY)
stage.onfocusin=e=>{
  const r=e.target.getBoundingClientRect()
  guides(r.x+r.width/2,r.y+r.height/2)
}
stage.onfocusout=()=>stage.classList.remove('tracking')
stage.onpointerleave=()=>{
  stage.classList.remove('tracking')
  if(!pinned && !stage.contains(document.activeElement))split(-1)
}
function draft(){
  const [market,interest,name,request]=fields.map(field=>field.value.trim())
  const title=market+' — '+interest+' inquiry'
  $('textarea').placeholder=fields[1].selectedIndex?'Items, quantities, delivery location and timing':'Project goals, current workflow and timing'
  $('pre').textContent=[title,name,request].filter(Boolean).join('\n\n')
  $('#mail').href='mailto:navexiateam@gmail.com?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent($('pre').textContent)
}
fields.forEach(field=>field.oninput=draft)
all('.inquiry').forEach(button=>button.onclick=()=>{
  fields[0].selectedIndex=sector
  fields[1].selectedIndex=path
  draft()
  dialog.showModal()
})
$('#close').onclick=()=>dialog.close()
async function copy(source){
  const notice=$('#notice')
  ;(dialog.open?dialog:document.body).append(notice)
  try{
    await navigator.clipboard.writeText(source.textContent)
    notice.textContent='Copied to clipboard'
  }catch{
    const range=document.createRange()
    range.selectNodeContents(source)
    const selection=getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    notice.textContent=document.execCommand('copy')?'Copied to clipboard':'Text selected. Use your copy command.'
  }
  clearTimeout(toast)
  toast=setTimeout(()=>notice.textContent='',2400)
}
$('#copy').onclick=()=>copy($('#line'))
$('#brief').onclick=()=>copy($('pre'))
update()
