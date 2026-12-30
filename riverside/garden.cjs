'use strict'
const {px,rng}=require('./iso.cjs')
const water=['185565','1f6974','217d87','27979c','36a6a5','4eb7aa','65ccbb','8bdcc4','a6f0d6','e3ffe2']
const green=['173f45','1e5350','276858','307c55','439758','58ae59','79c35c','a0d75e','c1e478','e4f68f']
const rock=['29484f','385660','4d686e','618178','83a389','abbe99','d7d9ad']
const pink=['a04c68','f37b86','ffae9e','ffe3c3','fff9d5']
function pad(d,x,y,r,bloom){
    const {el,line,poly,pic}=d
    const h=Math.round(r*.48)
    el(x+1,y+2,r+1,h,water[2]);el(x,y+1,r,h,green[1])
    el(x,y,r,h,green[4]);el(x-1,y-1,r-1,h-1,green[6])
    line(green[8],x-r+2,y-1,x-r+4,y-2,x,y-h)
    poly(green[3],x,y,x+r-1,y-1,x+r,y+1)
    line(green[7],x-1,y,x-4,y+1)
    if(bloom)pic(x-6,y-10,'......a....../.....aba...../..a..bca..a../..ba.bcb.ab../..bcabcdcca../...bcddcca.../aacccyyccbcaa/.bccdyyddccb./...abbccbba../.....aaa.....',{a:pink[0],b:pink[1],c:pink[2],d:pink[3],y:'ffda50'})
  }
function blades(d,x,y,R){
    const {line,poly}=d
    for(let j=0;j<20;j++){
      const a=R(23)-11,v=y+R(5),k=10+R(22),u=x+Math.round(a*.45)
      poly(green[1],u-2,v,u+a,v-k,u+2,v)
      line(green[4+R(3)],u,v,u+a,v-k+1)
    }
  }

function pondPlant(type){
  const d=px(54,48)
  if(type==='reeds')blades(d,27,32,rng(481))
  if(type==='lotus'){
    pad(d,17,27,6)
    pad(d,27,32,9,true)
    pad(d,41,35,5)
  }
  if(type==='lily')pad(d,27,32,7)
  return d
}
function garden(includePond=true,view={width:512,height:336,x:0,y:0},foreground=false){
  const {width:W,height:H,x:ox,y:oy}=view
  const d=px(W,H),{box,line,bars,dots,p,poly,rr,el,pic}=d,R=rng(1909)
  // Jagged bands of shade reflected from the timber platform.
  for(let y=0;y<H;y++){
    const edge=W/2+(y-oy-316)*2+R(8)-4
    box(0,y,W-1,y,water[1])
    const wobble=R(16)-8
    for(const [dist,i] of [[5,2],[12,3],[24,4],[38,5],[60+wobble,6],[91+wobble,5],[136+wobble,4]]){
      box(0,y,edge-dist,y,water[i])
      box(W-edge+dist,y,W-1,y,water[i])
    }
  }
  for(let n=0;n<(ox?980:500);n++){
    const x=R(W),y=186+oy+R(H-186-oy),w=4+R(25),ink=Math.max(1,Math.min(7,water.indexOf(d.get(x,y).toString(16))))
    const tint=R(3)?1:-1
    bars(water[ink+tint],x,y,x+w,x+w-5,y-1,x+w+2)
    if(R(5)===0)bars(water[ink+2],x-4,y,x,x+4,y+1,x+6)
  }
  // Coping and stone foundation. Both banks follow the same 2:1 slope.
  for(let side=0;side<2;side++){
    const s=side?-1:1, X=x=>side?W-1-x:x,Y=x=>183+oy-Math.floor((x-ox)/2)
    for(let i=0;i<W/2;i++){
      const x=X(i),y=Y(i)
      box(x,0,x,y-21,green[6])
      box(x,y-20,x,y+3,rock[0])
      box(x,y+4,x,y+10+R(3),water[1])
      p(x,y+4,water[3])
    }
    for(let row=0;row<3;row++){
      const h=row===2?3:7
      for(let i=-8+row%2*7;i<W/2;){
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
    for(let i=0;i<160+ox;i+=7){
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
  function foliage(x,y,r,palette,green=leaves){
    x+=ox;y+=oy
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
  for(let j=0;j<(ox?9:4);j++)for(let x=-12-ox;x<540+ox;x+=27+R(11)){
    const y=j*30+R(18)-12-oy
    if(y+26<151-Math.min(x,511-x)/2)foliage(x,y,17+R(11),R(3)+1)
  }
  for(const [x,y,r,k] of [[13,105,27,1],[48,90,17,3],[86,85,13,2],[108,66,18,2],
   [402,63,21,2],[430,78,18,1],[463,96,24,3],[500,93,28,1],[509,121,14,2],
   [-5,133,14,3],[35,123,10,2],[444,103,10,2],[490,132,8,3]])foliage(x,y,r,k)
  const blossom=['683c53','914d5a','be5862','e57472','f18e77','ffa07f','ffbd93','ffd6a6','ffe2ae','fff0bc']
  if(foreground){
    d.a.fill(0)
    for(const [x,y,r,k] of [[-4,372,30,1],[-37,352,44,1],[-75,351,37,1],[-106,337,39,2],[-127,308,31,2],[-53,393,38,2],[16,399,29,3],[611,380,45,1],[640,336,33,2]])foliage(x,y,r,k)
    for(const [x,y,r,k] of [[-101,377,32,1],[-73,366,32,2],[-117,346,38,2],[-36,390,25,3],[-93,394,35,3]])foliage(x,y,r,k,blossom)
    return d
  }
  if(ox)for(const [x,y,r,k] of [[611,101,29,1],[640,72,34,2],[585,62,33,2],[614,36,39,3],[548,54,21,1],[564,31,27,2],[585,7,33,3],[-88,111,19,1],[-123,109,31,2],[-101,81,25,3]])foliage(x,y,r,k,blossom)
  for(const [x,y,r,k] of [[16,58,24,1],[54,39,25,2],[81,16,18,2],[26,23,28,2],[52,0,23,3],[-6,-4,33,3]])
    foliage(x,y,r,k,blossom)
  for(const [x,y,r,k] of [[147,36,14,3],[213,12,21,2],[259,-3,25,3],[320,28,16,2],[357,43,12,3],[479,134,11,3]])
    foliage(x,y,r,k)
  // Bankside hydrangeas and loose swaying grass.
  for(const [xx,yy] of [[11,136],[31,127],[463,117],[504,134],[72,86],[395,51],[-38,164],[-92,185],[-108,189],[571,161],[609,184]]){
    for(let a=0;a<8;a++){
      const x=xx+ox+R(19)-9,y=yy+oy+R(10)-4
      el(x,y,4,3,green[2]);el(x-1,y-1,4,3,green[4]);bars(green[7],x-3,y-2,x-1)
    }
    for(let i=-1;i<=1;i++){
      const x=xx+ox+i*6,y=yy+oy-5+R(5)
      pic(x-3,y-3,'..aaa../.abcbc./abccaba/abbbccb/.abbba./..aaa..',{a:'705881',b:'a689c0',c:'ffe4dc'})
    }
  }
  if(ox)return d
  if(includePond)for(const v of [[8,219,6],[15,232,9,1],[31,233,5],[4,239,6],[46,300,7],[32,309,10,1],[57,313,9],[25,322,7],[88,326,6],
    [488,217,6],[505,222,10,1],[482,275,6],[460,283,9,1],[476,287,6],[494,293,10],[450,298,6],[389,331,7]])pad(d,...v)
  for(const [x,y] of [[0,306],[12,332],[502,315],[493,337],[464,351],[14,209],[505,216]])blades(!includePond&&y<250?px(1,1):d,x,y,R)
  for(const [x,y,r,k] of [[0,330,27,1],[44,350,28,2],[510,331,28,1],[473,343,18,3]])foliage(x,y,r,k)
  return d
}
function koi(n){
  const d=px(32,20),{el,line,poly,dots,p,bars}=d
  const w=[0,1,2,1,0,-1,-2,-1][n&7]
  poly(water[2],16,14,5+w,14+w,9+w,16+w,9+w,19,16,16,27,11,26,8)
  poly('ffdbc3',14,11,3+w,10+w,8+w,13+w,8+w,17,15,13)
  poly('ff9c5c',19,7,13,5,16,10,22,12,22,15,24,9)
  line('fff5e3',12,12,24,6)
  for(let j=0;j<=6;j++){
    const x=13+j*2,y=12-j
    el(x,y,j===0?2:3,j===0?1:2,j===1||j===4?'fa673a':'fff1d6')
  }
  el(25,6,2,2,'f55b33');dots('63404e',24,4,27,7)
  bars('fffbd9',18,7,19,23,4,24);p(26,5,'ffb779')
  return d
}
function shimmer(n){
  const d=px(32,12)
  for(const [x,y,t] of [[6,6,n],[23,4,n+4]]){
    const r=[0,0,1,2,3,1,0,0][t&7]
    if(r){
      d.bars(water[8],x-r-2,y,x+r+2);d.box(x,y-r,x,y+r,water[9])
      d.bars(water[9],x-r,y,x+r);if(r>1)d.bars(water[8],x+3,y+2,x+7)
    }else d.p(x,y,water[7])
  }
  return d
}
module.exports={garden,koi,shimmer,pondPlant}
