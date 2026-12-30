'use strict'
const {px,iso}=require('./iso.cjs')
const ink='49283a'
const linen=[
  ['174452','258c86','3aa69a'],
  ['782936','da5035','f36a3f'],
  ['303054','506aa6','7294c4']
]
const faces=[
  ['ffb359','e87b39','ce5b30','a54830',ink],
  ['d77536','b85831','99402f','7c3331',ink]
]

// Local u follows the runner. Only the outer ends carry legs and a cross rail.
function legs(sideways,near){
  const d=px(128,104)
  const project=(u,v,z=0)=>[64+u-v,64+Math.floor((u+v)/2)-z]
  const {top,block,front,side}=iso(d,project)
  function rect(draw,u,v,w,l,...args){
    if(sideways)draw(v,u,l,w,...args)
    else draw(u,v,w,l,...args)
  }
  rect(top,near?-13:-12,-12,25,25,0,'d78849')
  rect(top,near?-13:-10,-10,23,22,0,'bd693a')
  for(const across of [-11,7]){
    const end=near?7:-11
    const [u,v]=sideways?[across,end]:[end,across]
    block(u,v,4,4,0,17,ink,ink,ink)
    block(u+1,v+1,3,3,2,14,'7e3830','ae5030','6e3431')
    front(u+1,v+4,1,1,13,'ed8843')
    block(u+1,v+1,3,3,3,1,ink,'e8984a','b56332')
  }
  rect(block,near?-13:-11,-11,24,22,12,6,'834135','914131','5b2a31')
  if(sideways)side(11,near?-13:-10,23,13,0,'b55732')
  else front(near?-13:-10,11,23,13,0,'dd7739')
  return d
}

function board(sideways,near,cloth){
  const d=px(128,104)
  // Match modules.slab's half-open 26-unit diamonds. Omit the inner face
  // entirely so drawing either tabletop first leaves the same continuous rim.
  for(let x=-26;x<26;x++){
    const col=64+(sideways?-1-x:x)
    const step=Math.floor((x<0?-1-x:x)/2)
    // The two stepped silhouettes share a one-pixel row. The near cell owns it.
    const start=31+step,end=57-step-(x>=0&&!near?1:0)
    for(let y=start;y<end;y++){
      const v=x<0?y-end+13:y-start-13
      const edge=Math.min(v+5,4-v)
      let c
      if((x>=0||!near)&&y===start)c='8d4535'
      else if((x<0||near)&&y===end-1)c='ffcf7a'
      else if((x>=0||!near)&&y===start+1)c='ffe092'
      else if(edge>=0)c=edge===0?cloth[0]:edge===1?'ffdfa0':edge===2?cloth[1]:cloth[2]
      else if((v+13)%5===0)c='e68a40'
      else if((v+13)%5===1)c='ffbd67'
      else c=v<0?'f9ac54':'f5a453'
      d.p(col,y,c)
    }
    if(x>=0&&!near)continue
    const face=faces[Number((x>=0)!==sideways)]
    face.forEach((c,j)=>d.p(col,end+j,c))
    const v=13-x,edge=Math.min(v+5,4-v)
    if(edge<0)continue
    for(let j=0;j<8;j++){
      d.p(col,end+j,edge===0?cloth[0]:j===6||edge===1?'ffe19b':j===0?cloth[2]:cloth[1])
    }
    if(v%2===0)d.p(col,end+8,'ffdf9e')
  }
  return d
}

module.exports=function registerLongTable(register){
  for(const axis of ['U','V'])for(const half of [0,1]){
    const id=axis+half
    register('longLegs'+id,legs(axis==='V',half),64,64)
    linen.forEach((cloth,k)=>register('longTop'+id+'_'+k,board(axis==='V',half,cloth),64,64))
  }
}
