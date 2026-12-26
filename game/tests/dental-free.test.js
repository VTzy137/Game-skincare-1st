import test from 'node:test'
import assert from 'node:assert/strict'
import {sandbox,applyFree,nextDay,racks,kit} from '../nha-khoa/free.js'
import {cases} from '../nha-khoa/cases.js'

const tooth=n=>({kind:'tooth',n,label:'Răng '+n})
test('Every free rack is usable and daily changes survive save and reload',()=>{
  for(const id of Object.values(racks).flat())assert.ok(kit[id])
  const s=sandbox(cases[0])
  const b=s.mouth[46].plaque
  assert.equal(applyFree(s,tooth(36),'brush'),null)
  assert.equal(s.mouth[46].plaque,b)
  assert.equal(s.mouth[36].plaque,0)
  const copy=JSON.parse(JSON.stringify(s))
  nextDay(copy)
  assert.equal(copy.mouth[36].plaque,9)
  assert.equal(copy.day,2)
  assert.equal(s.day,1)
})
test('Independent treatments, topical effects and restoration stages',()=>{
  const s=sandbox(cases[0])
  assert.ok(applyFree(s,tooth(11),'drill'))
  assert.equal(s.mouth[11].state,'')
  for(const action of ['dam','drill','fill','light'])assert.equal(applyFree(s,tooth(46),action),null)
  assert.equal(s.mouth[46].state,'cured')
  applyFree(s,tooth(24),'varnish')
  applyFree(s,{kind:'skin',label:'Trán',p:[0,6,0]},'moisture')
  assert.equal(s.marks.length,1)
  for(let i=0;i<3;i++)nextDay(s)
  assert.equal(s.marks.length,0)
  assert.equal(s.mouth[24].state,'stable')
})
test('Free prosthesis requires an impression and preserves natural teeth',()=>{
  const s=sandbox(cases.at(-1))
  const h={n:46,kind:'gum',label:'Lợi'}
  assert.ok(applyFree(s,h,'partial'))
  applyFree(s,h,'impression')
  assert.equal(applyFree(s,h,'partial'),null)
  assert.equal(s.mouth[46].state,'prosthesis')
  assert.equal(s.mouth[11].state,'aged')
})
