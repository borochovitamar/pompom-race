"""Renders the game's flowers with Blender Cycles. usage: flowers.py OUT SIZE SAMPLES name...
names: t<color>-<variant> closed tulip, o<color>-<kind> open flower.
Picture box is 100 x 122 units, the same box the game draws in: bloom centre (50,38), ground at y=115."""
import bpy, sys, math, random
from mathutils import Vector, Matrix, noise
OUT, SIZE, SAMPLES, NAMES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return Vector([x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c])
# base, body, edge, centre-vein
COL=[('#d8b23a','#c8140f','#e8412c','#7d0508'),('#f3e6a8','#e0508f','#f7a6c8','#a81f5c'),('#b9c46a','#efe8d8','#fffdf6','#cbbf95'),
     ('#d8c04a','#ef8207','#ffb52e','#c24a00'),('#dfe3f5','#4a5fd0','#8ea0f2','#26348f'),('#e9d6f0','#8a38b8','#c283e0','#521a78')]
COL=[tuple(map(lin,c)) for c in COL]
def px(x,y,d=0): return Vector(((x-50)/10,-d,(115-y)/10))
def smooth(a,b,x):
    t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.samples=SAMPLES; c.use_denoising=True; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.max_bounces=8; c.transmission_bounces=6
    s.render.film_transparent=True; s.render.resolution_x=SIZE; s.render.resolution_y=round(SIZE*1.22)
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Punchy'; s.view_settings.exposure=1.3
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=12.2; o=bpy.data.objects.new('c',cam)
    o.location=(0,-40,5.4); o.rotation_euler=(math.pi/2,0,0); s.collection.objects.link(o); s.camera=o
    l=bpy.data.lights.new('sun','SUN'); l.energy=4.2; l.angle=.09; l.color=(1,.94,.84)
    o=bpy.data.objects.new('sun',l); o.rotation_euler=Vector((.62,.62,-.78)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o)
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; n=w.node_tree.nodes; L=w.node_tree.links
    g=n.new('ShaderNodeTexCoord'); sep=n.new('ShaderNodeSeparateXYZ'); m=n.new('ShaderNodeMapRange'); m.inputs[1].default_value=-1
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    e[0].color=(.05,.12,.02,1); e[1].color=(.62,.8,1.05,1); x=e.new(.48); x.color=(.16,.25,.09,1); x=e.new(.56); x.color=(.75,.82,.85,1)
    L.new(g.outputs['Generated'],sep.inputs[0]); L.new(sep.outputs[2],m.inputs[0]); L.new(m.outputs[0],r.inputs[0]); L.new(r.outputs[0],n['Background'].inputs[0]); n['Background'].inputs[1].default_value=.85

def mat(name,rough=.5,trans=.35,bump=.15,scale=40,sheen=.3,spec=.4):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; L=m.node_tree.links
    p=n['Principled BSDF']; p.inputs['Roughness'].default_value=rough; p.inputs['Specular IOR Level'].default_value=spec; p.inputs['Sheen Weight'].default_value=sheen
    a=n.new('ShaderNodeVertexColor'); a.layer_name='C'
    L.new(a.outputs[0],p.inputs['Base Color'])
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=4
    tc=n.new('ShaderNodeTexCoord'); L.new(tc.outputs['UV'],t.inputs['Vector'])
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.05; L.new(t.outputs[0],b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal'])
    if trans:
        tr=n.new('ShaderNodeBsdfTranslucent'); L.new(a.outputs[0],tr.inputs[0]); L.new(b.outputs[0],tr.inputs['Normal'])
        x=n.new('ShaderNodeMixShader'); x.inputs[0].default_value=trans; L.new(p.outputs[0],x.inputs[1]); L.new(tr.outputs[0],x.inputs[2]); L.new(x.outputs[0],n['Material Output'].inputs[0])
    return m

def sheet(fn,nu,nv,m,xf=Matrix(),uvs=(1,6)):
    """fn(u in 0..1, v in -1..1) -> (position, colour)"""
    vs=[];cs=[];uv=[]
    for i in range(nu+1):
        for j in range(nv+1):
            p,c=fn(i/nu,2*j/nv-1); vs.append(xf@p); cs.append(c); uv.append((i/nu*uvs[0],j/nv*uvs[1]))
    fs=[(i*(nv+1)+j,i*(nv+1)+j+1,(i+1)*(nv+1)+j+1,(i+1)*(nv+1)+j) for i in range(nu) for j in range(nv)]
    me=bpy.data.meshes.new('s'); me.from_pydata(vs,[],fs); a=me.color_attributes.new('C','FLOAT_COLOR','POINT')
    for k,c in enumerate(cs): a.data[k].color=(max(0,c[0]),max(0,c[1]),max(0,c[2]),1)
    ul=me.uv_layers.new()
    for l in me.loops: ul.data[l.index].uv=uv[l.vertex_index]
    me.polygons.foreach_set('use_smooth',[True]*len(fs)); me.materials.append(m)
    o=bpy.data.objects.new('s',me); bpy.context.scene.collection.objects.link(o); return o

def streak(v,u,seed,f=16): return noise.noise(Vector((v*f,u*1.6,seed)))*.6+noise.noise(Vector((v*f*2.6,u*2.5,seed+9)))*.4

def tulip(c,var,rnd):
    base,body,edge,vein=COL[c]; m=mat('petal',.42,.38,.25,30,.35)
    H=[5.35,5.0][var]; fat=[1.72,1.85][var]; top=[.60,.86][var]
    xf=Matrix.Translation(px(50,59.5))@Matrix.Rotation(math.radians([-3,4][var]),4,'Y')@Matrix.Rotation(math.radians(5),4,'X')
    for k in range(6):
        inner=k%2; ph=math.radians(-90+k*60+[0,26][var]+rnd.uniform(-5,5)); seed=rnd.random()*50; h=H*(1.0 if inner else .95)*rnd.uniform(.97,1.02); lean=rnd.uniform(-.03,.05)
        def f(u,v):
            prof=math.sin(min(1,u/.36)*math.pi/2)**.62 if u<.36 else 1-(1-top)*smooth(.36,1.08,u)
            W=math.radians(57)*(math.sin(min(1,u/.5)*math.pi/2)**.55 if u<.5 else max(0,1-((u-.5)/.5)**2.5)**.62)*(1+.25*smooth(.5,.9,u))
            a=ph+v*W
            r=fat*prof*(.86 if inner else 1.0)+.17*v**4*smooth(.2,.7,u)*(1-smooth(.72,1,u))+(-.09*math.exp(-(v/.10)**2)+.035*math.cos(v*9))*smooth(.1,.5,u)+lean*u*2
            r+=.10*noise.noise(Vector((v*2.2,u*3,seed)))*smooth(.1,.4,u)+.012*streak(v,u,seed)
            z=h*(u-.10*smooth(.6,1,u)*v*v)
            s=streak(v,u,seed)
            col=body.lerp(edge,smooth(.35,1,abs(v))*.75+.25*smooth(.6,1,u))
            col=col.lerp(vein,max(0,min(1,.42*math.exp(-(v/.16)**2)*smooth(0,.3,u)*(1-smooth(.7,1,u))+max(0,s)*.5)))
            col=col.lerp(base,(1-smooth(.02,.24,u+.05*s))*.85)*(1+.18*s)
            return Vector((r*math.cos(a),r*math.sin(a),z)),col
        sheet(f,56,40,m,xf)

def openf(c,kind,rnd):
    base,body,edge,vein=COL[c]; m=mat('petal',.5,.33,.25,26,.35)
    # local frame: petals in XY, +Z towards the viewer
    xf=Matrix.Translation(px(50,38,1.1))@Matrix.Rotation(math.radians(90-13),4,'X')@Matrix.Rotation(rnd.uniform(0,1),4,'Z')@Matrix.Scale([.95,.94,.92][kind],4)
    if kind==0: rings=[(21,3.45,.40,4,0),(19,3.1,.38,13,.10),(17,2.3,.30,24,.2)]
    elif kind==1: rings=[(5,3.5,1.55,7,0),(4,3.3,1.5,15,.14)]
    else: rings=[(12,3.5,.80,3,0),(12,3.05,.74,14,.13),(11,2.5,.64,27,.26),(10,1.9,.5,42,.38),(8,1.35,.38,57,.46)]
    for R,(n,L,W,el,z0) in enumerate(rings):
        off=rnd.random()*6
        for k in range(n):
            seed=rnd.random()*90; l=L*rnd.uniform(.94,1.03); e=math.radians(el+rnd.uniform(-5,5)); tw=rnd.uniform(-.16,.16); droop=rnd.uniform(.25,.6); bend=rnd.uniform(-.1,.1)
            ang=off+(k+rnd.uniform(-.12,.12))*2*math.pi/n; layer=(k%3)*.035
            def f(u,v):
                if kind==0:
                    w=W*(.42+.58*smooth(0,.45,u))*max(0,1-smooth(.80,1.02,u)**2*.92)
                    tip=-.10*abs(math.cos(v*math.pi*1.5))*0+.07*math.cos(v*3*math.pi)*smooth(.8,1,u)
                    z=-.10*math.cos(v*2.4*math.pi)*.5*smooth(.05,.3,u)+.12*v*v
                elif kind==1:
                    w=W*(.20+.80*math.sin(min(1,u/.72)*math.pi/2)**1.25)*(max(0,1-max(0,(u-.72)/.30)**2.6)**.5)
                    tip=.12*math.cos(v*4*math.pi)*smooth(.75,1,u)*(1-v*v)-.10*v*v
                    z=.055*math.cos(v*5*math.pi)*smooth(.05,.4,u)+.22*v*v*(1-u*.7)+.10*noise.noise(Vector((v*2,u*2.2,seed)))*u*1.6
                else:
                    w=W*(.35+.65*math.sin(min(1,u/.55)*math.pi/2))*max(0,1-max(0,(u-.5)/.52)**2.2)**.8
                    tip=0; z=.42*W*v*v*2*(1-.35*u)-.03*math.exp(-(v/.1)**2)
                s=streak(v,u,seed,13); z+=.012*s
                r=.28+u*l+tip
                y=v*w+bend*u*u; x=r*math.cos(e)-0; zz=z0+layer+r*math.sin(e)-droop*u**3*(1 if kind!=2 else .5)*l*.28+z
                y,zz=y*math.cos(tw*u)-0,zz+y*math.sin(tw*u)
                col=body.lerp(edge,smooth(.45,1,u)*.6+.25*abs(v)**2)
                deep=vein if c!=2 else base
                col=col.lerp(deep,max(0,min(1,(1-smooth(.05,.5,u))*.7+max(0,s)*.45+(.25*math.exp(-(v/.09)**2) if kind else 0))))
                col=col*(1+.2*s)
                return Matrix.Rotation(ang,4,'Z')@Vector((x,y,zz)),col
            sheet(f,34,16 if kind==0 else 30,m,xf)
    # disc of tiny florets on a dome, stamens around it
    rad=[.98,.72,.42][kind]; hgt=[.42,.40,.75][kind]; N=[420,190,90][kind]
    d=mat('disc',.65,.12,.4,12,.5); a1,a2,a3=lin('#5c3a06'),lin('#e3a00c'),lin('#ffd84a'); g=lin('#8a9a1e')
    dome=lambda u,v:(Vector((rad*u*math.cos(v*math.pi),rad*u*math.sin(v*math.pi),.25+hgt*(1-u*u))),lin('#4a2c05'))
    sheet(dome,12,40,d,xf)
    if kind<2 or True:
        for k in range(N):
            q=math.sqrt((k+.5)/N); a=k*2.39996; p=Vector((rad*q*math.cos(a),rad*q*math.sin(a),.25+hgt*(1-q*q)))
            nrm=Vector((math.cos(a)*q*.9,math.sin(a)*q*.9,1)).normalized(); rr=rad*.92/math.sqrt(N)*rnd.uniform(.8,1.1); ln=rr*(2.2+2.2*q)*rnd.uniform(.8,1.25)
            col=g.lerp(a2,smooth(.1,.45,q)).lerp(a3,smooth(.6,1,q)*rnd.uniform(.4,1))*rnd.uniform(.75,1.1)
            rot=Vector((0,0,1)).rotation_difference(nrm).to_matrix().to_4x4()
            def f(u,v):
                rr2=rr*(.75+.35*math.sin(u*math.pi*.8))*math.sqrt(max(0,1-max(0,(u-.7)/.3)**2))
                return Matrix.Translation(p)@rot@Vector((rr2*math.cos(v*math.pi),rr2*math.sin(v*math.pi),u*ln)),a1.lerp(col,smooth(0,.6,u))
            sheet(f,6,7,d,xf)
    if kind==1:
        for k in range(46):
            a=k*2.39996; r0=rad*rnd.uniform(.8,1); r1=rnd.uniform(1.05,1.4); h=rnd.uniform(.55,.95)
            p0=Vector((r0*math.cos(a),r0*math.sin(a),.35)); p1=Vector((r1*math.cos(a),r1*math.sin(a),h))
            def f(u,v):
                w=.018 if u<.86 else .062*math.sin(min(1,(u-.80)/.2)*math.pi*.9)+.012
                return p0.lerp(p1,u)+Vector((0,0,.2*math.sin(u*2)))+Vector((-math.sin(a)*math.cos(v*math.pi),math.cos(a)*math.cos(v*math.pi),math.sin(v*math.pi)))*w,(lin('#d9c878') if u<.86 else lin('#d98a08'))
            sheet(f,18,6,d,xf)

def plant(rnd,top):
    g1,g2,gl=lin('#4d8a2a'),lin('#2c611c'),lin('#a4cf6a')
    sm=mat('stem',.45,.0,.25,24,.25)
    bow=rnd.uniform(-.22,.22)
    P0,P1=px(50,115.5),px(50,top); 
    def st(u,v):
        c=P0.lerp(P1,u)+Vector((bow*math.sin(u*math.pi),.1*math.sin(u*3),0)); r=.27-.07*u+.03*smooth(.94,1,u); a=v*math.pi
        return c+Vector((r*math.cos(a),r*math.sin(a),0)),g2.lerp(g1,.35+.65*u)*(1+.35*noise.noise(Vector((v*7,u*2.5,3))))
    sheet(st,50,24,sm,uvs=(8,2))
    lm=mat('leaf',.36,.28,.3,34,.1,.5)
    for side,(b,c1,tip,W,twist) in enumerate([(px(50,103,.05),px(66,79,1.3),px(95,72,.5),1.02,.62),(px(50,107,.1),px(31,86,1.5),px(9,83,.6),.92,.55)]):
        seed=rnd.random()*40; droop=rnd.uniform(.1,.3)
        def lf(u,v):
            p=b.lerp(c1,u).lerp(c1.lerp(tip,u),u); d=((c1-b)*(1-u)+(tip-c1)*u).normalized()
            nrm=Vector((0,-1,0)); w=d.cross(nrm).normalized(); nn=w.cross(d).normalized()
            wd=W*math.sin(math.pi*min(1,u*.97+.03)**.82)**.85
            vein=abs(((u*9-abs(v)*2.2)%1)-.5)*2; vk=smooth(.80,1,vein)*(1-.3*abs(v)); mid=math.exp(-(v/.055)**2)
            z=.34*abs(v)*wd+.07*math.sin(u*13+side+(2 if v>0 else 0))*v*v-.05*mid+.035*vk*0-.02*vk
            pos=p+w*(v*wd*(twist+.38))+nn*(-z)*1.0-Vector((0,0,droop*u*u))
            n1=noise.noise(Vector((u*5,v*3,seed))); col=g2.lerp(g1,.5+.5*n1).lerp(gl,.55*mid+.28*vk)*(1+.25*n1)
            col=col.lerp(lin('#b9a552'),.45*smooth(.95,1,u))
            return pos,col
        sheet(lf,90,44,lm,uvs=(4,3))

for name in NAMES:
    c,k=int(name[1]),int(name[3]); rnd=random.Random(name); reset()
    if name[0]=='t': plant(rnd,59); tulip(c,k,rnd)
    else: plant(rnd,40); openf(c,k,rnd)
    bpy.context.scene.render.filepath=f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
