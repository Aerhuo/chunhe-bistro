'use strict'
const {fs,path,libs,raw,meta,actors,root,out,assert}=require('./core.cjs')
const {zipSync}=require(libs+'/fflate')
const log=require('./draws.json')
const kit=JSON.parse(fs.readFileSync(path.join(root,'MapKit/layout.json'),'utf8'))
const src=Object.fromEntries(Object.entries(kit.assets).map(([id,o])=>[id,fs.readFileSync(path.join(root,'MapKit',o.file)).toString('base64')]))
const payload=JSON.stringify({players:actors,atlas:raw.toString('base64'),meta,log,kit,src})
const template=fs.readFileSync(path.join(__dirname,'book.html'),'utf8')
const html=template.replace('__PAYLOAD__',()=>payload)
new Function(html.split('<script>')[1].split('</script>')[0])
out('index.html',html)
out('README.txt',`春和小馆    /    河畔午市素材包

双击 index.html 可离线查看。所有图像、清单和摆放预览已内嵌。
人物逐帧页可切换人物、动作、合成与身体或前手。下载的单张图保留透明通道。
拆件试摆页可选中、隐藏、复制、拖动或翻转物件。导出布局仅保存数据，未写回营业工程。
逐帧查场景页以相同初始条件重跑 Godot 主脚本 2,175 帧的绘制记录为依据。点右侧条目即可隔离显示。
图集总表包含所有原始条目。运行次数是这次重跑中的调用数，同一帧可能多次使用同一素材。

原版素材
atlas.png、atlas.json 与营业工程一致。atlas.csv 按素材编号列出图集位置、宽高、锚点偏移和握点。
original 下为逐条裁出的 2,042 张 PNG，来自 861 个图区。重复帧、别名和备用素材保留原名。
sheets 下有 20 张静态逐帧表。厨师 44 格，服务员 90 个动作帧及 12 张前臂层。每种顾客 122 格，由 18 张行走与站立、104 组身体和前手组成。后 3 个角色是前 3 个的配色变体。
actors.json 将合成动作帧映射到对应原图。顾客动作编号 0 夹面、1 蛋包饭、2 饮茶、3 小笼包。坐姿 -2 眨眼、-1 等候，步行 -1 站定。
厨师的锅、火焰和上身在同一帧。服务员的菜独立挂在握点。正反向播放与镜像不会另外制作重复帧。

新拆件
MapKit 是独立的 Godot 4.8 静态样板，打开 project.godot 后查看 Room.tscn。225 个 Sprite2D 实例引用 185 张透明贴图，可在场景树单独移动、复制或删除。
房间使用 512 × 336 坐标，layout.json 中 x、y 指裁边后的左上角，flip 控制水平镜像，order 为从后到前的顺序。每块地板含 1,024 个像素，相邻格沿屏幕上的 (32,16) 或 (-32,16) 平移。
本次拆分按摆放单位进行。墙、木檐、远景林带、碗叠等仍按组合素材复用，画幅边缘的部分树冠与芦苇是贴边素材。水面含对应原平台的明暗。植物投影需与盆栽分别调整。猫、锦鲤、灯笼和水光在样板内取一帧，其余动画帧在 original 内。
Map.png 是无人全景。Assembly.png 对比装配阶段。House、Floor、Water、Kitchen、Dining 五张表列出全部摆放实例。
audit.json 含原图组比对结果、重跑中使用的图集编号和次数。拆件未接管原有营业工程，样板不处理寻路、碰撞和顾客交互。
`)
const z={}
function walk(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
   if(entry.name.startsWith('.')||entry.name.endsWith('.import')||entry.name.endsWith('.zip'))continue
   const f=path.join(dir,entry.name)
   if(entry.isDirectory())walk(f)
   else z[path.relative(root,f).replaceAll('\\','/')]=fs.readFileSync(f)
 }
}
walk(root)
assert.equal(Object.keys(z).filter(k=>k.startsWith('original/')).length,2042)
assert.equal(Object.keys(z).filter(k=>k.startsWith('MapKit/textures/')).length,185)
out('../Riverside-Assets.zip',zipSync(z,{level:4}))
console.log('HTML',html.length,'bytes, ZIP',Object.keys(z).length,'files')

