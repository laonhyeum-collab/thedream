import bpy,sys,time,math,numpy as np
from mathutils import Vector
A=dict(a.split('=') for a in sys.argv[1:]); W=int(A.get('w',1280)); H=int(A.get('h',W*9//16)); N=int(A.get('n',48)); out=A.get('o','t')
bpy.ops.wm.read_factory_settings(use_empty=True); t=time.time()
bpy.ops.import_scene.gltf(filepath=A.get('v','main')+'.glb'); sc=bpy.context.scene; C=lambda x,y,z:Vector((x,-z,y))
def inp(b,n): return b.inputs[n]
seen={}
for m in bpy.data.materials:
    if not m.node_tree: continue
    nt=m.node_tree; b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None); k=m.name.split('.')[0]; seen[k]=seen.get(k,0)+1
    if not b: continue
    if k=='brick':
        im=next(n for n in nt.nodes if n.type=='TEX_IMAGE'); bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=0.55; bp.inputs['Distance'].default_value=0.05; nt.links.new(im.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],inp(b,'Normal')); inp(b,'Roughness').default_value=0.82
    elif k=='glass':
        nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); mx=nt.nodes.new('ShaderNodeMixShader'); tr=nt.nodes.new('ShaderNodeBsdfTransparent'); gl=nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=0.03; mx.inputs[0].default_value=0.09; nt.links.new(tr.outputs[0],mx.inputs[1]); nt.links.new(gl.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],o.inputs[0])
    elif k=='drop': inp(b,'Roughness').default_value=.03; inp(b,'Metallic').default_value=.55; inp(b,'Emission Color').default_value=(1,.8,.65,1); inp(b,'Emission Strength').default_value=.18
    elif k in('toy','fruit','leaf'): inp(b,'Coat Weight').default_value=0.08; inp(b,'Coat Roughness').default_value=0.12
    elif k.startswith('Material') or k in('','-'): inp(b,'Subsurface Weight').default_value=0.08; inp(b,'Subsurface Radius').default_value=(0.25,0.12,0.08); inp(b,'Subsurface Scale').default_value=0.12
print(round(time.time()-t,1))
# 젖은 돌길
bpy.ops.mesh.primitive_plane_add(size=160); g=bpy.context.object; m=bpy.data.materials.new('wet'); m.use_nodes=True; g.data.materials.append(m); nt=m.node_tree; b=nt.nodes['Principled BSDF']; L=nt.links; new=nt.nodes.new
co=new('ShaderNodeTexCoord'); mp=new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,0.18); L.new(co.outputs['Object'],mp.inputs[0]); br=new('ShaderNodeTexBrick'); L.new(mp.outputs[0],br.inputs[0]); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=1.15; br.inputs['Row Height'].default_value=0.62; br.inputs['Mortar Size'].default_value=0.035; br.inputs['Mortar Smooth'].default_value=0.4; br.inputs['Color1'].default_value=(.56,.45,.33,1); br.inputs['Color2'].default_value=(.68,.56,.42,1); br.inputs['Mortar'].default_value=(.34,.29,.24,1)
ns=new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=0.16; ns.inputs['Detail'].default_value=3; L.new(co.outputs['Object'],ns.inputs[0]); cr=new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.46; cr.color_ramp.elements[1].position=.60; cr.color_ramp.elements[0].color=(.28,)*3+(1,); cr.color_ramp.elements[1].color=(.7,)*3+(1,); L.new(ns.outputs[0],cr.inputs[0]); L.new(cr.outputs[0],b.inputs['Roughness']); L.new(br.outputs[0],b.inputs['Base Color'])
bp=new('ShaderNodeBump'); bp.invert=True; bp.inputs['Distance'].default_value=.04; L.new(br.outputs['Fac'],bp.inputs['Height']); ms=new('ShaderNodeMath'); ms.operation='MULTIPLY'; ms.inputs[1].default_value=1.6; L.new(cr.outputs[0],ms.inputs[0]); L.new(ms.outputs[0],bp.inputs['Strength']); L.new(bp.outputs[0],b.inputs['Normal']); b.inputs['Specular IOR Level'].default_value=.3
# 하늘
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs[2],rp.inputs[0]); e=rp.color_ramp.elements; cols=[(0,(1.35,.62,.24)),(.10,(1.35,.80,.42)),(.24,(1.2,.98,.70)),(.42,(.66,.86,.88)),(1,(.22,.50,.70))]
e[0].position,e[0].color=0,(*cols[0][1],1); e[1].position,e[1].color=1,(*cols[-1][1],1)
for p,c in cols[1:-1]: q=e.new(p); q.color=(*c,1)
cn=nt.nodes.new('ShaderNodeTexNoise'); cm=nt.nodes.new('ShaderNodeMapping'); cm.inputs['Scale'].default_value=(1.2,1.2,6); nt.links.new(tc.outputs['Generated'],cm.inputs[0]); nt.links.new(cm.outputs[0],cn.inputs[0]); cn.inputs['Scale'].default_value=1.7; cn.inputs['Detail'].default_value=7; c2=nt.nodes.new('ShaderNodeValToRGB'); c2.color_ramp.elements[0].position=.5; c2.color_ramp.elements[1].position=.72; nt.links.new(cn.outputs[0],c2.inputs[0]); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[0].default_value=0; sc2=nt.nodes.new('ShaderNodeMath'); sc2.operation='MULTIPLY'; sc2.inputs[1].default_value=.85; nt.links.new(c2.outputs[0],sc2.inputs[0]); nt.links.new(sc2.outputs[0],mx.inputs[0]); nt.links.new(rp.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(1.35,.80,.50,1); nt.links.new(mx.outputs[2],bg.inputs[0]); bg.inputs[1].default_value=float(A.get('sky',.72))
def light(kind,p,at,col,e,size=1):
    l=bpy.data.lights.new('l',kind); l.color=col; l.energy=e; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=C(*p); o.rotation_euler=(C(*at)-C(*p)).to_track_quat('-Z','Y').to_euler()
    if kind=='SUN': l.angle=.05
    if kind=='AREA': l.size=size
    return o
light('SUN',(17,10,21),(0,0,0),(1,.66,.36),float(A.get('sun',6))); light('AREA',(-6,14,26),(0,2,6),(1,.86,.72),620,14); light('AREA',(3,5,25),(0,2.4,10),(1,.86,.72),330,8)
PH=A.get('v')=='phone'
for x,z,ry,h in(((-5.6,1,.16,0),(5.6,1,-.16,0),(-5.7,-11.5,.14,9.4)) if PH else ((-12.4,1.2,.72,0),(-4.2,-8.4,.42,0),(12.8,.6,-.72,0))):
    s,c=math.sin(ry),math.cos(ry); f=lambda a,y,d:(x+a*c+d*s,y+h,z-a*s+d*c)
    light('AREA',f(-1.3,4.5,-1.8),f(-1.3,0,-1.8),(1,.76,.48),420,3); light('AREA',f(-1,3.5,.6),f(-1,.4,5),(1,.68,.40),70,3); light('AREA',f(0,6.6,2.6),f(0,5.4,0),(1,.68,.40),70,3)
light('AREA',(4.4,5,-9.6),(4.6,0,-4),(1,.68,.4),160,5)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; P=(2.4,2.5,27.5); Q=(.5,6.1,0); 
import json
V=A.get('v','main'); ANG=41
if V=='phone': P,Q,ANG=(0,9.5,41),(0,13.4,0),51
elif V!='main':
    x,z,ry={'math':(-12.4,1.2,.72),'code':(-4.2,-8.4,.42),'think':(12.8,.6,-.72)}[V]; f=lambda a,y,d:(x+a*math.cos(ry)+d*math.sin(ry),y,z-a*math.sin(ry)+d*math.cos(ry)); P,Q,ANG=f(1.2,3.1,17.5),f(0,3.3,0),27
A.setdefault('fov',str(ANG)); co.location=C(*P); q=(C(*Q)-C(*P)).to_track_quat('-Z','Y'); from mathutils import Quaternion
co.rotation_euler=(q@Quaternion((0,0,1),math.radians(float(A.get('roll',0))))).to_euler(); cam.sensor_fit='VERTICAL'; cam.angle_y=math.radians(float(A.get('fov',41))); cam.dof.use_dof=True; cam.dof.focus_distance=(C(*P)-C(0,2,3)).length if V in('main','phone') else 16; cam.dof.aperture_fstop=float(A.get('f',1.6)); cam.clip_end=600
from bpy_extras.object_utils import world_to_camera_view as wv
sc.render.resolution_x,sc.render.resolution_y=W,H; bpy.context.view_layer.update(); D=json.load(open(V+'.pts.json')); pj=lambda q:(lambda v:[round(v.x*100,2),round(100-v.y*100,2)])(wv(sc,co,C(*q))); json.dump({'sign':{k:[pj(q) for q in v] for k,v in D['sign'].items()},'area':{k:[pj(q) for q in v] for k,v in D['area'].items()},'bulb':[pj(q) for q in D['bulb']]},open(V+'.map.json','w'),ensure_ascii=False)
r=sc.render; r.engine='CYCLES'; r.resolution_x,r.resolution_y=W,H; cy=sc.cycles; cy.samples=N; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=6; cy.diffuse_bounces=3; cy.glossy_bounces=3; cy.transparent_max_bounces=8; cy.sample_clamp_indirect=4; cy.caustics_reflective=cy.caustics_refractive=False; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; r.threads_mode='AUTO'
r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_mode='RGB'; r.filepath=f'{__import__("os").getcwd()}/{out}.exr' ; bpy.ops.render.render(write_still=True); print('render',round(time.time()-t))
im=bpy.data.images.load(r.filepath); a=np.empty(W*H*im.channels,np.float32); im.pixels.foreach_get(a); np.save(out+'.npy',a.reshape(H,W,im.channels)[::-1,:,:3])
