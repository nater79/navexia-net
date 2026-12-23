import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import assessment from '../ai-assessment/assessment.js'

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8')
const origin = 'https://navexia.net'
const landing = ['ai-for-contractors','ai-for-real-estate','ai-automation-small-business','ai-agents-for-business','ai-workflow-consulting']
const indexed = ['/', ...[...landing,'ai-assessment','about','accessibility','capabilities','capability-statement','contact','contracting','privacy','resources','solutions'].map(k=>'/'+k+'/')]
const titles = new Set(), descriptions = new Set()
const prohibited = /Andrew\s+Chavez|\bpartners?\b|49%|33\s+Maryland|@navexia\.net|VA disability/i
function checkLink(link,path) {
  const url = new URL(link,origin+path)
  if (url.origin !== origin) return
  const target = url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'')
  assert(statSync(new URL('../'+target,import.meta.url)).isFile(),path+' → '+link)
  if(url.hash) assert(read(target).includes('id="'+url.hash.slice(1)+'"'),path+' → '+link)
}
for (const path of [...indexed,'/404.html','/government/']) {
  const html = read(path.slice(1)+(path.endsWith('/')?'index.html':''))
  assert.doesNotMatch(html,prohibited,path)
  assert.equal(html.match(/<h1\b/g)?.length,1,path)
  for (const [pattern,set] of [[/<title>([^<]+)<\/title>/,titles],[/<meta name="description" content="([^"]+)"/,descriptions]]) {
    const value = html.match(pattern)?.[1]?.trim()
    assert(value && !set.has(value),path+' missing or duplicate metadata')
    set.add(value)
  }
  const canonical = origin+(path==='/government/'?'/contracting/':path)
  assert(html.includes('<link rel="canonical" href="'+canonical+'">'),path)
  for(const [,link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) checkLink(link,path)
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]))
  const schema = type => blocks.find(block=>block['@type']===type)
  assert(blocks.every(block=>block['@context']==='https://schema.org' && block['@type']),path)
  if(path==='/') assert(schema('Organization') && schema('Service') && !schema('BreadcrumbList'))
  else assert.equal(schema('BreadcrumbList')?.itemListElement.at(-1).item,canonical,path)
  if(landing.includes(path.split('/')[1])) {
    assert(schema('Service'),path)
    const visible = [...html.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g)].map(m=>m.slice(1))
    assert.equal(visible.length,5,path)
    assert(visible.every(([,a])=>a.split(/\s+/).length<50))
    assert.deepEqual(schema('FAQPage').mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),visible,path)
  }
  for(const marker of ['class="skip-link"','id="drawer"','name="consent" required','name="website_url"','Missouri Certified SDVE','64701-2444']) assert(html.includes(marker),path+' '+marker)
  if(['/contracting/','/capability-statement/'].includes(path)) {
    for(const text of ['We are new to the federal market. We have no government contracts or completed client engagements to date.','423840','541611','541511','541512','541519','518210','561410']) assert(html.includes(text),path+' '+text)
  }
}
for(const file of ['app.js','ai-assessment/assessment.js','llms.txt']) assert.doesNotMatch(read(file),prohibited)
for(const [,slug] of read('app.js').matchAll(/\['([\w-]+)','[^']+','[^']+','[^']+\.example'\]/g)) {
  checkLink('/concepts/'+slug+'/','/')
  for(const device of ['mobile','desktop']) checkLink('/assets/'+slug+'-'+device+'.webp','/')
}
const urls = indexed.map(path=>origin+path).sort()
const sitemap = read('sitemap.xml')
assert.match(sitemap,/^<\?xml[^>]+>\s*<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">(?:\s*<url><loc>[^<]+<\/loc><lastmod>2026-12-23<\/lastmod><\/url>)+\s*<\/urlset>\s*$/)
assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]).sort(),urls)
assert.deepEqual(read('robots.txt').trim().split('\n'),['User-agent: *','Allow: /',...[1,2,3,4,5].map(i=>'Disallow: /preview-v'+i+'/'),'Sitemap: '+origin+'/sitemap.xml'])
assert.match(read('llms.txt'),/^# Navexia LLC\s+> /)
assert.deepEqual([...read('llms.txt').matchAll(/^- \[.+?\]\((.*?)\): .+$/gm)].map(m=>m[1]).sort(),urls)

const {score,questions} = assessment
assert.equal(Object.keys(questions).length,8)
for(const [industry,task,expected] of [[0,1,'Estimate preparation'],[1,2,'Lead follow-up'],[3,5,'Appointment requests'],[4,3,'Document checks']]) {
  const input = {industry:questions.industry[1][industry],team:'4–10',hours:'5–15',data:questions.data[1][1],risk:questions.risk[1][2]}
  for(const key of ['goals','processes','systems']) input[key]=[questions[key][1][task]]
  const result = score(input)
  assert.equal(result.ranked[0].name,expected)
  assert.equal(result.ranked.length,3)
  assert.equal(new Set(result.ranked.map(r=>r.name)).size,3)
  result.ranked.forEach(({points,why},i)=>{
    assert(points>0 && points<=100 && (!i || points<=result.ranked[i-1].points))
    assert(why.includes(input.industry) && why.includes(input.data))
  })
  assert.match(result.guardrails,/human review/)
  assert.match(result.scenario,/10 × 20% = 2 h/)
  assert.match(score({...input,data:questions.data[1][0]}).scenario,/10 × 10% = 1 h/)
}
console.log('PASS — 17 core pages plus government redirect, metadata, JSON-LD, 25 FAQs, internal links, content checks, 16 sitemap URLs, robots, llms and 4 scoring cases.')
