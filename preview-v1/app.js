const $ = selector => document.querySelector(selector);
const scenarios = [
  ['Modernize','permit intake.',
   'Give residents one place to file permits and upload documents. Route complete applications to reviewers and flag missing information before it delays a decision.',
   'Example / Review checklist',['Required fields validated','Attachments matched to permit type','Reviewer assignment recorded'],
   'Discovery → Prototype → Acceptance','Scope a project'],
  ['Equip a','municipal crew.',
   'Source work gloves, safety vests and everyday supplies for municipal teams. Send specifications and quantities for a quote organized by line item.',
   'Contracting details',['SBA-Certified SDVOSB · Missouri SDVE','SAM.gov Active','UEI HBH1ADXNSF26 · CAGE 18VB5'],
   'RFQ → Quote → Fulfillment','Send an RFQ'],
  ['Automate','order entry.',
   'Turn emailed purchase orders into draft orders in your existing system. Give staff a short list of exceptions to review before anything posts.',
   'Example / Order workflow',['Extract item codes and quantities','Flag price or inventory mismatches','Post only after staff approval'],
   'Walkthrough → Pilot → Handoff','Plan a walkthrough'],
  ['Restock','every location.',
   'Consolidate recurring supply orders into one itemized request. Match quantities, shipping instructions and receiving windows to each site.',
   'Example / Delivery schedule',['Mon · 20 cartons to the main office','Wed · 12 cartons to the warehouse','Dock delivery · Signature required'],
   'Item list → Quote → Scheduled drops','Share an item list']
];
const dialog = $('dialog');
const drafts = {};
let current;
function render(animate = true) {
  const sector = $('[name=sector]:checked').value;
  const pillar = $('[name=pillar]:checked').value;
  current = sector + ' / ' + pillar;
  const [first,last,intro,note,items,cadence,action] = scenarios[(sector === 'Private Sector' ? 2 : 0) + Number(pillar === 'Sourcing')];
  $('h1').innerHTML = first + ' <br><em>' + last + '</em>';
  $('#intro').textContent = intro;
  $('#note').textContent = note;
  $('ul').replaceChildren(...items.map(item => {
    const row = document.createElement('li');
    row.textContent = item;
    return row;
  }));
  $('#cadence').textContent = cadence;
  $('b').textContent = action;
  $('#selection').textContent = current;
  $('#message').value = drafts[current] || '';
  $('#message').placeholder = (pillar === 'Services' ? 'Current process, systems and desired outcome' : 'Items, quantities, destinations and need-by date') + (sector === 'Public Sector' ? '. Include a solicitation reference if applicable.' : '. Include any operating constraints.');
  updateEmail();
  if (animate) {
    $('#status').textContent = current + '. ' + first + ' ' + last + ' ' + action;
  }
}
function changeLens(){
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    document.startViewTransition(() => render());
  else render();
}
document.querySelectorAll('input').forEach(input => input.onchange = changeLens);
document.querySelectorAll('.open').forEach(button => button.onclick = () => {
  if (button.dataset.choice) {
    $('input[value="' + button.dataset.choice + '"]').checked = true;
    render(false);
  }
  $('dialog output').textContent = '';
  dialog.showModal();
});
function brief(){
  return 'Navexia inquiry — ' + current + '\n\n' + $('#message').value;
}
function updateEmail(){
  $('#email').href = 'mailto:navexiateam@gmail.com?subject=' + encodeURIComponent('Inquiry — ' + current) + '&body=' + encodeURIComponent(brief());
}
$('#message').oninput = event => {
  drafts[current] = event.target.value;
  updateEmail();
};
async function copy(button,value,output){
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const field = document.createElement('textarea');
    field.value = value;
    (dialog.open ? dialog : document.body).append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    if (!copied) {
      output.textContent = 'Select and copy the text manually.';
      field.onblur = () => field.remove();
      return;
    }
    field.remove();
    button.focus();
  }
  output.textContent = 'Copied to clipboard.';
  button.dataset.original ||= button.innerHTML;
  button.textContent = 'Copied ✓';
  clearTimeout(button.timer);
  button.timer = setTimeout(() => {
    button.innerHTML = button.dataset.original;
    output.textContent = '';
  },1800);
}
$('#copy').onclick = event => copy(event.currentTarget,$('#credentials').textContent,$('#status'));
$('#brief').onclick = event => copy(event.currentTarget,brief(),$('dialog output'));
render(false);
