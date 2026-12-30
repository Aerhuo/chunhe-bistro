const {canvas,px,libs,root,path,fs}=require('../kit/core.cjs'),{PNG}=require(libs+'/pngjs')
const cut=(dir,n,x,y,w,h)=>{let q=PNG.sync.read(fs.readFileSync(path.join(root,'..',dir,'frame'+String(n).padStart(5,'0')+'.png'))),d=px(w,h)
for(let j=0;j<h;j++)for(let i=0;i<w;i++)d.p(i,j,q.data.readUIntBE(((j+y)*q.width+i+x)*4,3))
return d}
const sheet=canvas(1344,352)
sheet.rect(0,0,1344,352,'#193b39')
for(const [i,[f,label,x,y]] of [[132,'吃完想再来一份',336,132],[399,'先记单',320,132],[451,'再收走旧盘',317,132],[1860,'新菜上桌',320,132]].entries()){
 const x0=i*336
 sheet.label('0'+(i+1)+'     '+label,x0+21,26,21,'#ffe3bb',true)
 sheet.draw(cut('Steady',f,x,y,111,99),x0+1,52,3)
}
sheet.save('../RefillSteps.png')
const long=canvas(1200,486)
long.rect(0,0,1200,486,'#193b39')
long.draw(cut('SteadyLong',35,183,158,150,121),0,0,4)
long.draw(cut('Steady',352,183,158,150,121),604,0,4)
long.save('../SeatingCompare.png')