'use strict'
const base=require('../v2/scene.cjs')
const original=n=>base.render(base.frame(18.85+(n+.5)/16)).crop(268,103,160,112)
module.exports=[
  {id:'A',name:'暖木午市',type:'暖色描边',make:original,
   note:'现有 V2 的上菜近景。深色轮廓把围裙、手和托盘分开，放菜时能看清手腕的变化。'},
  {id:'B',name:'迷你俯视',type:'小比例角色',file:'mini',
   note:'镜头抬高，人物缩小。同屏能观察客人落座、员工走动和后厨出餐，细微表情需要借助图标。'},
  {id:'C',name:'奶油绘本',type:'浅色轮廓',file:'pastel',
   note:'圆润的脸、柔和的彩色边线和低对比背景。适合常客故事，操作时要留意浅色餐具能否看清。'},
  {id:'D',name:'雨夜灯火',type:'冷暖光影',file:'night',
   note:'身形更修长，灯光将视线引向两人和热面。适合晚市和人物剧情，换时段需要重新安排光影。'},
  {id:'E',name:'等距小屋',type:'等距投影',file:'iso',
   note:'能看到家具的顶面和侧面，适合摆桌、铺地板和装修。较高的家具需要处理前后遮挡。'},
  {id:'F',name:'四色掌机',type:'限制色',file:'pocket',
   note:'只用四种颜色，靠轮廓和明暗块讲清动作。小尺寸很有辨识度，菜品要更多依靠形状区分。'}
]
