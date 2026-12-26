"""Rebuild Nha Khoa's heads from GNM Head v4.0 (Google, Apache 2.0).
Fit relaxed eyelids and an open mouth in expression space. Bake landmarks and
ambient occlusion, not photos. Requires numpy and scipy. Units in centimetres.
"""
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree

root = Path(__file__).resolve().parents[3]
z = np.load(root/'tai-nguyen/gnm-head-v4/gnm_head.npz')
V = z['template_vertex_positions'].astype(float)*100
names = list(z['vertex_group_names'])
groups = z['vertex_groups']
def group(key):
    return groups[names.index(key)] > .5

Q = z['quads']
E = z['expression_basis'].astype(float)*100
mirror = z['mirror_indices']
outer = group('skin_exterior')
upper, lower = group('upper_lip'), group('lower_lip')
mouth, eyes = group('mouth_sock'), group('eye_sockets')
a,b = Q.ravel(), np.roll(Q,-1,axis=1).ravel()
def rim(g):
    return a[outer[a] & g[b] & ~outer[b]]
lips, lids = rim(mouth), rim(eyes)
x,y,d = V.T
pins = []
def pin(idx, delta, w):
    idx = np.atleast_1d(idx)
    pins.append((idx, np.broadcast_to(delta,(len(idx),3)), w))
for ids in (np.arange(6088,6128),mirror[6088:6128]):
    u = (abs(x[ids])-3.18)/1.15
    h = 29.78+.24*u*u+.035*u
    h += np.where(y[ids]>30.13,-.016,.016)
    pin(ids,np.stack([u*0, h-y[ids],11.35-.48*u*u-.2*u-d[ids]],axis=1),4)
# Lock the maxilla and rotate the mandible about a posterior hinge.
idx = np.where(group('lower_teeth_and_gums'))[0][::12]
theta = .305
pin(idx,np.stack([x[idx]*0,(np.cos(theta)-1)*(y[idx]-26)-np.sin(theta)*(d[idx]-1),
                 np.sin(theta)*(y[idx]-26)+(np.cos(theta)-1)*(d[idx]-1)],axis=1),1)
pin(np.where(group('upper_teeth_and_gums'))[0][::13],[0,0,0],1)
def lip_height(t, top):
    arch = np.sqrt(max(0,1-t*t))
    if top:
        return 21.91+arch*(1.89-.11*np.exp(-(t/.145)**2)+.07*np.exp(-((t-.25)/.15)**2)-.35*t*t)
    return 21.91-2.57*arch**.83

for i in lips:
    t = min(1,abs(x[i])/2.4)
    h = lip_height(t, upper[i])
    pin(i,[x[i]*.30,h-y[i],-.25-(0 if upper[i] else 1.24)*(1-t*t)],3)
pin(np.where(group('chin_region'))[0][::3],[0,-3.08,-2.24],1)
for i in np.where((upper|lower)&(abs(x)<1.9)&((y>23.6)|(y<22.8)))[0]:
    t=abs(x[i])/2.4
    h=21.8+(2.1 if upper[i] else -2.72)*np.sqrt(1-t*t)
    pin(i,[x[i]*.29,h-y[i]+(y[i]-23.22)*.92, -.06 if upper[i] else -1.1],2.4)
pin(np.where(group('forehead_region'))[0][::4],[0,0,0],1)
pin(np.where(group('nose_region'))[0][::10],[0,.13,-.04],1)
A = np.concatenate([(E[:,i]*w).reshape(len(E),-1) for i,v,w in pins],axis=1)
B = np.concatenate([v.ravel()*w for i,v,w in pins])
w = np.linalg.solve(A@A.T+np.eye(len(E))*.09,A@B)
D = np.tensordot(w,E,axes=1)
print('displacement',np.round(D[[4579,4578,6106,6119]],3))
for name in ['upper_lip','lower_lip','lower_teeth_and_gums','tongue','chin_region']:
    pts=(V+D)[group(name)]
    print(name,pts.min(0).round(2),pts.max(0).round(2))

# One Catmull-Clark subdivision with shared coefficients for positions and masks.
quads = Q[group('skin')[Q].all(1)]
idx, q = np.unique(quads,return_inverse=True)
q = q.reshape(-1,4)
edges = np.sort(np.stack([q,np.roll(q,-1,axis=1)],2).reshape(-1,2),1)
unique, inv = np.unique(edges,axis=0,return_inverse=True)
inv = inv.reshape(-1)
n=len(idx)
border=np.bincount(inv)==1
ends=unique[border]
on_edge=np.unique(ends)
val=np.bincount(q.ravel(),minlength=n).reshape(-1,1)
Eid=n+inv.reshape(-1,4)
Fid=n+len(unique)+np.arange(len(q))
faces=np.concatenate([np.stack([q[:,i],Eid[:,i],Fid,Eid[:,i-1]],1) for i in range(4)])
triangles=np.concatenate([faces[:,[0,1,2]],faces[:,[0,2,3]]])
def subdivide(data):
    X=data[idx]
    fp=X[q].mean(1)
    mid=X[unique].mean(1)
    fs=np.zeros_like(X)
    es=np.zeros_like(X)
    ep=np.zeros_like(mid)
    np.add.at(fs,q.ravel(),np.repeat(fp,4,axis=0))
    np.add.at(es,unique.ravel(),np.repeat(mid,2,axis=0))
    np.add.at(ep,inv,np.repeat(fp,4,axis=0))
    vertices=(fs+2*es)/val**2 + (1-3/val)*X
    edge_points=(2*mid+ep)/4
    # The cut under the shoulders has only one incident face per edge.
    edge_points[border]=mid[border]
    vertices[on_edge]=.75*X[on_edge]
    np.add.at(vertices,ends[:,0],X[ends[:,1]]/8)
    np.add.at(vertices,ends[:,1],X[ends[:,0]]/8)
    return np.vstack([vertices,edge_points,fp])
def ao(P):
    tri=P[triangles]
    N=np.zeros_like(P)
    normals=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
    for k in range(3):
        np.add.at(N,triangles[:,k],normals)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-8
    tree=cKDTree(P)
    # Local concavity at two scales, including folds around nose and ears.
    oc=np.zeros(len(P))
    for start in range(0,len(P),4000):
        p=P[start:start+4000]
        dist,I=tree.query(p,k=96)
        height=np.einsum('ijk,ik->ij',P[I]-p[:,None],N[start:start+4000])
        oc[start:start+4000]=np.maximum(0,height/(dist+.005)-.03).mean(axis=1)
    return np.clip(1-oc*2.55,.1,1)

base=V+D
ID=z['vertex_identity_basis']*100
attrs = np.stack([upper|lower,mouth,~outer&~mouth,np.isin(np.arange(len(V)),lids)],1).astype(float)
mask=subdivide(attrs)
origin=np.array([0,26,10])
positions=[]
for seed in (288,479,287,832,620):
    shape=np.tensordot(np.random.default_rng(seed).normal(size=len(ID))*.52,ID,axes=1)
    shape-=shape[[4578,4579]].mean(0)
    # Damp changes where the lips meet the dental arches.
    shape*=np.clip(np.linalg.norm(V-[0,23.2,12.5],axis=1)/5,.1,1)[:,None]
    positions.append(subdivide(base+shape-origin))
P=subdivide(base-origin)
# Subtract only the lower-face expression. Keep the fitted eyelid pose.
lower_basis=np.char.startswith(z['expression_names'],'lower_face_region')
relax=subdivide(-np.tensordot(w[lower_basis],E[lower_basis],axes=1))
eye_basis=np.char.find(z['expression_names'],'eye_region')>=0
awake=subdivide(-np.tensordot(w[eye_basis],E[eye_basis],axes=1))
# Ordered eyelid boundaries, medial to lateral. The eye surface follows
# these exact points during a blink, including the patient's identity offset.
top=np.array([6094,6095,6096,6097,6098,6123,6122,6121,6120,6119,6118,6117,6116,6115,6114,6113,6112,6124,6127,6126])
bottom=np.array([6094,6093,6090,6091,6092,6099,6100,6101,6102,6103,6104,6105,6106,6107,6108,6109,6110,6111,6088,6089,6125,6126])
boundary=np.concatenate([top,bottom,mirror[top],mirror[bottom]])
assert np.isin(boundary,idx).all() and len(P)<65536
out=root/'game/nha-khoa/head.bin'
with open(out,'wb') as f:
    np.array([len(P),triangles.size,len(positions)],'<u4').tofile(f)
    triangles.astype('<u2').tofile(f)
    for data in [P,*positions,relax,awake]:
        np.round(data*1000).astype('<i2').tofile(f)
    np.round(np.clip(np.column_stack([mask,ao(P)]),0,1)*255).astype('u1').tofile(f)
    np.searchsorted(idx,boundary).astype('<u2').tofile(f)
print(out, out.stat().st_size)
