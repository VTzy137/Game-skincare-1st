import * as T from 'three'
import {makeRng} from '../src/core/rng.js'
import {smooth} from '../src/core/space.js'

const {sin,cos,abs,exp,PI}=Math
const bell=(x,r)=>exp(-((x/r)**2))

// Shape the soft tissue in the coordinates of the common neutral identity.
// Keep displacements local to avoid changing the bite or the eye margins.
export function sculpt(pos,ref,awake,id){
  const slender=[.072,.021,.088,.042,.026][id]
  const corner=[.18,-.08,.12,.04,-.18][id]
  for(let i=0;i<pos.length;i+=3){
    const x=ref[i],u=abs(x),y=ref[i+1],z=ref[i+2]
    const front=smooth(-3,1,z)
    const jaw=bell(y+5,4.3)*smooth(3.4,6,u)*smooth(-7,-1,z)
    pos[i]-=x*slender*jaw
    pos[i+2]+=.19*front*bell(u-4.25,1.64)*bell(y-1.58,1.35)
    const mouth=bell(y+4.1,2.37)*smooth(.56,2,z)
    const lip=bell(y+1.68,.74)*smooth(2.2,3.12,z)
    const peaks=bell(u-.49,.27)-.79*bell(u,.32)
    pos[i]+=x*mouth*bell(u-2.34,1.5)*(.081+.018*sin(id))
    pos[i+1]+=mouth*(corner*bell(u-2.7,.8)+x*.032*cos(id*4))
        +lip*(.083*peaks+.024*cos(4*x+id))
    pos[i+2]+=lip*(.081*peaks+.07)+.092*bell(y+7.1,.34)*bell(u,1.56)*front
    pos[i+2]+=.055*(bell(u-.37,.15)-.64*bell(u,.22))*bell(y+1.01,.54)*front
    // The supratarsal fold follows the opened lid. It flattens during blinking.
    const a=u-3.13,h=y+awake[i+1]-4.94+.34*a*a+.054*a
    const orbital=bell(a,1.21)*smooth(-.3,.82,z)*smooth(3.91,4.26,y+awake[i+1])
    awake[i+2]+=orbital*(.063*bell(h+.14,.12)-.078*bell(h,.096))
    const bag=y-3.49-.18*a*a
    pos[i+2]+=front*bell(a,1.44)*((.031+.022*(id===4))*bell(bag,.21)-.014*bell(bag+.22,.15))
  }
}

// Attach curved fibres to the actual skin by sampling the frontmost triangle
// of the forehead in reference space, then interpolating its patient position.
export function hair(g,id){
  const rng=makeRng(423+id*387)
  const {base,position}=g.attributes, idx=g.index.array
  const cells=new Map()
  const key=(x,y)=>x+256*y
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2]
    if(base.getY(a)<3.7||base.getZ(a)<-6)continue
    const xx=[a,b,c].map(n=>Math.floor(base.getX(n)*5))
    const yy=[a,b,c].map(n=>Math.floor(base.getY(n)*5))
    for(let j=Math.min(...xx);j<=Math.max(...xx);j++)for(let k=Math.min(...yy);k<=Math.max(...yy);k++){
      const n=key(j,k)
      if(!cells.has(n))cells.set(n,[])
      cells.get(n).push(i)
    }
  }
  const v=n=>new T.Vector3().fromBufferAttribute(position,n)
  function sample(x,y){
    let p
    for(const i of cells.get(key(Math.floor(x*5),Math.floor(y*5)))||[]){
      const a=idx[i],b=idx[i+1],c=idx[i+2]
      const dx=x-base.getX(a),dy=y-base.getY(a)
      const bx=base.getX(b)-base.getX(a),by=base.getY(b)-base.getY(a)
      const cx=base.getX(c)-base.getX(a),cy=base.getY(c)-base.getY(a)
      const det=bx*cy-by*cx
      if(abs(det)<1e-8)continue
      const u=(dx*cy-dy*cx)/det,w=(bx*dy-by*dx)/det
      if(u<0||w<0||u+w>1)continue
      const q=v(a).multiplyScalar(1-u-w).addScaledVector(v(b),u).addScaledVector(v(c),w)
      if(!p||q.z>p.z)p=q
    }
    return p
  }
  const points=[],rgb=[],faces=[]
  function strand(curve,width,tint,rise,steps){
    const start=points.length/3
    let prev
    for(let j=0;j<=steps;j++){
      const t=j/steps,p=curve(t)
      if(!p)break
      const r=width*(1-.97*t*t)*(.17+.83*smooth(0,.23,t))
      const delta=prev?p.clone().sub(prev).normalize():new T.Vector3(0,1,0)
      prev=p.clone()
      p.z+=.019+rise*sin(PI*t)
      for(const sign of [-1,1]){
        points.push(p.x+r*sign*delta.y,p.y-r*sign*delta.x,p.z)
        const light=tint*(.53+.58*sin(t*PI))
        rgb.push(light,light*.57,light*.38)
      }
      const k=start+2*j
      if(j)faces.push(k-2,k-1,k,k,k-1,k+1)
    }
  }
  const female=id===0||id===2
  for(const side of [-1,1]){
    for(let i=0;i<285;i++){
      const u=rng()*.89
      const offset=(rng()+rng()-1)*(female?.26:.36)*(1-u*.65)
      const length=.08+.105*rng()
      strand(t=>{
        const s=u+t*length
        return sample(side*(1.33+4*s),5.62+.43*sin(s*3.3)-.44*s*s+offset+(.39-.42*u)*t-.22*t*t)
      },.006+rng()*.006,.023+.066*rng(),.027,5)
    }
    for(let i=0;i<860;i++){
      const u=rng(), x=-1.7+side*u*(side===1?7.85:4.47)
      const y=9.08-.049*x*x-.56*bell(abs(x)-5.8,1.1)+.21*sin(.97*x)+.17*cos(1.45*x)+.32*bell(x+1.7,1)
      const start=y+.63*rng()-.41-(female?.46:.13)*sin(PI*u)
      const sweep=(.55+rng())*(female?1.8:.93)
      const bow=.46+.92*rng()
      strand(t=>sample(x+side*sweep*t,start+bow*sin(t*2.25)+(.93-1.8*u)*t),
        .012+rng()*.023,id===4&&rng()<.25?.28:.008+.055*rng()**2,.13+.28*rng(),10)
    }
    if(female)for(let i=0;i<580;i++){
      const r=rng(),h=6.3+2*rng(),w=6.61+3.7*r
      const depth=-10.7-2.9*rng(),curl=rng()*6
      strand(t=>new T.Vector3(side*(w+.29*sin(t*9+curl)+.38*t*t),h-26*t,depth+3.7*smooth(.31,.7,t)),.043,.012+.042*rng(),.35,24)
    }
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(points,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  mesh.setIndex(faces)
  return new T.Mesh(mesh,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
}
