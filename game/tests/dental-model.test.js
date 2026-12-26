import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {teeth,topTeeth,gums,crown} from '../nha-khoa/dentition.js'
import * as T from 'three'
import {sculpt,hair} from '../nha-khoa/portrait.js'
import {eyes} from '../nha-khoa/eyes.js'

function checkSurface(g){
  const {position,normal,color}=g.attributes
  assert.ok(g.index.array.every(i=>i<position.count))
  for(const a of [position,normal,color]){
    assert.equal(a.count,position.count)
    assert.ok(a.array.every(Number.isFinite))
  }
}

test('Both arches have 14 distinct crowns and finite gum surfaces',()=>{
  const ids=new Set()
  for(const q of [...teeth,...topTeeth]){
    assert.equal(q.i+1,q.n%10)
    assert.equal(q.maxilla,q.n<30)
    assert.equal(Math.sign(q.x),q.side)
    ids.add(q.n)
    const tooth=crown(q,null,'')
    checkSurface(tooth.geometry)
    assert.equal(tooth.userData.tooth,q.n)
  }
  assert.equal(ids.size,28)
  for(const upper of [true,false]){
    checkSurface(gums(null,0,false,null,upper).geometry)
    checkSurface(gums(null,0,false,[42,41,31,32],upper).geometry)
  }
})

test('Restoring a cavity keeps the same tooth and vertices through each operation',()=>{
  const q=teeth.find(q=>q.n===46)
  const poses=['decay','clean','filled','cured'].map(s=>crown(q,null,s))
  for(const m of poses){
    const {geometry:g}=m
    checkSurface(g)
    assert.deepEqual(g.index.array,poses[0].geometry.index.array)
    assert.deepEqual(m.position,poses[0].position)
    assert.ok(m.rotation.equals(poses[0].rotation))
  }
  const center=m=>m.geometry.attributes.position.getY(m.geometry.attributes.position.count-1)
  assert.ok(center(poses[3])-center(poses[0])>.15)
  assert.notEqual(crown(q,null,'decay',1).rotation.y,poses[0].rotation.y)
})

test('Each eye and its lashes stay on their own side of every face during a blink',()=>{
  const buffer=readFileSync(new URL('../nha-khoa/head.bin',import.meta.url))
  const data=buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength)
  const [n,size,count]=new Uint32Array(data,0,3)
  assert.equal(count,5)
  const offset=12+size*2
  const pose=i=>Float32Array.from(new Int16Array(data,offset+6*n*i,n*3),v=>v/1000)
  const boundary=new Uint16Array(data.slice(offset+6*n*(count+3)+n*5))
  assert.equal(boundary.length,84)
  for(let i=0;i<count;i++){
    const pos=pose(i+1),awake=pose(count+2),ref=pose(0)
    sculpt(pos,ref,awake,i)
    const g=new T.BufferGeometry()
    g.setIndex(new T.BufferAttribute(new Uint16Array(data,12,size),1))
    g.setAttribute('base',new T.BufferAttribute(ref,3))
    g.setAttribute('position',new T.BufferAttribute(pos,3))
    const strands=hair(g,i).geometry
    assert.ok(strands.attributes.position.count>1000)
    assert.ok(strands.attributes.position.array.every(Number.isFinite))
    assert.ok(strands.index.array.every(k=>k<strands.attributes.position.count))
    const parts=eyes(pos,awake,boundary,i)
    for(const [j,{geometry:g}] of parts.entries()){
      const side=j<2?1:-1
      for(const p of [g.attributes.position,g.morphAttributes.position[0]]){
        assert.ok(p.array.every(Number.isFinite))
        for(let k=0;k<p.count;k++)assert.ok(p.getX(k)*side>1)
      }
    }
  }
})
