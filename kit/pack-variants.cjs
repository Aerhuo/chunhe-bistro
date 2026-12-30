'use strict'
const fs=require('fs'),path=require('path')
const {zipSync,unzipSync,strToU8,strFromU8}=require('../tools/.sheets/node_modules/fflate')
const dir=path.resolve(__dirname,'../preview/FourRooms')
const files={}
function add(name,data){files[name]=data}
for(const name of ['Compare.png','Compare-empty.png','A.png','A-empty.png','B.png','B-empty.png','C.png','C-empty.png','D.png','D-empty.png']) add('preview/'+name,fs.readFileSync(path.join(dir,name)))
const used=new Set()
for(const v of ['A','B','C','D']){
 const layout=JSON.parse(fs.readFileSync(path.join(dir,'Godot',v+'.json'),'utf8'))
 for(const o of layout.objects) used.add(o.texture)
}
const godot=path.join(dir,'Godot')
for(const entry of fs.readdirSync(godot,{withFileTypes:true})){
 const name=entry.name
 if(!entry.isFile() || name.startsWith('.') || name==='runtime_frames.json') continue
 if(name==='project.godot' || name==='atlas.png' || /\.(gd|tscn|json)$/.test(name))
  add('Godot/'+name,fs.readFileSync(path.join(godot,name)))
}
for(const texture of used) add('Godot/textures/'+texture+'.png',fs.readFileSync(path.join(dir,'Godot/textures',texture+'.png')))
add('preview/runtime-capture.png',fs.readFileSync(path.join(dir,'runtime-capture.png')))
const readme=[
 '四季厅堂 · 四套等距餐厅拼装样式',
 '',
 'A 樱下茶庭  开放庭院与纸伞散座',
 'B 萤火夜食  深夜面屋与临台小坐',
 'C 枫桥家宴  秋日会席与四桌长宴',
 'D 雪见暖阁  冬日暖锅与隔扇雅座',
 '',
 'preview/  是 3 倍像素预览图。-empty 图隐藏了角色和餐食，方便查看空间布局。',
 'Godot/   是 Godot 4.8 场景、摆放数据和实际引用的独立透明纹理。',
 '导入 Godot/project.godot 后运行项目，默认进入 A 的动态场景 Runtime.tscn。',
 '空格暂停或继续，H 切换状态栏显示。',
 '按 1、2、3 可让新订单分别只点笋尖汤面、茄汁蛋包饭或小笼配茶。0 恢复自由点单。已下的订单保持原菜式。',
 '顾客付钱时记营收和食材成本。暂停可看本场毛利，关闭窗口后清零。行走通道按樱下茶庭的布置设置。',
 'A.tscn 是动态场景的静态底图，B、C、D 仍为静态场景，可在编辑器中单独打开。'
].join('\r\n')
add('README.txt',strToU8(readme))
const out=path.join(dir,'FourRooms.zip')
const check=zipSync(files,{level:6})
const archive=unzipSync(check)
function resource(name){
 const bytes=archive['Godot/'+name]
 if(!bytes?.length) throw new Error('Missing or empty resource: '+name)
 return strFromU8(bytes)
}
for(const [name,data] of Object.entries(files)){
 if(!archive[name]?.length || !Buffer.from(archive[name]).equals(data)) throw new Error('Invalid zip entry: '+name)
 if(/\.(gd|tscn|godot)$/.test(name)){
  for(const [,ref] of strFromU8(archive[name]).matchAll(/["']res:\/\/([^"'\r\n]+\.(?:gd|tscn|json|png))["']/g)){
   if(!archive['Godot/'+ref]?.length) throw new Error(name+' references missing '+ref)
  }
 }
}
if(!/^run\/main_scene\s*=\s*"res:\/\/Runtime\.tscn"\s*$/m.test(resource('project.godot'))) throw new Error('Unexpected main scene')
if(!archive['Godot/atlas.png']?.length) throw new Error('Missing atlas.png')
resource('Runtime.tscn')
for(const v of ['A','B','C','D']){
 resource(v+'.tscn')
 for(const o of JSON.parse(resource(v+'.json')).objects){
  if(!archive['Godot/textures/'+o.texture+'.png']?.length) throw new Error(v+' missing texture '+o.texture)
 }
}
fs.writeFileSync(out,check)
console.log('FourRooms.zip',check.length,'bytes',Object.keys(files).length,'files',used.size,'textures')
