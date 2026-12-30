# 春和小馆 · 河畔午市

主工程的长期目标见[游戏总体设计](../GAME_DESIGN.md)，当前能力、待办和验收条件见[开发路线](../ROADMAP.md)。本页收录实机运行与历次专项验证说明，部分录像对应早期版本。

## 画面与界面

默认窗口为 1536 × 864。场景按 [视野参数](../riverside/view.cjs) 绘制，地图坐标 (0, 0) 对应窗口 (256, 96)。[经营菜单](work_panel.gd) 单独使用窗口坐标，复用[界面绘制组件](bistro_skin.gd)和[像素图标](menu_icons.gd)。中文使用随包的[方舟像素与缝合像素](fonts/SOURCES.txt)。

左上角显示本次已收款和入座数，右上角显示营业时长，可暂停和选择 1、2、3 倍速。空格暂停或继续，H 隐藏或恢复主界面。右下角打开经营菜单，营业自动暂停，Esc、右键或“返回小馆”关闭菜单。菜单内更改即时生效，退出后保持原有暂停状态。设置只在本次运行生效。

| 页面 | 内容 |
| --- | --- |
| 营业 | 营业额、座位占用、点单与上菜、当前桌位账单以及菜单价格。吃完一份后记账，最后一份吃完后才计入营业额 |
| 分工 | 查看五项工作各自的速度与完成数量，调整每名员工的许可及优先级 |
| 库存 | 查看净碗、待洗碗和托盘，切换柜台数量显示。分母是本店持有总数，桌上和手中的餐具不在柜内 |
| 设置 | 柜台数量、布局网格、铃声、营业速度 |

运行 `godot --headless --path live --script res://test_management.gd` 检查菜单和长名单。图形模式下该测试还会在本地保存五张截图。使用 `--capture-wash --capture-management` 配合录制脚本采集 365 帧，可重放分工调整及切换倍速。录制脚本只向游戏视口发送点击。

## 自由分工

按 **W** 或点右下角“分工”。点击姓名和工作列名可单独查看详情，再选右侧档位或按 **1、2、3、0**。也可以直接左键或右键点格子，向前或向后切换。1 最优先，3 最后，0 关闭。同档优先处理等得久的任务。超过五名员工时可用滚轮、方向键或翻页按钮。

阿诚和小春都可以点单、烹饪、送餐、收桌、洗碗。已接的工作会先做完。记完加单可交给同事收桌，烹饪含装盘并送到出餐台，收桌包含归还碗和托盘。更换前后场时两人会绕过柜台。当前布置同时支持一个前厅工作位和一个后厨工作位。

用 `godot --headless --path live --script res://test_dispatch.gd` 检查优先级、交接、通道阻塞、全员关闭后的恢复和跨岗营业。去掉 `--headless` 会在屏幕外采集换岗截图。

用 `godot --path live --position -32000,-32000 --audio-driver Dummy --fixed-fps 25 --script res://test_dispatch.gd --record-stove` 在屏幕外录制两种分工。每组从第一份菜开火开始，按 25 帧每秒保存到 `preview/Stove/cheng/` 和 `preview/Stove/chun/`。用 `node riverside/check_stove.cjs` 单独检查两人颠锅时的握点和锅身轨迹。

单个水槽只允许一人领取。一个任务从预约脏碗持续到净碗入柜。两个员工在柜台两侧操作，操作格均需与柜格共边。通道被挡、净碗柜满或无人负责时，存在脏碗才在主画面提示。

启动参数 `--front-wash` 让小春单独洗碗，`--work-panel` 展开面板。录制脚本支持 `--capture-wash`，从正常营业推进至第一只碗送回时开始录制。用 `godot --headless --path live --script res://test_work_board.gd` 检查分工、餐具守恒、工作位、暂停调整和多帧率。保留版本 `v0.1.0` 可回看改造前的营业方式。

## 餐具柜数量牌

[智能显示实机全景](../preview/SmartShift-Godot.mp4) · [三种模式和预警测试图](../preview/StockModes.png)

从左到右分别是净碗、待洗碗和托盘。数字包含柜内隐藏层，空柜显示 0。数量牌在柜台上方居中，取出或放回的当帧更新。升降动画不影响牌子的位置。

按 **I** 在智能、常驻、隐藏之间循环切换。默认智能模式只在预警时自动显示。常驻模式始终显示数量并保留预警色。隐藏模式关闭自动提示。三种模式都可将鼠标停在柜身或餐具上查看数量。切换只影响本次运行，也可以用启动参数 `--stock-labels=smart`、`--stock-labels=always` 或 `--stock-labels=hidden` 指定初始模式。

净碗和托盘剩 1 或 2 件显示黄色，归零显示红色。待洗碗按全店碗数与回收柜容量中较小者计算，达到其 5/6 显示黄色，达到上限显示红色。开局 6 只碗时对应 5 和 6，增加到 12 只时对应 10 和 12。恢复正常后预警自动解除。

`test_rack_labels.gd` 验证切换、悬停、阈值和补货。带画面运行时会保存测试截图，再运行 `node live/review_stock_modes.cjs` 生成对照图。用 `node live/check_rack_labels.cjs SmartShift smart` 逐帧比对无悬停录像与同帧库存记录 `fixtures.csv`，检查数字、颜色和显隐。默认按首帧净碗数计算碗总量，非开局录像可在模式后补充实际碗总量。

## 三格边柜与开店库存

[四向素材](../preview/SideboardViews.png) · [同步绕柜](../preview/SideboardCompare.mp4) · [四个位置全景](../preview/SideboardFull.mp4) · [默认开店](../preview/SideboardLive.mp4)

普通营业开局有 6 只净碗和 6 个托盘，回收柜为空。每柜最多容纳 12 件，台面最多露出三层。`counter_grid.gd` 中的 `OPENING_SETS` 控制开局套数，`LIMITS` 控制各柜容量。早期演示视频使用了当时的库存设置。

用 `set_cabinet(id, center, heading, flush_back)` 按中格放下长柜。0 到 3 依次让柜门朝向画面的右下、左下、左上和右上。靠边模式让柜背贴到占地格的后沿。用 `rotate_cabinet(id, 1)` 绕中格旋转四分之一圈。旋转失败保留原柜及三件摆设。柜体的三个分段分别按落地点排序，摆件跟随所属柜段。运行 `node live/review_sideboard.cjs` 可从游戏图集生成四向图。

在 Godot 中打开 `sideboard_demo.tscn` 或使用 `--path live res://sideboard_demo.tscn --cabinet=0`。将末尾数字换成 1、2、3 查看其他位置。录制时在 `capture_runtime.gd` 的 `--` 之前加同一参数。演示中左桌移开一格并预放一份餐，右桌正常点单，暂停接入新客，穿绿衣的顾客沿柜体外围的十二格路线行走。默认营业使用原有餐厅布局。无窗口测试 `test_sideboard.gd` 每个方向运行一分钟，检查柜体旋转、占格冲突、挂点和通行。

## 河畔地图与装饰

[全景实机](../preview/MapRoom-Godot.mp4) · [室内占格图](../preview/MapCells.png) · [实机网格](../preview/MapGrid.png) · [窗边两种布置](../preview/MapDecor.png)

运行时按 **G** 显示或隐藏网格，暂停时也可切换。启动参数 `--map-grid` 默认打开网格，`--map-variant` 载入第二套装饰。两者都放在 Godot 的 `--` 之前。

- `floor_plan.gd` 用同一套坐标描述室内、桥面和水面。室内为 8 × 9 格，每格 26 个地面单位。用 `screen(tile)` 投影，用 `screen_cell(point)` 将视口内的地面点还原到格子。桥上允许双向同时通行，水面只能摆水生植物。远岸树冠与石岸保留为背景。
- `map_decor.gd` 的 `place` 通过物件 ID 放置或移动盆栽和边柜。三格边柜以靠近厨房的一端为起点，沿格子纵轴向下延伸。整段通过检查后才换位。用 `set_top` 操作 0 到 2 号柜面，空字符串清空该位置。柜面物件跟随边柜移动。墙灯与挂架使用 `mount`，同一格的墙梁和墙面各有独立挂点。
- `riverside/map_parts.cjs` 在打包时拆出窗墙、后墙、水面、桥板、栏杆和店旗，注册相对于格心的素材锚点。室内可移动落地物按格心深度参与排序。门口、顾客路线和服务员转弯处保留通行权。这一版支持开店前配置装饰，暂未开放拖拽装修。更换桌位和工作台时还需同步更新对应的进店路线及岗位。

运行 `node live/check_map.cjs` 核对素材拼接。使用 Godot 的 `--headless --path live --script res://test_map.gd` 检查挂点冲突、移动失败回滚、桥面、水面及放满花箱后的 12 分钟营业。录制 MapRoom、MapGuide 和 MapVariant 后，用 `node live/review_map.cjs` 生成对照图。

## 顾客离店与过桥

[右侧长桌离店对比](../preview/ExitCompare.mp4) · [62 秒原速全景](../preview/ExitRoom-Godot.mp4) · [顾客立绘对比](../preview/ExitCast.png)

顾客起身时，`floor_plan.gd` 从座位按四邻格寻路到桥口，避开实际家具。每名顾客独立进出，走到桥口后可收桌，离店动画独立继续。桥上进出各向一侧偏移 6 个地面单位，只影响显示。入口连续生成新客的间隔至少 1.2 秒，已在场的顾客互不阻挡。后侧桥柱和栏杆一起参与人物遮挡排序。结账直接记入收入，桌上保留吃剩的餐具。

`test_exit.gd` 检查当前四个座位的路线长度、过桥对齐、迎面穿行和收款。录制对比时用 `--long-table-demo --exit-demo` 让右侧长桌的顾客先吃完，全景录制使用正常开局。

## 连续接单和穿行

[新版 62 秒原速实机](../preview/RushFinal-Godot.mp4) · [上一版和新版同步播放](../preview/RushComparison.mp4)

前厅员工基础空手速度为每秒 64 个地面单位，端盘时为 48 个。记完单、放好菜、归还托盘后，下一帧就检查可接的任务。只有空手返回待命点的路程可以取消。员工与顾客可以共用过道格，路人不影响接单或行走路线。没有工作时回柜台前待命。餐具交接仍需等同一柜位上的取放动作完成。

前厅员工默认优先取成品。同档按等待时间排序。厨房有碗和托盘时可以在上一道菜等候取餐期间开火，装盘前重新检查唯一的出餐位。

用 test_traffic.gd 在每秒 25、60、30 帧下分别模拟 12 分钟。test_pace.gd 会记录有呼叫时的空等和呼叫至到桌的延迟，现有四座布局中连续空等超过 1 秒或普通点餐平均响应达到 5 秒会报告失败。

## 桌上取菜单与出餐分工

[点餐与加餐的原速特写](../preview/OrderTalk-Close.mp4) · [62 秒实机全景](../preview/OrderTalk-Godot.mp4)

顾客放下菜单后，在服务员记单时说话。首单和加餐共用 `restaurant.gd` 中的 `SPEECH`，由服务员记单动画的帧号驱动。正面使用 `riverside/diners.cjs` 的三种开口姿势和原有闭嘴姿势，背面轻点一次头。手部与座位继续沿用原锚点。改动口型后运行 `node live/pack.cjs` 并在 Godot 中重新导入图集。

[厨师提速前后对照，左旧右新](../preview/ChefPace-Compare.mp4) · [新版 62 秒原速全景](../preview/ChefPace-Godot.mp4)

厨师与服务员共享空手和负重步速。厨师按格数计算走动时间，转身和取放餐具单独计时。各道菜的翻炒时间在 `floor_plan.gd` 的 `MENU` 中调整。调整时用 `test_pace.gd` 分开检查从开火到出餐、从点单到开吃的时间，后者包含排队与送餐。

[62 秒连续实机](../preview/FastService-Godot.mp4) · [首桌菜单特写](../preview/MenuTable.mp4) · [取菜单分解](../preview/MenuTable.png)

厨师放下菜时，出餐台接收碗、托盘和目标桌号。取餐只读取出餐台。若有脏碗且下一单还不能开火，厨师从出餐台顺路走到回收柜。备菜可以被正式订单或洗碗打断。双方在同一个升降架操作时，先接触架口的人先完成取放。

用 test_service_flow.gd 验证路人不影响接单、备菜中断和洗碗期间取餐，用 test_pace.gd 统计 12 分钟内完成的等待区间。空闲统计只计入回收柜有碗且厨师待命或备菜的时间，实际移动、做菜和清洗另计。

## 拉椅与落座

[全景实机](../preview/DrawInRoom-Godot.mp4) · [长桌两侧拉椅特写](../preview/DrawInSeats.mp4) · [正背面分解](../preview/DrawInSeats.png)

空凳放在椅子格中心稍后方。顾客走到侧前方，扶住凳沿往桌边拖，松手后屈膝坐下。凳子在屈膝前停稳。一次起坐用时 1.408 秒，包含 15 帧拉椅和 7 帧屈膝。离座时反向播放。特写后半段用 capture_runtime.gd 的 --rear-seat-demo 让顾客从长桌另一侧进场。

木凳中心沿座位朝桌面的轴移动。空置时偏移为 −3，拉到桌边后为 +6，单位为地面像素。拉椅的手部和木凳共用 guest_walk.cjs 的 drawIn 采样。拉椅阶段整只手留在桌沿后方。最后一步按 chairStance 接上拉椅站姿，人物绘制与遮挡排序使用相同的脚底坐标，操作判定仍取椅子格心。test_shift.gd 逐帧验证起坐方向、走到拉椅站位时的衔接、屈膝时凳子静止和坐稳时的锚点。

## 单桌、长桌和加餐

[90 秒 Godot 全景](../preview/DiningShift-Godot.mp4) · [加餐片段](../preview/Refill.mp4) · [落座及双人用餐](../preview/LongSeats.mp4) · [步态对照](../preview/SteadyWalk.mp4)

每块桌面独立存放一套餐具，空位用 -1 表示。餐具收走前，下一份订单只留在本桌。顾客第一份吃到偏好的菜后会按铃再点一次，服务员先记单再回收。旧碗进回收柜、托盘归架后才把加餐送进厨房队列。客人留在原座，吃完两份一次结账。当前偏好由角色编号指定。

dining_layout.gd 按格子验证单桌和双格长桌的桌面、椅子、操作位。每格桌面只能与自己的椅子上下左右相邻，放置前可预览，重摆失败时旧布局保持不变。floor_plan.gd 创建两个单座和一张双人长桌。顾客与服务员行走路线仍由当前场景指定，摆放规则只检查相邻操作位，没有提供玩家编辑界面。自定义路线要另外验证通路和交接动作。

test_dining_layout.gd 校验摆放规则。test_shift.gd 在 12 分钟营业中校验餐具归属、四处餐位和通行。录制 25 帧每秒的普通营业 2250 帧到 Steady 后运行 `node live/check_dining.cjs Steady`。启动参数 --long-table-demo 从双人同时进餐开始，录制 175 帧到 SteadyLong，运行 `node live/check_dining.cjs SteadyLong`。用 `node live/check_steady.cjs` 检查 384 帧行走图的头部中央区域。

## 按铃、递菜单与桌边记单

[50 秒 Godot 全景](../preview/ServeShift-Godot.mp4) · [首桌 10 秒特写](../preview/ServeShift-Close.mp4) · [关键帧](../preview/ServeSequence.png)

新客落座后按一次桌铃。服务员到桌边放下菜单，第 11 帧起由桌面显示独立的 menuFlat。顾客先等服务员收手，再触碰封面，从拿取动作第 3 帧起由顾客持有。放下到选定约 1.64 秒。服务员在原地记单，把订单交给厨房。菜品按桌号和轮次轮换。开场右桌已经在吃饭。

服务员沿地板格线移动。位置和步态共用取整后的脚底坐标，每 20 个地面单位走完一个周期。转角直接换朝向。录制 25 帧每秒的 1250 帧 ServeShift 后，运行 `node live/check_menu.cjs` 核对支撑脚落点、两桌点餐顺序和桌边位置，再运行 `node live/check_centers.cjs ServeShift --check-only` 检查交互站位。用 `node live/mix_crew.cjs ServeShift` 还原游戏的桌铃和壁铃音效。

## 人物与步态

[45 秒 Godot 全景](../preview/CrewShift-Godot.mp4) · [新旧步态同速慢放](../preview/CrewWalk.mp4) · [人物对照](../preview/CrewCompare.png)

厨师和顾客每个步态周期走过 16 个地面单位，实际走过的距离决定播放哪一帧。三类顾客的速度分别为每秒 24、22、19 个地面单位。顾客沿地板两条轴移动，转角直接换方向。对照视频用固定速度展示斜前、斜后两组动作，实际速度以全景为准。

重建图集后，运行 `node live/check_crew.cjs` 检查顾客和空手厨师的走路帧有无孤立像素块。运行 `node live/review_crew.cjs` 可从旧版快照和当前图集重新生成步态对照。

## 桌铃点单与厨房壁铃

[34 秒实机](../preview/CallShift-Godot.mp4) · [按铃与记单半速特写](../preview/CallShift-Close.mp4) · [交互过程](../preview/CallShift-Story.png)

厨房默认使用独立壁铃。餐桌上的小按铃与座位镜像，底座位置取自图集的 tableBell，相对于餐盘中心。铃座和餐盘互不重叠。顾客落座后抬手按铃，桌铃响一次并亮起，服务员到达时熄灭。服务员空手走到桌边，递菜单、等候和记单期间须站在指定相邻格的中心。厨师从已记录的订单中选单。正在处理的服务任务不会中途打断，空闲时先送已完成的菜，再按等待时间处理点单请求。

常规营业测试检查按铃与记单差额等于待处理桌数。高库存测试在原有 8 只碗上另加入 5 只待洗碗，用来覆盖厨师在第一笔订单前开始洗碗的情况。实际营业和高库存演示的初始库存不变。

旧版 CallShift 的 850 帧素材可运行 `node live/review_table_calls.cjs`。它读取游戏导出的两种铃声、calls.csv 和 fixtures.csv，将音效与触发帧对齐并生成对照图。局部视频取前 135 帧，以 12.5 帧每秒播放。

## 出餐铃试装

[同一单出餐时的半速对照](../preview/Chime-Compare.mp4) · [A 短木架全景](../preview/SideShift-Godot.mp4) · [B 独立壁铃全景](../preview/WallShift-Godot.mp4) · [初版跨台木架全景](../preview/ArchShift-Godot.mp4)

在 Godot 主场景中使用 bell_mount 切换方案，pass_bell 可同时关闭画面和铃声。启动参数放在 Godot 的双短横线分隔符之前。

| 启动参数 | 位置 |
| --- | --- |
| `--bell=arch` | A 初版，跨越台面的木架 |
| `--bell=side` | A 短架，沿出餐台左边安装 |
| `--bell=wall` | B 厨房共用铃，默认启用。通过 `map_decor.gd` 中的 `mount("order", "bell", …)` 指定后墙格，默认在后墙右侧 |
| `--bell=counter` | 原台面按铃，保留作对照 |

三种悬铃都接收同一条 meal_ready 消息，餐盘放稳后自动响一次，无需额外操作格。壁铃挂点与出餐柜坐标分开，当前示例只有一个出餐口，未加入玩家布置界面。

用普通库存分别录制 SideShift 和 WallShift 各 525 帧。运行 `node live/review_chimes.cjs` 校验两份实机记录中的布局、角色动作、交互和铃声时刻，生成对照图、标题和同步音轨。半速片段从第 273 帧开始，长 160 帧，铃声使用游戏内音效原速。

## 出餐台的台面铃

[实机特写](../preview/BellShift-Close.mp4) · [实机全景](../preview/BellShift-Godot.mp4) · [相邻柜体组合](../preview/BellShift-Review.png)

台面右角预留按铃底座，托盘仍在柜顶正中。底座按台面局部坐标 (10, -8) 定位。打包时检查底座全部像素在柜内，托盘与铃座横向至少间隔一像素。铃铛跟随柜体，不需要空闲的相邻格。放稳后触发一次 meal_ready，服务员继续按任务顺序取餐。关闭 pass_bell 可隐藏并静音。

地面通行独立检查。当前厨师与服务员各有固定的操作格，接单前须确认两处均未被家具占用。四邻全堵无法使用。只留下服务员侧时，可以取已有的餐，但厨师不能继续出餐。尚未支持共用单侧站位轮流交接。

用常规库存录制 BellShift 共 525 帧，再运行 `node live/review_bell.cjs`，对照实机和 16 种相邻柜体组合。下方的升降柜视频保留上一版的侧挂铃。

## 嵌入式餐具柜和出餐铃

[106 秒实机全景](../preview/InsetShift-Godot.mp4) · [半速取放特写](../preview/InsetShift-Close.mp4) · [柜体状态图](../preview/InsetShift-Review.png)

净碗、回收碗和托盘各用一格柜子。每柜暂定 12 件，台面最多显示 3 件。继续放入时，柜口不动，托架下沉一层。取走时从下方补位。柜门小窗显示靠近台口的收纳情况，能看到最多三层，更深的库存由 counter_grid.gd 记录。小窗、柜体和开口共享同一格坐标，取放仍在正相邻格中心完成。

用 `& $godot --headless --path live --rack-demo --script res://test_racks.gd` 检查包含额外待洗碗的混合库存。录制时把 `--rack-demo` 放在 Godot 的 `--` 前面，录 2650 帧到 InsetShift。运行 `node live/review_lift.cjs` 可从实机帧生成状态图、半速特写帧，并根据 fixtures.csv 的出餐时刻同步游戏导出的 bell.wav。特写中的文字仅用于检查。

## 统一柜台尺寸

[100 秒全景](../preview/CompactShift-Godot.mp4) · [24 秒厨房近景](../preview/CompactShift-Close.mp4) · [台面进深对比](../preview/CompactShift-Aisle.png)

两排共用 counterCell 素材。每个柜子仍占一格，台面沿拼接方向宽 26 个地面单位，进深 20，前后对称各收进 3。柜高 18 像素。尺寸由 riverside/interaction.cjs 提供，水槽和灶板随进深计算，柜顶中心和所有取放点保持原位。后排仍为储物柜，没有增加备菜任务。

## 单格厨房过道

[100 秒全景](../preview/GalleyShift-Godot.mp4) · [24 秒厨房近景](../preview/GalleyShift-Close.mp4) · [柜高比较和实机动作](../preview/GalleyShift-Aisle.png) · [家具占格](../preview/GalleyShift-Floor.png)

当前厨房为 3 × 6 格。后排储物柜与前排工作台各占六格，中间整排保留给厨师。柜高 18 像素，餐桌仍为 22 像素。后排登记为实体占格，暂未安排厨师在后排取物。绘制顺序为后排柜、人物身体和腿、前排柜及工作台道具。交接时仅相关的手和餐具可越过台面。弯腰时髋部跟随衣摆，裤腿起点留在衣摆内部。厨师当前造型保留，后续人物精修以服务员的比例、五官和动作风格为参考。

执行 node live/check_galley.cjs CompactShift 检查弯腰帧、两侧柜体的可见间距并生成对照图。两种台面进深采用同一柜高和阴影，测量位置避开人和台面道具。实机录像采用 3 × 6 的布局，其他长度和镜像方向由素材拼接测试覆盖。

## 手臂与接触动作

[100 秒实机](../preview/ArmShift-Godot.mp4) · [半速新旧对照](../preview/ArmShift-Compare.mp4) · [拿单前后](../preview/ArmShift-Ticket.png)

厨师取碗时先空手伸向架子，接触后再转移餐具。放回时顺序相反。看单只在备餐时播放，握锅的手跟随锅柄，另一手随袖口抬起。riverside/arm.cjs 为厨师和服务员交接动作限制肩至肘、肘至腕的投影距离。若指定握点超出范围，打包会失败，应调整肩、肘、握姿或动作分段。脚底与餐具落点仍须符合格心检查。

## 格心站位与相邻格交接

[100 秒实机全景](../preview/CellCenter-Godot.mp4) · [六个动作与地面格](../preview/CellCenter-Pairs.png) · [逐帧坐标](../preview/CellCenter/reach.csv)

走路可以连续移动。角色抵达操作格中心后，地面坐标固定，目标必须与该格共边。厨师在柜后，服务员在柜前或餐桌指定侧，顾客在座椅格。前倾、伸手、就座和碗的高度变化都画在相对锚点上。禁止用挪脚补偿素材错位。

制作新动作时，在 riverside/interaction.cjs 中按地面方向和高度取得相对坐标。每格投影为横向 26、纵向 13 像素。工作台在目标格心上方 18 像素，餐桌为 22 像素，架底再高 2 像素，每层碗再高 4 像素，每层托盘再高 3 像素。接触帧的物品底部须与对应落点重合。打包后 Godot 会校验图集与格子尺寸。test_shift.gd 还检查整对格子平移后各层的交接位置。

当前厨房的柜台方向和通道仍按这家店配置。移动家具时需重选操作格和路线。现有取放动作只覆盖本店用到的接近方向。

## 服务员四向直切

[18 秒并排对比](../preview/DirectFaces-Compare.mp4) · [74 秒无过渡全景](../preview/FourWayShiftFull-Godot.mp4) · [弯道连续六帧](../preview/DirectFaces-Bend.png)

服务员只用右后、右前、左前、左后四个朝向，移动中按路程取行走帧，过弯直接切换方向，空手与持物共用该规则。厨师和顾客保持原样。左右换向时托盘与手一起镜像。测试单独核对这一步的两侧握点和物品编号，其他位移继续按原阈值检查。上方并排对比里的 B 版是当前效果。

执行 node live/check_direct_turns.cjs Replay 检查四向直切。如需逐帧比对，追加同布局的录制目录名作为基准。

## 存档 · 转身和后厨过道

[22 秒新旧实机对比](../preview/QuickTurn-Compare.mp4) · [100 秒全景](../preview/QuickTurn-Godot.mp4) · [过道与转身截图](../preview/QuickTurn-TurnReview.png)

四向服务员的起止姿势由相邻动作提供，原地转身只播放中间帧。每秒 25 帧，空手 2 至 3 帧，端盘 2 至 8 帧。中桌路线以弯道分界，每段只切换一次朝向。厨师常用转向为 0.16 秒，端净碗回炉灶为 0.20 秒。水槽的转身与取放共用动作，单独计时。

后厨使用 wallKitchen 壁架，前柜按一格占地，保留原工作台高度。厨师端餐经过碗架和回收桶时，非交接柜的前景层遮住经过的衣袖。录制后运行 node live/check_turns.cjs QuickTurn 检查转身时长和行走中直接切换朝向的问题。对照图还需保留 DiningGrid 实录。

## 方格餐厅

[实机站位对比](../preview/DiningGrid-BeforeAfter.png) · [家具占格](../preview/DiningGrid-Floor.png) · [24 秒服务特写](../preview/DiningGrid-Close.mp4) · [100 秒全景](../preview/DiningGrid-Godot.mp4)

当前房间从 8 × 9 块地板拼接，每格为 26 × 26 地面单位。柜台与餐桌共用 counter_grid.gd 的地面原点和坐标转换。最前一排在木平台边缘裁边。floor_plan.gd 分别登记家具和操作位，餐桌、座位、备用凳各占一格，空间不足时省略备用凳。服务员须走到指定格的格心才开始交接。柜前站位与柜体前沿相距半格。当前通道仍按本店布局配置。

复录后用 node live/check_floor.cjs GalleyShift 对比地板重组、座位和操作位，用 node live/check_shoes.cjs GalleyShift 检查服务员鞋底与柜底的间距。用新的采集目录名替换 GalleyShift 即可。新旧截图对照还要保留 FourNeighbors 中的原始画面。

## NPC 交互距离

[站位与实机对照](../preview/FourNeighbors-Cells.png) · [厨房取放特写](../preview/FourNeighbors-Close.mp4) · [96 秒实机全景](../preview/FourNeighbors-Godot.mp4)

所有柜台和桌位交互都用地面坐标判定。由 counter_grid.gd 的 cell 函数取得角色脚下格，目标格与脚下格必须满足 |Δu| + |Δv| = 1。同格、对角格和隔格都禁止操作。等距画面中看起来斜向的两格可能在地面上共边。走路和转身可以经过其他格，不能在途中取放。

厨师先去净碗架取碗，回到炉灶盛菜，再去托盘架装盘和出餐位放餐。洗完的碗要从水槽带回净碗架才能重新入库。当前厨房的操作面在柜台后方一排。调整布局时需要保留可达的操作面。

## 厨师四向动作

[厨师逐帧动作册](../preview/Chef-Book.html) · [透明动作帧条](../preview/Chef-Frames.zip) · [厨房特写](../preview/ChefShift-Close.mp4) · [75 秒 Godot 全景](../preview/ChefShift-Godot.mp4)

厨师沿四个对角方向移动。空手、端碗、空托盘、托盘加碗各有四向站姿、16 帧步态和 12 组有向转身。三种持物状态另有四向拿放，共 104 组。动作册中端碗用净碗示范，托盘加碗用汤面示范。游戏中实际菜品、进食进度和残渣由物品状态决定。当前六格厨房直接在托盘架上装餐，尚无厨师单独搬空盘的任务。

图层坐标统一以 80 × 72 画布上的 (40, 62) 为脚下原点。运行时从 `atlas.json` 的 `_meta.chefMotion` 读取动作索引与遮挡关系。前向动作按身体、衣袖、餐具、手指叠放，背向持物由身体遮住远侧餐具。转向的额外角度只用于过渡。

在项目根目录依次运行 `node live/pack.cjs`、`node live/chef_book.cjs`、`node live/check_chef_book.cjs`。动作册导出和实机使用同一图集。营业流程验证见下文。

## 六格柜台

[格位和餐具图](../preview/CounterGrid-Sheet.png) · [出餐与回收特写](../preview/GridService-Close.mp4) · [75 秒 Godot 全景](../preview/GridService-Godot.mp4)

柜台按水槽、炉灶、净碗架、回收桶、托盘架和出餐位的顺序拼接。每个柜体占 26 × 26 地面单位。固定位只接受一种物件。两种碗架和托盘架各容纳三件，碗每层提高 4 像素，托盘每层提高 3 像素。出餐位按完整的一份餐占格，取走才可再放。当前只配置这一种布局。

- 在 `counter_grid.gd` 设置格心、物品类型、容量和叠放高度。站位从同一排格子计算，交接动作的终点必须与对应层的落点重合。
- 在 `riverside/waitress_art.cjs` 维护唯一托盘和碗底定位点。用 `node live/check_tray_center.cjs` 检查图案中心，用 Godot 的 `test_shift.gd` 检查交接与占格，再用 `node live/check_dishes.cjs GridService` 核对实机采集。
- `node live/counter_review.cjs GridService` 导出格位、餐具和实机对照图。

## 服务员四向动作册

[可逐帧查看的动作册](../preview/Server-Book.html) · [75 秒实机](../preview/GridService-Godot.mp4) · [四向透明图集](../preview/ServerKit/server.png) · [帧索引](../preview/ServerKit/server.json)

运行 `node live/pack.cjs` 后执行 `node live/server_book.cjs`。动作册可离线打开，选择站立或行走。点击任一持物状态可逐帧看对应动作，切换菜品时同步更新残渣。人物和持物的帧引用位于图集的 `_meta.serviceMotion` 中。四向是默认运行模式，旧版八向与十六向仅作历史试验。

## 存档 · 端菜与空盘共用四向步态

[四向同步对照](../preview/Unified-Four.gif) · [三次回收实录](../preview/Unified-Return.mp4) · [92 秒 Godot 全景](../preview/Unified-Godot.mp4) · [逐帧记录](../preview/UnifiedTray/shift.csv)

原有端菜行走帧自带托盘。服务员放下碗后仍持有托盘，继续使用同一套四向端盘动作，隐藏菜品和碗。柜台从灶旁往右依次为净碗架、回收桶、托盘架和出餐位。归盘路线沿柜台向右前行，停稳后复用交接动作。厨师在盛菜后绕开回收桶，到托盘架上装盘。

## 存档 · 收桌归盘

[两次收桌与半速回放](../preview/Shelf-Return.mp4) · [88 秒固定全景](../preview/Shelf-Godot.mp4) · [逐帧记录](../preview/ShelfWalk/shift.csv)

服务员先把用过的碗放入回收桶。双脚站定，把托盘往身边收，然后换到左上方背面姿势，往架子方向走一步。到位后按托盘层数调整放置高度，托盘落稳后松手。归盘时只在第 10 至 19 帧移动，以 0 为起始帧。单独检查三个高度的接触位置，以及每个移动帧的实际方向。

## 厨师盛菜、绕行与背身遮挡

[76 秒固定全景](../preview/Chef-Godot.mp4) · [动作特写与半速回放](../preview/Chef-Close.mp4) · [同一时间点前后对照](../preview/Chef-Compare.png) · [逐帧记录](../preview/StovePass/shift.csv)

厨师取碗后朝向锅沿，勺头在脸的左下方翻转。24 帧动作按 0 起算，第 14 帧开始入碗，第 15 帧盛满。热气从肩后升起。端盘时厨师向厨房内侧绕开回收桶。背身时依次绘制远侧的碗、厨师、近侧手臂，最后是柜台和柜面器具。

## 存档 · 锅边盛菜与直接回收

[103 秒 Godot 全景](../preview/Lunch-Godot.mp4) · [36 秒原速特写](../preview/Lunch-Close.mp4) · [六帧对照图](../preview/Lunch-Steps.png) · [坐标及残渣记录](../preview/LunchRun/shift.csv)

净碗、托盘、待洗碗紧靠排列。最右端是单个交接位。厨师取空碗后移向锅边，用勺盛菜后放上托盘。服务员接整盘。收桌后服务员把碗直接放入回收桶，再向左挪一步归还托盘。炉灶与收桌可同时工作，厨师在托盘架忙时继续翻锅。

餐碗和托盘各自有编号。每只碗记住客人吃剩的菜品，汤底、蛋包饭酱汁或包子碎屑会留在原碗里，直到洗完沥水前才清除。空托盘直接归架。容器最多显示三层，订单按等待时间排序。无可做的订单时处理脏碗，缺碗时优先清洗。

### 动作检查

1. 在项目根目录运行 `node live/pack.cjs` 和 `& $godot --headless --path live --import`。
2. 运行 `& $godot --headless --quit-after 3 --path live --script res://test_shift.gd`。检查 7,500 帧的分配、交接、位移、残渣、清洗和归位。确认无脚本错误。
3. 按下方复录命令导出 2250 帧，运行 `node live/check_dishes.cjs FourMotion`，按需替换最后一项为录制文件夹名。脚本核对逐帧坐标、碗沿像素以及盛菜时厨师的五官是否被遮挡。若有客人挡住整只待取的碗，只有当客人图层能够逐像素解释遮挡时才单独记为 crossings。
4. 放大检查锅勺、交接、入桶、托盘归位和沥水，确认遮挡与动作合理。

## 存档 · 分开周转的碗和托盘

[54 秒 Godot 全景](../preview/Counter-Godot.mp4) · [特写](../preview/Counter-Close.mp4) · [逐帧位置记录](../preview/BowlStation/shift.csv)

## 存档 · 四向餐厅 · 餐具周转

[60 秒 Godot 全景](../preview/Dishes-Godot.mp4) · [出餐和洗盘特写](../preview/Dishes-Close.mp4) · [每套餐具的逐帧坐标](../preview/PlateCycle/shift.csv)

四套餐具各有一个固定编号。开场 0、1、2 号叠在灶旁，3 号在右桌。三种菜使用相同的青瓷浅盘。装盘时从栈顶转给厨师，盘子在原位盛菜。服务员接盘送到桌上，收桌后交还给厨师。厨师从灶台后方把用过的餐具带到左侧水盆，清洗、沥水、送回栈顶。服务员空闲时站在柜台外侧，留出看盘摞的视线。

## 存档 · 厨师走动出餐

[41 秒 Godot 全景](../preview/Kitchen4-Godot.mp4) · [原速交接特写](../preview/Kitchen4-detail.mp4) · [厨师四向步态](../preview/Chef-four.mp4) · [逐帧记录](../preview/Kitchen4/shift.csv)

游戏默认使用四个等距斜向，换向直接切换朝向。托盘从身体一边移向另一边时，先收肘把盘子拢回身前。特写按顺序截取同一次录制的出餐、上桌、收盘、回收四段，厨师步态单独用图集在无遮挡背景上展示。

- `chef.gd` 让厨师从地面坐标 (64,42) 到 (98,42) 往返。厨师放盘后的回程和服务员取餐可以同时进行。清空餐桌后，服务员把空盘放回台面，厨师取回。
- `riverside/kitchen.cjs` 生成独立的炒锅、身体、袖子与手。厨师空手和端盘各有四向，每向 16 帧。拿盘、放盘各 8 帧。打包后执行 `node live/chef_study.cjs` 可以导出四向对照帧。
- `riverside/handoff.cjs` 提供柜台和餐桌两组 26 帧动作，交接时前臂和餐盘分层。测试检查接触前后托盘位置、手势和行走途中的相邻帧位移。

## 存档 · 服务员正背面摆臂修订

[正背面动作](../preview/Eight-arms.mp4) · [八向同屏](../preview/Eight-all.mp4) · [逐帧查看](../preview/DirectionViewer.html) · [8 向 Godot 全景](../preview/Sleeve8-Godot.mp4)

前两段用游戏图集对照空手和端盘动作。全景中的路线只经过六个方向，正左和正右请看八向同屏。重新打包后运行 `node live/eight_views.cjs` 可以检查双手位置并导出两组对照帧。

## 修订前的方向对照

[同步画面](../preview/DirectionCompare.mp4) · [4 向全景](../preview/Walk4-Godot.mp4) · [8 向全景](../preview/Walk8-Godot.mp4) · [16 向全景](../preview/Walk16-Godot.mp4)

旧版 8 向、16 向仅留作实验，当前开发使用 4 向。这组历史全景各从主场景录制 675 帧，同步片段为第 370 到 642 帧的中间过道。

方向取自地面路线切线，4 向沿地板的四个斜向，8 向增加正面、背面和两侧，16 向再细分。方向变化直接换图，保持步态进度。左右相反的动作绕脚底镜像。取放餐盘沿用原有交接动作。运行 `node live/pack.cjs` 后，用 `node live/direction_study.cjs` 从游戏图集重新生成方向图和离线查看页。

## 前一版取放餐盘实录

这是项目唯一的运行美术基线。美术规则见 `../ART_BASELINE.md`，图集元数据见 `art_manifest.json`。

[95 秒 Godot 全景实录](../preview/TrayService-Godot.mp4) · [第一单全景片段](../preview/TrayService-FirstOrder.mp4) · [全景截图](../preview/TrayService-Godot.png) · [原始采集记录](../preview/TrayServiceFrames/shift.csv)

这段旧版视频从 Godot 4.8 的主场景连续采集。当时游戏以 512 × 336 绘制，实录保留每秒 25 帧的原速，按最近邻放大到 1536 × 1008。全程采用同一个全景机位，无裁剪。第 5 秒厨师送出汤面，第 6 秒服务员接盘，第 11 秒放在左桌，第 24 秒给中桌上小笼，第 33 秒收走右桌的空盘。

## 运行

在项目根目录用 PowerShell 运行以下命令。空格暂停或继续。

```powershell
$godot = "$env:LOCALAPPDATA\Programs\Godot\Godot_v4.8-stable_mono_win64\Godot_v4.8-stable_mono_win64_console.exe"
& $godot --path live
```

- `dining_room.tscn` 挂载 `restaurant.gd`。开场时右桌正在吃饭，左桌等菜，第三位顾客从桥上走来。厨房根据实际订单烹饪，有空时备配菜。吃完后结账，客人离席，收走餐具后重新接客。
- `floor_plan.gd` 定义三组桌椅、手边的餐盘位置和沿地板轴线布置的通道。移动路线是为本店铺设的固定路线，尚不支持任意装修后的动态寻路。
- `service.gd` 让一名服务员依次认领任务。碗在取餐动作接触时转到手中，放稳后切换到桌面，收碗时反向交接。
- `../riverside/waitress.cjs` 组装红衣服务员的空手、端盘和交接动作。四组步态各有 20 帧，按移动距离播放。眼睑和菜品热气独立计时，顾客使用 `guest_walk.cjs` 中的 7 个起坐姿势。
- `pack.cjs` 从独立像素素材生成图集。修改素材后执行 `node live/pack.cjs`，再执行 `& $godot --headless --path live --import`。

从项目根目录执行 `./check-art.ps1` 可以重建图集、运行模拟检查并核对基线元数据。

## 验证与复录

```powershell
& $godot --headless --path live --script res://test_shift.gd
$run = @('--path','live','--position','-32000,-32000','--audio-driver','Dummy','--disable-vsync','--fixed-fps','25','--display-driver','windows','--rendering-method','gl_compatibility','--script','res://capture_runtime.gd','--','2500','Replay')
Start-Process -FilePath $godot -ArgumentList $run -WindowStyle Hidden -Wait
node live/check_direct_turns.cjs Replay
node live/check_floor.cjs Replay
node live/check_galley.cjs Replay
node live/check_shoes.cjs Replay
node live/check_reach.cjs Replay
node live/check_centers.cjs Replay
node live/check_dishes.cjs Replay
$ff = (Get-ChildItem .\tools\.video\imageio_ffmpeg\binaries\*.exe)[0].FullName
& $ff -framerate 25 -i 'preview/Replay/frame%05d.png' -frames:v 2500 -vf 'scale=1536:1008:flags=neighbor:out_color_matrix=bt709,format=yuv420p' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 12 -preset fast -movflags +faststart 'preview/Replay.mp4'
```

测试脚本独立推进五分钟模拟，检查桌位、结账、动作图集和抓握状态。录制脚本使用 Windows 图形驱动，加载项目指定的主场景，在每次绘制结束后读取视口并核对模拟时钟。编码只用该次采集的 PNG。游戏没有音轨。
