# Blender 모델 → 사이트가 읽는 압축 파일 (점 위치·천 결 방향·면 방향·그늘을 앞 점과의 차이로 적어 gzip)
import bpy, json, gzip, struct, numpy as np
def pack(parts, out, up='Z', scale=100, ao=.22, uvscale=100):
    """parts: [(칸 이름, 오브젝트)]. scale: 모델 단위 → cm"""
    S=bpy.context.scene; dg=bpy.context.evaluated_depsgraph_get(); new=[]
    for slot,o in parts:
        curve=o.type=='CURVE'; me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); q=bpy.data.objects.new('x_'+o.name,me); S.collection.objects.link(q); q.matrix_world=o.matrix_world; q['slot']=slot; q['slots']=o.get('slots',''); q['box']=int(curve or not me.uv_layers or bool(o.get('box'))); new.append(q); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.color_attributes.new('ao','FLOAT_COLOR','POINT')
    for o in list(S.objects):
        if o not in new: bpy.data.objects.remove(o)
    S.render.engine='CYCLES'; S.cycles.samples=40; w=bpy.data.worlds.new('w'); S.world=w; w.light_settings.distance=ao
    for o in new: o.select_set(True); m=bpy.data.materials.new('m'); m.use_nodes=True; o.data.materials.clear(); o.data.materials.append(m)
    bpy.context.view_layer.objects.active=new[0]; bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); head=[]; blob=b''; V=[]
    for o in new:
        me=o.data; me.calc_loop_triangles(); n=len(me.loops); vi=np.empty(n,int); me.loops.foreach_get('vertex_index',vi); nv=len(me.vertices); P=np.empty(nv*3); me.vertices.foreach_get('co',P); N=np.empty(nv*3); me.vertices.foreach_get('normal',N); M=np.array(o.matrix_world); P=(P.reshape(-1,3)@M[:3,:3].T+M[:3,3])*scale; N=N.reshape(-1,3)@M[:3,:3].T; N/=np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None]
        A=np.empty(nv*4,np.float32); me.color_attributes['ao'].data.foreach_get('color',A); A=A.reshape(-1,4)[:,0]
        if not o['box']: uv=np.empty(n*2); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2)*uvscale
        else:
            f=np.repeat(np.array([p.normal[:] for p in me.polygons]),[p.loop_total for p in me.polygons],0); q=P[vi]; m=np.argmax(np.abs(f),1); uv=np.where((m==0)[:,None],q[:,[1,2]],np.where((m==1)[:,None],q[:,[0,2]],q[:,[0,1]]))
        tri=np.empty(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('loops',tri); names=[o['slot']]; cut=np.zeros(len(tri)//3,int)
        if o['slots']: names=o['slots'].split(','); fa=np.empty(len(me.polygons),int); me.attributes['slot'].data.foreach_get('value',fa); pi=np.empty(len(me.loop_triangles),int); me.loop_triangles.foreach_get('polygon_index',pi); cut=fa[pi]
        key=np.round(np.concatenate([vi[:,None]*1.0,uv*50],1)); _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); ALL=inv[tri].reshape(-1,3)
        for ci,cn in enumerate(names):
         idx=ALL[cut==ci].ravel()
         if not len(idx): continue
         seen=np.full(len(first),-1); u,f=np.unique(idx,return_index=True); order=u[np.argsort(f)]; seen[order]=np.arange(len(order)); idx=seen[idx]; s=first[order]; p,nn,t,a=P[vi[s]],N[vi[s]],uv[s],A[vi[s]]
         if up=='Z': p=np.stack([p[:,0],p[:,2],-p[:,1]],1); nn=np.stack([nn[:,0],nn[:,2],-nn[:,1]],1)
         V.append((cn,p,nn,t,a,idx,bool(o['slots'])))
    # 같은 칸끼리는 합치지 않고 그대로 둠(낱개 나누기에 씀). 단위는 가장 먼 점이 16비트에 들어가게
    unit=max(np.abs(v[1]).max() for v in V)/15000; d=lambda x,k:np.diff(np.round(x).astype(np.int32),axis=0,prepend=0).astype(k)
    for slot,p,nn,t,a,idx,keep in V:
        t=t if keep else t-np.round(t.mean(0)/12)*12; blob+=b''.join([d(p/unit,np.int16).T.tobytes(),d(np.clip(t,-160,160)*100,np.int16).T.tobytes(),d(nn*120,np.int8).T.tobytes(),d(a*255,np.int8).tobytes(),np.diff(idx,prepend=0).astype('<i4').view(np.uint8).reshape(-1,4).T.tobytes()]); head.append([slot,len(p),len(idx)])
    H=json.dumps({'unit':unit,'parts':head}).encode(); z=gzip.compress(struct.pack('<I',len(H))+H+blob,9,mtime=0); open(out,'wb').write(z); print('==',out.rsplit('/',1)[1],'삼각형',sum(h[2] for h in head)//3,len(z)//1024,'KB',flush=True)
