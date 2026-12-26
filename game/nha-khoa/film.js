// Original, schematic radiographs. A bitewing shows opposing crowns while
// the periapical view includes full roots and the post-treatment obturation.
export function filmArt(c,film) {
  if(c.remaining)return panoramic(c.remaining)
  const bite=film.n?film.state!=='pulp':c.id==='decay'
  function tooth(x,y,k,main) {
    return `<g transform="translate(${x} ${y}) scale(${Math.abs(k)} ${k})">
      <path d="M-49 5Q-58-31-32-43Q-22-47-2-38Q22-46 37-39Q55-32 47 7L40 38C49 88 36 157 26 155Q21 154 15 99Q8 58-2 58Q-11 58-18 100C-28 160-38 177-39 129L-42 42Z" fill="url(#bone)" stroke="#f1faff" stroke-width="3" opacity=".88"/>
      <path d="M-46 18Q-40-14-25-20L0-16Q25-26 43 11L41-24Q29-47 0-38Q-55-57-46 18" fill="#faffff" opacity=".45"/>
      <path d="M-30 136Q-32 69-24 9Q0 29 25 9Q23 54 29 137Q17 48 0 40Q-19 43-30 136" fill="#202737" opacity=".82"/>
      ${main&&(!film.n||['decay','pulp','sealed','cured'].includes(film.state))?film.sealed||['cured','sealed'].includes(film.state)?'<path d="M-31 141L-21 29 18 29 28 142" stroke="white" stroke-width="7" fill="none"/><path d="M-23-37H20V26h-43z" fill="#fff"/>':`<path d="M-19-42Q-7-27 0 ${bite?'-6':'19'}Q9-29 24-43" fill="#101626" opacity=".88"/>`:''}
    </g>`
  }
  return `<svg viewBox="0 0 420 265" role="img" aria-label="Phim minh họa răng ${c.tooth}">
    <defs>
      <radialGradient id="bone"><stop stop-color="#88939b"/><stop offset="1" stop-color="#f2f5fe"/></radialGradient>
      <filter id="grain"><feTurbulence baseFrequency=".48" numOctaves="3" seed="8" type="fractalNoise"/><feColorMatrix type="saturate" values="0"/></filter>
      <filter id="blur"><feGaussianBlur stdDeviation="1.9"/></filter>
    </defs>
    <rect width="420" height="265" fill="#181f29"/>
    <g filter="url(#blur)"><path fill="#737b80" d="M0 ${bite?229:110}q85 15 164-4t256 6V265H0z"/>
    ${[-2,-1,0,1,2].map(i=>tooth(210+114*i,(bite?183:76)+i*i*3,1.1,!i)+(bite?tooth(226+114*i,79-i*i*4,-1.11,false):'')).join('')}</g>
    <rect width="420" height="265" filter="url(#grain)" opacity=".31"/>
    <circle cx="210" cy="${bite?156:57}" r="39" fill="none" stroke="#5ae5fa" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="18" y="28" fill="white" font-family="monospace" font-size="18">${bite?'R':'L'} · ${c.tooth}</text>
  </svg>`
}
// Stylised panoramic survey of retained teeth. The removable appliances
// aren't part of the radiograph.
function panoramic(remaining){
  const tooth=n=>{
    const left=n<20||n>40, up=n<30
    const x=(n%10-.5)*21*(left?-1:1)
    const y=(up?101:140)-x*x*.00078
    return `<g transform="translate(${245+x} ${y}) rotate(${-x*.06}) scale(1,${up?-1:1})">
      <path d="M-9 -13Q0 -16 9 -13L8 9Q5 40 0 44Q-5 39 -8 9Z" fill="#e9edf3"/>
      <path d="M-3 0L0 34 3 0Z" fill="#78787e"/></g>`
  }
  return `<svg viewBox="0 0 490 226" role="img" aria-label="Phim toàn cảnh mô phỏng hai hàm trước phục hình">
    <defs><filter id="dust"><feTurbulence baseFrequency=".56" numOctaves="4"/><feColorMatrix type="saturate" values="0"/></filter>
    <filter id="fuzzy"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
    <rect width="490" height="226" fill="#20222a"/>
    <g filter="url(#fuzzy)">
    <path d="M20 35Q30 135 81 160Q245 245 409 160Q460 135 470 35L413 44 388 112Q245 156 102 112L76 43Z" fill="#85888b"/>
    <path d="M32 80Q60 230 245 204Q430 230 458 80" fill="none" stroke="#cbd0d4" stroke-width="5"/>
    <path d="M66 20L98 70Q245 113 392 70L424 20Z" fill="#8f9191"/>
    <path d="M95 20Q160 91 208 33L222 7H100ZM395 20Q330 91 282 33L268 7H390Z" fill="#41434b"/>
    ${remaining.map(tooth).join('')}</g>
    <rect width="490" height="226" filter="url(#dust)" opacity=".33"/>
    <text x="12" y="22" font-size="14" fill="white">R</text><text x="465" y="22" font-size="14" fill="white">L</text>
  </svg>`
}
