// A visit consists of named groups of actions. Only the game clock advances.
export const tools = {
  impression:['Khay lấy dấu','Ghi hình dạng cung răng và mô nâng đỡ'],
  partial:['Hàm tháo lắp','Thử và kiểm tra độ khít của hàm giả bán phần'],
  mirror: ['Gương khám', 'Soi bề mặt răng và vùng lợi xung quanh'],
  probe: ['Cây đo túi', 'Kiểm tra rãnh lợi bằng đầu dò có vạch'],
  film: ['X-quang', 'Đặt cảm biến để xem phim mô phỏng'],
  cold: ['Thử lạnh', 'Kiểm tra phản ứng với lạnh'],
  dam: ['Đê cao su', 'Cách ly vùng điều trị'],
  drill: ['Tay khoan', 'Xử lý vùng tổn thương'],
  fill: ['Cây trám', 'Tạo hình miếng trám composite'],
  light: ['Đèn quang trùng hợp', 'Chiếu sáng vật liệu trám'],
  bite: ['Giấy cắn', 'Kiểm tra điểm tiếp xúc khi cắn'],
  scaler: ['Máy cạo vôi', 'Làm sạch cao răng'],
  polish: ['Chổi đánh bóng', 'Đánh bóng bề mặt răng'],
  varnish: ['Cọ fluor', 'Phủ véc-ni fluor'],
  file: ['Trâm nội nha', 'Làm sạch và tạo hình ống tủy'],
  seal: ['Trám tạm', 'Đóng kín tạm thời'],
  gutta: ['Côn gutta', 'Trám bít ống tủy'],
}
const use = (tool, note, tooth, change) => ({tool, note, tooth, change})
const step = (title, ...actions) => ({title, actions})
const inspect = note => step('Khám trong miệng', use('mirror', note))
const xray = note => step('Chụp X-quang', use('film', note))
const decide = (answer, ...others) => step('Chẩn đoán', {kind:'diagnosis', answer, others})
const finish = step('Đánh giá kết quả', {kind:'finish'})
const plan = (days, pain = false) => step('Đơn thuốc & hẹn khám', {kind:'rx', pain}, {kind:'book', days})
const dam = use('dam', 'Đã đặt đê cao su sau bước gây tê mô phỏng.')
const fill = use('fill', 'Vật liệu trám đã được tạo hình.', null, 'filled')
const cure = use('light', 'Miếng trám đã đông cứng. Đã tháo đê.', null, 'cured')
const bite = use('bite', 'Khớp cắn ổn định, không có điểm cộm.')
const restore = [fill, cure, bite]
const gum = 'Viêm lợi do mảng bám', decay = 'Sâu răng đã tạo lỗ', pulp = 'Viêm tủy không hồi phục', spot = 'Mất khoáng men chưa tạo lỗ'
export const cases = [
  {
    id:'decay', topic:'Sâu răng', name:'Minh Anh', age:24, tooth:46,
    result:'Răng 46 đã được phục hồi. Minh Anh ăn nhai thoải mái và không còn ê buốt.',
    visits:[
      {say:'Gần đây em hay bị ê răng hàm bên phải khi uống nước lạnh.', steps:[
        inspect('Có lỗ sẫm màu ở mặt nhai răng 46. Ê ngắn khi lạnh, không đau tự phát.'),
        xray('Phim cánh cắn cho thấy vùng thấu quang vào ngà, chưa sát buồng tủy.'),
        decide(decay, gum, spot),
        step('Trám răng', dam, use('drill','Đã xử lý phần mô sâu và chuẩn bị xoang trám.',null,'clean'), ...restore),
        plan(14)
      ]},
      {say:'Em hết ê rồi, nhưng vẫn muốn kiểm tra xem miếng trám có bị cộm không.', steps:[
        inspect('Miếng trám kín bờ. Lợi quanh răng 46 có màu hồng.'),
        step('Kiểm tra khớp cắn',bite), finish
      ]}
    ]
  },
  {
    id:'gum', topic:'Viêm lợi', name:'Quốc Bảo', age:32, tooth:41,
    result:'Cao răng đã được làm sạch ở ba răng cửa. Lợi bớt đỏ, không còn chảy máu khi kiểm tra.',
    visits:[
      {say:'Mỗi lần đánh răng, phần lợi ở răng cửa dưới của tôi lại chảy máu.',steps:[
        inspect('Lợi đỏ và có cao răng ở ba răng cửa dưới.'),
        step('Đo rãnh lợi',use('probe','Lợi dễ chảy máu. Không thấy mất bám dính trong hồ sơ. Ca này không cần phim mới.')),
        decide(gum, decay, pulp),
        step('Làm sạch cao răng', ...[41,31,42].map(n=>use('scaler','Đã làm sạch cao răng ở răng '+n+'.',n,'scale')),
          ...[41,31,42].map(n=>use('polish','Đã đánh bóng răng '+n+'.',n))),
        plan(21)
      ]},
      {say:'Dạo này tôi đánh răng không còn thấy máu nữa.', steps:[
        inspect('Lợi bớt sưng, bờ lợi gọn hơn lần trước.'),
        step('Đo lại rãnh lợi',use('probe','Rãnh lợi ổn định, không có điểm chảy máu.')),finish
      ]}
    ]
  },
  {
    id:'spot', topic:'Bảo vệ men răng', name:'Thu Hà', age:21, tooth:33,
    result:'Đốm trắng vẫn còn nhưng bề mặt đã nhẵn và không tạo lỗ. Hồ sơ chuyển sang theo dõi.',
    visits:[
      {say:'Em thấy một đốm trắng gần lợi từ khi tháo niềng, không thấy đau.',steps:[
        inspect('Vết trắng đục gần cổ răng 33, bề mặt men còn nguyên. Đã xem phim cũ, không cần chụp lại.'),
        decide(spot, decay, gum),
        step('Chăm sóc men răng',use('polish','Đã làm sạch mảng bám. Đã trao đổi về vệ sinh răng miệng.'),use('varnish','Đã phủ véc-ni lên vùng men mất khoáng.',null,'coat')),
        plan(90)
      ]},
      {say:'Em vẫn thấy đốm trắng, nhưng hình như nó không to thêm.',steps:[
        inspect('So với lần trước, vùng trắng không lan rộng và bề mặt nhẵn hơn.'),finish
      ]}
    ]
  },
  {
    id:'pulp', topic:'Điều trị tủy', name:'Đức Minh', age:37, tooth:36,
    result:'Ống tủy đã trám bít và thân răng được phục hồi. Đức Minh không còn đau về đêm. Đã ghi kế hoạch đánh giá phục hình bảo vệ múi.',
    visits:[
      {say:'Răng hàm trái đau cả lúc tôi không ăn, đêm qua đau đến mất ngủ.',steps:[
        step('Khám & thử tủy',use('mirror','Lỗ sâu lớn trên răng 36. Không sốt hay sưng lan.'),use('cold','Đau còn kéo dài sau thử lạnh, răng đối chứng đáp ứng ngắn.')),
        xray('Phim quanh chóp cho thấy lỗ sâu sát buồng tủy. Đối chiếu với thử lạnh và cơn đau tự phát.'),
        decide(pulp, gum, spot),
        step('Điều trị tủy lần đầu',dam,use('drill','Đã mở đường vào buồng tủy.',null,'clean'),
          use('file','Đã tạo hình và bơm rửa hệ thống ống tủy.'),use('seal','Miếng trám tạm đã kín. Đã tháo đê.',null,'temp')),
        plan(7,true)
      ]},
      {say:'Tôi đã ngủ được, răng không còn đau tự phát. Miếng trám tạm vẫn còn.',steps:[
        inspect('Miếng trám tạm còn kín. Không đau khi gõ.'),
        step('Trám bít ống tủy',dam,use('file','Đã bỏ trám tạm, làm sạch và làm khô ống tủy.',null,'clean'),
          use('gutta','Đã trám bít hệ thống ống tủy.',null,'sealed')),
        xray('Phim kiểm tra cho thấy đường cản quang trong các ống tủy.'),
        step('Phục hồi thân răng',...restore),plan(30)
      ]},
      {say:'Hơn mấy tuần nay tôi nhai bên trái được rồi.',steps:[
        inspect('Phục hồi ổn định. Không đau tự phát hoặc sưng lợi.'),
        step('Kiểm tra khớp cắn',bite),finish
      ]}
    ]
  },
  {
    id:'bridge', topic:'Mất nhiều răng', name:'Văn Hùng', age:62, tooth:13,
    remaining:[11,13,21,23,24,31,32,33,41,42,43],
    result:'Hai hàm tháo lắp đã ổn định. Chú Hùng nhai hai bên dễ hơn và không còn bị cấn khi nói.',
    visits:[
      {say:'Chú mất gần hết răng hàm, ăn gì cũng phải nhai bằng răng trước.',steps:[
        step('Khám hai hàm',use('mirror','Hàm trên còn năm răng, vùng răng sau mất nâng đỡ hai bên.',13),
          use('mirror','Hàm dưới còn sáu răng trước. Đã đánh giá các răng còn lại và mô nâng đỡ.',43)),
        xray('Phim toàn cảnh mô phỏng ghi nhận nhiều khoảng mất răng phía sau ở cả hai hàm.'),
        decide('Mất răng bán phần hai hàm','Mất răng toàn bộ',pulp),
        step('Lấy dấu & ghi khớp cắn',use('impression','Đã lấy dấu hàm trên sau khi thống nhất phương án hàm tháo lắp.',13),
          use('impression','Đã lấy dấu hàm dưới và ghi tương quan hai hàm để gửi labo.',43)),
        plan(21)
      ]},
      {say:'Chú muốn thử xem hàm mới có ôm sát lợi không.',steps:[
        inspect('Niêm mạc ổn định. Đã kiểm tra mẫu thử từ labo.'),
        step('Thử hàm tháo lắp',use('partial','Hàm trên đã vào vị trí. Kiểm tra nâng đỡ và lưu giữ.',13,'top'),
          use('partial','Đã lắp hàm dưới và kiểm tra sự ổn định.',43,'both')),
        step('Kiểm tra khớp cắn',use('bite','Đã cân chỉnh tiếp xúc. Bệnh nhân tập tháo lắp và vệ sinh hàm.',46)),plan(7)
      ]},
      {say:'Lúc mới mang hơi lạ, giờ chú ăn được cả hai bên rồi.',steps:[
        step('Kiểm tra sau lắp',use('mirror','Không thấy điểm loét ở vùng nền hàm trên.',16),
          use('mirror','Lợi hàm dưới ổn định. Hai hàm giữ tốt khi nói và nhai.',46)),
        step('Đánh giá tiếp xúc',bite),finish
      ]}
    ]
  }
]

export const initial = () => ({visit:0, index:0, day:1, cost:0, log:[], scaled:[], films:[], surface:'initial'})
export function current(c,s) {
  if(s.done) return {kind:'done'}
  if(s.due) return {kind:'wait'}
  if(s.review) return {tool:'mirror', tooth:c.tooth, note:s.review, review:true}
  const visit = c.visits[s.visit]
  const actions = visit.steps.flatMap((group, g)=>group.actions.map((a,i)=>({ ...a, group:g, part:i, tooth:a.tooth || c.tooth })))
  return actions[s.index]
}
export const score = s => Math.max(0,100-s.cost)
export const intervals = days => [days/2,days,days*2].map(Math.ceil)
export const meds = ['Không kê thuốc', 'Giảm đau mô phỏng', 'Kháng sinh']
export function act(c,s,value) {
  const a = current(c,s)
  const log = (title,note)=>s.log.push({day:s.day,title,note})
  const miss = msg => { s.cost+=5; return msg }
  if (s.done) return
  if (a.kind==='wait') {
    if (value!=='next') return
    s.day=s.due
    delete s.due
    if (s.day<s.goal) {
      s.review='Lần kiểm tra sớm chưa đủ để đánh giá theo kế hoạch. Bệnh nhân sẽ quay lại vào ngày '+s.goal+'.'
    } else {
      if (s.day>s.goal) s.review='Đã cập nhật triệu chứng và kiểm tra lại vùng điều trị do trễ hẹn.'
      s.visit++
      s.index=0
      delete s.goal
    }
    return
  }
  if (a.review) {
    if(value!==a.tool) return miss('Dùng gương để kiểm tra lại trước.')
    log('Kiểm tra bổ sung',a.note)
    if(s.goal) s.due=s.goal
    delete s.review
    return
  }
  if(a.tool) {
    if(value!==a.tool) return miss('Bước này cần '+tools[a.tool][0].toLowerCase()+'.')
    if(a.tool==='film') s.films.push({day:s.day,note:a.note,sealed:s.surface==='sealed'})
    if(value==='dam')s.isolated=true
    if(value==='seal'||value==='light')delete s.isolated
    if(a.change==='scale') s.scaled.push(a.tooth)
    else if(a.change) s.surface=a.change
    log(tools[value][0],a.note)
  } else if(a.kind==='diagnosis') {
    if(value!==a.answer) return miss('Chưa khớp với kết quả khám. Xem lại dấu hiệu trong hồ sơ.')
    log('Chẩn đoán',value)
  } else if(a.kind==='rx') {
    if(value!==meds[+a.pain]) return miss(value===meds[2]?'Hồ sơ không có chỉ định kháng sinh.':'Kiểm tra lại nhu cầu giảm đau trong hồ sơ.')
    log('Đơn mô phỏng',value)
  } else if(a.kind==='book') {
    if(!intervals(a.days).includes(value)) return
    s.due=s.day+value
    s.goal=s.day+a.days
    if(s.goal!==s.due) s.cost+=5
    log('Lịch hẹn','Ngày '+s.due+' • Sau '+value+' ngày')
  } else if(a.kind==='finish') {
    if(value!=='finish') return
    s.done=true
    log('Kết ca',c.result)
  }
  s.index++
}
