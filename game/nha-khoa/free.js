import {tools,initial} from './cases.js'
import {teeth,topTeeth} from './dentition.js'

export const racks={
  'Khám':['mirror','touch','probe','cold','film','bite','impression','partial'],
  'Chăm sóc':['cleanse','moisture','balm','rinse','brush','polish','scaler','dye'],
  'Điều trị':['dam','drill','fill','light','file','gutta','seal','varnish'],
  'Thuốc':['sensitive','varnish','soothe','saliva','balm','moisture']
}
export const extra={
  touch:['Sờ khám','Kiểm tra phản ứng tại điểm chạm','probe'],
  cleanse:['Gạc ẩm','Lau vùng da đã chọn','cold'],
  moisture:['Gel dưỡng','Bổ sung độ ẩm trên da','varnish'],
  balm:['Dưỡng môi','Làm dịu môi khô','seal'],
  rinse:['Rửa miệng','Rửa lưỡi, lợi và niêm mạc','cold'],
  brush:['Chải răng','Làm sạch mảng bám từng răng','polish'],
  dye:['Hiện mảng bám','Nhuộm màu mảng bám trên một răng','varnish'],
  sensitive:['Gel giảm ê','Giảm ê tạm thời trong mô phỏng','seal'],
  soothe:['Gel dịu lợi','Làm dịu vùng lợi được chọn','varnish'],
  saliva:['Gel giữ ẩm','Phủ ẩm niêm mạc và lưỡi','seal']
}
export const kit={...tools,...extra}
export function sandbox(c){
  const s={...initial(),free:true,mouth:{},marks:[],dry:65,coat:60,oil:70,tender:0}
  for(const q of [...teeth,...topTeeth]){
    const n=q.n
    const state=c.remaining?c.remaining.includes(n)?'aged':'gap':
      c.id==='gum'&&[41,31,42].includes(n)?'tartar':
      n===c.tooth&&c.id!=='gum'?c.id:[16,32].includes(n)?'tartar':n===24?'spot':''
    s.mouth[n]={state,plaque:state==='gap'?0:16+(n*17)%47,red:state==='tartar'?82:15,relief:0}
  }
  return s
}
const findings={aged:'Mòn mặt nhai',gap:'Mất răng',decay:'Lỗ sâu mặt nhai',pulp:'Tổn thương sâu, đau kéo dài',spot:'Đốm trắng',tartar:'Cao răng sát lợi',clean:'Đang sửa soạn',filled:'Vật liệu chưa đông',cured:'Đã phục hồi',temp:'Trám tạm',sealed:'Đã trám bít',coat:'Đã phủ fluor',stable:'Đốm trắng ổn định',prosthesis:'Răng phục hình'}
export const pain=t=>Math.max(0,({pulp:8,decay:4,clean:5,temp:2,filled:2,tartar:1}[t.state]||0)-t.relief)
export const summary=s=>{
  const all=Object.values(s.mouth).filter(t=>t.state!=='gap')
  const avg=k=>Math.round(all.reduce((a,t)=>a+t[k],0)/all.length)
  return {plaque:avg('plaque'),red:avg('red'),pain:Math.max(0,...all.map(pain))}
}
function describe(s,h,t){
  if(h.kind==='tooth')return (findings[t.state]||'Men nguyên vẹn')+' · Bám '+t.plaque+'% · Ê '+pain(t)+'/10'
  if(h.kind==='gum')return (t.state==='gap'?'Khoảng mất răng · ':'')+'Đỏ lợi '+t.red+'%'
  if(h.kind==='skin')return 'Bã nhờn '+s.oil+'% · Khô '+s.dry+'%'
  if(h.kind==='lip')return 'Khô môi '+s.dry+'%'
  if(h.kind==='tongue')return 'Lớp phủ lưỡi '+s.coat+'%'
  return 'Đã quan sát · Không thấy bất thường'
}
export function applyFree(s,h,id){
  const t=s.mouth[h.n], tooth=h.kind==='tooth', gum=h.kind==='gum'
  const oral=['gum','tongue','lining','palate'].includes(h.kind)
  let note=''
  const mark=()=>{
    s.marks.push({kind:h.kind,p:h.p,id,day:s.day})
    s.marks=s.marks.slice(-32)
  }
  if(id==='mirror'||id==='touch'){
    note=describe(s,h,t)
    if(id==='touch'&&h.kind==='skin'){s.tender=Math.min(90,s.tender+8);mark()}
  }else if(id==='film'&&(tooth||gum)){
    note=describe(s,h,t)
    s.films.push({day:s.day,n:h.n,state:t.state,note})
  }else if(id==='probe'&&(gum||tooth))note=t.red>60?'Lợi dễ chảy máu':'Đỏ lợi '+t.red+'%'
  else if(id==='cold'&&tooth)note='Phản ứng lạnh '+pain(t)+'/10'
  else if(id==='bite'&&tooth)note=t.state==='filled'?'Vật liệu chưa đông':'Đã kiểm tra tiếp xúc'
  else if(id==='impression'&&(gum||tooth)){s.cast=true;note='Đã lấy dấu hai hàm'}
  else if(id==='partial'&&(gum||tooth)){
    if(!s.cast)return 'Cần lấy dấu trước'
    const gaps=Object.values(s.mouth).filter(v=>v.state==='gap')
    if(!gaps.length)return 'Không có khoảng mất răng'
    for(const v of gaps)v.state='prosthesis'
    s.surface='both';note='Đã thử hàm phục hình'
  }else if(h.kind==='skin'&&['cleanse','moisture'].includes(id)){
    if(id==='cleanse')s.oil=Math.max(0,s.oil-22)
    else s.dry=Math.max(0,s.dry-18)
    mark();note=describe(s,h,t)
  }else if(h.kind==='lip'&&id==='balm'){s.dry=Math.max(0,s.dry-25);mark();note=describe(s,h,t)}
  else if(oral&&['rinse','saliva'].includes(id)){
    if(h.kind==='tongue')s.coat=Math.max(0,s.coat-25)
    if(gum)t.plaque=Math.max(0,t.plaque-8)
    mark();note='Đã làm ẩm · '+describe(s,h,t)
  }else if((gum||tooth)&&id==='soothe'){t.red=Math.max(0,t.red-16);if(gum)mark();note='Đỏ lợi '+t.red+'%'}
  else if(tooth){
    const state=t.state
    switch(id){
      case 'brush':case 'polish': t.plaque=0;t.dye=false;break
      case 'dye':t.dye=true;break
      case 'sensitive':t.relief=3;break
      case 'scaler':t.plaque=0;t.dye=false;if(state==='tartar')t.state='';break
      case 'varnish':t.fluor=3;if(state==='spot')t.state='coat';break
      case 'dam':s.dam=h.n;note='Đã cách ly';break
      case 'drill':
        if(!['decay','pulp'].includes(state))return 'Không có lỗ sâu cần xử lý ở đây'
        t.canal=state==='pulp';t.state='clean';break
      case 'file':if(!t.canal||state!=='clean')return 'Chưa có vùng tủy mở';t.prepared=true;note='Đã sửa soạn ống tủy';break
      case 'seal':if(state!=='clean')return 'Chưa có xoang cần trám';t.state='temp';s.dam=null;break
      case 'gutta':if(!t.prepared||!['clean','temp'].includes(state))return 'Cần sửa soạn ống tủy';t.state='sealed';break
      case 'fill':if(!(state==='sealed'||(!t.canal&&['clean','temp'].includes(state))))return 'Chưa có xoang sẵn sàng trám';t.state='filled';break
      case 'light':if(state!=='filled')return 'Chưa có vật liệu trám';t.state='cured';s.dam=null;break
      default:return 'Chọn vùng phù hợp với dụng cụ'
    }
    note||=describe(s,h,t)
  }else return 'Dụng cụ này dùng ở vùng khác'
  s.last=h.label
  s.log.push({day:s.day,title:kit[id][0]+' · '+h.label,note})
  return null
}

export function nextDay(s){
  s.day++
  for(const t of Object.values(s.mouth)){
    if(t.state==='gap')continue
    t.red=Math.min(100,Math.max(5,t.red+(t.plaque>55||t.state==='tartar'?8:-9)))
    t.plaque=Math.min(100,t.plaque+9)
    t.dye=false
    t.relief=Math.max(0,t.relief-1)
    if(t.fluor&&!--t.fluor&&t.state==='coat')t.state='stable'
  }
  s.oil=Math.min(100,s.oil+12);s.dry=Math.min(100,s.dry+9)
  s.coat=Math.min(100,s.coat+13);s.tender=Math.max(0,s.tender-26)
  s.marks=s.marks.filter(m=>s.day-m.day<3)
  const x=summary(s)
  s.log.push({day:s.day,title:'Theo dõi',note:'Mảng bám '+x.plaque+'% · Đỏ lợi '+x.red+'% · Ê '+x.pain+'/10'})
}
