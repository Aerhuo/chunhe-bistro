'use strict'
const {px,iso}=require('./iso.cjs')
const ink='49283a'
const linen=[
  ['174452','216566','258c86','3aa69a','87cfac'],
  ['782936','ac3933','da5035','f36a3f','ffa46a'],
  ['303054','40467b','506aa6','7294c4','a7d4d2']
]
const sheet=()=>px(128,104)
const project=(u,v,z=0)=>[64+u-v,64+Math.floor((u+v)/2)-z]

// Centre sampling keeps both faces symmetric and gives a 32-unit table exactly 64 columns.
function slab(d,r,z,depth,grain,faces){
  for(let x=-2*r;x<2*r;x++){
    const right=x>=0, step=Math.floor((right?x:-1-x)/2)
    const first=64-z-r+step, end=64-z+r-step
    for(let y=first;y<end;y++){
      const u=y-64+z+Math.ceil(x/2),v=u-x
      d.p(64+x,y,grain(u,v))
    }
    for(let j=0;j<depth;j++) d.p(64+x,end+j,faces[right?1:0][j])
  }
}
function top(kind=0){
  const d=sheet(), cloth=linen[kind]
  slab(d,16,20,5,(u,v)=>{
    if(u===-16||v===-16)return '8d4535'
    if(u===15||v===15)return 'ffcc74'
    if(u===-15||v===-15)return 'ffe092'
    if((v+16)%6===0)return 'ea8b40'
    if((v+16)%6===1)return 'ffb861'
    if(v===10&&u>-13&&u<-7||v===-8&&u>3&&u<11)return 'ffbe66'
    return v<0?'f9ac54':'f5a453'
  },[['ffb359','e87b39','ce5b30','a54830',ink],['d77536','b85831','99402f','7c3331',ink]])
  // The last linen pixel on the top and first pixel of the fold share u=16.
  for(let v=-6;v<6;v++){
    const edge=Math.min(v+6,5-v)
    for(let u=-16;u<16;u++){
      const x=u-v,y=44+Math.floor(x/2)+v
      const c=edge===0?cloth[1]:edge===1?'ffdf9e':edge===2?cloth[2]:cloth[3]
      d.p(64+x,y,u===-16?cloth[0]:u===15&&edge>1?cloth[4]:c)
    }
    const x=16-v,y=60-Math.floor(x/2)
    for(let j=0;j<=8;j++){
      const c=edge===0?cloth[0]:j===6?'ffe19b':edge===1?'e6af6c':j===0?cloth[3]:j===7?cloth[1]:cloth[2]
      if(j!==8||!(v&1))d.p(64+x,y+j,j===8?'ffdf9e':c)
    }
  }
  for(const x of [53,74]){
    const y=x===53?38:49
    d.pic(x-2,y-1,'..a../.aba./..a..',{a:'fff0b0',b:cloth[1]})
  }
  return d
}
function legs(){
  const d=sheet(),{top,block,front,rule}=iso(d,project)
  top(-15,-15,34,34,0,'d78849')
  top(-13,-13,29,29,0,'bd693a')
  for(const u of [-14,9])for(const v of [-14,9]){
    block(u,v,5,5,0,16,ink,ink,ink)
    block(u+1,v+1,4,4,2,13,'7e3830','ae5030','6e3431')
    front(u+1,v+5,1,2,13,'ed8843')
    block(u+1,v+1,4,4,3,1,ink,'e8984a','b56332')
  }
  block(-14,-14,28,28,11,5,'834135','914131','5b2a31')
  rule('dd7739',-13,14,12,13,14)
  rule('b55732',14,-13,12,14,13)
  return d
}
function stool(kind=0){
  const d=sheet(),{top,block,front,side}=iso(d,project),cloth=linen[kind]
  top(-4,-4,9,9,0,'c57845')
  for(const u of [-4,1])for(const v of [-4,1]){
    block(u,v,3,3,0,11,ink,ink,ink)
    front(u+1,v+3,1,2,7,'c96032')
    side(u+3,v+1,1,1,8,'7d3c2c')
  }
  slab(d,5,14,4,(u,v)=>{
    const edge=Math.min(4-u,4-v,u+5,v+5)
    if(edge===0)return cloth[0]
    if(edge===1)return u<0||v<0?'ffe4a3':'fbb457'
    return edge===1?cloth[3]:cloth[2]
  },[[cloth[2],cloth[1],'ffad55','c65b31',ink],[cloth[1],cloth[0],'d57a3e','8d3b2e',ink]])
  return d
}
function flowers(){
  const d=sheet(),{pic,el}=d
  el(65,63,5,1,'c26d3d')
  pic(57,47,'........ww.../...w...wwaw../..waw..gww.../...wgg.g...h./.hh.ggg.w.hg./.ghg.gg.wawg./..ggggggwwg../....ggggg....',{g:'g2',h:'g6',w:'fffbd7',a:'ffae24'})
  pic(60,55,'.kkkkkk./..kbbk../.kwbbdk./kwwbbbsk/kwbbbddk/kbbbddsk/kddssssk/.kbbbsk./..kkkk..',{k:'254053',b:'bae2cb',d:'66a59f',s:'377584',w:'fffef2'})
  return d
}
function tip(n=0){
  const d=sheet(),{el,bars,p}=d
  el(65,63,7,1,'c26d3d')
  function coin(x,y,count){
    el(x,y,4,2,'93452a')
    for(let j=0;j<count;j++){
      const a=y-j*2
      el(x,a,4,1,'b05d20');el(x,a-1,4,1,'db791d')
      bars('ffb634',x-2,a,x+2)
      bars('fff292',x-3,a-1,x-2,x-2,a,x-1)
    }
    const a=y-count*2
    el(x,a,4,2,'a95123');el(x,a,3,1,'ffdf57')
    bars('fff5a5',x-2,a-1,x+1);p(x,a,'dc8029')
    const t=(n+(count===1?5:0))&7
    if(t<5)bars('ffffd7',x+t-2,a,x+t-1)
  }
  coin(62,61,3);coin(67,62,1)
  return d
}
// 26-unit dining module with independent chair and leg layers.
// The edging and apron follow the same half-open spans as the floor.
function registerDining(register){
  const d=sheet(),{top,block,front,rule}=iso(d,project)
  top(-12,-12,25,25,0,'d78849')
  top(-10,-10,22,22,0,'bd693a')
  for(const u of [-11,7])for(const v of [-11,7]){
    block(u,v,4,4,0,17,ink,ink,ink)
    block(u+1,v+1,3,3,2,14,'7e3830','ae5030','6e3431')
    front(u+1,v+4,1,1,13,'ed8843')
    block(u+1,v+1,3,3,3,1,ink,'e8984a','b56332')
  }
  block(-11,-11,22,22,12,6,'834135','914131','5b2a31')
  rule('dd7739',-10,11,13,10,11)
  register('diningLegs',d,64,64)
  for(let k=0;k<3;k++){
    const cloth=linen[k],board=sheet()
    slab(board,13,20,5,(u,v)=>{
      const border=Math.max(Math.abs(u+.5),Math.abs(v+.5))
      if(border===12.5)return u===12||v===12?'ffcf7a':'8d4535'
      if(border===11.5)return 'ffe092'
      if(v>=-5&&v<5){
        const edge=Math.min(v+5,4-v)
        return edge===0?cloth[0]:edge===1?'ffdfa0':edge===2?cloth[2]:cloth[3]
      }
      if((v+13)%5===0)return 'e68a40'
      if((v+13)%5===1)return 'ffbd67'
      return v<0?'f9ac54':'f5a453'
    },[['ffb359','e87b39','ce5b30','a54830',ink],['d77536','b85831','99402f','7c3331',ink]])
    for(let v=-5;v<5;v++){
      const x=13-v,y=57-Math.floor(x/2),edge=Math.min(v+5,4-v)
      for(let j=0;j<=7;j++){
        const c=edge===0?cloth[0]:j===6||edge===1?'ffe19b':j===0?cloth[3]:cloth[2]
        board.p(64+x,y+j,c)
      }
      if(v%2===0)board.p(64+x,y+8,'ffdf9e')
    }
    register('diningTop'+k,board,64,64)
  }
}
module.exports={top,legs,stool,flowers,tip,registerDining}
