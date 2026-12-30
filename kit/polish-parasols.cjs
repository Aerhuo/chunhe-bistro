'use strict'
const px = require('../art/pixels.cjs')

module.exports = function parasol(col) {
  const d = px(119,100)
  const {box,el,p,line,bars,pic,dots} = d
  const red = col===1
  const ink='53283a', bronze='9c4b35', glint='ffdf88'
  // Turned lacquered foot with a brass socket and narrow bamboo shaft.
  el(59,94,10,4,ink)
  el(59,93,9,3,'994137')
  el(59,92,9,3,'df8248')
  el(59,92,8,2,'753339')
  bars('ffd080',52,93,54,54,94,57)
  el(59,91,5,2,ink)
  box(57,30,61,90,ink)
  box(58,31,60,89,'a65735')
  box(58,47,58,87,'ffcd73')
  box(59,49,59,86,'df8a46')
  for (const y of [50,68,85,89]) {
    box(56,y,62,y+2,ink)
    bars(bronze,57,y+1,61)
    bars(glint,57,y+1,59)
  }
  for (const x of [9,109]) {
    line(ink,x,26,x,39)
    pic(x-3,35,'..kkk../.kgybk./.krrrk./..kck../.kryrk./.krsrk./.krsrb./.krcrb./krscbrk/krb.b.k/.b..b..',
      {k:ink,g:glint,y:'ee972e',b:'943343',c:'ee4041',r:'c92534',s:'ff8052'})
  }

  // Cross sections of a bowed canopy. Solve for the first ring covering
  // each pixel from the outside, so the crown hides the far ribs.
  const paper = (red
    ? 'b53243 c33841 d83f3e e94c41 f75b47 ff6e50 ff815d ff996d'
    : 'dc8243 e89348 f7a54a ffb956 ffca69 ffda83 ffe59a fff0b8'
  ).split(' ')
  const edge=red?'742338':'893e35', band=red?'aa2233':'c16431'
  const cream=red?'ffcc7c':'fff3be'
  const cy=r=>8+11*r+7*r*r
  function inside(x,y,r) {
    return (x/51)**2+((y-cy(r))/18)**2 <= r*r
  }
  el(59,26,52,19,ink)
  el(59,27,52,19,ink)
  el(59,27,51,18,edge)
  for(let y=5;y<=44;y++) for(let x=-51;x<=51;x++){
    if(!inside(x,y,1))continue
    let lo=0,r=1
    for(let i=0;i<10;i++){
      const mid=(lo+r)/2
      if(inside(x,y,mid))r=mid
      else lo=mid
    }
    const theta=Math.atan2((y-cy(r))/18,x/51)
    const fold=Math.cos(24*theta)
    const value=4.78-2.2*(x/51)-1.25*r*r+.55*Math.sin(theta)-.32*fold
    const tone=Math.max(0,Math.min(7,Math.floor(value)))
    const dye=y<10&& !inside(x,y-1,1)?edge:r>.978?edge:r>.936?band:r>.9?cream:r>.87?paper[tone]:r>.84?paper[Math.max(0,tone-2)]:paper[tone]
    p(x+59,y,dye)
  }
  function mix(a,b){
    const blend=k=>Math.floor((((a>>k)&255)*2+((b>>k)&255))/3)<<k
    return blend(0)|blend(8)|blend(16)
  }
  // The rib shadows show through the paper without breaking the trim.
  for(let i=-2;i<=14;i++){
    const t=i*Math.PI/12
    const point=r=>[59+Math.round(51*r*Math.cos(t)),Math.round(cy(r)+18*r*Math.sin(t))]
    const rib=px(119,48)
    rib.line(1,...[.17,.36,.57,.78,.99].flatMap(point))
    rib.a.forEach((v,j)=>{
      if(v && d.a[j]) d.a[j]=mix(d.a[j],red?0x812035:0xb36332)
    })
    const [x,y]=point(1)
    if(i>=0&&i<=12){
      box(x-1,y,x+1,y+1,edge)
      p(x,y+2,ink)
      p(x,y,glint)
    }
  }

  // A single flowering spray, mirrored so each tree grows into its scene.
  const X=x=>red?118-x:x
  const branch=(color,...points)=>line(color,...points.map((v,i)=>i%2?v:X(v)))
  const twig=red?'822037':'9f4835'
  branch(twig,98,30,91,27,85,27,79,23,74,22,70,19,65,19)
  branch(twig,98,29,92,27,87,26,84,26)
  branch(twig,89,27,84,24,84,21,80,17)
  branch(twig,80,24,76,26,70,26,66,30,61,31)
  branch(twig,90,27,85,31,79,31)
  branch(twig,73,22,71,16)
  const bloom=red
    ? {a:'ffaf85',b:'fff5cd',c:'ffd498',d:'e85438'}
    : {a:'c62e42',b:'ffafa2',c:'fa4758',d:'fff1ac'}
  const flower=(x,y,small=false)=>pic(X(x)-(small?2:3),y-(small?2:3),
    small?'.bb../bbcbc/.cdca/.a.a./.....':'..bb.../..bcb../bbccabb/bccdcca/.accca./.bc.bc./.aa.aa.',bloom)
  flower(85,24)
  flower(70,26)
  flower(72,18,true)
  flower(79,31,true)
  flower(91,28,true)
  for(const [x,y] of [[81,17],[64,19],[61,31],[94,22],[53,27],[47,33],[37,20],[31,29],[27,24],[45,17]]){
    p(X(x),y,bloom.b)
    p(X(x+1),y,bloom.c)
    p(X(x),y+1,bloom.a)
  }

  el(59,9,10,3,band)
  el(59,8,9,3,cream)
  el(59,8,7,2,edge)
  el(59,7,5,2,'c23a32')
  bars('ff8361',55,7,57)
  box(57,2,61,7,ink)
  box(58,2,60,6,bronze)
  box(58,2,59,5,glint)
  el(59,2,3,2,ink)
  el(59,2,2,1,'db7d3c')
  dots('fff1b2',58,1,59,1,58,2)
  return d
}

