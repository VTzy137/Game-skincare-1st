import {pigmentGLSL} from '../src/render/skin.glsl.js'
import {sculpt,hair} from './portrait.js'
import * as T from 'three'
import packed from './head.bin?url&inline'
import {eyes} from './eyes.js'
import {surface} from './surface.js'

// The reference position stays attached to the skin when the patient moves.
const data = !packed.startsWith('data:') ? await (await fetch(packed)).arrayBuffer() : Uint8Array.from(atob(packed.split(',')[1]),x=>x.charCodeAt(0)).buffer
const [count,size,variants]=new Uint32Array(data,0,3)
const first=12+size*2
const positions=i=>Float32Array.from(new Int16Array(data,first+i*count*6,count*3),x=>x/1000)
const rest=positions(0)
const relax=positions(variants+1)
const opening=positions(variants+2)
const maskOffset=first+(variants+3)*count*6
const masks=new Uint8Array(data,maskOffset,count*5)
const boundary=new Uint16Array(data.slice(maskOffset+count*5))
const indices=new Uint16Array(data,12,size)
const colours=['#edb597','#b87653','#f1bd99','#d29771','#c08667']
const noiseGLSL=`
float h3(vec3 p){
  p=fract(p*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float grain(vec3 p){
  vec3 i=floor(p),t=fract(p);
  t=t*t*(3.-2.*t);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),t.x),
                 mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),t.x),t.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),t.x),
                 mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),t.x),t.y),t.z);
}
float bell(vec2 p,vec2 width){
  vec2 q=p/width;
  return exp(-dot(q,q));
}`

function complexion(id,micro){
  const skin=new T.Vector4(.5,.5,0,0), press=new T.Vector4()
  const spots=Array.from({length:16},()=>new T.Vector4(0,0,0,0))
  const mat = new T.MeshStandardMaterial({color:colours[id],roughness:.63})
  mat.userData={skin,press,spots}
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{detailMap:{value:micro},skin:{value:skin},press:{value:press},spots:{value:spots}})
    sh.uniforms.sex={value:[1,3,4].includes(id)?1:0}
    sh.uniforms.age={value:id===4?1:0}
    const vary='varying vec3 ref;varying vec4 zones;varying float cavity;'
    sh.vertexShader='uniform vec4 press;attribute vec3 base;attribute vec4 features;attribute float ao;'+vary+'\n'+sh.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        ref=base; zones=features; cavity=ao;`)
      .replace('#include <morphtarget_vertex>',`#include <morphtarget_vertex>
        vec3 diff=base-press.xyz;
        transformed-=normal*press.w*.112*exp(-dot(diff,diff)*2.9);`)
    sh.fragmentShader=vary+noiseGLSL+pigmentGLSL+'uniform sampler2D detailMap;uniform vec4 skin,press,spots[16];'+'uniform float sex,age;'+'\n'+sh.fragmentShader
      .replace('#include <color_fragment>',`
        vec2 p=vec2(abs(ref.x),ref.y);
        float front=smoothstep(-3.,1.,ref.z);
        float cheek=bell(p-vec2(4.1,1.3),vec2(2.3,1.75))*front;
        float eye=bell(p-vec2(3.15,4.),vec2(1.9,1.1))*front;
        float nose=bell(p-vec2(.4,.5),vec2(1.4,1.25))*front;
        float tint=grain(ref*3.2)+grain(ref*9.2)*.44+grain(ref*20.)*.23-.83;
        float pore=grain(ref*39.);
        float fleck=smoothstep(.82,.99,grain(ref*14.))*smoothstep(.4,.8,grain(ref*3.1));
        float lip=smoothstep(.1,.88,zones.r+.08*tint);
        float inner=zones.g;
        vec4 micro=texture2D(detailMap,(ref.xy+.19*ref.z)*2.5);
        float moist=0., clean=0., flush=skin.z;
        for(int i=0;i<16;i++){
          vec3 delta=ref-spots[i].xyz;
          float u=spots[i].w, strength=exp(-dot(delta,delta)*.89)*fract(u);
          if(u>3.)flush+=strength;
          else if(u>2.)clean+=strength;
          else moist+=strength;
        }
        moist=min(1.,moist);clean=min(1.,clean);
        flush+=press.w*exp(-dot(ref-press.xyz,ref-press.xyz)*1.85);
        float oil=clamp(skin.x*(.56+nose*.41+micro.b*.19)-clean*.7+moist*.53,0.,1.);
        float blood=exp(.38*tint+.28*cheek+flush*.78);
        float melanin=melaninOf(.19+.09*grain(ref*1.7));
        vec3 pigment=diffuseColor.rgb*skinColour(melanin,blood)/skinColour(.24,1.);
        pigment*=1.-.17*clean+.11*moist;
        float pits=smoothstep(.71,.98,grain(ref*19.))*(.6+nose+.6*cheek);
        pigment*=1.-.21*pits;
        pigment*=1.+vec3(.012,-.066,-.062)*tint*2.3;
        pigment*=1.+vec3(.034,-.218,-.154)*(cheek+nose*.7);
        pigment*=vec3(1.)-eye*vec3(.17,.32,.27);
        pigment*=1.-fleck*(.36+age*.3);
        float beard=smoothstep(2.,6.,p.x-ref.y)*(1.-smoothstep(-2.,1.,p.y))*front*sex;
        pigment*=1.-beard*vec3(.22,.13,.06)*(.5+smoothstep(.6,.92,pore));
        // Fine lines fan out from the outer canthus and curve over the brow.
        float temple=bell(p-vec2(4.94,3.92),vec2(.87,.64))*front;
        float fan=sin((p.y-3.94)*24./max(.81,p.x-3.48)+1.4*tint);
        float forehead=bell(p-vec2(.4,7.55),vec2(3.9,.99))*front;
        float lines=sin(13.*p.y+1.52*cos(ref.x*1.4)+1.38*tint);
        float bag=abs(p.y-3.28-.21*pow(abs(p.x-3.19),2.));
        float crease=smoothstep(.53,.98,fan)*temple+.53*smoothstep(.56,1.,lines)*forehead
              +.83*eye*(1.-smoothstep(.01,.13,bag));
        pigment*=1.-(.49*age+.05)*crease;
        float fold=abs(p.x-2.1+.38*p.y);
        pigment*=1.-age*.17*(1.-smoothstep(.02,.21,fold))*bell(p-vec2(3.,-3.),vec2(2.1,2.9));
        float vertical=grain(vec3(ref.x*22.+.52*tint,ref.y*3.,ref.z*3.));
        float ridges=grain(vec3(ref.x*49.+vertical*1.43,ref.y*6.,ref.z*4.));
        float creases=smoothstep(.55,.83,vertical)*smoothstep(.32,.85,ridges);
        vec3 vermilion=mix(vec3(.46,.089,.081),vec3(.65,.182,.161),smoothstep(3.4,5.8,-ref.y));
        vermilion*=.95+.17*tint+.14*ridges-.22*creases-.16*sex;
        vermilion=mix(vermilion,pigment*.65,.37*sex);
        float lipEdge=4.*lip*(1.-lip);
        pigment=mix(pigment,vermilion,lip*(.84+.16*vertical));
        pigment*=1.-.18*lipEdge*(.68+tint);
        float macule=smoothstep(.75,.93,grain(ref*7.))*smoothstep(.45,.77,grain(ref*1.42));
        pigment*=1.-vec3(.19,.29,.31)*macule*(cheek+nose+age);
        pigment=mix(pigment,vec3(.138,.016,.023)*(.45+.45*smoothstep(-2.4,2.75,ref.z)),inner);
        pigment*=1.-zones.b*(.95-.48*eye);
        pigment*=1.-.77*smoothstep(.1,.84,zones.a);
        float browX=(p.x-1.3)/4.;
        float browY=p.y-5.65-.47*sin(browX*3.3)+.44*browX*browX;
        float brow=(1.-smoothstep(.05,.38+sex*.11,abs(browY)+.2*browX*browX))
           *smoothstep(0.,.16,browX)*(1.-smoothstep(.84,1.,browX))*front;
        float hairs=grain(vec3(p.x*29.-browY*(17.+18.*browX)+tint*.8,ref.y*7.,ref.z*4.));
        pigment=mix(pigment,vec3(.036,.014,.009),brow*(.35+.43*hairs));
        float part=ref.x+1.7;
        float edge=9.08-.049*p.x*p.x-.56*exp(-pow(abs(p.x-5.8)/1.1,2.))
           +.21*sin(.97*ref.x)+.17*cos(1.45*ref.x)+.32*exp(-part*part);
        edge-=.18+mix(.46,.13,sex)*sin(3.14159*clamp(abs(part)/(part>0.?7.85:4.47),0.,1.));
        float flow=sign(part)*(p.y-edge)*.89+part*.23;
        vec3 lock=vec3(1.45*ref.x-flow+.21*tint,ref.y*.36,ref.z*.7);
        float wisps=grain(lock*18.);
        float strand=grain(lock*35.);
        float scalp=smoothstep(-.44,.26,p.y-edge+.13*tint+.32*(wisps-.5))
          +smoothstep(5.74,6.73,p.x)*smoothstep(2.7,6.,p.y)*(1.-smoothstep(7.,7.7,p.x));
        vec3 hair=vec3(.023,.013,.009)*(.13+.91*strand*wisps+grain(lock*5.))
          +age*.094*smoothstep(.46,.86,wisps)*(.3+strand);
        pigment=mix(pigment,hair,min(1.,scalp));
        float neck=(1.-smoothstep(-3.,-.45,ref.z))*(1.-smoothstep(-9.7,-5.7,p.y));
        pigment*=1.-neck*.53;
        diffuseColor.rgb=pigment*(.938+.121*pore)*mix(pow(cavity,1.26),.82,inner);
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(.556-.19*oil+.062*skin.y-.213*lip-.095*moist+.06*inner-.104*nose-.065*cheek+.18*(pore-.5)+.16*creases*lip+.14*scalp,.2,.89);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec3 variation=vec3(pore,grain(ref*39.+21.),grain(ref*39.-12.))-.5;
        normal=normalize(normal+variation*(.089+.106*lip+.065*age+.24*scalp+.084*pits)
          +vec3(micro.xy-.5,0.)*(.63+skin.y*.64));`)
      .replace('#include <opaque_fragment>',`
        outgoingLight=mix(outgoingLight,outgoingLight*.49+vec3(.048,.005,.006),inner);
        #include <opaque_fragment>`)
  }
  return mat
}

// The free edge of the soft palate drops into the uvula. Two low folds run
// down either side of the opening and merge into the wall of the cheek.
function pharynx(){
  const sq=x=>x*x
  const wall=surface(94,208,(v,t)=>{
    const u=Math.sin(t),h=Math.cos(t)
    const x=u*(1.18+2.7*v+.12*h)+.075*Math.sin(t*3.1+.4)*Math.sin(t)
    const pillar=Math.exp(-sq((v-.18)/.11))+.54*Math.exp(-sq((v-.46)/.125))
    const drop=h>0?.68*Math.exp(-(((x-.05+.17*v)/.249)**4)-sq(v/.33)):0
    const y=-4.87+h*(1.36+1.82*v)-drop+.045*Math.sin(t*5+.5)
    const z=-2.69+1.68*Math.sqrt(v)+.32*pillar*u*u+.71*drop+.046*Math.sin(11*x+3*y)*v
    const c=new T.Color(0x8a3535).multiplyScalar((.12+.41*pillar+.47*Math.exp(-sq((v-.3)/.35))+.25*drop)
      *(.63+.32*h+.15*u*u))
    return [x,y,z,c]
  },tissue(0xffffff,.12,29,'pharynx'))
  const backing=new T.Mesh(new T.SphereGeometry(4,48,32),new T.MeshBasicMaterial({color:0x200708}))
  backing.position.set(0,-4.62,-7.36)
  wall.add(backing)
  return wall
}

export function patient(index,micro){
  const pos=positions(index+1),awake=opening.slice()
  sculpt(pos,rest,awake,index)
  const g=new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(indices,1))
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('base',new T.BufferAttribute(rest,3))
  const weights=new T.InterleavedBuffer(masks,5)
  g.setAttribute('features',new T.InterleavedBufferAttribute(weights,4,0,true))
  g.setAttribute('ao',new T.InterleavedBufferAttribute(weights,1,4,true))
  g.computeVertexNormals()
  for(const delta of [relax,awake]){
    const pose=new T.BufferGeometry()
    pose.setIndex(g.index)
    pose.setAttribute('position',new T.BufferAttribute(pos.map((v,i)=>v+delta[i]),3))
    pose.computeVertexNormals()
    for(const a of ['position','normal'])(g.morphAttributes[a]??=[]).push(pose.attributes[a])
  }
  const face=new T.Mesh(g,complexion(index,micro))
  const throat=pharynx()
  const gaze=eyes(pos,awake,boundary,index)
  face.add(...gaze,throat,hair(g,index))
  face.userData.pose=(rest,t)=>{
    t=.069+.931*t
    throat.position.y=1.73*rest
    face.morphTargetInfluences[0]=rest
    face.morphTargetInfluences[1]=1-t
    for(const m of gaze)m.morphTargetInfluences[0]=t
  }
  return face
}


// A jittered field of rounded papillae, stable in object space and filtered
// at a distance. Separate fields for the fine coating and scattered red tips.
const papillae=`
vec2 bumpCell(vec2 uv){
  vec2 cell=floor(uv), st=fract(uv);
  float r2=2., kind=0.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec2 offset=vec2(float(i),float(j));
    vec2 id=cell+offset;
    vec2 pos=offset+.13+.74*vec2(h3(vec3(id,7.)),h3(vec3(id,11.)))-st;
    float d=dot(pos,pos);
    if(d<r2){ r2=d;kind=h3(vec3(id,32.)); }
  }
  return vec2(exp(-r2*11.),kind);
}`

const tongueGLSL=`
  vec2 uv=ref.xz+vec2(.013*sin(17.*ref.z),.02*sin(22.*ref.x));
  float rim=smoothstep(.76,1.75,length(uv*vec2(1.,.78)+vec2(0.,.47)));
  vec2 fine=bumpCell(uv*vec2(27.,32.)), tips=bumpCell(uv*9.5);
  float red=smoothstep(.17,.62,tips.x)*smoothstep(.68-.35*rim,.94,tips.y);
  float detail=1.-smoothstep(.035,.072,fwidth(uv.x)+fwidth(uv.y));
  height+=.0051*fine.x*detail+.006*red;
  diffuseColor.rgb*=vec3(.95)+vec3(.14,.23,.22)*fine.x*detail;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.569,.075,.096),red*.53);
  diffuseColor.rgb*=1.-.12*smoothstep(.7,.92,grain(ref*14.));
  wetness+=.088*(1.-rim);
`
const vesselsGLSL=`
  vec3 cell=ref+vec3(.034*grain(ref*5.),.047*grain(ref*6.),.065*grain(ref*3.));
  float capillary=abs(grain(cell*vec3(2.2,1.6,3.7))-.54);
  float branch=(1.-smoothstep(.001,.034,capillary))*smoothstep(.47,.78,grain(ref*2.));
  diffuseColor.rgb*=vec3(1.)-branch*vec3(.06,.21,.19);
`

export function tissue(color,strength,frequency,kind='gum'){
  const mat=new T.MeshPhysicalMaterial({color,roughness:.31,side:T.DoubleSide,vertexColors:true,
    clearcoat:.23,clearcoatRoughness:.13})
  mat.customProgramCacheKey=()=>kind
  mat.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 ref;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ref=position;')
    sh.fragmentShader='varying vec3 ref;'+noiseGLSL+(kind==='tongue'?papillae:'')+'\n'+sh.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float grainy=grain(ref*${frequency.toFixed(1)});
        float mottling=grain(ref*4.5)+.58*grain(ref*13.)-.79;
        float wetness=.26+.14*grain(ref*8.);
        float height=(grainy-.5)*${(strength*.02).toFixed(4)}+mottling*.0035;
        diffuseColor.rgb*=(.91+.18*grainy)*(1.+vec3(.14,.35,.28)*mottling);
        ${kind==='tongue'?tongueGLSL:vesselsGLSL}
      `)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=wetness;')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition);
        vec3 s=cross(dy,normal), t=cross(normal,dx);
        normal=normalize(normal-(s*dFdx(height)+t*dFdy(height))/max(1.e-6,abs(dot(s,dx))));
        vec3 ripple=vec3(grainy,grain(ref*52.+17.),grain(ref*52.+127.))-.5;
        normal=normalize(normal+${strength.toFixed(2)}*ripple);
      `)
      .replace('#include <clearcoat_normal_fragment_maps>',`#include <clearcoat_normal_fragment_maps>
        clearcoatNormal=normalize(mix(clearcoatNormal,normal,.58));
      `)
  }
  return mat
}

export function enamelMaterial(){
  const mat=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.256,clearcoat:.54,clearcoatRoughness:.105,side:T.DoubleSide})
  mat.customProgramCacheKey=()=> 'enamel'
  mat.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 ref;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ref=position;')
    sh.fragmentShader='varying vec3 ref;'+noiseGLSL+'\n'+sh.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float grainy=grain(ref*vec3(39.,7.,26.))-.5;
        float band=sin(ref.y*103.+4.*grain(ref*3.));
        diffuseColor.rgb*=1.+.033*grainy+.009*band;
      `)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        normal=normalize(normal+.029*vec3(grainy,band*.33,grain(ref*21.)-.5));
      `)
      .replace('#include <clearcoat_normal_fragment_maps>',`#include <clearcoat_normal_fragment_maps>
        clearcoatNormal=normalize(mix(clearcoatNormal,normal,.86));
      `)
      .replace('#include <opaque_fragment>',`
        float softEdge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
        // Reflection of the two rectangular panels in the examination lamp.
        vec3 ray=reflect(-normalize(vViewPosition),normal);
        vec2 panel=abs(vec2(abs(ray.x+.12)-.49,ray.y-.39));
        float strip=exp(-pow(panel.x/.084,2.)-pow(panel.y/.267,4.))*smoothstep(.31,.85,ray.z);
        outgoingLight+=vec3(.108,.094,.075)*softEdge*diffuseColor.rgb
           +vec3(.43,.49,.55)*strip*min(1.,diffuseColor.r*2.);
        #include <opaque_fragment>`)
  }
  return mat
}
