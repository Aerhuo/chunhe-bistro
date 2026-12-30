'use strict'
const {px,rng}=require('../riverside/iso.cjs')
const water=['185565','1f6974','217d87','27979c','36a6a5','4eb7aa','65ccbb','8bdcc4','a6f0d6','e3ffe2']
const green=['173f45','1e5350','276858','307c55','439758','58ae59','79c35c','a0d75e','c1e478','e4f68f']
const rock=['29484f','385660','4d686e','618178','83a389','abbe99','d7d9ad']
const pink=['a04c68','f37b86','ffae9e','ffe3c3','fff9d5']
function garden(){
  let d=px(512,336),{box,line,bars,dots,p,poly,rr,el,pic}=d,R=rng(1909)
  const layers=[]; let serial=1
  function layer(name,kind='prop'){
    d=px(512,336); ({box,line,bars,dots,p,poly,rr,el,pic}=d)
    layers.push({id:'w_layer_'+String(++serial).padStart(3,'0'),name,kind,d})
  }
  layers.push({id:'w_01_water',name:'池面与水纹',kind:'base',d})
  // Jagged bands of shade reflected from the timber platform.
  for(let y=0;y<336;y++){
    const edge=256+(y-316)*2+R(8)-4
    box(0,y,511,y,water[1])
    const wobble=R(16)-8
    for(const [dist,i] of [[5,2],[12,3],[24,4],[38,5],[60+wobble,6],[91+wobble,5],[136+wobble,4]]){
      box(0,y,edge-dist,y,water[i])
      box(512-edge+dist,y,511,y,water[i])
    }
  }
  for(let n=0;n<500;n++){
    const x=R(512),y=186+R(150),w=4+R(25),ink=Math.max(1,Math.min(7,water.indexOf(d.get(x,y).toString(16))))
    const tint=R(3)?1:-1
    bars(water[ink+tint],x,y,x+w,x+w-5,y-1,x+w+2)
    if(R(5)===0)bars(water[ink+2],x-4,y,x,x+4,y+1,x+6)
  }
  // Coping and stone foundation. Both banks follow the same 2:1 slope.
  for(let side=0;side<2;side++){
    layer(side===0?'左岸石基与草':'右岸石基与草')
    const s=side?-1:1, X=x=>side?511-x:x,Y=x=>183-Math.floor(x/2)
    for(let i=0;i<256;i++){
      const x=X(i),y=Y(i)
      box(x,0,x,y-21,green[6])
      box(x,y-20,x,y+3,rock[0])
      box(x,y+4,x,y+10+R(3),water[1])
      p(x,y+4,water[3])
    }
    for(let row=0;row<3;row++){
      const h=row===2?3:7
      for(let i=-8+row%2*7;i<256;){
        const width=12+2*R(5),k=row===0?1+R(2):row===1?2+R(2):4
        for(let j=0;j<width-1;j++){
          const x=X(i+j),y=Y(i+j)-(row===2?17:row*8)
          const cut=+(j===0||j===width-2)
          box(x,y-h+cut,x,y-cut,rock[k])
          p(x,y-h+cut,rock[k+1]);if(j===1)p(x,y-h+1,rock[k+1])
          if(j>2&&j<width-4&&R(10)===0)p(x,y-1,rock[k-1])
          if(row===2){p(x,y-h-1,rock[6]);box(x,y-h-4,x,y-h-2,rock[5])}
        }
        i+=width
      }
    }
    for(let i=0;i<160;i+=7){
      const x=X(i),y=Y(i)-25
      for(let j=0;j<4;j++)line(green[3+R(4)],x+s*j,y,x+s*(j-1+R(3)),y-1-R(5))
      if(R(6)===0)for(let j=0;j<4;j++){
        const len=1+R(10)
        line(green[2],x+j,y,x+j,y+len)
        for(let k=1;k<=len;k+=3)bars(green[5+R(2)],x+j-1,y+k,x+j)
      }
    }
  }
  // Clustered leaf planes, with individually broken sunlit edges.
  function foliage(x,y,r,palette,green=leaves,separate=true){
    if(separate)layer('独立树冠与花簇')
    const h=Math.round(r*.72)
    const edge=[]
    for(let i=0;i<17;i++){
      const t=i*2*Math.PI/17
      edge.push([Math.round(Math.cos(t)*r),Math.round(Math.sin(t)*h),3+R(4)])
    }
    function blob(dx,dy,size,c){
      el(x+dx,y+dy,Math.floor(r*size),Math.floor(h*size),c)
      for(let [u,v,q] of edge)el(x+dx+Math.round(u*size),y+dy+Math.round(v*size),Math.ceil(q*size),Math.ceil(q*.78*size),c)
    }
    blob(0,1,1,green[palette])
    blob(-1,-1,.98,green[palette+1])
    blob(-2,-Math.round(h*.2),.86,green[palette+2])
    for(let i=0;i<12;i++){
      const u=x+R(r*2)-r,v=y+R(h)-Math.floor(h*.35)
      el(u,v,3+R(4),2+R(3),green[palette+1+R(2)])
    }
    blob(-Math.floor(r*.2),-Math.floor(h*.4),.6,green[palette+3])
    for(let a=0;a<Math.floor(1.6*r);a++){
      const u=x+R(r+6)-Math.ceil(r*.8),v=y+R(h)-h
      const c=green[Math.min(9,palette+(R(3)?4:5))]
      bars(c,u,v,u+R(4),u+1,v-1,u+2);p(u-1,v+1,c)
      if(R(3)===0)bars(green[palette+2],u+2,v+1,u+4)
    }
    for(let i=0;i<14;i++){
      const u=x+R(r*2)-r,v=y+R(h)-1
      pic(u,v,'.x../xx.x/..x.',{x:green[palette+1+R(3)]})
    }
  }
  const leaves=green
  layer('远景林带')
  for(let j=0;j<4;j++)for(let x=-12;x<540;x+=27+R(11)){
    const y=j*30+R(18)-12
    if(y+26<151-Math.min(x,511-x)/2)foliage(x,y,17+R(11),R(3)+1,leaves,false)
  }
  for(const [x,y,r,k] of [[13,105,27,1],[48,90,17,3],[86,85,13,2],[108,66,18,2],
   [402,63,21,2],[430,78,18,1],[463,96,24,3],[500,93,28,1],[509,121,14,2],
   [-5,133,14,3],[35,123,10,2],[444,103,10,2],[490,132,8,3]])foliage(x,y,r,k)
  const blossom=['683c53','914d5a','be5862','e57472','f18e77','ffa07f','ffbd93','ffd6a6','ffe2ae','fff0bc']
  for(const [x,y,r,k] of [[16,58,24,1],[54,39,25,2],[81,16,18,2],[26,23,28,2],[52,0,23,3],[-6,-4,33,3]])
    foliage(x,y,r,k,blossom)
  for(const [x,y,r,k] of [[147,36,14,3],[213,12,21,2],[259,-3,25,3],[320,28,16,2],[357,43,12,3],[479,134,11,3]])
    foliage(x,y,r,k)
  // Bankside hydrangeas and loose swaying grass.
  for(const [xx,yy] of [[11,136],[31,127],[463,117],[504,134],[72,86],[395,51]]){
    layer('岸边绣球与草叶')
    for(let a=0;a<8;a++){
      const x=xx+R(19)-9,y=yy+R(10)-4
      el(x,y,4,3,green[2]);el(x-1,y-1,4,3,green[4]);bars(green[7],x-3,y-2,x-1)
    }
    for(let i=-1;i<=1;i++){
      const x=xx+i*6,y=yy-5+R(5)
      pic(x-3,y-3,'..aaa../.abcbc./abccaba/abbbccb/.abbba./..aaa..',{a:'705881',b:'a689c0',c:'ffe4dc'})
    }
  }
  function pad(x,y,r,bloom){
    layer('睡莲')
    const h=Math.round(r*.48)
    el(x+1,y+2,r+1,h,water[2]);el(x,y+1,r,h,green[1])
    el(x,y,r,h,green[4]);el(x-1,y-1,r-1,h-1,green[6])
    line(green[8],x-r+2,y-1,x-r+4,y-2,x,y-h)
    poly(green[3],x,y,x+r-1,y-1,x+r,y+1)
    line(green[7],x-1,y,x-4,y+1)
    if(bloom)pic(x-6,y-10,'......a....../.....aba...../..a..bca..a../..ba.bcb.ab../..bcabcdcca../...bcddcca.../aacccyyccbcaa/.bccdyyddccb./...abbccbba../.....aaa.....',{a:pink[0],b:pink[1],c:pink[2],d:pink[3],y:'ffda50'})
  }
  for(const v of [[8,219,6],[15,232,9,1],[31,233,5],[4,239,6],[46,300,7],[32,309,10,1],[57,313,9],[25,322,7],[88,326,6],
    [488,217,6],[505,222,10,1],[482,275,6],[460,283,9,1],[476,287,6],[494,293,10],[450,298,6],[389,331,7]])pad(...v)
  function blades(x,y){
    layer('芦苇')
    for(let j=0;j<20;j++){
      const a=R(23)-11,v=y+R(5),k=10+R(22),u=x+Math.round(a*.45)
      poly(green[1],u-2,v,u+a,v-k,u+2,v)
      line(green[4+R(3)],u,v,u+a,v-k+1)
    }
  }
  for(const [x,y] of [[0,306],[12,332],[502,315],[493,337],[464,351],[14,209],[505,216]])blades(x,y)
  for(const [x,y,r,k] of [[0,330,27,1],[44,350,28,2],[510,331,28,1],[473,343,18,3]])foliage(x,y,r,k)
  return {garden:layers}
}
module.exports=garden
