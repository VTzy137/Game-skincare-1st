import {kit,racks,extra,sandbox,summary,nextDay,applyFree} from './free.js'
import '../src/ui/style.css'
import '../src/ui/exam.css'
import { paintSurfaces } from '../src/ui/surfaces.js'
import { icon as clinicIcon } from '../src/ui/icons.js'
import './style.css'
import { jaw } from './jaw.js'
import { cases, tools, initial, act, current, intervals, score, meds } from './cases.js'
import { icon, avatar, toolArt, gradients } from './art.js'
import { filmArt } from './film.js'
import { recall, remember } from '../src/ui/storage.js'

const $=q=>document.querySelector(q)
const modal=$('dialog'), canvas=$('canvas'), stage=$('#stage'), target=$('#target')
let guide, view='face',lamp=true,closed=false,mark=true
paintSurfaces(document.body)
const key='dental.v1'
const saved=recall(key,{})
const profiles=saved.profiles||{}
let c=cases.find(c=>c.id===saved.id)||cases[0],s,a,selected,tray,sound=saved.sound??true
let audio, hold, drag, timer, px, py, filmIndex, before=false
const worlds=saved.worlds||{}
let free=saved.free??true,rack='Khám'
const save=()=>remember(key,{id:c.id,profiles,sound,free,worlds})
const day=n=>'Ngày '+String(n).padStart(2,'0')
const btn=(key,sign,label,extra='')=>`<button data-do="${key}" title="${label}" aria-label="${label}" ${extra}>${icon(sign)}</button>`
const action=(key,text,sign='arrow')=>`<button class="primary" data-do="${key}">${text} ${icon(sign)}</button>`
const notice='Trò chơi mô phỏng. Thời gian, phim và đơn thuốc đều hư cấu, không dùng để điều trị.'
document.body.insertAdjacentHTML('afterbegin',gradients)
function beep(freq=740,duration=.09) {
  if(!sound||!window.AudioContext)return
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime
  o.frequency.value=freq
  g.gain.setValueAtTime(.035,now)
  g.gain.exponentialRampToValueAtTime(.0001,now+duration)
  o.connect(g).connect(audio.destination)
  o.start()
  o.stop(now+duration)
}
const model=jaw(canvas,(x,y,z,mode)=>{
  stage.dataset.view=mode
  px=x; py=y
  target.style.left=x+'px'
  target.style.top=y+'px'
  target.classList.toggle('below',y<106)
  stage.classList.toggle('zoom',z>1)
})
function header(){
  $('header').innerHTML=`<button class="gear" data-do="cases">${icon('grid')} Chọn ca</button>
    ${btn('sound',sound?'audio':'mute',sound?'Tắt âm thanh':'Bật âm thanh','class="gear"')}${btn('help','help','Cách chơi','class="gear"')}`
}
function symptoms(){
  const reports={
    decay:['Ê ngắn khi lạnh · 3/10','Đã hết ê · 0/10'],
    gum:['Chảy máu khi chải răng','Không còn chảy máu khi chải'],
    spot:['Đốm trắng, không đau','Đốm trắng không lan rộng'],
    pulp:['Đau về đêm · 8/10','Hết đau tự phát · 1/10','Ăn nhai dễ chịu · 0/10'],
    bridge:['Khó nhai hai bên','Đang thử hàm','Ăn nhai hai bên tốt hơn']
  }
  if(c.id==='pulp'&&!s.visit&&s.index>=2&&!s.isolated&&s.surface==='initial')return 'Đau kéo dài sau thử lạnh · 9/10'
  if(c.id==='gum'&&!s.visit&&s.index>=2&&!s.scaled.length)return 'Chảy máu khi thăm dò'
  if(c.id==='gum'&&s.day>1&&!s.visit)return 'Lợi bớt đỏ, đang theo dõi'
  if(s.surface==='temp'&&!s.visit)return 'Còn đau nhẹ · 2/10'
  if(s.surface==='cured'&&c.id==='decay'&&!s.visit)return 'Đã trám · Chờ đánh giá lại'
  return reports[c.id][s.visit]
}
function freeChart(){
  const stat=summary(s),last=s.log.at(-1)
  const row=(name,value)=>`<div class="stat">${name}<b>${value}%</b><meter min="0" max="100" value="${value}"></meter></div>`
  $('aside').innerHTML=`<div class="chart paper">
    <div class="clip">${clinicIcon.clip}</div><div class="form-title">Khám tự do · ${day(s.day)}</div>
    <div class="who written"><b class="name">${c.name}</b><span>${c.age} tuổi</span></div>
    <div class="allergy marked">${c.topic} · Ê ${stat.pain}/10<span>${s.last||'Khám toàn mặt và hai hàm'}</span></div>
    <div class="chart-body"><section class="field"><div class="caption">Ghi nhận mới nhất</div><p class="written">${last?last.title+' · '+last.note:c.visits[0].say}</p></section>
    <section class="field">${row('Mảng bám',stat.plaque)}${row('Đỏ lợi',stat.red)}${row('Lớp phủ lưỡi',s.coat)}${row('Da khô',s.dry)}${row('Bã nhờn',s.oil)}</section>
    <section class="field">Chạm để dùng dụng cụ. Kéo để xoay. Chạm rồi phóng to để xem sát vị trí vừa khám.</section></div>
    <div class="chart-foot"><button class="button" data-do="films">X-quang</button><button class="button" data-do="log">Bệnh án ${icon('book')}</button></div></div>`
}
function freeTray(){
    const t=kit[selected],art=id=>toolArt(extra[id]?.[2]||id)
    $('footer').innerHTML=`<div class="label"><div class="band"></div><div class="label-top"><div class="label-art">${art(selected)}</div>
      <div><h2>${t[0]}</h2><div class="ingredient">${t[1]}</div></div></div>
      <dl><div><dt>Vị trí</dt><dd>${s.last||'Tùy chọn'}</dd></div><div><dt>Đã khám</dt><dd>${s.log.filter(l=>l.day===s.day&&l.title!=='Theo dõi').length} lượt hôm nay</dd></div></dl>
      <div class="label-foot held caption">Khám tự do</div></div>
      <div class="tray"><div class="racks">${Object.keys(racks).map(k=>`<button data-rack="${k}" aria-pressed="${k===rack}">${k}</button>`).join('')}</div>
      <div class="items">${tray.map(id=>`<button class="item" data-tool="${id}" aria-pressed="${selected===id}" title="${kit[id][1]}"><div class="item-art">${art(id)}</div><div class="item-name"><b>${id==='light'?'Đèn chiếu':kit[id][0]}</b></div></button>`).join('')}</div>
      <div class="tray-foot"><button class="item" data-do="cases">${icon('grid')} Chọn bệnh nhân khác</button></div></div>`
}
function sidebar(){
  if(free)return freeChart()
  const v=c.visits[s.visit], g=a.group??(v.steps.length-1)
  const extra=s.review||(s.due&&s.log.at(-1)?.title==='Kiểm tra bổ sung')
  const diagnosis=s.log.find(x=>x.title==='Chẩn đoán')
  const finding=s.log.filter(x=>x.day===s.day&&x.title!=='Lịch hẹn').at(-1)
  $('aside').innerHTML=`
    <div class="chart paper">
      <div class="clip">${clinicIcon.clip}</div>
      <div class="form-title">Phiếu khám nha khoa</div>
      <div class="who written"><b class="name">${c.name}</b><span>${c.age} tuổi</span></div>
      <div class="allergy marked">Lần khám ${s.visit+1} / ${c.visits.length} · ${extra?'Kiểm tra bổ sung':s.visit?'Tái khám':'Khám lần đầu'}<span>${symptoms()}</span></div>
      <div class="chart-body">
        <section class="field"><div class="caption">Hôm nay bệnh nhân nói</div>
          <p class="says written">“${extra?'Tôi đến khác ngày dự kiến. Bác sĩ kiểm tra lại giúp tôi nhé.':v.say}”</p></section>
        <section class="field"><div class="caption">Ghi nhận mới nhất</div><p class="written">${finding?.note||'Chưa khám'}</p></section>
        <section class="field"><div class="caption">Chẩn đoán</div><div class="written diagnosis">${diagnosis?.note||'Đang đánh giá'}</div></section>
        <section class="field"><div class="caption">Trình tự buổi khám</div>
          <ol>${s.review?'<li class="active">Kiểm tra bổ sung</li>':v.steps.map((t,i)=>{
            const status=s.done||s.due||i<g?'complete':i===g?'active':''
            return `<li class="${status}"><span>${status==='complete'?icon('check'):i+1}</span>${t.title}${status==='active'&&t.actions.length>1?`<small>${a.part+1}/${t.actions.length}</small>`:''}</li>`
          }).join('')}</ol>
        </section>
      </div>
      <div class="chart-foot"><div><div class="caption">Điểm kỹ năng</div><b class="written">${score(s)} / 100</b></div>
      <button class="button" data-do="log">Bệnh án ${icon('book')}</button></div>
    </div>`
}
function calendar(){
  const end=Math.max(14,s.due||s.day)
  const marks=Array.from({length:14},(_,i)=>Math.round(1+(end-1)*i/13))
  $('.calendar').innerHTML=`<div class="leaf-box"><div class="leaf"><span class="leaf-word">Ngày</span><b class="leaf-day">${s.day}</b></div></div>
    <div class="ruler"><div class="marks">${marks.map(n=>`<span class="${n<=s.day?'lived':''}">${n}</span>`).join('')}
    <div class="cursor" style="left:${(s.day-1)/(end-1)*100}%"><b></b></div></div></div>
    <div class="strip"><div class="strip-text" id="guide" aria-live="polite"></div>
    ${!free&&s.films.length?'<button class="coupon mobile-film" data-do="films"><span>Phim</span></button>':''}
    ${free?'<button class="coupon" data-do="tomorrow"><span>+1 ngày</span></button>':''}<button class="coupon" data-do="log"><span>Lịch sử</span></button></div>`
  guide=$('#guide')
}
const focusView=()=> (a.tooth||c.tooth)<30?'upper':'lower'
function changeView(next){
  cancel()
  closed=false
  view=next
  model.view(view)
  render()
}
function guideText(){
  if(before)return action('before','Về hiện tại · '+day(s.day),'reset')
  if(free)return kit[selected][0]+' · '+(sweepTools.includes(selected)?'Giữ rồi kéo để quét':s.last||'Chạm vào vùng cần khám')
  if(a.tool&&view!==focusView())return action(focusView(), 'Soi '+(focusView()==='lower'?'hàm dưới':'hàm trên')+' · Răng '+a.tooth)
  if(a.tool) return `${icon('mouse')}<span>${selected===a.tool?'Giữ':'Chọn'} <b>${tools[a.tool][0]}</b> ${selected===a.tool?'trên':'cho'} <b>răng ${a.tooth}</b></span>`
  return action('continue',({wait:'Đến ngày hẹn',done:'Kết quả',finish:'Đánh giá',book:'Đặt lịch',rx:'Đơn thuốc',diagnosis:'Chẩn đoán'})[a.kind])
}
function flash(msg){
  clearTimeout(timer)
  guide.classList.add('flash')
  guide.textContent=msg
  timer=setTimeout(()=>{guide.classList.remove('flash');guide.innerHTML=guideText()},2200)
}
function drawTray(){
  if(free)return freeTray()
  const t=tools[selected]
  $('footer').innerHTML=`<div class="label"><div class="band"></div><div class="label-top"><div class="label-art">${toolArt(selected)}</div>
    <div><h2>${t[0]}</h2><div class="ingredient">${t[1]}</div></div></div>
    <dl><div><dt>Vị trí</dt><dd>${a.tool?'Răng '+a.tooth:'Đánh giá hồ sơ'}</dd></div>
    <div><dt>Phim X-quang</dt><dd>${s.films.length?'Đã chụp '+s.films.length+' phim':'Chưa có phim'}</dd></div></dl>
    <div class="label-foot held caption">Đang cầm trên tay</div></div>
    <div class="tray"><div class="tabs"><button aria-pressed="true" data-do="${focusView()}">Dụng cụ</button><button data-do="films">X-quang</button><button data-do="log">Hồ sơ</button></div>
    <div class="items">${tray.map((id,i)=>`<button class="item" data-tool="${id}" aria-pressed="${selected===id}" title="${i+1} · ${tools[id][1]}"><div class="item-art">${toolArt(id)}</div><div class="item-name"><b>${id==='light'?'Đèn chiếu':tools[id][0]}</b></div></button>`).join('')}</div>
    <div class="tray-foot"><button class="item" data-do="cases">${icon('grid')} Chọn bệnh nhân khác</button></div></div>`
}
function render(){
  document.body.classList.toggle('free',free)
  clearTimeout(timer)
  a=free?{}:current(c,s)
  const v=c.visits[s.visit]
  const needed=v.steps.flatMap(t=>t.actions.map(x=>x.tool)).filter(Boolean)
  tray=[...new Set([...needed,'probe','film','scaler','drill','bite','light'])].slice(0,Math.max(7,new Set(needed).size))
  if(free)tray=racks[rack]
  if(!tray.includes(selected))selected=tray[0]
  header()
  sidebar()
  calendar()
  const compare=free?s.log.length>0:s.surface!=='initial'||s.scaled.length||s.isolated
  $('#views').className='exam-controls'
  $('#views').innerHTML=`${['face','upper','lower'].map((name,i)=>`<button data-do="${name}" aria-pressed="${view===name}">${['Khuôn mặt','Hàm trên','Hàm dưới'][i]}</button>`).join('')}
    <div class="optics">${btn('minus','minus','Thu nhỏ')}${btn('plus','plus','Phóng to')}</div>
    <button data-do="lamp" aria-pressed="${lamp}" title="Đèn soi (D)"><i>${clinicIcon.lamp}</i><span class="control-name">Đèn soi</span></button>
    ${btn('reset','reset','Góc nhìn ban đầu')}`
  $('#controls').innerHTML=compare?`<button class="gear" data-do="before" aria-pressed="${before}">${icon('time')}${before?'Hiện tại':'Ban đầu'}</button><button class="gear" data-do="compare">${icon('grid')} So sánh</button>`:''
  if(view==='face'&&!s.isolated)$('#controls').insertAdjacentHTML('beforeend',`<button class="gear" data-do="rest">${closed?'Há miệng':'Khép miệng'}</button>`)
  if(view!=='face'&&a.tool&&!before)$('#controls').insertAdjacentHTML('beforeend',`<button class="gear" data-do="mark">${mark?'Ẩn dấu':'Chỉ răng'}</button>`)
  $('#controls').insertAdjacentHTML('afterbegin',`<button class="gear" data-do="mode">${free?'Theo ca':'Tự do'}</button>`)
  target.hidden=before||!a.tool||view!==focusView()||!mark
  target.innerHTML=`<div class="pin">Răng ${a.tooth}</div><button aria-label="Răng ${a.tooth}"></button>`
  guide.className='strip-text'
  guide.innerHTML=guideText()
  drawTray()
  model.update(c,before?(free?sandbox(c):initial()):s,a.tooth||c.tooth)
}
function enter(next){
  before=false
  view='face'
  closed=false
  c=next
  rack='Khám'
  s=free?(worlds[c.id]??=sandbox(c)):(profiles[c.id]??=initial())
  selected='mirror'
  save()
  model.view(view)
  render()
  if(!free&&!a.tool)dialog(a.kind)
}
function dialog(type){
  cancel()
  if(before){before=false;render()}
  let title,content
  const list=(values)=>`<div class="choices">${values.map((value,i)=>`<button data-value="${i}">${value}${icon('arrow')}</button>`).join('')}</div>`
  const notes=()=>s.log.filter(l=>l.day===s.day).map(l=>l.note).join(' ')
  switch(type){
    case 'compare':{
      title='Đối chiếu hai hàm'
      const images=model.record(c,free?sandbox(c):initial(),s)
      const row=(label,first,last)=>`<div class="pair-row"><span>${label}</span>${first}${last}</div>`
      const photo=(i,side)=>`<img src="${images[i]}" alt="${side} · ${i<2?'Ban đầu':'Hiện tại'}">`
      content=`<div class="comparisons"><div class="pair-row"><b>Ban đầu</b><b>${day(s.day)} · Hiện tại</b></div>
        ${!free&&s.films.length===2?row('Phim X-quang',...s.films.map(f=>filmArt(c,f))):''}
        ${row('Hàm trên',photo(0,'Hàm trên'),photo(2,'Hàm trên'))}
        ${row('Hàm dưới',photo(1,'Hàm dưới'),photo(3,'Hàm dưới'))}</div>
        <p>${c.name} · ${symptoms()}</p>`
      break
    }
    case 'cases':
      title='Chọn ca điều trị'
      content=`<p>Chọn chủ đề và bệnh nhân. Mỗi hồ sơ lưu riêng trên trình duyệt này.</p><div class="cards">${cases.map((p,i)=>{
        const state=(free?worlds:profiles)[p.id]
        return `<button data-case="${i}" class="${p===c?'chosen':''}">${avatar(p.id)}<div><b>${p.topic}</b><small>${p.name} · ${p.visits.length} lần khám</small><p>${p.visits[0].say}</p><strong>${state?.done?'Đã hoàn thành · '+score(state)+' điểm':state?.due?'Hẹn ngày '+state.due:state?'Tiếp tục · '+day(state.day):'Bắt đầu'}</strong></div></button>`
      }).join('')}</div><button class="text" data-do="restart">${icon('reset')} Chơi lại ca của ${c.name}</button>`
      break
    case 'restart':
      title='Chơi lại ca này?'
      content=`<p>Tiến trình hiện tại của ${c.name} sẽ được thay bằng hồ sơ mới.</p>${action('confirm','Chơi lại','reset')}`
      break
    case 'log':
      title='Hồ sơ của '+c.name
      content=`<p>${c.age} tuổi ${c.remaining?'· Hai hàm':'· Răng '+c.tooth} · ${day(s.day)} · Lần khám ${s.visit+1}</p>
        <blockquote>${c.visits[s.visit].say}</blockquote>
        ${free?'<p>Khám tự do · '+summary(s).plaque+'% mảng bám · '+summary(s).red+'% đỏ lợi</p>':''}
        ${s.films.length?'<button class="text" data-do="films">Xem phim đã chụp</button>':''}
        ${s.log.length?s.log.slice().reverse().map(item=>`<article><b>${item.title}</b> · ${day(item.day)}<br>${item.note}</article>`).join(''):'Chưa có kết quả khám.'}`
      break
    case 'help':
      title='Cách chơi'
      if(free){
        content='<p>Chọn khay và dụng cụ. Chạm trực tiếp vào mặt, môi, lợi, lưỡi hoặc từng răng. Giữ chổi hoặc gạc một lát rồi kéo để quét nhiều vùng. Kéo để xoay và cuộn để phóng to.</p><p>Chọn +1 ngày để theo dõi diễn biến. Xem lịch sử trong bệnh án. Chế độ Theo ca lưu riêng và có hướng dẫn từng bước.</p>'+action('close','Đã hiểu','check')
        break
      }
      content=`<p>Chọn ca ở góc trái. Đọc lời bệnh nhân rồi chọn dụng cụ trên khay bằng chuột hoặc phím số.</p>
      <p><b>Giữ trên vòng tròn xanh</b> đến khi đầy. Trên bàn phím, giữ phím cách. Mỗi lần thao tác sai hoặc chọn sai mất 5 điểm.</p>
      <p>Chạm vào miệng hoặc chọn Hàm trên, Hàm dưới để soi. Kéo mô hình để xoay, cuộn để phóng to. Nút ↺ trả về góc nhìn ban đầu. Sau khi điều trị, chọn Ban đầu để so sánh. Xem lại kết quả trong Hồ sơ bệnh án.</p>
      <p>Chọn lịch hẹn theo kế hoạch riêng của bệnh nhân rồi chuyển thẳng tới ngày đó. Hẹn lệch sẽ phát sinh lần kiểm tra bổ sung.</p>
      ${action('close','Đã hiểu','check')}`
      break
    case 'films': {
      title='Phim X-quang'
      const f=s.films[filmIndex]
      if(free){
        content=f?`<div class="film">${filmArt({...c,tooth:f.n},f)}</div><p>Vùng ${f.n} · ${day(f.day)} · ${f.note}</p>${s.films.length>1?'<button class="text" data-do="flip">Phim khác</button>':''}`:'Chọn X-quang và chạm vào răng cần xem.'
        break
      }
      content=f?`<div class="film">${filmArt(c,f)}</div><p><b>${c.remaining?'Toàn cảnh':'Răng '+c.tooth} · ${day(f.day)}</b><br>${f.note}</p>
        ${s.films.length>1?`<button class="text" data-do="flip">Xem phim lần ${filmIndex?1:2}</button>`:''}
        ${action(a.tool?'close':'continue',a.kind==='diagnosis'?'Chẩn đoán':'Tiếp tục')}`:
        `<p>Hồ sơ chưa có phim. ${['pulp','decay','bridge'].includes(c.id)?'Sau khi khám, chọn cảm biến X-quang và giữ trên răng được đánh dấu.':'Ca này không yêu cầu chụp phim mới.'}</p>${action('close','Về ghế khám')}`
      break
    }
    case 'diagnosis':
      title='Chẩn đoán của bạn'
      content=`<blockquote>${notes()}</blockquote>${list(options())}`
      break
    case 'rx':
      title='Đơn thuốc mô phỏng'
      content=`<p>Đã rà soát bệnh sử, dị ứng và thuốc đang dùng trong hồ sơ giả lập.</p><blockquote>${a.pain?'Bệnh nhân còn đau. Bác sĩ phụ trách đã duyệt phương án giảm đau. Không có dấu hiệu nhiễm trùng lan rộng.':'Bệnh nhân thấy dễ chịu. Hồ sơ không ghi nhận nhu cầu dùng thuốc.'}</blockquote>${list(meds)}`
      break
    case 'book':
      title='Hẹn tái khám'
      content=`<p>${s.log.at(-1).note} · ${day(s.day)}</p><blockquote>${c.name} muốn quay lại sau <b>${a.days} ngày</b> theo kế hoạch của phòng khám.</blockquote>${list(intervals(a.days).map(d=>'Sau '+d+' ngày · '+day(s.day+d)))}`
      break
    case 'wait':
      title='Lịch tái khám'
      content=`<p>${c.name} · ${day(s.day)} → ${day(s.due)}</p><blockquote>${s.due===s.goal?'Đã đặt lịch đúng kế hoạch.':s.due<s.goal?'Lịch sớm hơn kế hoạch. Sẽ có thêm một lần kiểm tra.':'Lịch muộn hơn kế hoạch. Kiểm tra bổ sung khi bệnh nhân trở lại.'}</blockquote>${action('next','Đến ngày '+s.due,'calendar')}`
      break
    case 'finish':
      title='Đánh giá sau tái khám'
      content=`<p>${notes()}</p><blockquote>${c.result}</blockquote>${action('finish','Hoàn thành ca','check')}`
      break
    case 'done':
      title='Hoàn thành ca điều trị'
      content=`<div class="result">${icon('star')} ${score(s)} / 100</div><p>${c.name} · ${s.day-1} ngày theo dõi · ${new Set(s.log.map(l=>l.day)).size} lần khám</p><blockquote>${c.result}</blockquote>
      <button class="button wide" data-do="compare">So sánh trước và sau</button>${action('cases','Chọn ca khác')}<button class="text" data-do="restart">Chơi lại ca này</button>`
      break
  }
  modal.innerHTML=`<div class="heading"><h2 id="title">${title}</h2>${btn('close','close','Đóng')}</div>${content}<div class="error" role="alert"></div><small class="notice">${notice}</small>`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function options(){
  if(a.kind==='rx')return meds
  if(a.kind==='book')return intervals(a.days)
  const choices=[...a.others]
  choices.splice(c.tooth%3,0,a.answer)
  return choices
}
function perform(value){
  const prev=a
  const error=act(c,s,value)
  save()
  if(error){
    beep(210,.2)
    sidebar()
    if(modal.open)modal.querySelector('.error').textContent=error+' (−5 điểm)'
    else flash(error+' (−5 điểm)')
    return
  }
  beep(960,.18)
  modal.close()
  if(value==='next') {closed=false;view='face';model.view(view);selected='mirror'}
  else if(prev.tool&&current(c,s).tool&&prev.tooth&&((prev.tooth<30)!==(current(c,s).tooth<30))){view=current(c,s).tooth<30?'upper':'lower';model.view(view)}
  render()
  if(prev.tool==='film') {filmIndex=s.films.length-1;dialog('films')}
  else if(!a.tool)dialog(a.kind)
  else if(prev.tool){
    target.animate([{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:300})
  }
}
function select(id){
  if(free){cancel();selected=id;before=false;render();return}
  if(before){before=false;render()}
  if(!a.tool){dialog(a.kind);return}
  cancel()
  selected=id
  if(view!==focusView())changeView(focusView())
  else drawTray()
  beep(630)
  clearTimeout(timer)
  guide.className='strip-text'
  guide.innerHTML=guideText()
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if(d.rack){rack=d.rack;select(racks[rack][0])}
  else if(d.tool)select(d.tool)
  else if(d.case){modal.close();enter(cases[d.case])}
  else if(d.value)perform(options()[d.value])
  else if(d.do){
    const actions={
      mode:()=>{cancel();free=!free;enter(c)},
      tomorrow:()=>{cancel();before=false;nextDay(s);save();render();flash(s.log.at(-1).note)},
      close:()=>modal.close(),
      mark:()=>{mark=!mark;render()},
      rest:()=>{closed=!closed;model.closeMouth(closed);b.textContent=closed?'Há miệng':'Khép miệng'},
      face:()=>changeView('face'),upper:()=>changeView('upper'),lower:()=>changeView('lower'),
      lamp:()=>{lamp=model.lamp();render()},
      before:()=>{cancel();before=!before;render()},
      sound:()=>{sound=!sound;save();header();beep()},
      plus:()=>model.zoom(.3),minus:()=>model.zoom(-.3),reset:()=>model.reset(),
      confirm:()=>{modal.close();delete (free?worlds:profiles)[c.id];enter(c)},
      films:()=>{filmIndex=s.films.length-1;dialog('films')},
      flip:()=>{filmIndex=(filmIndex+1)%s.films.length;dialog('films')},
      continue:()=>dialog(a.kind),
      finish:()=>perform('finish'),next:()=>perform('next')
    }
    if(actions[d.do])actions[d.do]()
    else dialog(d.do)
  }
})

function cancel(){
  if(hold){cancelAnimationFrame(hold.frame);model.work(null)}
  if(drag?.frame)cancelAnimationFrame(drag.frame)
  if(drag?.hit)model.work(null)
  hold=drag=null
  stage.classList.remove('working')
  target.style.setProperty('--progress','0turn')
}
const sweepTools=['brush','polish','cleanse','moisture','rinse','balm','saliva','dye']
function previewContact(){
  const d=drag
  if(!d?.hit)return
  const elapsed=performance.now()-d.since
  const f=.51+.32*Math.sin(elapsed*.012)
  model.work(selected,f,null,d.hit)
  if(elapsed<900)d.frame=requestAnimationFrame(previewContact)
}
function start(pointer){
  if(!a.tool||hold||before)return
  if(view!==focusView())changeView(focusView())
  if(selected!==a.tool){perform(selected);return}
  const duration=['file','scaler','drill','fill'].includes(selected)?1250:820
  stage.classList.add('working')
  const change=c.remaining?null:a.change
  model.work(selected,0,change)
  hold={pointer}
  const time=performance.now()
  beep(['drill','scaler'].includes(selected)?1600:480,.36)
  function tick(now){
    const f=Math.max(.001,Math.min(1,(now-time)/duration))
    model.work(selected,f,change)
    target.style.setProperty('--progress',f+'turn')
    if(f<1)hold.frame=requestAnimationFrame(tick)
    else {cancel();perform(selected)}
  }
  hold.frame=requestAnimationFrame(tick)
}
stage.addEventListener('pointerdown',e=>{
  if(e.button!==0||hold||drag||!(e.target===canvas||target.contains(e.target)))return
  const {left,top}=canvas.getBoundingClientRect()
  if(free){
    stage.setPointerCapture(e.pointerId)
    const hit=before?null:model.hit(e.clientX-left,e.clientY-top)
    drag={x:e.clientX,y:e.clientY,hit,moved:false,since:performance.now(),path:[]}
    if(hit){
      model.work(selected,0,null,hit)
      drag.frame=requestAnimationFrame(previewContact)
      guide.textContent=kit[selected][0]+' · '+hit.label
    }
    return
  }
  if(view==='face'&&Math.hypot(e.clientX-left-px,e.clientY-top-py)<canvas.clientHeight*.125){changeView(focusView());return}
  const n=view==='face'?null:model.pick(e.clientX-left,e.clientY-top)
  stage.setPointerCapture(e.pointerId)
  if(!before&&a.tool&&(n===a.tooth||target.contains(e.target)))start(e.pointerId)
  else drag={x:e.clientX,y:e.clientY,n,moved:false}
})
stage.addEventListener('pointermove',e=>{
  if(!stage.hasPointerCapture(e.pointerId))return
  if(drag){
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y
    if(drag.hit&&sweepTools.includes(selected)&&(drag.paint||performance.now()-drag.since>280)){
      drag.paint=true
      const r=canvas.getBoundingClientRect()
      const h=model.hit(e.clientX-r.left,e.clientY-r.top)
      if(!h||Math.hypot(h.x-drag.hit.x,h.y-drag.hit.y)<8)return
      if(drag.path.length<32)drag.path.push(drag.hit)
      drag.hit=h
      model.work(selected,.5,null,h)
      guide.textContent=kit[selected][0]+' · '+h.label
      return
    }
    if(Math.hypot(dx,dy)>5||drag.moved){
      if(drag.hit){model.work(null);drag.hit=null;guide.innerHTML=guideText()}
      model.rotate(dx,dy)
      Object.assign(drag,{x:e.clientX,y:e.clientY,moved:true})
    }
  }
  if(hold){
    const r=canvas.getBoundingClientRect()
    if(Math.hypot(e.clientX-r.left-px,e.clientY-r.top-py)>70&&model.pick(e.clientX-r.left,e.clientY-r.top)!==a.tooth)cancel()
  }
})
stage.addEventListener('pointerup',e=>{
  if(free&&drag?.hit){
    const h=drag.hit, path=drag.path
    cancel()
    model.focus(h)
    let error,applied=0
    const visited=new Set()
    for(const point of [...path,h]){
      const key=point.label
      if(visited.has(key))continue
      visited.add(key)
      error=applyFree(s,point,selected)
      if(!error)applied++
    }
    if(!applied){flash(h.label+' · '+error);return}
    save()
    render()
    beep()
    flash(s.last+' · '+s.log.at(-1).note)
    if(selected==='film'){filmIndex=s.films.length-1;dialog('films')}
    return
  }
  if(drag&&!drag.moved&&drag.n&&!before&&a.tool){
    const kind=['','cửa giữa','cửa bên','nanh','hàm nhỏ thứ nhất','hàm nhỏ thứ hai','hàm lớn thứ nhất','hàm lớn thứ hai'][drag.n%10]
    flash('Răng '+drag.n+' · Răng '+kind+' · Tìm răng '+a.tooth)
  }
  if(hold?.pointer===e.pointerId)flash('Giữ đến khi vòng tròn đầy.')
  cancel()
})
stage.addEventListener('pointercancel',cancel)
window.addEventListener('blur',cancel)
stage.addEventListener('wheel',e=>{if(!hold)model.zoom(-Math.sign(e.deltaY)*.2)},{passive:true})
document.addEventListener('keydown',e=>{
  if(modal.open||e.repeat)return
  if(e.code==='Space'&&a.tool){e.preventDefault();start('space')}
  else if(tray[Number(e.key)-1])select(tray[Number(e.key)-1])
  else if(e.key.toLowerCase()==='d'){lamp=model.lamp();render()}
  else if(e.key.toLowerCase()==='l')model.zoom(.4)
  else if(e.key==='Escape'){cancel();model.reset()}
})
document.addEventListener('keyup',e=>{if(e.code==='Space'&&hold?.pointer==='space')cancel()})
enter(c)
