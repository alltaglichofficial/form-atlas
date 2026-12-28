# 부품마다 점 위치·면 방향·천 결 방향·그늘을 압축해 한 파일로
import bpy, sys, json, gzip, struct, numpy as np
D=__file__.rsplit('/',1)[0]+'/'; bpy.ops.wm.open_mainfile(filepath=D+sys.argv[1]); S=bpy.context.scene; dg=bpy.context.evaluated_depsgraph_get()
SLOT={'pipe':'pipe','ppipe':'pillow','pillow':'pillow','leg':'leg','brass':'brass','seat':'seat','back':'back'}; new=[]
for o in list(S.objects):
    if o.type not in('MESH','CURVE'): continue
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); q=bpy.data.objects.new('x_'+o.name,me); S.collection.objects.link(q); q['slot']=SLOT.get(o.name.split('.')[0],'body'); q['curve']=o.type=='CURVE'; new.append(q); 
    for f in me.polygons: f.use_smooth=True
    me.color_attributes.new('ao','FLOAT_COLOR','POINT')
for o in list(S.objects):
    if o not in new: bpy.data.objects.remove(o)
S.render.engine='CYCLES'; S.cycles.samples=48; w=bpy.data.worlds.new('w'); S.world=w; w.light_settings.distance=.22
for o in new: o.select_set(True); m=bpy.data.materials.new('m'); m.use_nodes=True; o.data.materials.clear(); o.data.materials.append(m)
bpy.context.view_layer.objects.active=new[0]; bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
head=[]; blob=b''; T=0
for o in new:
    me=o.data; me.calc_loop_triangles(); n=len(me.loops); vi=np.empty(n,int); me.loops.foreach_get('vertex_index',vi); P=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',P); N=np.empty(len(me.vertices)*3); me.vertices.foreach_get('normal',N); P=P.reshape(-1,3)@np.array(o.matrix_world)[:3,:3].T*100; N=N.reshape(-1,3)
    A=np.empty(len(me.vertices)*4,np.float32); me.color_attributes['ao'].data.foreach_get('color',A); A=A.reshape(-1,4)[:,0]
    if me.uv_layers and not o['curve']: uv=np.empty(n*2); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2)*100
    else: q=P[vi]; m=np.argmax(np.abs(N[vi]),1); uv=np.where((m==0)[:,None],q[:,[1,2]],np.where((m==1)[:,None],q[:,[0,2]],q[:,[0,1]]))
    key=np.round(np.concatenate([vi[:,None]*1.0,uv*50],1)); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    # 가까운 점끼리 번호가 이어지게 해서 압축이 잘 되도록
    p=P[vi[first]]; nn=N[vi[first]]; tri=np.empty(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('loops',tri); idx=inv[tri]
    seen=np.full(len(first),-1); u,f=np.unique(idx,return_index=True); order=u[np.argsort(f)]; seen[order]=np.arange(len(order)); idx=seen[idx]; p=p[order]; nn=nn[order]; t=uv[first][order]; a=A[vi[first]][order]
    p=np.stack([p[:,0],p[:,2],-p[:,1]],1); nn=np.stack([nn[:,0],nn[:,2],-nn[:,1]],1)
    d=lambda x:np.diff(np.round(x).astype(np.int32),axis=0,prepend=0).astype(np.int16)
    parts=[d(p*200).T.tobytes(),d(t*100).T.tobytes(),d(nn*120).astype(np.int8).T.tobytes(),d(a*255).astype(np.int8).tobytes(),(np.diff(idx,prepend=0).astype(np.int32)).astype('<i4').view(np.uint8).reshape(-1,4).T.tobytes()]
    raw=b''.join(parts); head.append([o['slot'],o.name[2:],len(p),len(idx)]); blob+=raw; T+=len(idx)//3
    pass
z=gzip.compress(blob,9); open(D+'chair.bin','wb').write(z); json.dump(head,open(D+'chair.json','w')); print('삼각형',T,'점',sum(h[2] for h in head),'압축',len(z)//1024,'KB')
