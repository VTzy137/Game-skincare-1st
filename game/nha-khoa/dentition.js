import * as T from 'three'
import {clamp,lerp,smooth} from '../src/core/space.js'
import {surface} from './surface.js'
const {sin,cos,exp,abs,PI,sqrt,hypot}=Math
const bell=(u,r)=>exp(-(u*u)/(r*r))

// Distances along the arch, in cm. Each arch has its own incisor widths,
// transition from the anterior arc to the posterior segments and gum sockets.
function arch(s,maxilla){
  const R=maxilla?2.29:2.08
  const t=clamp(s/R,-1.39,1.39)
  const tail=s-t*R
  return { x:R*sin(t)+tail*cos(t), z:2.32-R*(1-cos(t))-tail*sin(t),t }
}
function row(maxilla){
  const widths=maxilla?[.84,.66,.76,.69,.68,1.035,.96]:[.545,.603,.693,.704,.728,1.098,1.037]
  const depths=maxilla?[.694,.616,.795,.906,.882,1.124,1.087]:[.586,.608,.728,.785,.836,1.057,1.01]
  const heights=maxilla?[1.154,1.045,1.094,.983,.951,.904,.864]:[1.017,1.034,1.071,.943,.932,.914,.897]
  const result=[]
  for(const side of [-1,1]){
    let dist=0
    widths.forEach((w,i)=>{
      const n=(maxilla?(side<0?11:21):(side<0?41:31))+i
      const s=side*(dist+w/2),p=arch(s,maxilla)
      const shift=.013*sin(n*7.7)
      result.push({...p,x:p.x+shift*sin(p.t),z:p.z+shift*cos(p.t),s,side,n,w,i,
        maxilla,d:depths[i],h:heights[i]+.018*sin(n*5.71)})
      dist+=w
    })
  }
  return result
}
export const teeth=row(false)
export const topTeeth=row(true)

export function gums(mat,inflamed,bleeding,remaining,maxilla=false,mouth){
  const row=maxilla?topTeeth:teeth
  const last=row.at(-1),end=last.s+last.w/2
  const retained=remaining?row.filter(q=>remaining.includes(q.n)):[]
  return surface(420,96,(u,t)=>{
    const dist=(2*u-1)*(end+.49),s=clamp(dist,-end+.09,end-.09)
    const cap=sqrt(Math.max(.00001,1-((dist-s)/.58)**2))
    const {x,z,t:a}=arch(s,maxilla)
    const front=cos(t),top=sin(t)
    const near=row.reduce((best,q)=>abs(q.s-s)<abs(best.s-s)?q:best)
    const local=abs(near.s-s)/near.w
    // Blend the lowered ridge into each retained socket, including single
    // tooth gaps. A hard switch at the midpoint makes a vertical step.
    let support=remaining?0:1
    for(const q of retained)support=Math.max(support,1-smooth(-.095,.19,abs(q.s-s)-q.w*.5))
    const ridge=cos(local*PI*2)*support
    const w=(maxilla?.565:.5)+.229*smooth(1.45,4.4,abs(s))-.045*(1-support)
    const swell=mouth?mouth[near.n].red*.01:inflamed*bell(s+.26,1.16)
    const radius=(w+.039*ridge-.073*top+.03*swell+.016*sin(s*7.2))*Math.sign(front)*abs(front)**.76*cap
    // The papilla fills the embrasure. Its peak lies between neighbouring necks.
    const papilla=(1-ridge)*.5
    const neck=lerp(-.045,.143+.278*papilla**1.38+.055*swell+.019*sin(5*s),support)
    const edge=hypot(local*2.19,radius*2/near.d)
    const collar=bell(edge-.948,.129)*support*smooth(.42,.86,top)
    const y=.082*collar-.49+(.51+neck*smooth(.12,.84,top)+.034*sin(2.2*s)*top)*Math.sign(top)*abs(top)**.68*cap
    const socket=support*(1-smooth(.78,1.18,hypot(local*2,radius*2/near.d)))
    const margin=smooth(-.28,neck,y)
    const color=new T.Color('#a23946').lerp(new T.Color('#ea918d'),.15+.74*margin)
    color.lerp(new T.Color('#c95660'),.31*bell(y+.36,.21))
    color.lerp(new T.Color('#ffb1a4'),.34*collar)
    color.lerp(new T.Color('#8f3340'),.18*bell(edge-1.16,.092)*support*margin)
    if(mouth)color.lerp(new T.Color("#d81a31"),swell*.82*margin)
    else if(inflamed)color.lerp(new T.Color('#dc354a'),inflamed*smooth(-.35,.15,y)*(1-smooth(.76,1.4,abs(s+.25))))
    if(bleeding)color.lerp(new T.Color('#920c19'),smooth(-.12,.03,y)*bell(s+.54,.11)*bell(radius-.23,.18))
    color.multiplyScalar((1-.17*smooth(.72,1,top)-.41*socket)*(.96+.056*ridge)*(.52+.48*smooth(-1,-.18,y)))
    return [x+sin(a)*radius+cos(a)*(dist-s),y,z+cos(a)*radius-sin(a)*(dist-s),color]
  },mat)
}

// Local coordinates point distally (+x) and toward the cheek (+z).
// Cusps store a centre, two widths and height. Polylines trace the major sulci.
const premolar={
  cusps:[[-.06,.51,.43,.365,.182],[.065,-.5,.46,.36,.144]],
  grooves:[[[-.58,.02],[-.28,-.035],[0,.012],[.26,-.049],[.56,-.02]],
    [[-.56,.29],[-.39,-.023],[-.59,-.3]],[[.58,.26],[.39,-.03],[.57,-.31]]]
}
const firstLower={
  cusps:[[-.46,.492,.37,.342,.177],[.16,.55,.321,.326,.156],[.643,.28,.245,.365,.129],
    [-.445,-.525,.345,.357,.2],[.419,-.483,.358,.371,.19]],
  grooves:[[[-.7,.02],[-.38,.048],[-.174,-.04],[.051,.066],[.33,-.079],[.622,-.16]],
    [[-.176,-.04],[-.115,.227],[-.182,.59],[-.17,.93]],
    [[.33,-.079],[.397,.227],[.53,.575],[.64,.82]],
    [[.05,.07],[.043,-.23],[-.057,-.57],[.004,-.923]],
    [[-.64,.27],[-.47,.035],[-.64,-.23]],[[.668,.08],[.528,-.13],[.636,-.366]]]
}
const secondLower={
  cusps:[[-.456,.49,.38,.344,.155],[.43,.47,.382,.37,.146],[-.446,-.51,.377,.33,.187],[.42,-.482,.338,.349,.172]],
  grooves:[[[-.675,.04],[-.393,.007],[-.03,.056],[.345,-.039],[.678,.012]],
    [[-.049,.94],[-.022,.42],[-.032,.056],[.04,-.3],[-.033,-.89]],
    [[-.56,.23],[-.4,.01],[-.59,-.27]],[[.58,.24],[.39,-.04],[.56,-.23]]]
}
const upperMolar={
  cusps:[[-.488,.5,.36,.349,.176],[.348,.457,.359,.314,.154],[-.324,-.46,.462,.418,.198],
    [.55,-.48,.29,.325,.125],[-.51,-.795,.192,.18,.041]],
  grooves:[[[-.644,.025],[-.368,.08],[-.145,-.06],[.087,-.158]],
    [[-.143,-.06],[-.021,.23],[-.124,.62],[-.072,.92]],
    [[.655,.06],[.394,-.066],[.218,-.359],[.174,-.628],[.214,-.879]],
    [[-.59,.32],[-.415,.07],[-.63,-.21]],[[.079,-.161],[.28,-.09],[.405,-.069]]]
}
function chewingSurface(q){
  const pattern=q.i<5?premolar:q.maxilla?upperMolar:q.i===5?firstLower:secondLower
  const edges=[]
  for(const line of pattern.grooves){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z
      edges.push([x,z,dx,dz,1/(dx*dx+dz*dz)])
    }
  }
  return (x,z)=>{
    let peak=0,dist=100
    for(const [a,b,rx,rz,h] of pattern.cusps){
      const weight=q.i===3&&!q.maxilla&&b<0?.58:q.i===6&&q.maxilla&&a>.5?.7:1
      peak+=h*weight*bell(x-a,rx)*bell(z-b,rz)
    }
    const u=x+.016*sin(19*z+q.n),v=z+.018*sin(16*x+q.n*.37)
    for(const [a,b,dx,dz,k] of edges){
      const t=clamp(((u-a)*dx+(v-b)*dz)*k)
      const r=(u-a-t*dx)**2+(v-b-t*dz)**2
      if(r<dist)dist=r
    }
    const groove=(.65*exp(-dist/.00175)+.35*exp(-dist/.016))*bell(x,.735)*bell(z,.649)
    const ridge=q.maxilla&&q.i>=5?.068*bell(x-.76*z,.215)*bell(z,.58):0
    const fossa=bell(x,.566)*bell(z,.42)
    return [1.13*peak+ridge-.083*fossa-.053*groove+.053*bell(abs(x)-.696,.163)*bell(z,.5),groove]
  }
}

export function crown(q,mat,state,identity=0,care){
  const {i,w,d,h,maxilla,side,n:seed}=q
  const front=i<3, canine=i===2, molar=i>4
  const decay=state==='decay'||state==='pulp'
  const open=state==='clean'||state==='sealed'
  const occlusal=chewingSurface(q)
  // Small departures from symmetry are repeatable across visits and treatment.
  const phase=seed*3.71+identity*12.03
  const tilt=(state==='prosthesis'?.025:[.062,.095,.074,.085,.122][identity])*sin(phase)
  const wear=[.006,.031,0,.017,.046][identity]
  const mesh=surface(front?66:92,front?88:120,(u,t)=>{
    // Superellipse rings form a tapered cervical third, a contact bulge and a rounded edge.
    const v=Math.min(1,u/.5),f=Math.max(0,(u-.5)/.5),bend=f*PI/2,top=sin(bend)
    const a=cos(t),b=sin(t),power=front?(canine?2.28:3.64):molar?(maxilla?2.65:2.94):2.26
    const polar=(abs(a)**power+abs(b)**power)**(-1/power)
    const width=front?.59+.406*smooth(0,.98,v):.671+.329*sin(2.17*v-.19)
    const r=cos(bend)*polar
    const x=a*r*width*side,z=b*r
    const bevel=front?(canine?.215:.112):.238
    let y=lerp(-.245,h-bevel,v)+top*bevel
    let groove=0,depth=1,drift=0,across=x
    if(front){
      const round=canine?.164:.024
      y+=v*v*(round*(1-sqrt(x*x+.013))-.046*x*x-.043*smooth(.35,1,x)+.008*sin(10*x+.67*seed))
      depth=.81+.166*sin(3.7*v)-(.41-(canine?.135:0))*v*v
      const lobe=bell(x+.06,.31)+.58*bell(abs(x)-.67,.22)
      drift=.114*v+.048*lobe*v+.016*sin(seed)*v*v
      if(z<0)drift+=.061*bell(v-.765,.192)*bell(x,.55)-.053*bell(v-.439,.13)
      across*=1.037+.093*z-.043*(1-v)
      y+=v*v*(.009*lobe-.004*cos(17*x+seed*.7))
      y-=wear*v**3
    }else{
      depth=.764+.227*sin(v*2.05-.12)
      if(molar&&maxilla)across-=.131*z
      if(molar&&!maxilla&&i===5)depth*=1-.11*smooth(.15,.9,x)
      if(!molar)across*=1+.059*z
      if(f>0){
        const [height,g]=occlusal(x,z)
        groove=g
        y+=top*height
      }
      const waist=bell(x+.05,.16)*smooth(.2,.95,v)
      depth-=.045*waist
      const split=bell(x+.15,.125)+(i===5&&!maxilla?bell(x-.54,.104):0)
      depth-=.041*split*bell(v-.94,.27)*smooth(.45,.96,z)
      across*=1-.045*bell(x-.91,.25)*bell(z+.43,.4)
      drift=.024*sin(seed+2.51)*v
    }
    // Warm dentine at the neck and a paler, cooler translucent edge.
    const color=new T.Color('#f7eedc').lerp(new T.Color('#bc8141'),(.61+.099*sin(seed)+.11*Number(canine))*(1-smooth(.09,.89,y)))
    const edge=smooth(h-.263,h+.056,y+.022*sin(x*11+seed))
    color.lerp(new T.Color('#b3c9d6'),(front?.355:.16)*edge)
    if(front)color.lerp(new T.Color('#fff6e2'),.28*bell(y-h+.044,.081)*bell(abs(x)-.55,.22))
    const variation=.97+.034*cos(seed)+.013*sin(17*x+z*2+seed)+.006*sin(30*y+x*3)
    color.multiplyScalar(variation*(1-.27*abs(x)**7)*(.49+.51*smooth(.165,.525,y)))
    if(!front){
      color.lerp(new T.Color('#a16930'),Math.min(.45,groove*.45))
      color.multiplyScalar(1-top*.18*bell(x,.63)*bell(z,.63)-.18*groove)
    }
    const radius=hypot(x+.061,z-.019)*(1+.12*sin(t*7)+.052*sin(t*13+seed))*(state==='pulp'?.74:1)
    if((decay||open)&&f>0){
      const hole=1-smooth(.205,.42,radius)
      y-=hole*.173
      color.lerp(new T.Color(open?'#dea86d':'#774320'),1-smooth(.263,.52,radius-.148*groove))
      color.lerp(new T.Color(open?'#a16f43':'#170c08'),hole)
    }
    if(state==='temp'||state==='filled'||state==='cured'){
      const patch=1-smooth(.325,.41,radius)
      y+=patch*(.037+.031*groove)
      color.lerp(new T.Color(state==='temp'?'#d7c6aa':state==='filled'?'#b0ddff':'#f0e5ce'),patch)
    }
    color.lerp(new T.Color('#d39b53'),wear*1.26)
    if(state==='prosthesis')color.lerp(new T.Color('#fff7e1'),.24)
    if(state==='aged'){
      color.lerp(new T.Color('#ae7535'),.11+.23*(1-smooth(.23,.6,y)))
      y-=v**3*(.084+.014*cos(seed))
    }
    let build=0
    if(state==='tartar'){
      const edge=.42+.057*sin(8*t)+.024*sin(26*t)+.075*x*x
      const scale=1-smooth(edge-.047,edge+.014,y)
      color.lerp(new T.Color('#c98838').multiplyScalar(.94+.19*sin(t*15+seed)*cos(56*y)),scale*.86)
      build=.039*scale*(.88+.12*sin(t*23))
    }
    if(['spot','coat','stable'].includes(state)&&z>.25){
      const spot=hypot(x+.18,(y-.51)*2.32)+.022*sin(22*x+8*y)
      const white=state==='coat'?new T.Color('#fff3a9'):new T.Color('#edfaff').multiplyScalar(1.36)
      color.lerp(white,(1-smooth(.22,.47,spot))*(state==='stable'?.55:1))
    }
    if(care){
      const band=.25+care.plaque*.0035+.044*sin(t*7+seed)+.04*sin(17*t)
      const deposit=(1-smooth(band-.063,band+.027,y))*care.plaque*.008
      color.lerp(new T.Color(care.dye?'#93155f':'#c6a454'),deposit)
      if(care.fluor)color.lerp(new T.Color('#f4d38a'),.11*care.fluor)
      if(care.relief)color.lerp(new T.Color('#bdeaf8'),.093*care.relief)
    }
    return [side*across*w*.511+a*build,y,z*d*.51*depth+drift+b*build,color]
  },mat)
  mesh.position.set(q.x,0,q.z)
  mesh.rotation.y=q.t+tilt
  mesh.rotation.x=(front?(maxilla?-.065:.014):.012)+.031*cos(seed*2)
  mesh.rotation.z=.034*sin(seed*5+identity)
  mesh.userData.tooth=q.n
  return mesh
}
