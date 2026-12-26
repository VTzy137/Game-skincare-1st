import {bakeMicroDetail} from '../src/render/microDetail.js'
import {contactShadows} from './occlusion.js'
import {teeth,topTeeth,crown,gums} from './dentition.js'
import {surface} from './surface.js'
import {instruments} from './instruments.js'
import {patient,tissue,enamelMaterial} from './patient.js'
import * as T from 'three'
import { createToolEnvironment } from '../src/render/environment.js'
import { clamp, lerp, smooth } from '../src/core/space.js'

const {sin, cos, abs, PI, exp, pow} = Math
const gauss = (x,z,r)=>exp(-(x*x+z*z)/(r*r))
function rubberSheet(q,mat){
  const sheet=surface(40,100,(v,t)=>{
    const radius=.51+v*(1.03+.1*sin(5*t))
    const y=.5+.66*smooth(0,.21,v)+.08*sin(7*t)*v+.04*sin(v*10)
    const color=new T.Color('#2ac5bb').multiplyScalar(.6+.4*smooth(0,.3,v))
    return [radius*cos(t),y,radius*sin(t),color]
  },mat)
  sheet.position.set(q.x,0,q.z)
  return sheet
}


function softTissues(upper){
  const body=new T.Group()
  if(upper){
    // Slightly different palatal folds on the two sides of the midline.
    body.add(surface(166,184,(v,t)=>{
      const x=v*2.98*cos(t),z=v*3.64*sin(t)-.85
      const a=abs(x)
      const median=.069*gauss(x,0,.064)*smooth(-2.1,.6,z)
      let ridges=.092*gauss(x,z-1.66,.175)
      for(let i=0;i<5;i++){
        const band=1.57-.259*i-.32*a+.064*sin(a*6+i*7)+.04*sin(i*3+Math.sign(x))
        ridges+=.076*gauss(0,z-band,.068+.012*sin(i))*smooth(.055,.33,a)*smooth(1.68,.76,a)
      }
      const y=-.91+.79*v*v+median+ridges-.83*smooth(.75,1,v)
      const color=new T.Color('#c36363').lerp(new T.Color('#ea9d93'),.24+.24*v+1.68*ridges+median)
      return [x,y,z,color.multiplyScalar(.96-.48*v**4-.26*smooth(.6,2.4,-z))]
    },tissue(0xffffff,.18,36,'palate')))
  }else{
    // Longitudinal cross sections of the blade, apex and dorsum. Lateral
    // compression follows the arch. The tip sits behind the lower incisors.
    body.add(surface(198,208,(v,t)=>{
      const a=v*PI, vlen=cos(a), span=sin(a)
      const z=-1.32+2.67*vlen
      const section=span**.72
      const x=1.803*section*cos(t)*(1-.066*vlen)+.035*sin(z*3.8)*span+.059*vlen
      const dorsal=sin(t)
      const root=smooth(.7,-2.6,z)
      const height=.51+.49*root
      const groove=x+.033*sin(z*4)+.013*sin(z*9)
      const fold=gauss(groove,0,.111)*smooth(-2.8,-.58,z)*smooth(1.25,.36,z)
      const central=gauss(groove,0,.026)*smooth(-2.55,-.28,z)*smooth(1.03,.29,z)
      const tip=gauss(x,z-1.3,.58)
      const edge=smooth(.7,1.63,abs(x))
      let y=-.158+.185*root+height*section*Math.sign(dorsal)*abs(dorsal)**.72
      y+=.036*sin(3*x+.52*z)*section-.056*tip
      y+=smooth(.12,.65,dorsal)*(-.057*fold-.017*central+.052*gauss(abs(x)-.72,z+.51,.76)
        +.021*sin(10*z+3*x)*edge+.0055*sin(71*x)*cos(49*z))
      const coat=(1-edge)*smooth(1.15,-1.42,z)
      const tint=1-.096*fold-.16*central-.36*smooth(.65,-.08,dorsal)-.28*smooth(1.6,3.7,-z)
      const color=new T.Color('#c76168').lerp(new T.Color('#e4acaa'),coat*.72)
      return [x,y,z,color.multiplyScalar(tint)]
    },tissue(0xffffff,.19,45,'tongue')))
    // The blade can retract and deflect to either side. Anchor the root and
    // keep the same material coordinates so the papillae move with the tongue.
    const blade=body.children[0]
    const g=blade.geometry, p=g.attributes.position
    for(const side of [-1,1]){
      const pose=new T.BufferGeometry()
      pose.setIndex(g.index)
      const xyz=p.clone()
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),f=smooth(-3.6,1.3,z)
        xyz.setXYZ(i,x+f*(side*.13-.078*x),p.getY(i)-f*.125,z-.17*f)
      }
      pose.setAttribute('position',xyz)
      pose.computeVertexNormals()
      for(const a of ['position','normal'])(g.morphAttributes[a]??=[]).push(pose.attributes[a])
    }
    blade.updateMorphTargets()
    // Floor of the mouth and small sublingual folds around the frenulum.
    body.add(surface(80,154,(r,t)=>{
      const x=2.46*r*cos(t),z=2.67*r*sin(t)-.31
      const y=-.55+(.55-.32*smooth(.83,1.89,abs(x)))*r*r+.255*gauss(x,0,.083)+.17*gauss(abs(x)-.44,z-1.41,.31)
      return [x,y,z,new T.Color('#a14149').multiplyScalar(.48+.41*r)]
    },tissue(0xffffff,.08,27,'floor')))
  }
  return body
}

function lining(){
  // Vestibule, cheeks and lip border seen through the intraoral camera.
  return surface(140,196,(v,t)=>{
    const x=cos(t),z=sin(t),r=v*1.68
    const crease=exp(-((r-1.01)**2)*240)
    const lip=exp(-((r-1.17)**2)*68)
    const y=-1.55+.83*smooth(.6,1.25,r)-.31*crease+.6*lip+.08*cos(t*7)+.035*sin(18*r+t*7)
    const c=new T.Color('#9e4247').lerp(new T.Color('#d57c76'),lip)
    c.multiplyScalar(.23+.71*smooth(.67,1.08,r)-.3*crease)
    return [x*4.22*r,y,z*3.73*r-.31,c]
  },tissue(0xffffff,.145,31,'cheek'))
}

export function jaw(canvas,onPosition){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,3,-3,.1,90)
  const micro=bakeMicroDetail(renderer,256)
  let focus=null,working=false
  const paint=contactShadows(renderer,scene,camera)
  const light=new T.DirectionalLight(0xfff3e3,1.5)
  const rim=new T.DirectionalLight(0xffede1,.56)
  const ambient=new T.HemisphereLight(0xfffaff,0xffd4c5,.72)
  scene.add(light,rim,ambient)
  const env=createToolEnvironment(renderer,new T.Vector3(-.3,.8,.5).normalize())
  scene.environment=env.texture
  const reflection=new T.WebGLRenderTarget(256,256)
  const operate=instruments(env.texture,reflection.texture)
  const tip=new T.Vector3()
  const cureLight=new T.PointLight(0x2580ff,0,1.48)
  scene.add(cureLight)
  const enamel=enamelMaterial()
  const gum=tissue(0xffffff,.115,38,'gum')
  const lower=new T.Group(),upper=new T.Group(),liner=lining()
  const palate=softTissues(true),tongue=softTissues(false)
  upper.add(palate)
  lower.add(tongue)
  scene.add(lower,upper,liner)
  const ray=new T.Raycaster()
  let angle=0, elevation=0, zoom=1, target=46, width=1,height=1, mode='face',lamp=true
  let head,identity,patientIndex=0
  let rest=0,motion,blink=0
  function blinkOnce(){
    const start=performance.now()
    function frame(now){
      const t=(now-start)/310
      blink=t<.38?smooth(0,.38,t):1-smooth(.38,1,t)
      if(mode==='face'&&!document.hidden&&zoom<2&&!working)draw()
      if(t<1)requestAnimationFrame(frame)
      else schedule()
    }
    if(mode==='face'&&!document.hidden&&zoom<2)requestAnimationFrame(frame)
    else schedule()
  }
  function schedule(){setTimeout(blinkOnce,4200+Math.random()*3200)}
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)schedule()
  const parts=new Map()
  let preview
  // Each tool can preview the next surface. Release before completion restores
  // the original buffers. The visit state remains the only committed result.
  function previewSurface(change,f){
    if(!change){
      if(preview){
        preview.mesh.geometry=preview.original
        preview.next.dispose()
        preview=undefined
      }
      return
    }
    if(!preview){
      const mesh=parts.get(target).mesh
      const next=crown(teeth.find(q=>q.n===target),enamel,change==='scale'?'':change,patientIndex).geometry
      preview={mesh,next,original:mesh.geometry}
      mesh.geometry=next
      for(const name of ['position','color','normal'])next.attributes[name].setUsage(T.DynamicDrawUsage)
      preview.end=Object.fromEntries(['position','color','normal'].map(name=>[name,next.attributes[name].array.slice()]))
    }
    const {original,next,end}=preview
    for(const name of Object.keys(end)){
      const a=original.attributes[name].array,b=end[name],out=next.attributes[name]
      for(let j=0;j<a.length;j+=3){
        const x=original.attributes.position.array[j]
        const t=smooth(0,1,1.85*f-.43-.81*x)
        for(let i=j;i<j+3;i++)out.array[i]=lerp(a[i],b[i],t)
      }
      out.needsUpdate=true
    }
  }
  // Occlusion in the full-face view increases toward the back of the oral cavity.
  const portrait={value:1}
  for(const material of [enamel,gum,...tongue.children.map(m=>m.material),palate.children[0].material]){
    const compile=material.onBeforeCompile
    material.onBeforeCompile=shader=>{
      compile(shader)
      shader.uniforms.portrait=portrait
      shader.vertexShader='varying vec3 oralPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n oralPoint=(modelMatrix*vec4(position,1.)).xyz;')
      shader.fragmentShader='varying vec3 oralPoint;uniform float portrait;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float depthLight=smoothstep(-2.6,2.24,oralPoint.z);
        vec3 shade=mix(vec3(.11,.043,.046),vec3(1.,.97,.95),depthLight);
        outgoingLight*=mix(vec3(1.),shade,portrait);
        #include <opaque_fragment>`)
    }
  }
  function replace(parent,id,key,make){
    const old=parts.get(id)
    if(old?.key===key)return
    if(old){
      old.mesh.geometry.dispose()
      parent.remove(old.mesh)
      parts.delete(id)
    }
    if(!make)return
    const mesh=make()
    parent.add(mesh)
    parts.set(id,{key,mesh})
  }
  function draw(){
    width=canvas.clientWidth
    height=canvas.clientHeight
    if(!width||!height||!head)return
    const ratio=Math.min(2,Math.max(devicePixelRatio,1.65),1680/Math.max(width,height))
    if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio))
      renderer.setSize(Math.round(width*ratio),Math.round(height*ratio),false)
    const face=mode==='face',high=mode==='upper'
    head.visible=face
    head.userData.pose(rest,blink)
    portrait.value=face?1:0
    tongue.position.y=face?.58*(1-rest):0
    tongue.position.z=face?.17*(1-rest):0
    lower.visible=!high
    upper.visible=face||high
    liner.visible=!face
    liner.scale.set(1,high?-1:1,1)
    lower.position.set(0,face?-6.39+2.22*rest:0,face?-1.47+rest*.89:0)
    lower.rotation.x=face?.3*(1-rest):0
    upper.position.set(0,face?-2.01:0,face?-.32:0)
    upper.scale.set(1,-1,1)
    const side=high?-1:1
    const q=[...teeth,...topTeeth].find(q=>q.n===target)
    const point=new T.Vector3(q.x,side*(q.i<3?.43:q.h),q.z)
    if(q.i<3)point.add(new T.Vector3(sin(q.t),0,cos(q.t)).multiplyScalar(.26))
    const center=new T.Vector3(0,0,-.05)
    let scale
    if(face){
      scale=Math.min(width/16.9,height/23.9)*zoom
      point.set(0,-4.48+1.7*rest,2)
      center.set(0,0,1).lerp(point,Math.min(1,1.7*(1-1/zoom)))
      light.position.set(-5.1,6.7,9)
      rim.position.set(5,-1,2)
    }else{
      scale=Math.min(width/8.32,height/7.37)*zoom
      if(high===(target<30))center.lerp(point,Math.min(1,1.55*(1-1/zoom)))
      light.position.set(-4,8*side,5)
      rim.position.set(5,3*side,-5)
    }
    if(focus)center.lerpVectors(new T.Vector3(0,0,face?1:-.05),focus,Math.min(1,2.6*(zoom-1)))
    scene.environmentIntensity=lamp?.38:.19
    light.intensity=lamp?(face?1.89:1.59):.44
    ambient.intensity=lamp?.62:.47
    const elev=face?elevation:side*(1.158+elevation)
    camera.position.set(38*sin(angle)*cos(elev),38*sin(elev),38*cos(angle)*cos(elev)).add(center)
    camera.lookAt(center)
    camera.right=width/2/scale
    camera.top=height/2/scale
    camera.left=-camera.right
    camera.bottom=-camera.top
    camera.updateProjectionMatrix()
    cureLight.position.copy(point).add(new T.Vector3(0,side*.53,.27))
    paint(face)
    point.project(camera)
    tip.copy(point)
    onPosition((1+point.x)*width/2,(1-point.y)*height/2,zoom,mode)
  }
  function update(c,s,n){
    target=n
    if(identity!==c.id){
      identity=c.id
      patientIndex=['decay','gum','spot','pulp','bridge'].indexOf(c.id)
      if(head){
        scene.remove(head)
        head.traverse(obj=>{obj.geometry.dispose();obj.material.dispose()})
      }
      head=patient(patientIndex,micro.texture)
      scene.add(head)
    }
    const {skin,spots}=head.material.userData
    skin.set((s.oil??55)/100,(s.dry??43)/100,(s.tender??0)/100,0)
    const marks=(s.marks||[]).filter(m=>['skin','lip'].includes(m.kind)).slice(-16)
    spots.forEach((v,i)=>{
      const m=marks[i]
      if(!m)v.set(0,0,0,0)
      else v.set(...m.p,(m.id==='touch'?3:m.id==='cleanse'?2:1)+.91/(1+s.day-m.day))
    })
    tongue.children[0].material.color.set(0xffffff).lerp(new T.Color('#ffd0d1'),1-(s.coat??60)/100)
    for(const [m,kind] of [[tongue.children[0],'tongue'],[palate.children[0],'palate'],[liner,'lining'],[tongue.children[1],'lining']]){
      const g=m.geometry,attr=g.attributes.color
      g.userData.base??=attr.array.slice()
      attr.array.set(g.userData.base)
      for(const mark of s.marks||[])if(mark.kind===kind){
        const at=new T.Vector3(...mark.p),p=new T.Vector3()
        for(let i=0;i<attr.count;i++){
          const w=Math.exp(-p.fromBufferAttribute(g.attributes.position,i).distanceToSquared(at)*4)/(1+s.day-mark.day)
          attr.setXYZ(i,attr.getX(i)+.17*w,attr.getY(i)+.11*w,attr.getZ(i)+.1*w)
        }
      }
      attr.needsUpdate=true
    }
    const changes=s.free?JSON.stringify(Object.values(s.mouth).map(v=>v.red)):''
    const inflamed=c.id==='gum'&&!s.visit?1-smooth(1,22,s.day):0
    const bleeding=inflamed&&s.index>=2&&!s.scaled.length
    const partial=c.remaining&&s.surface!=='both'
    const lowerGap=partial?c.remaining:null, upperGap=partial&&s.surface!=='top'?c.remaining:null
    replace(lower,'gum',inflamed+':'+bleeding+':'+!!lowerGap+changes,()=>gums(gum,inflamed,bleeding,lowerGap,false,s.mouth))
    replace(upper,'palate',!!upperGap+changes,()=>gums(gum,false,false,upperGap,true,s.mouth))
    const dam=s.dam||(s.isolated?c.tooth:0)
    for(const [parent,row] of [[lower,teeth],[upper,topTeeth]]){
      const q=row.find(q=>q.n===dam)
      replace(parent,parent===lower?'dam':'upperDam',q?.n,q?()=>rubberSheet(q,gum):null)
    }
    for(const q of [...teeth,...topTeeth]){
      const tartar=c.id==='gum'&&[41,31,42].includes(q.n)&&!s.scaled.includes(q.n)
      const surface=s.visit&&c.id==='spot'?'stable':s.surface==='initial'?c.id:s.surface
      const natural=c.remaining?.includes(q.n)
      const hide=c.remaining&&!natural&&(q.n<30?upperGap:lowerGap)
      const care=s.mouth?.[q.n]
      const state=care?care.state:c.remaining?(hide?'gap':natural?'aged':'prosthesis'):tartar?'tartar':q.n===c.tooth?surface:''
      replace(q.n<30?upper:lower,q.n,patientIndex+state+JSON.stringify(care),hide?null:()=>crown(q,enamel,state,patientIndex,care))
    }
    draw()
  }
  new ResizeObserver(draw).observe(canvas)
  return {update,
    closeMouth(closed){
      cancelAnimationFrame(motion)
      const from=rest, start=performance.now()
      const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:530
      function move(now){
        const t=clamp((now-start)/duration)
        rest=lerp(from,closed?1:0,smooth(0,1,t))
        draw()
        if(t<1)motion=requestAnimationFrame(move)
      }
      motion=requestAnimationFrame(move)
    },
    hit(x,y){
      ray.setFromCamera({x:x/width*2-1,y:1-y/height*2},camera)
      const meshes=[]
      for(const group of [upper,lower])if(group.visible)group.traverseVisible(m=>{if(m.isMesh)meshes.push(m)})
      if(head.visible)meshes.push(head,...head.children.slice(0,5))
      else meshes.push(liner)
      const hit=ray.intersectObjects(meshes,false)[0]
      if(!hit)return null
      const m=hit.object,p=m.worldToLocal(hit.point.clone())
      const result={x,y,world:hit.point.toArray(),p:p.toArray()}
      if(m.userData.tooth)return {...result,kind:'tooth',n:m.userData.tooth,label:'Răng '+m.userData.tooth}
      if(m===head){
        const {a,b,c}=hit.face
        const attr=m.geometry.attributes.base
        const v=i=>new T.Vector3().fromBufferAttribute(attr,i)
        const w=hit.barycoord
        const ref=v(a).multiplyScalar(w.x).addScaledVector(v(b),w.y).addScaledVector(v(c),w.z)
        const zone=m.geometry.attributes.features
        if(zone.getY(a)>.6)return {...result,kind:'lining',label:'Mặt trong má'}
        const lip=zone.getX(a)>.25
        const name=lip?(ref.y>-4?'Môi trên':'Môi dưới'):ref.y>5.4?'Trán':ref.y>2.9&&Math.abs(ref.x)>1.5?'Quanh mắt':ref.y< -6?'Cằm':Math.abs(ref.x)<1.75?'Mũi':ref.x<0?'Má phải':'Má trái'
        return {...result,kind:lip?'lip':'skin',p:ref.toArray(),label:name}
      }
      if(m.parent===head)return {...result,kind:'inspect',label:head.children.indexOf(m)<4?'Mắt':'Vòm họng'}
      if(m===tongue.children[0])return {...result,kind:'tongue',label:'Lưỡi'}
      if(m.parent===palate)return {...result,kind:'palate',label:'Khẩu cái'}
      if(m===liner||m.parent===tongue)return {...result,kind:'lining',label:'Niêm mạc'}
      const row=m.parent===upper?topTeeth:teeth
      const local=m.parent.worldToLocal(hit.point.clone())
      const near=row.reduce((a,b)=>Math.hypot(a.x-local.x,a.z-local.z)<Math.hypot(b.x-local.x,b.z-local.z)?a:b)
      return {...result,kind:'gum',n:near.n,label:'Lợi vùng '+near.n}
    },
    focus(hit){focus=hit?new T.Vector3(...hit.world):null},
    work(id,f,change,hit){
      working=!!id
      const press=head.material.userData.press
      press.w=0
      if(hit&&id!=='mirror'&&['skin','lip'].includes(hit.kind))press.set(...hit.p,Math.sin(f*Math.PI))
      const aim=hit?new T.Vector3(hit.x/width*2-1,1-hit.y/height*2,0):tip
      previewSurface(change,f)
      const blade=tongue.children[0]
      const lift=id&&mode==='lower'?smooth(0,.23,f)*(1-smooth(.77,1,f)):0
      blade.morphTargetInfluences[0]=target<40?lift:0
      blade.morphTargetInfluences[1]=target>=40?lift:0
      if(hit)cureLight.position.set(...hit.world).add(new T.Vector3(0,mode==='upper'?-.41:.41,.12))
      cureLight.intensity=id==='light'?1.69:0
      if(id==='mirror'&&f===0){
        const detail=camera.clone()
        const x=aim.x*camera.right,y=aim.y*camera.top
        detail.left=x-.42;detail.right=x+.42
        detail.top=y+.42;detail.bottom=y-.42
        detail.updateProjectionMatrix()
        renderer.setRenderTarget(reflection)
        renderer.render(scene,detail)
        renderer.setRenderTarget(null)
      }
      paint(mode==='face')
      if(id)operate(renderer,id,aim,camera,f)
    },
    record(c,original,current){
      // Photograph each arch using identical lighting, angle and framing.
      const saved=[mode,angle,elevation,zoom,lamp]
      const photos=[]
      try{
        angle=0; elevation=.09; zoom=1; lamp=true
        for(const state of [original,current]){
          mode='upper'
          update(c,state,target)
          for(const side of ['upper','lower']){
            if(mode!==side){mode=side;draw()}
            const frame=document.createElement('canvas')
            frame.width=540; frame.height=372
            const w=Math.min(canvas.width/8.32,canvas.height/7.37)*7.33
            const h=w*frame.height/frame.width
            frame.getContext('2d').drawImage(canvas,(canvas.width-w)/2,(canvas.height-h)/2,w,h,0,0,frame.width,frame.height)
            photos.push(frame.toDataURL('image/jpeg',.94))
          }
        }
      }finally{
        ;[mode,angle,elevation,zoom,lamp]=saved
        update(c,current,target)
      }
      return photos
    },
    view(next){cancelAnimationFrame(motion);rest=0;mode=next;this.reset()},
    lamp(){lamp=!lamp;draw();return lamp},
    rotate(dx,dy){
      angle=clamp(angle+dx*.006,mode==='face'?-.67:-1,mode==='face'?.67:1)
      elevation=clamp(elevation+dy*.005,mode==='face'?-.35:-.65,.45)
      draw()
    },
    zoom(delta){zoom=clamp(zoom+delta,1,mode==='face'?3.4:2.5);draw()},
    reset(){focus=null;zoom=1;angle=0;elevation=0;draw()},
    pick(x,y){
      ray.setFromCamera({x:x/width*2-1,y:1-y/height*2},camera)
      return ray.intersectObjects((mode==='upper'?upper:lower).children,false)[0]?.object.userData.tooth
    }
  }
}
