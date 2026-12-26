import * as T from 'three'

// Shared, indexed rings. Sampling along the seam only once keeps the normals continuous.
export function surface(rows,cols,point,material){
  const p=[],colors=[],indices=[]
  for(let j=0;j<=rows;j++) for(let k=0;k<cols;k++){
    const [x,y,z,c]=point(j/rows,2*Math.PI*k/cols)
    p.push(x,y,z)
    colors.push(c.r,c.g,c.b)
    const a=j*cols+k,b=j*cols+(k+1)%cols
    if(j<rows)indices.push(a,a+cols,b,b,a+cols,b+cols)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const normals=g.attributes.normal
  for(const j of [0,rows]){
    const start=j*cols
    if(Math.hypot(...p.slice(start*3,start*3+3).map((a,k)=>a-p[(start+cols/2)*3+k]))>.001)continue
    const n=new T.Vector3(),v=new T.Vector3()
    for(let k=0;k<cols;k++)n.add(v.fromBufferAttribute(normals,start+k))
    n.normalize()
    for(let k=0;k<cols;k++)normals.setXYZ(start+k,n.x,n.y,n.z)
  }
  return new T.Mesh(g,material)
}
