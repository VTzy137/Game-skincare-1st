import * as T from 'three'
import { gloveGeometry } from '../src/tools/gloves.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// The grip is expressed relative to the working tip, in centimetres.
// A second depth pass lets fingers enter the intraoral camera from outside the cheek.
export function instruments(environment,reflection){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.05,55)
  scene.environment=environment
  camera.position.z=20
  const key=new T.DirectionalLight(0xf3fbff,2.2)
  key.position.set(-3,6,8)
  scene.add(key,new T.HemisphereLight(0xe1f4ff,0xabb5c4,1))
  const hand=new T.Group(),tool=new T.Group()
  hand.add(tool)
  scene.add(hand)
  const metal=new T.MeshStandardMaterial({color:0xc6d3de,metalness:.91,roughness:.24})
  const satin=new T.MeshStandardMaterial({color:0xb4c8d1,metalness:.72,roughness:.44})
  const latex=new T.MeshStandardMaterial({color:0x4789d8,roughness:.56,vertexColors:true})
  const paint=color=>new T.MeshStandardMaterial({color,roughness:.36})
  const white=paint(0xf0f2eb),teal=paint(0x118f9f),blue=paint(0x185cb0),grey=paint(0x28313e),coral=paint(0xe58369)
  const lens=new T.MeshBasicMaterial({map:reflection,color:0xd7edff})
  const amber=new T.MeshStandardMaterial({color:0xfa6a12,transparent:true,opacity:.72})
  const glow=new T.MeshBasicMaterial({color:0xc2faff})
  const spot=new T.PointLight(0x217eff,0,2)
  scene.add(spot)
  const geometry=[gloveGeometry(1),gloveGeometry(-1)]
  const finger=(i,x,y,z,rot)=>{
    const mesh=new T.Mesh(geometry[i],latex)
    mesh.position.set(x,y,z)
    mesh.rotation.set(i?-.54:.32,.19,rot)
    mesh.scale.setScalar(.91)
    hand.add(mesh)
  }
  finger(0,2.87,.59,-.34,.03)
  finger(1,3.48,-1.02,-.77,-.09)
  finger(1,3.02,-.47,.04,-.12)
  function mesh(g,material,x,y,z){
    const m=new T.Mesh(g,material)
    m.position.set(x,y,z)
    tool.add(m)
    return m
  }
  const ball=(p,r,mat)=>mesh(new T.SphereGeometry(r,26,18),mat,...p)
  function rod(a,b,r,mat=metal,r2=r){
    const start=new T.Vector3(...a),end=new T.Vector3(...b)
    const m=mesh(new T.CylinderGeometry(r2,r,start.distanceTo(end),36),mat,...start.clone().lerp(end,.5))
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
    return m
  }
  const box=(w,h,d,mat,x,y,z)=>mesh(new RoundedBoxGeometry(w,h,d,3,.064),mat,x,y,z)
  let held,headpiece
  function take(id){
    if(id===held)return
    held=id
    for(const m of tool.children)m.geometry.dispose()
    tool.clear()
    headpiece=null
    const powered=['drill','polish','scaler','light'].includes(id)
    const height=powered?.74:.39
    const bar=(a,b,r,material,r2=r)=>rod([a,0,height],[b,0,height],r,material,r2)
    const radius=powered?.28:.17
    const coat=id==='light'?blue:id==='scaler'?white:satin
    bar(1.34,6.8,radius,coat,radius*1.07)
    bar(1.2,1.34,radius*.72,metal,radius)
    bar(1.44,1.56,radius*1.03,teal)
    bar(1.63,1.68,radius*1.03,grey)
    bar(2.28,2.42,radius*1.04,metal)
    for(let j=0;j<9;j++)bar(1.74+j*.052,1.757+j*.052,radius*1.025,satin)
    if(id==='touch'){
      tool.clear()
      ball([0,0,.4],.39,blue)
      rod([0,0,.4],[3.1,.13,.42],.39,blue,.52)
    }else if(id==='brush'){
      bar(.23,1.2,.11,teal)
      box(.69,.21,.29,teal,0,0,.43)
      for(let i=-3;i<=3;i++)rod([i*.085,0,.32],[i*.085,0,0],.052,i%2?white:blue)
    }else if(id==='cleanse'||id==='rinse'){
      bar(.12,1.2,.086)
      box(.68,.53,.32,white,0,0,.16)
    }else if(['dye','soothe','moisture','balm','sensitive','saliva'].includes(id)){
      bar(.24,1.2,.15,id==='dye'?coral:teal)
      rod([.27,0,height],[0,0,.086],.079,white)
      ball([0,0,.067],.143,id==='dye'?coral:id==='balm'?amber:glow)
    }else if(id==='mirror'){
      bar(.48,1.2,.059,metal,.095)
      rod([0,0,.27],[0,0,.4],.56)
      mesh(new T.CircleGeometry(.517,64),lens,0,0,.433).scale.x=-1
      mesh(new T.TorusGeometry(.54,.034,16,64),metal,0,0,.421)
    }else if(id==='drill'||id==='polish'){
      bar(.12,1.2,.132,metal,.195)
      rod([0,0,.37],[0,0,1.02],.245,satin,.28)
      rod([0,0,1.02],[0,0,1.08],.244,metal,.21)
      rod([0,0,1.08],[0,0,1.09],.15,satin)
      rod([0,0,.35],[0,0,.48],.17,metal,.21)
      rod([0,0,0],[0,0,.39],.035)
      if(id==='drill')headpiece=ball([0,0,.057],.074,satin)
      else headpiece=rod([0,0,0],[0,0,.25],.17,teal,.11)
    }else if(id==='light'){
      bar(.16,1.2,.115,grey,.18)
      rod([0,0,0],[.16,0,height],.136,grey)
      ball([0,0,0],.143,glow)
      bar(.89,.95,.65,amber)
    }else if(id==='film'){
      box(1.1,.87,.18,grey,0,0,.15)
      box(.97,.75,.05,satin,0,0,.23)
      box(1.28,.15,.23,blue,.67,0,.35)
    }else if(id==='dam'||id==='partial'||id==='impression'){
      const ring=mesh(new T.TorusGeometry(.69,id==='dam'?.071:.19,18,64,Math.PI*1.26),id==='partial'?coral:metal,0,0,.25)
      ring.rotation.z=-1.98
      if(id==='partial')for(let k=-5;k<=5;k++)ball([.69*Math.cos(k*.35),.69*Math.sin(k*.35),.34],.13,white)
      if(id==='impression')mesh(new T.TorusGeometry(.69,.13,18,64,Math.PI*1.26),teal,0,0,.36).rotation.z=-1.98
      bar(.65,1.2,.09)
    }else if(id==='bite'){
      box(1.21,.72,.04,blue,0,0,.13)
      rod([.36,0,.15],[1.23,0,.4],.074)
    }else{
      const file=id==='file'||id==='gutta'
      bar(.34,1.2,.052,id==='varnish'?teal:metal, powered?.165:.11)
      rod([0,0,0],[.34,0,height],file?.014:.032,id==='gutta'?coral:metal,file?.052:.052)
      if(id==='probe'||id==='file')for(let j=1;j<5;j++)rod([.067*j,0,.078*j],[.067*j+.02,0,.078*j+.024],.047,grey)
      if(id==='fill')box(.2,.12,.075,metal,.04,0,.047)
      if(['cold','seal','varnish'].includes(id))ball([0,0,.04],id==='varnish'?.085:.14,white)
    }
  }
  return (renderer,id,point,frame,progress)=>{
    take(id)
    const sweep=['scaler','polish','fill','drill'].includes(id)
    const wave=progress*19
    const side=point.x>0?-1:1
    const size=Math.min(frame.right/3.75,frame.top/3.2)
    hand.scale.set(side*size,size,size)
    hand.rotation.set(.43,-.19*side,side*((point.y<-.12?.35:-.44)+.036*Math.sin(wave)))
    hand.position.set(point.x*frame.right+(sweep?.073*Math.cos(wave):0),point.y*frame.top+(sweep?.067*Math.sin(wave):0),0)
    if(headpiece)headpiece.rotation.z=wave*6
    spot.intensity=id==='light'?1:0
    spot.position.copy(hand.position).add(new T.Vector3(0,.05,.37))
    camera.right=frame.right; camera.top=frame.top
    camera.left=-frame.right; camera.bottom=-frame.top
    camera.updateProjectionMatrix()
    renderer.autoClear=false
    renderer.clearDepth()
    renderer.render(scene,camera)
    renderer.autoClear=true
  }
}
