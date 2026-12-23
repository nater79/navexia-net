// Each workflow has a goal, a process and a preferred source system.
const workflows = [
  ['Intake triage','Respond faster','Inbox sorting','Email','classify requests and flag urgent cases'],
  ['Estimate preparation','Speed up quotes','Quoting','Spreadsheets','prepare line items for a pricing review'],
  ['Lead follow-up','Convert inquiries','Follow-up','CRM','draft reminders for open inquiries'],
  ['Document checks','Reduce errors','Document review','Shared files','flag missing fields against a checklist'],
  ['Weekly reporting','Save staff time','Reporting','ERP','group transactions and flag unusual totals'],
  ['Appointment requests','Reduce delays','Scheduling','Calendar','suggest open slots for staff confirmation']
]
// Indices identify two common starting points in each industry.
const sectors = {
  'Contracting & Home Services': [1,0,'service calls'],
  'Real Estate & Property Management': [2,3,'property inquiries'],
  'Professional Services': [3,4,'project files'],
  'Healthcare / Dental / Clinic': [5,0,'appointment requests'],
  'Government / Public Office': [3,0,'public requests'],
  'Distribution & Supply': [4,1,'supply orders'],
  'Other Small Business': [0,2,'customer inquiries']
}
const questions = {
  industry: ['Industry', Object.keys(sectors)],
  team: ['Team size', ['1–3','4–10','11–25','26–75','76+']],
  goals: ['Primary goals', workflows.map(row => row[1]), true],
  processes: ['Repetitive processes', workflows.map(row => row[2]), true],
  hours: ['Weekly hours of repetitive admin', ['Under 5','5–15','15–30','30–60','60+']],
  systems: ['Existing systems and tools', [...workflows.map(row => row[3]),'Paper'], true],
  data: ['Data readiness', ['Scattered / email & paper','Partially organized in spreadsheets/tools','Structured CRM/ERP with exports/APIs']],
  risk: ['Risk and compliance sensitivity', ['Standard business operations','Sensitive customer/financial/HIPAA-adjacent records','Regulated / government / CUI — strict human review']]
}

function score(input) {
  const index = key => questions[key][1].indexOf(input[key])
  const [first,second,context] = sectors[input.industry]
  const readiness = index('data')
  const risk = index('risk')
  const ranked = workflows.map(([name,goal,process,tool,task],i) => {
    const fit = i === first ? 24 : i === second ? 15 : 0
    const aligned = input.goals.includes(goal)
    const repeated = input.processes.includes(process)
    const connected = input.systems.includes(tool)
    const points = 8 + fit + 20*aligned + 24*repeated + 10*connected +
      (connected ? 3*readiness : 0) + index('hours') +
      (i === 4 ? index('team') : 0) - (i === 2 || i === 5 ? 4*risk : 0)
    const why = input.industry + ' — ' + task + '. ' +
      (aligned ? 'Matches your goal to ' + goal.toLowerCase() : 'Secondary to your goals (' + input.goals.join(', ') + ')') +
      '. ' + (repeated ? process + ' is a recurring task' : 'Check how this fits ' + input.processes.join(', ')) +
      '. ' + (connected ? 'Use your existing ' + tool : 'Map ' + input.systems.join(' and ') + ' to a ' + tool + ' template') +
      '. Data readiness — ' + input.data + '. ' +
      ['Standardize sample fields first.','Check column names and duplicates first.','Validate a read-only export first.'][readiness]
    return {name,points,why,task,tool}
  }).sort((a,b) => b.points-a.points).slice(0,3)
  const best = ranked[0]
  const hours = [2.5,10,22.5,45,60][index('hours')]
  const percent = [10,20,30][readiness]
  const pilot = 'Week 1 — select a workflow for ' + context + ' for a team of ' + input.team +
    '. Map sample records from ' + input.systems.join(' and ') + ' to a private review sheet. Week 2 — use 20 fictional cases to ' +
    best.task + '. Week 3 — compare minutes per case and missed errors with manual work. Proceed only if time falls without more errors.'
  const guardrails = input.risk + '. ' + [
    'Use only approved fields and read-only access.',
    'Use synthetic data and obtain a privacy review before connecting any live system.',
    'Keep the pilot isolated with synthetic data only. Exclude CUI and require written security approval before any integration.'
  ][risk] + ' Require human review before binding quotes, contracts, legal, medical, Fair Housing or compliance decisions, and all external commitments.'
  const scenario = 'Illustrative scenario only — not a guarantee. Actual time savings depend on volume, data quality, and team adoption. ' +
    'For ' + input.hours + ' hours, use ' + hours + ' h/week (range midpoint or 60 for 60+). Assume ' +
    percent + '% saved for this data readiness level. ' + hours + ' × ' + percent + '% = ' + hours*percent/100 + ' h/week.'
  return {ranked,pilot,guardrails,scenario}
}

if (typeof module !== 'undefined') module.exports = {questions,score}
if (typeof document !== 'undefined') {
  const survey = document.querySelector('#assessment')
  const results = document.querySelector('#results')
  const plan = document.querySelector('#plan')
  const consultation = document.querySelector('#consult form')
  for (const [key,[title,options,multiple]] of Object.entries(questions)) {
    const group = document.createElement(multiple ? 'fieldset' : 'label')
    if (multiple) {
      const legend = document.createElement('legend')
      legend.textContent = title + ' (select one or more)'
      group.append(legend)
      for (const value of options) {
        const label = document.createElement('label')
        const box = document.createElement('input')
        Object.assign(box,{type:'checkbox',name:key,value})
        label.append(box,value)
        group.append(label)
      }
      group.onchange = () => group.querySelector('input').required = !group.querySelector(':checked')
      group.onchange()
    } else {
      const select = document.createElement('select')
      Object.assign(select,{name:key,required:true})
      select.add(new Option('Choose…',''))
      for (const value of options) select.add(new Option(value,value))
      group.append(title,select)
    }
    survey.append(group)
  }
  survey.insertAdjacentHTML('beforeend','<button class="primary">Find Your Top 3 AI Opportunities</button>')
  survey.oninput = () => { results.hidden = true }
  survey.onsubmit = event => {
    event.preventDefault()
    const data = new FormData(survey)
    const answers = {}
    for (const key of Object.keys(questions)) {
      answers[key] = questions[key][2] ? data.getAll(key) : data.get(key)
    }
    const {ranked,pilot,guardrails,scenario} = score(answers)
    plan.replaceChildren()
    const lines = ['# Navexia AI Readiness Plan']
    function add(parent,tag,text,style='') {
      const node = document.createElement(tag)
      node.className = style
      node.textContent = text
      parent.append(node)
      lines.push(({h2:'## ',h3:'### '}[tag] || '') + text)
    }
    add(plan,'h2','Top 3 Ranked Automation Opportunities')
    ranked.forEach(({name,points,why},i) => {
      const card = document.createElement('article')
      add(card,'span','Fit score ' + points + '/100','badge')
      add(card,'h3',(i+1) + '. ' + name)
      add(card,'p','Why this ranked #' + (i+1) + ' — ' + why)
      plan.append(card)
    })
    for (const [heading,text] of [['Recommended First Pilot',pilot],['Human-in-the-Loop Guardrails',guardrails],['Illustrative Time-Savings Scenario',scenario]]) {
      add(plan,'h2',heading)
      add(plan,'p',text)
    }
    consultation.dataset.summary = answers.industry + ' | ' + ranked.map(r => r.name + ' (' + r.points + ')').join(', ') + ' | ' + pilot + ' | ' + answers.risk
    consultation.elements.consent.checked = false
    consultation.dataset.started = Date.now()
    document.querySelector('#download').onclick = () => {
      const link = document.createElement('a')
      link.href = URL.createObjectURL(new Blob([lines.join('\n\n')+'\n'],{type:'text/markdown'}))
      link.download = 'navexia-ai-readiness-plan.md'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href),1000)
    }
    results.hidden = false
    results.focus()
    results.scrollIntoView()
  }
}
