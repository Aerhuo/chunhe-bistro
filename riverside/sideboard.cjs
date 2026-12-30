'use strict'
const {px,iso}=require('./iso.cjs')
const ink='49283a'

// t runs along the cabinet towards the camera, a across its depth.
// Keeping both axes positive keeps the left face lit after every turn.
function cabinet(dir){
  const d=px(112,80),alongU=dir%2===1
  const {block,top,front,side,rule}=iso(d,(u,v,z=0)=>[56+u-v,50+Math.floor((u+v)/2)-z])
  const rect=(draw,t,a,w,l,...rest)=>alongU?draw(t,a,w,l,...rest):draw(a,t,l,w,...rest)
  const plank=(...args)=>rect(top,...args)
  const solid=(...args)=>rect(block,...args)
  const edge=(c,t,a,T,A)=>alongU?rule(c,t,a,22,T,A):rule(c,a,t,22,A,T)
  const face=(t,w,z,h,c)=>alongU?front(t,8,w,z,h,c):side(8,t,w,z,h,c)
  const end=(a,w,z,h,c)=>alongU?side(36,a,w,z,h,c):front(a,36,w,z,h,c)
  const light=['904138','b45430','d97438','f69848','80362e']
  const shade=['632f33','8b3a2f','aa4d30','d46d38','6b2d2f']
  const [base,wood,panel,glint,groove]=alongU?light:shade
  const [eb,ew,ep,eg]=alongU?shade:light

  plank(-36,-8,72,16,0,'bf6b3a')
  for(const t of [-35,-2,31])for(const a of [-7,3]){
    solid(t,a,4,4,0,5,ink,ink,ink)
    solid(t,a,4,4,1,3,ink,'ac5030','713133')
  }
  solid(-36,-8,72,16,4,15,ink,light[0],shade[0])
  face(-36,72,4,0,ink)
  face(-35,70,5,0,glint)
  end(-8,16,4,0,ink)
  end(-7,14,5,0,eg)
  end(-6,12,6,11,ep)
  end(-5,10,7,10,eb)
  end(-4,8,8,8,ew)
  end(-4,8,7,0,eg)
  end(-2,1,10,5,ep)
  end(3,0,9,4,eb)

  if(dir<2){
    // Paired cupboard doors flank a stack of two wide drawers.
    for(const t of [-35,-23,13,25]){
      face(t,10,6,12,panel)
      face(t+1,8,7,11,groove)
      face(t+2,6,8,9,wood)
      face(t+1,8,7,0,glint)
      const x=t+(t===-35||t===13?7:2)
      face(x-1,2,12,2,ink)
      face(x,1,13,1,'f6a74b')
      face(x,0,14,0,'fff2ab')
    }
    for(const z of [6,13]){
      face(-11,22,z,5,panel)
      face(-10,20,z+1,4,wood)
      face(-10,20,z,0,glint)
      face(-3,6,z+1,2,ink)
      face(-2,4,z+2,0,'ffce58')
      face(-2,0,z+3,0,'fff2ab')
      face(2,0,z+3,0,'fff2ab')
    }
  }else{
    // Three framed back panels with vertical tongue-and-groove boards.
    for(const t of [-35,-11,13]){
      face(t,22,6,12,panel)
      face(t+1,20,7,11,groove)
      face(t+2,18,8,9,wood)
      face(t+1,20,7,0,glint)
      for(const x of [t+7,t+14]){
        face(x,0,8,9,base)
        face(x+1,0,8,9,panel)
      }
      face(t+4,0,10,4,panel)
      face(t+17,0,12,4,panel)
    }
  }

  solid(-38,-10,76,20,18,3,'8d3b2f',ink,ink)
  solid(-38,-10,76,20,19,2,'8d3b2f','cd5933','743030')
  solid(-38,-10,76,20,21,1,'ffd277','f6a74b','ec883a')
  plank(-37,-9,74,18,22,'f5a950')
  for(const a of [-5,0,5]){
    edge('e88d40',-36,a,36,a)
    edge('ffbf65',-36,a+1,36,a+1)
  }
  for(const t of [-33,17]){
    edge('ed9141',t,-7,t+10,-7)
    edge('ffcb74',t+5,3,t+13,3)
    edge('ed9141',t+8,8,t+15,8)
  }
  plank(-12,-10,24,20,22,'cc3532')
  plank(-10,-10,20,20,22,'ef6540')
  for(const t of [-9,9])edge('ffdf91',t,-10,t,10)
  edge('ff9060',-8,9,8,9)
  return d
}

module.exports=function(register){
  for(let dir=0;dir<4;dir++){
    const d=cabinet(dir),sx=dir%2?1:-1,order=[1,-1,-1,1][dir]
    const parts=[0,1,2].map(()=>px(64,64))
    // Invert the projection on the top plane, then clamp at the near
    // apron. Each pixel belongs to exactly one independently sorted cell.
    for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++){
      const c=d.get(x,y)
      if(!c)continue
      const dx=(x-56)*sx
      const t=Math.min(y-28+dx/2,dx+10)
      const cell=t<-13?-1:t<13?0:1
      parts[1+cell*order].p(32+x-56-sx*26*cell,40+y-50-13*cell,c)
    }
    parts.forEach((part,i)=>register('sideboard_'+dir+'_'+i,part,32,40))
  }
}
