function pixels(w,h){
const a=new Uint32Array(w*h), pal={};
function add(s,c){c.split(' ').filter(Boolean).forEach((v,i)=>{pal[s+i]=parseInt(v,16)})}
add('k','301e2a 442432 593039 71403b 96503b');
add('w','57303a 723a33 91442e ae582e c97337 e59047 fbb15e ffcf7e ffe49c');
add('f','9d4637 b35a3c c0683e d37c48 df9053 eda362 f7b56e ffc982 ffdd93');
add('g','17383a 1d4b46 206354 2c8064 48a06e 72bb72 a6cf75 d8e781 f9f2a2');
add('t','233441 245052 276460 338179 49978a 77b9a0 a6d4ae d4e5b1');
add('c','865b55 b27e5f d8aa77 ebc38c f5d399 fbe4ab fff0bf fff8d6 fffbe9');
add('b','483946 675260 897477 b99c87 d0b79f f1d4aa ffeabd fff4d4 fffdef');
add('r','6b2732 9f2c29 c43a26 e94c27 fa692d ff9243 ffd66d');
add('s','7c3931 b9583c e68155 f6a064 ffb87b ffd391 ffe3aa fff2bc');
add('h','301e2a 412331 562f36 703a36 914838 b6673f de8651');
add('d','213145 304768 406292 5a8fc0 7fb9d9 b0dde6');
add('v','75394c 983d57 b74c5f e27371 fc9990 fdb7a1');
let val=c=>typeof c==='number'?c:(pal[c]===undefined?parseInt(c,16):pal[c]);
function p(x,y,c){if(x>=0&&x<w&&y>=0&&y<h)a[(y|0)*w+(x|0)]=val(c)}
function get(x,y){return a[y*w+x]}
function box(x,y,u,v,c){x=Math.max(0,x);u=Math.min(w-1,u);v=Math.min(v,h-1);c=val(c);if(u<x)return;for(let j=Math.max(y,0);j<=v;j++)a.fill(c,j*w+x,j*w+u+1)}
function l(x,y,X,Y,c){let dx=Math.abs(X-x),dy=-Math.abs(Y-y),e=dx+dy;for(let i=0;i<1000;i++){p(x,y,c);if(x===X&&y===Y)break;let q=e*2;if(q>=dy){e+=dy;x+=Math.sign(X-x)}if(q<=dx){e+=dx;y+=Math.sign(Y-y)}}}
function line(c,...q){for(let i=0;i<q.length-2;i+=2)l(...q.slice(i,i+4),c)}
function dots(c,...q){for(let i=0;i<q.length;i+=2)p(q[i],q[i+1],c)}
function bars(c,...q){for(let i=0;i<q.length;i+=3)box(q[i],q[i+1],q[i+2],q[i+1],c)}
function el(x,y,rx,ry,c){for(let j=-ry;j<=ry;j++){let u=Math.round(rx*Math.sqrt(1-j*j/((ry+.22)**2)));box(x-u,y+j,x+u,y+j,c)}}
function poly(c,...q){let n=q.length,ys=q.filter((v,i)=>i%2===1);for(let y=Math.min(...ys);y<=Math.max(...ys);y++){let xs=[];for(let i=0;i<n;i+=2){let X=q[(i+2)%n],Y=q[(i+3)%n],x=q[i],v=q[i+1];if((v<=y&&y<Y)||(v>y&&y>=Y))xs.push(Math.round(x+(X-x)*(y-v)/(Y-v)))}xs.sort((a,b)=>a-b);for(let k=0;k<xs.length;k+=2)box(xs[k],y,xs[k+1],y,c)}line(c,...q,q[0],q[1])}
function rr(x,y,u,v,c,d=1){for(let i=0;i<=d;i++)box(x+i,y+d-i,u-i,v-d+i,c)}
function pic(x,y,q,map={},flip=0){let ar=q.trim().split('/');ar.forEach((r,j)=>[...r].forEach((s,i)=>{if(map[s])p(x+(flip?r.length-1-i:i),y+j,map[s])}))}
function copy(){return a.slice()}


function replace(map){for(let i=0;i<a.length;i++)if(map[a[i]])a[i]=map[a[i]]}
function blit(src,dx,dy,flip=false){let {w:sw,h:sh,a:ar}=src
  for(let y=Math.max(0,-dy); y<Math.min(h-dy,sh); y++){
    let di=(y+dy)*w+dx,si=y*sw
    for(let x=Math.max(0,-dx);x<Math.min(w-dx,sw);x++){
      const c=ar[si+(flip?sw-x-1:x)]; if(c)a[di+x]=c
    }
  }
}
function crop(x,y,tw,th,flip=false){const d=pixels(tw,th); d.blit({w,h,a},flip?x+tw-w:-x,-y,flip); return d}
function shift(dx,dy,f){let orig=a.slice(); a.fill(0); f(); let moved=a.slice();a.set(orig);blit({w,h,a:moved},dx,dy)}
return {w,h,a,shift,val,p,get,box,l,line,dots,bars,el,poly,rr,pic,copy,pal,crop,blit,replace}
}
module.exports=pixels
