const {deflateSync}=require('node:zlib')
const word=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
function chunk(id,bytes){
  let crc=-1
  const raw=Buffer.concat([Buffer.from(id),bytes])
  for(const n of raw){crc^=n;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  return Buffer.concat([word(bytes.length),raw,word(~crc)])
}
module.exports=function png({a,w,h},z=1){
  const colors=[0,...new Set(a)].filter((x,i)=>x!==0||!i)
  if(colors.length>256)throw Error('Too many inks: '+colors.length)
  const palette=new Map(colors.map((v,i)=>[v,i]))
  const line=w*z+1, data=Buffer.alloc(line*h*z)
  for(let y=0;y<h;y++){
    for(let x=0;x<w;x++){
      let pos=y*z*line+x*z+1
      data.fill(palette.get(a[y*w+x]),pos,pos+z)
    }
    for(let n=1;n<z;n++)data.copy(data,(y*z+n)*line,y*z*line,(y*z+1)*line)
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([word(w*z),word(h*z),Buffer.from([8,3,0,0,0])])),chunk('PLTE',Buffer.from(colors.flatMap(c=>[c>>16,c>>8&255,c&255]))),chunk('tRNS',Buffer.from([0])),chunk('IDAT',deflateSync(data,{level:9})),chunk('IEND',Buffer.alloc(0))])
}
