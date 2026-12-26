import * as T from 'three'
import {makeRng} from '../src/core/rng.js'

// Interpolate the two eyelid curves by arc length. Bulging the patch between
// them keeps the cornea behind the lid margins for every identity and pose.
function lids(vertices,ids){
  const curve=list=>new T.CatmullRomCurve3(Array.from(list,i=>new T.Vector3().fromArray(vertices,3*i)))
  return [curve(ids.slice(0,20)),curve(ids.slice(20))]
}

function eyeMaterial(center,id){
  const m=new T.MeshBasicMaterial({side:T.DoubleSide})
  m.onBeforeCompile=sh=>{
    sh.uniforms.irisCenter={value:center}
    sh.uniforms.irisColor={value:new T.Color([0x72442b,0x583224,0x63391f,0x523122,0x764d33][id])}
    sh.vertexShader='varying vec2 xy; varying vec2 st;\n'+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n xy=position.xy; st=uv;')
    sh.fragmentShader='varying vec2 xy; varying vec2 st;uniform vec2 irisCenter;uniform vec3 irisColor;\n'+sh.fragmentShader
      .replace('#include <color_fragment>',`
        vec2 p=xy-irisCenter;
        float d=length(p), a=atan(p.y,p.x);
        float fibers=sin(a*67.+d*7.)*.12+sin(a*119.-d*14.)*.08+sin(a*27.)*.15;
        vec3 iris=irisColor*max(.1,(.58+fibers-.88*p.y))*(1.-.84*smoothstep(.44,.525,d));
        iris=mix(vec3(.006,.003,.002),iris,smoothstep(.23,.26,d));
        float corner=smoothstep(.09,.4,st.x)*(1.-smoothstep(.63,1.,st.x));
        vec3 white=mix(vec3(.44,.145,.11),vec3(.61,.54,.49),pow(corner,.36));
        vec3 eye=mix(iris,white,smoothstep(.526,.575,d));
        eye*=.12+.88*smoothstep(.04,.56,st.y)*(.7+.3*corner);
        eye+=vec3(.8,.88,1.)*(.94*(1.-smoothstep(.024,.074,length(p-vec2(-.164,.112))))
             +.26*(1.-smoothstep(.016,.058,length(p-vec2(.182,.038))))
             +.036*exp(-16.*pow(abs(p.y-.09),2.))*(1.-smoothstep(.36,.58,d)));
        eye+=.16*exp(-pow(abs(st.y-.975)*42.,2.))*corner;
        diffuseColor.rgb=eye;`)
  }
  return m
}

function blinkingMesh(open,shut,uv,indices,material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(open,3))
  g.morphAttributes.position=[new T.Float32BufferAttribute(shut,3)]
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  return new T.Mesh(g,material)
}

export function eyes(pos,awake,boundary,id){
  const rng=makeRng(149+id),open=pos.map((v,i)=>v+awake[i])
  const objects=[]
  for(const side of [1,-1]){
    const ids=side===1?boundary.subarray(0,42):boundary.subarray(42)
    const [upper,lower]=lids(open,ids), [closedTop,closedBottom]=lids(pos,ids)
    const center=upper.getPointAt(.5).lerp(lower.getPointAt(.5),.44)
    const iris=new T.Vector2(center.x-side*.038,center.y-.049)
    const xyz=[],closed=[],uv=[],index=[]
    for(let i=0;i<=72;i++){
      const u=i/72, a=upper.getPointAt(u), b=lower.getPointAt(u)
      const c=closedTop.getPointAt(u), e=closedBottom.getPointAt(u)
      for(let j=0;j<=20;j++){
        const v=j/20, p=a.clone().lerp(b,v), q=c.clone().lerp(e,v)
        p.z+=.012+.33*v*(1-v)*Math.sin(Math.PI*u)
        q.z-=.04
        xyz.push(...p)
        closed.push(...q)
        uv.push(u,v)
        const k=i*21+j
        if(i<72&&j<20)index.push(k,k+1,k+21,k+1,k+22,k+21)
      }
    }
    objects.push(blinkingMesh(xyz,closed,uv,index,eyeMaterial(iris,id)))
    const fringe=[],down=[],tri=[]
    for(let i=0;i<116;i++){
      const top=i<86
      const u=.07+.91*(top?(i+rng())/86:(i-86+rng())/30)
      const a=(top?upper:lower).getPointAt(u), b=(top?closedTop:closedBottom).getPointAt(u)
      const length=(.22+.26*rng())*Math.sin(2.65*u)*(top?1:.62)
      const k=fringe.length/3
      for(let j=0;j<=4;j++){
        const t=j/4, x=side*t*length*(u-.27)
        const h=(top?.79*t*t-.18*t:-.45*t)*length
        for(const w of [-1,1]){
          const dx=x+w*(1-t)*.021
          fringe.push(a.x+dx,a.y+h-.034,a.z+.066+t*length)
          down.push(b.x+dx,b.y-.29*t*length,b.z+.023+t*length)
        }
        const l=k+j*2
        if(j<4)tri.push(l,l+1,l+2,l+2,l+1,l+3)
      }
    }
    objects.push(blinkingMesh(fringe,down,null,tri,new T.MeshBasicMaterial({color:0x311b14,side:T.DoubleSide})))
  }
  return objects
}
