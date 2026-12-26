import test from 'node:test'
import assert from 'node:assert/strict'
import {cases,tools,current,act,initial,intervals,score,meds} from '../nha-khoa/cases.js'

function play(c,mode=1){
  const s=initial()
  let reviews=0
  for(let i=0;i<80&&!s.done;i++){
    const step=current(c,s)
    if(step.review)reviews++
    if(step.tool)assert.ok(tools[step.tool])
    const input=step.tool??step.answer??({
      rx:meds[+step.pain],book:intervals(step.days)[mode],wait:'next',finish:'finish'
    })[step.kind]
    assert.ok(input)
    const day=s.day
    assert.equal(act(c,s,input),undefined)
    assert.equal(s.day>day,input==='next')
    assert.deepEqual(current(c,JSON.parse(JSON.stringify(s))),current(c,s))
  }
  assert.ok(s.done)
  assert.equal(s.visit,c.visits.length-1)
  assert.equal(reviews,mode===1?0:s.visit)
  assert.equal(score(s),100-reviews*5)
  assert.ok(!s.isolated)
  return s
}

for(const c of cases){
  test('Dental visits and X-rays • '+c.topic,()=>{
    const s=play(c)
    assert.equal(s.films.length,({decay:1,spot:0,gum:0,pulp:2,bridge:1})[c.id])
    assert.equal(s.day,({decay:15,spot:91,gum:22,pulp:38,bridge:29})[c.id])
    if(c.id==='pulp'){
      assert.deepEqual(s.films.map(f=>f.sealed),[false,true])
      assert.equal(s.surface,'cured')
      assert.ok(s.log.some(l=>l.note===meds[1]))
    }
    if(c.id==='bridge')assert.equal(s.surface,'both')
    if(c.id==='gum')assert.deepEqual(s.scaled,[41,31,42])
    if(c.id==='decay')assert.equal(s.surface,'cured')
    if(c.id==='spot')assert.equal(s.surface,'coat')
    assert.ok(!s.log.some(l=>l.note===meds[2]))
    const finished=structuredClone(s)
    act(c,s,'next')
    assert.deepEqual(s,finished)
  })
  test('Early and late visits add a review • '+c.topic,()=>{
    const early=play(c,0),late=play(c,2)
    assert.equal(late.day,2*early.day-1)
    assert.equal(new Set(early.log.map(l=>l.day)).size,2*c.visits.length-1)
  })
}
test('Mistakes do not advance the visit or apply treatment',()=>{
  const c=cases[0],s=initial()
  for(const wrong of ['film','drill','seal'])assert.ok(act(c,s,wrong))
  assert.equal(s.index,0)
  assert.equal(s.surface,'initial')
  assert.equal(s.films.length,0)
  act(c,s,'mirror')
  act(c,s,'film')
  assert.ok(act(c,s,'wrong'))
  assert.equal(current(c,s).kind,'diagnosis')
  act(c,s,current(c,s).answer)
  while(current(c,s).tool)act(c,s,current(c,s).tool)
  assert.ok(act(c,s,meds[2]))
  assert.equal(current(c,s).kind,'rx')
  assert.equal(score(s),75)
  for(let i=0;i<40;i++)act(c,s,meds[2])
  assert.equal(score(s),0)
})
