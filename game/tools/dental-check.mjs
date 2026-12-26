import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {cases,initial,act,current,meds} from '../nha-khoa/cases.js'
const dir=fileURLToPath(new URL('../out/dental/',import.meta.url))
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu','--use-angle=d3d11']})
try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const skin=process.argv.includes('--skin')
  await page.goto(new URL(skin?'../../ban-choi-thu.html?intro=0&still=1':'../../nha-khoa.html',import.meta.url).href)
  await page.waitForTimeout(750)
  assert.deepEqual(errors,[])
  const shot=async name=>page.screenshot({path:dir+name+'.png'})
  if(skin){
    await page.waitForFunction(()=>window.__game?.ready)
    await shot('skin')
    await browser.close()
    process.exit(0)
  }
  for(const [width,height] of [[390,844],[1366,768],[1280,720]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(320)
    await shot(width)
  }
  assert.deepEqual(errors,[])
  console.log('Captured desktop and phone layouts')
  page.setDefaultTimeout(8500)
  const click = key=>page.locator((key==='before'?'#controls ':key==='cases'?'header ':['upper','lower','face'].includes(key)?'#views ':'')+'[data-do="'+key+'"]:visible').click()
  const select = id=>page.locator('[data-tool="'+id+'"]').click()
  const state = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem('clinic.dental.v1')))
  const explore=async()=> (await state()).worlds.decay
  const tap=async(x,y,label)=>{
    await page.mouse.click(x,y)
    await page.waitForTimeout(200)
    assert.deepEqual(errors,[])
    const data=await explore()
    console.log(data.last)
    assert.ok(data.last?.includes(label),data.last)
  }
  await select('touch')
  await tap(536,314,'Má')
  await page.locator('[data-rack="Chăm sóc"]').click()
  await select('moisture')
  await tap(536,314,'Má')
  await click('lower')
  await select('rinse')
  await tap(642,330,'Lưỡi')
  await select('brush')
  await tap(803,290,'36')
  assert.equal((await explore()).mouth[36].plaque,0)
  await page.mouse.move(620,492)
  await page.mouse.down()
  await page.waitForTimeout(440)
  await page.mouse.move(662,492)
  await page.mouse.up()
  assert.deepEqual(errors,[])
  for(const n of [41,31])assert.equal((await explore()).mouth[n].plaque,0)
  await click('upper')
  await tap(611,187,'11')
  await click('tomorrow')
  await page.reload()
  await page.waitForSelector('[data-do=tomorrow]')
  assert.equal((await explore()).mouth[36].plaque,9)
  if(process.argv.includes('--free')){
    assert.deepEqual(errors,[])
    await browser.close()
    process.exit(0)
  }
  await click('mode')
  await click('rest')
  await page.waitForTimeout(720)
  await shot('rest')
  await click('rest')
  await page.waitForTimeout(720)
  {
    const view=async name=>{await click(name);await page.waitForTimeout(240);await shot(name)}
    if(await page.locator('#views [data-do="lower"]').count()){
      await view('lower')
      await view('upper')
      await view('face')
    }
    await click('plus')
    await click('plus')
    await shot('closeup')
    const turn=async()=>{
      await page.mouse.move(640,242)
      await page.mouse.down()
      await page.mouse.move(733,265,{steps:3})
      await page.mouse.up()
    }
    await turn()
    await shot('side')
    await click('reset')
    await turn()
    await shot('profile')
    await click('reset')
    if(process.argv.includes('--preview')){
      await click('lower')
      await page.keyboard.down('Space')
      await page.waitForTimeout(220)
      await shot('mirror3d')
      await page.keyboard.up('Space')
      assert.deepEqual(errors,[])
      await browser.close()
      process.exit(0)
    }
  }
  assert.deepEqual(errors,[])
  for(const [i,c] of cases.entries()){
    const s=initial()
    await click('cases')
    if(!i)await shot('cases')
    await page.locator('[data-case="'+i+'"]').click()
    if(i) await shot(c.id)
    await click('upper');await shot(c.id+'-upper')
    await click('lower');await shot(c.id+'-lower')
    if(!i){
      await click('mark')
      assert.equal(await page.locator('#target').isVisible(),false)
      await click('mark')
    }
    await click('face');await click('lamp');await click('lamp')
    while(!s.done){
      const a=current(c,s)
      let value=a.tool
      if(!i&&s.visit&&s.index===0){
        await click('before')
        assert.equal(await page.locator('#target').isVisible(),false)
        await click('before')
        await shot('returned')
      }
      if(a.tool){
        await select(a.tool)
        if(a.tool==='drill'&&!i){
          await page.keyboard.down('Space')
          await page.waitForTimeout(300)
          await page.keyboard.up('Space')
          assert.deepEqual((await state()).profiles[c.id],s)
        }
        const {x,y}=await page.locator('#target').boundingBox()
        await page.mouse.move(x,y)
        await page.mouse.down()
        await page.waitForTimeout(450)
        if(!i||c.id==='bridge')await shot(a.tool)
        await page.waitForFunction(([id,n])=>JSON.parse(localStorage.getItem('clinic.dental.v1')).profiles[id].log.length>n,[c.id,s.log.length])
        await page.mouse.up()
        if(a.tool==='film'){
          await shot(c.id+'-film-'+s.visit)
          await page.locator('dialog .primary').click()
        }
      }else if(a.kind==='finish'||a.kind==='wait'){
        value=a.kind==='finish'?'finish':'next'
        if(a.kind==='wait')await page.reload()
        await click(value)
      }else{
        value=a.answer??a.days??meds[+a.pain]
        await page.locator('.choices button').filter({hasText:a.days?'Sau '+value+' ngày':value}).click()
      }
      act(c,s,value)
      assert.deepEqual((await state()).profiles[c.id],s)
    }
    await shot(c.id+'-done')
    await page.locator('dialog [data-do=compare]').click()
    await page.waitForSelector('.comparisons img')
    assert.equal(await page.locator('.comparisons img').count(),4)
    await shot(c.id+'-compare')
    await click('close')
    console.log(c.id+' passed')
  }
  await page.setViewportSize({width:390,height:844})
  await click('before')
  await shot('mobile-compare')
  await click('before')
  await click('cases')
  await click('restart')
  await click('confirm')
  await select('probe')
  await page.keyboard.press('Space')
  assert.equal((await state()).profiles.bridge.cost,5)
  await select('mirror')
  await page.keyboard.down('Space')
  await page.waitForTimeout(1100)
  await page.keyboard.up('Space')
  assert.equal((await state()).profiles.bridge.index,1)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
