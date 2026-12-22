const $ = selector => document.querySelector(selector)
const wave = $('#wave')
for (let i=0; i<82; i++) {
  const t=i/81
  const line=document.createElementNS('http://www.w3.org/2000/svg','path')
  line.setAttribute('d',`M0 ${200+90*t} C220 ${190-310*t} 225 ${410-230*t} 412 ${168+28*t} S600 ${-62+440*t} 800 ${155-130*t}`)
  line.setAttribute('stroke','url(#silver)')
  line.setAttribute('opacity',.22+.52*t)
  wave.append(line)
}
const drafts = [{},{},{},{}]
const dialog = $('dialog')
const message = $('textarea')
const credentials = $('#ids').textContent
let draft, fields, commercial, sourcing
function selectPath(){
  commercial = document.getElementsByName('sector')[1].checked
  sourcing = document.getElementsByName('pillar')[1].checked
  draft = drafts[2*commercial + Number(sourcing)]
  fields = sourcing ? [
    ['Item or category','Choose or describe goods','goods'],
    ['Quantity','Units needed'],['Destination','City or receiving site'],['Need by','','date']
  ] : [
    ['Task','Choose or describe a task','tasks'],
    ['Existing system','Software or current process'],
    ['Acceptance test','How will you verify the result?'],
    ['Timeline','Target date or timeframe']
  ]
  fields.push(commercial ? ['Site or constraint','Optional operating requirements'] : ['Solicitation reference','Optional solicitation ID'])
  $('#route').textContent = (commercial?'Private sector':'Public sector')+' / '+(sourcing?'Sourcing':'Services')
  $('#title').textContent = sourcing?'Quote request':'Project scope'
  $('#review').textContent = 'Review '+$('#title').textContent.toLowerCase()
  $('#contract').textContent = commercial ? 'Agree on terms and confirm a direct purchase order.' :
    'Confirm the contract vehicle and check SBA-Certified SDVOSB or Missouri SDVE eligibility.'
  $('#delivery').textContent = sourcing ? 'Verify availability and lead times before quoting. Agree on shipment dates and receipt checks.' :
    'Agree on milestones, review progress at each checkpoint and test before handoff.'
  $('#fields').replaceChildren()
  $('#mirror').replaceChildren()
  fields.forEach(([name,hint,kind])=>{
    const pair=['#fields','#mirror'].map((parent,index)=>{
      const label=document.createElement('label')
      label.textContent=name
      const input=document.createElement('input')
      input.value=draft[name]||''
      input.placeholder=index?'To be defined':hint
      if(kind==='date') input.type='date'
      else if(kind && !index) input.setAttribute('list',kind)
      if(name==='Quantity') input.className='quantity'
      input.addEventListener('input',()=>{
        draft[name]=input.value
        pair[1-index].value=input.value
        delete draft.email
      })
      input.addEventListener('change',()=>$('#changes').textContent=name+' updated in '+$('#title').textContent)
      label.append(input)
      $(parent).append(label)
      return input
    })
  })
  $('#changes').textContent=$('#route').textContent+' — '+$('#title').textContent
}
function brief(){
  return [$('#route').textContent,$('#title').textContent,'',
    ...fields.map(([name])=>name+': '+(draft[name]?.trim()||'To be defined')),
    '', 'Proposed execution path', $('#contract').textContent,$('#delivery').textContent,
    commercial?'':'\nNavexia LLC · '+credentials].join('\n')
}
function mail(){
  $('#email').href='mailto:navexiateam@gmail.com?subject='+encodeURIComponent($('#route').textContent+' — '+$('#title').textContent)+'&body='+encodeURIComponent(message.value)
}
message.oninput=()=>{draft.email=message.value;mail()}
document.querySelectorAll('input[type=radio]').forEach(input=>input.onchange=selectPath)
document.querySelectorAll('[data-path]').forEach(button=>button.onclick=()=>{
  const radio=document.getElementsByName('pillar')[button.dataset.path]
  radio.click()
  radio.focus({preventScroll:true})
  $('#builder').scrollIntoView()
})
document.querySelectorAll('.open').forEach(button=>button.onclick=()=>{
  message.value=draft.email??brief()
  mail()
  dialog.showModal()
})
document.querySelectorAll('[data-copy]').forEach(button=>{
  const label=button.innerHTML
  let timer
  button.setAttribute('aria-live','polite')
  button.onclick=async()=>{
    const value={ids:credentials,email:message.value,brief:brief()}[button.dataset.copy]
    try{
      await navigator.clipboard.writeText(value)
    }catch{
      const temp=document.createElement('textarea')
      ;(dialog.open?dialog:document.body).append(temp)
      temp.value=value
      temp.select()
      const success=document.execCommand('copy')
      temp.remove()
      button.focus()
      if(!success) return window.prompt('Copy this text',value)
    }
    button.textContent='Copied'
    clearTimeout(timer)
    timer=setTimeout(()=>button.innerHTML=label,1800)
  }
})
selectPath()
