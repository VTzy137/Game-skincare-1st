import * as T from 'three'

// Orthographic depth is linear. Measure nearby relief in centimetres instead
// of pixels, so the shadow lengths stay constant while zooming into a tooth.
export function contactShadows(renderer,scene,camera){
  const target=new T.WebGLRenderTarget(1,1,{
    samples:Math.min(4,renderer.capabilities.maxSamples),
    colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1)
  })
  const size=new T.Vector2(), stepUV=new T.Vector2()
  const uniforms={
    colorMap:{value:target.texture},depthMap:{value:target.depthTexture},
    stepUV:{value:stepUV},range:{value:camera.far-camera.near},
    cm:{value:1},radius:{value:1}
  }
  const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthTest:false,depthWrite:false,uniforms,
    vertexShader:`
      varying vec2 st;
      void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D colorMap,depthMap;
      uniform vec2 stepUV;
      uniform float range,cm,radius;
      float height(vec2 uv){return (1.-texture2D(depthMap,uv).x)*range;}
      float slope(vec2 axis,float h){
        float a=height(st+axis)-h,b=h-height(st-axis);
        return abs(a)<abs(b)?a:b;
      }
      void main(){
        vec4 c=texture2D(colorMap,st);
        float h=height(st);
        if(h>.01){
          vec3 n=normalize(vec3(-slope(vec2(stepUV.x,0.),h),-slope(vec2(0.,stepUV.y),h),cm));
          float angle=fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984)))*6.283;
          vec2 dir=vec2(cos(angle),sin(angle));
          float occ=0.;
          for(int i=0;i<20;i++){
            float t=(float(i)+.5)/20.;
            vec2 pixels=floor(.5+dir*(1.65+t*t*radius/cm));
            vec3 d=vec3(pixels*cm,height(st+pixels*stepUV)-h);
            float factor=max(0.,dot(n,d)/max(length(d),.00001)-.08);
            occ+=factor*(1.-smoothstep(.17*radius,radius,length(d)));
            dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
          }
          c.rgb*=exp(-vec3(.103,.125,.139)*occ);
        }
        gl_FragColor=c;
        #include <colorspace_fragment>
      }`
  }))
  screen.frustumCulled=false
  return face=>{
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x,size.y)
    stepUV.set(1/size.x,1/size.y)
    uniforms.cm.value=2*camera.right/size.x
    uniforms.radius.value=face?1.7:.48
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(screen,camera)
  }
}
