const paths={
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',
  audio:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.2q-2 1.1-2 2.8m0 3h.01',
  book:'M8 5H5q-1 0-1 2v13h16V7q0-2-1-2h-3M8 3h8v4H8zM8 11h8m-8 4h6',
  cube:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
  xray:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M12 7c-7-4-5 7-3 10 2 2 1-4 3-4s1 6 3 4c2-3 4-14-3-10z',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  focus:'M9 3H3v6M15 3h6v6M3 15v6h6m12-6v6h-6M12 9a3 3 0 1 1 0 6 3 3 0 1 1 0-6',
  mouse:'M12 2q7 0 7 7v6a7 7 0 0 1-14 0V9q0-7 7-7m0 0v8m-7 0h14',
  arrow:'M4 12h16m-6-6 6 6-6 6',down:'M6 9l6 6 6-6',
  check:'M4 12l5 5L20 6', close:'M6 6l12 12M6 18 18 6',
  tooth:'M12 4C6 1 2 4 4 11s3 10 5 10 1-7 3-7 1 7 3 7 3-3 5-10-2-10-8-7Z',
  rotate:'M4 9C-2 15 16 20 21 14c2-3-2-5-5-6M4 5v5h5M12 3v4m0 4v4m0 4v2',
  list:'M4 5l1 1 2-3M4 12l1 1 2-3M4 19l1 1 2-3m4-12h9m-9 7h9m-9 7h9',
  star:'M12 2l3 6.4 7 .9-5.1 5 1.3 7-6.2-3.4-6.2 3.4 1.3-7L2 9.3l7-.9z',
  time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
}
export const icon=name=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
export const logo=`<svg viewBox="0 0 48 48"><path d="M22 7C6 0 0 10 6 25c2 6 4 16 10 16 5 0 2-14 7-14s2 14 7 14c6 0 8-12 10-19C28 25 25 9 31 6z" fill="#2263ed"/><path d="M8 15q2-7 10-4" fill="none" stroke="#a8edff" stroke-width="3" stroke-linecap="round"/><path fill="#13bdc6" d="M37 0q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11"/></svg>`

export function avatar(id){
  const girl=id==='decay'||id==='spot', dark=id==='gum', hair=dark?'#273149':'#472d32'
  const skin=dark?'#d98e62':'#ffbf94'
  return `<svg viewBox="0 0 100 100" aria-hidden="true" style="border-radius:50%;background:${({decay:'#ffdfa9',pulp:'#9dd7fc',gum:'#bee9df',spot:'#e6ccfa',bridge:'#cad5cb'})[id]}">
    ${girl?`<path fill="${hair}" d="M19 42Q18 8 50 8t31 34q-1 22 8 40L13 90z"/>`:''}
    <path d="M9 108Q13 77 50 77t41 31" fill="${girl?'#477ce6':'#287e96'}"/>
    <path fill="${skin}" d="M41 65h18v14q-9 13-18 0z"/>
    <path fill="#ce684a" d="M41 69h18v6q-8 8-18 0z"/>
    <path d="M24 39C24 7 77 5 76 39l-2 17Q70 74 50 75T26 56Z" fill="${skin}"/>
    <path fill="${skin}" d="M28 45Q14 40 21 55l9 4m42-14q14-5 7 10l-9 4"/>
    <path fill="${hair}" d="${girl?'M22 51Q12 10 49 9q34-2 29 43Q66 45 59 25 50 39 26 42l-2 16z':'M23 50Q11 20 28 19 44 0 69 12l8-3-1 10q12 6 0 32l-7-19q-25 8-40 1z'}"/>
    <path stroke="#753f34" stroke-width="2.6" stroke-linecap="round" fill="none" d="M33 43q5-3 10-1m14 0q5-2 10 1"/>
    ${[38,62].map(x=>`<ellipse cx="${x}" cy="50" rx="2.5" ry="3.5" fill="#302739"/><circle cx="${x+.7}" cy="49" r=".8" fill="white"/><ellipse cx="${x}" cy="57" rx="5.5" ry="2.7" fill="#ef785c" opacity=".48"/>`).join('')}
    <path d="M49 53l-1 4 3 .5" fill="none" stroke="#d5805d" stroke-linecap="round" stroke-width="1.6"/>
    <path d="M44 62q6 4 12 0" fill="none" stroke="#93493e" stroke-width="2" stroke-linecap="round"/>
    ${id==='pulp'||id==='spot'?'<path d="M28 46h18v6a9 7 0 0 1-18 0zM54 46h18v6a9 7 0 0 1-18 0zM46 49h8" fill="none" stroke="#343044" stroke-width="2"/>':''}
    ${girl?'<circle cx="23" cy="57" r="2.2" fill="white"/><circle cx="77" cy="57" r="2.2" fill="white"/>':''}
  </svg>`
}

// Draw each instrument in its own local coordinates, tip at the upper left.
const grip=`<rect x="34" y="-5" width="69" height="10" rx="3" fill="url(#metal)"/><path fill="url(#metal)" d="M16-1.4L36-4v8L16 1.4z"/><path d="M38-5v10m3-10v10m57-10v10" stroke="#45536b"/><path d="M46 0h47" stroke="#42586c" stroke-width="9" opacity=".45" stroke-dasharray=".7 1.3"/><rect x="62" y="-5" width="12" height="10" fill="url(#blue)"/>`
const handpiece=`<path fill="url(#metal)" d="M0-5L21-4 40-8H99Q107-8 105 7H39L22 3H0Z"/><rect x="39" y="-8" width="7" height="15" fill="url(#blue)"/><path d="M96-8V7m-4-15V7" stroke="#46546d"/><rect x="-6" y="-10" width="14" height="20" rx="3" fill="url(#steel)"/><path d="M0 10v11" stroke="#59657b" stroke-width="2.5"/>`
const tips={
  impression:'<rect x="22" y="-6" width="77" height="12" rx="4" fill="url(#metal)"/><path d="M5-15C43-23 43 23 5 15" fill="none" stroke="url(#blue)" stroke-width="13" stroke-linecap="round"/><path d="M6-15C43-23 43 23 6 15" fill="none" stroke="#0d294c" stroke-width="5" stroke-dasharray="2 4"/>',
  partial:'<path d="M8-17C56-21 56 21 8 17" fill="none" stroke="#c8686b" stroke-width="17" stroke-linecap="round"/><path d="M7-17C56-21 56 21 7 17" fill="none" stroke="#fff9e7" stroke-width="10" stroke-dasharray="8 1.5"/>',
  mirror:grip+'<path stroke="#718299" stroke-width="4" d="M21 0H8"/><ellipse rx="15" ry="17" fill="url(#steel)" stroke="#637589"/><ellipse rx="12" ry="14" fill="url(#glass)" stroke="#667f91" stroke-width="1.3"/>',
  drill:handpiece,
  polish:handpiece+'<path d="M-4 14h8l3 10H-6z" fill="#40b9b4"/>',
  probe:grip+'<path d="M21 0H8L-3 8l-5-13" stroke="#394f65" fill="none" stroke-width="2"/><path d="M-3 8l-5-13" stroke="white" stroke-dasharray="2 2"/>',
  scaler:'<rect x="29" y="-8" width="75" height="16" rx="8" fill="url(#white)"/><path d="M52 0H33" stroke="url(#blue)" stroke-width="16"/><path d="M32-6L9-1v2l23 5z" fill="url(#metal)"/><path d="M10 0Q-7 0-5 14" fill="none" stroke="#586477" stroke-width="2.5"/>',
  fill:grip+'<path d="M20 0H5L-2 10" stroke="#607384" stroke-width="3" fill="none"/><rect x="-11" y="8" width="14" height="6" rx="2" fill="url(#metal)"/>',
  film:'<path d="M7 0Q3-21 30-15L63-5" fill="none" stroke="#3e5973" stroke-width="4"/><rect x="-9" y="-15" width="42" height="33" rx="7" fill="#2b3548"/><rect x="-8" y="-13" width="38" height="28" rx="6" fill="url(#dark)"/><path d="M15-5h35V6H15z" fill="url(#blue)"/><rect x="44" y="-4" width="60" height="8" rx="3" fill="url(#white)"/><path d="M70-15v30" stroke="#2368d2" stroke-width="6"/>',
  dam:'<rect width="56" height="44" x="5" y="-22" rx="6" fill="#24b5b7" stroke="#7196a2" stroke-width="3"/><path d="M14-12L22 0 13 14 48 12 53-13z" fill="#78ded1"/><ellipse cx="33" rx="9" ry="7" fill="#276575" stroke="url(#steel)" stroke-width="4"/>',
  light:'<rect x="29" y="-10" width="75" height="20" rx="8" fill="url(#blue)"/><rect x="50" y="-7" width="18" height="8" rx="3" fill="#143c74"/><path d="M31 0H4l-9 12" fill="none" stroke="#333955" stroke-width="7"/><ellipse cx="22" rx="6" ry="21" fill="#ff7717" opacity=".85"/><path d="M-3 9l-4 6" stroke="#66d8ff" stroke-width="8"/>',
  bite:'<path d="M0-14h41V12H0z" fill="#347ede"/><path d="M27 0H102M45-6L101 0" stroke="url(#metal)" stroke-width="6"/>',
  file:'<path d="M0 0h65" stroke="#96a2a9" stroke-width="4"/><path d="M0 0h55" stroke="#536780" stroke-width="4" stroke-dasharray="2 2"/><rect x="55" y="-9" width="39" height="18" rx="6" fill="url(#blue)"/><path stroke="#ea5654" stroke-width="5" d="M33-8V8"/>',
  gutta:'<path d="M0 0l90 6V-6z" fill="#e88169"/><path d="M70-5v10h18V-5z" fill="#ffca48"/>',
  seal:grip+'<path d="M21 0H5L-2 10" stroke="#607384" stroke-width="3" fill="none"/><circle cx="-3" cy="11" r="7" fill="url(#white)"/>',
  cold:grip+'<path d="M20 0H5" stroke="#8294a3" stroke-width="3"/><circle r="9" fill="url(#white)"/>',
  varnish:'<path d="M6 4L23 0H100" stroke="#1198ac" stroke-width="6" fill="none"/><circle r="6" cy="5" fill="#f7b135"/>'
}
export const gradients=`<svg width="0" height="0" style="position:absolute"><defs>${Object.entries({
  metal:['495978','bfc5cd','ffffff','b1bfc8','687790','394a5f','91a4b1'],
  steel:['58657c','ffffff','a9b9c9','495874','e4e7eb'],
  blue:['1853b8','77d1fe','2775e6','173e94'],
  white:['7594b5','ffffff','e8eef9','8794ac'],
  glass:['a1c5ee','f8ffff','c3def8','ffffff'],
  dark:['34445c','667f97','374a62']
}).map(([id,colors])=>`<linearGradient id="${id}" x2="${['steel','glass','dark'].includes(id)?1:0}" y2="1">${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`).join('')}</defs></svg>`
export const toolArt=id=>`<svg class="art" viewBox="0 0 124 78" aria-hidden="true"><g transform="translate(${id==='dam'?'24 22':'21 19'}) rotate(27)">${tips[id]}</g></svg>`
