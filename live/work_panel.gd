extends Node2D

# Screen-space artwork. The room uses two screen pixels per texel, while
# text and hit areas here use the full 1536 x 864 design resolution.
const ORIGIN:=Vector2(1112,488)
const CLOSE:=Rect2(ORIGIN+Vector2(324,12),Vector2(58,42))
const PORTRAITS:={"chef":["chefIdle0",22,30],"s0":["s0_wait_10",0,29]}
const INK:="422437"
const PAPER:="ffedbf"
const IVORY:="fff5d4"
const PIGMENTS:=[["866859","b49779","ddc29b"],["9e3029","da502e","ff9453"],["175551","22806d","68c28d"],["88532d","bb712f","f6ad4b"]]
var pointer:=Vector2.INF
var regular:=SystemFont.new()
var bold:=SystemFont.new()
@onready var room=get_parent()
@onready var work=room.work

func _ready() -> void:
    for font in [regular,bold]:
        font.font_names=PackedStringArray(["Microsoft YaHei","Noto Sans CJK SC","PingFang SC"])
        font.subpixel_positioning=TextServer.SUBPIXEL_POSITIONING_DISABLED
    bold.font_weight=700

func _button() -> Rect2:
    var width:=184 if work.reason.is_empty() else 312
    return Rect2(1508-width,24,width,70)

func _row(i:int) -> Rect2:
    return Rect2(ORIGIN+Vector2(16,74+i*100),Vector2(364,94))

func handle(event:InputEvent) -> bool:
    if event is InputEventKey and event.pressed and not event.echo:
        if event.keycode==KEY_W or (work.opened and event.keycode==KEY_ESCAPE):
            work.opened=not work.opened
            return true
        if work.opened and event.keycode in [KEY_1,KEY_2]:
            work.cycle(0 if event.keycode==KEY_1 else 1)
            return true
    if event is InputEventMouseMotion:
        pointer=event.position
        queue_redraw()
    if event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_LEFT:
        if (CLOSE if work.opened else _button()).has_point(event.position):
            work.opened=not work.opened
            return true
        if work.opened:
            for i in 2:
                if _row(i).has_point(event.position):
                    work.cycle(i)
                    return true
    return false

func _box(x:int,y:int,w:int,h:int,color:String) -> void:
    draw_rect(Rect2(x,y,w,h),Color(color))

func _tile(x:int,y:int,w:int,h:int,color:String,r:=4) -> void:
    _box(x+r,y,w-2*r,h,color)
    _box(x,y+r,w,h-2*r,color)
    if r>2:
        _box(x+2,y+2,w-4,h-4,color)

func _text(x:int,y:int,s:String,size:int,c:String,strong:=false) -> void:
    draw_string(bold if strong else regular,Vector2(x,y),s,HORIZONTAL_ALIGNMENT_LEFT,-1,size,Color(c))

func _wood(width:int,height:int) -> void:
    _tile(4,6,width,height,"30243a",8)
    _tile(0,0,width,height,INK,8)
    _tile(4,4,width-8,height-8,"93432c",6)
    _tile(4,4,width-8,height-16,"dc7840",6)
    _tile(6,4,width-12,6,"ffd17a",2)
    for x in [6,width-12]:
        for y in range(16,height-16,34):
            _box(x,y,2,12,"b05432")
            _box(x+2,y+8,2,10,"f59d51")
    _tile(12,10,width-24,height-24,"652c28")
    _tile(14,12,width-28,42,"bf3929")
    _box(18,12,width-36,4,"ff7840")
    _box(16,48,width-32,4,"98252a")

# Celadon bowl, water and soap bubbles, drawn on the same 2 px grid as the room.
func _bowl(x:int,y:int) -> void:
    for b in [[10,2,8],[24,0,6],[32,8,4]]:
        _tile(x+b[0],y+b[1],b[2],b[2],"fffadb",2)
        _box(x+b[0]+2,y+b[1]+2,2,2,"75cdcd")
    _tile(x+12,y+30,20,8,INK,2)
    _box(x+16,y+32,12,4,"fff2ac")
    for a in [[0,14,44,10,INK],[4,20,36,8,INK],[8,26,28,6,INK],[6,20,32,6,"81b8b5"],[10,24,24,6,"add8bf"],[10,22,18,4,IVORY],[14,26,12,4,IVORY],[2,14,40,6,IVORY],[6,12,32,4,IVORY],[8,14,28,4,"288482"],[10,16,20,2,"88e4cf"]]:
        _box(x+a[0],y+a[1],a[2],a[3],a[4])

func _portrait(i:int,y:int) -> void:
    _tile(24,y,78,78,"894830",6)
    _tile(26,y+2,74,74,"f4ac50",4)
    _tile(28,y+4,70,70,"ffe5a0",4)
    _tile(30,y+6,66,66,"e7ad67" if i==0 else "87c8a0",4)
    var portrait:Array=PORTRAITS[work.staff[i].look]
    var a:Dictionary=room.sprites[portrait[0]]
    var src:=Rect2(a.x+portrait[1],a.y,portrait[2],32)
    draw_texture_rect_region(room.atlas,Rect2(Vector2(64-src.size.x,y+8),src.size*2),src)

func _staff(i:int) -> void:
    var y:=82+100*i
    var hot:=_row(i).has_point(pointer)
    if hot:
        _box(16,y-8,364,94,"ffdb90")
    _portrait(i,y)
    _text(116,y+32,work.staff[i].name,26,INK,true)
    _text(116,y+64,"已洗 %d 只" % work.finished[i],20,"79452e")
    var level:int=work.priority(i)
    var p:Array=PIGMENTS[level]
    _tile(236,y+10,132,60,INK,6)
    _tile(240,y+14,124,52,p[0])
    _tile(240,y+14,124,46,p[1])
    _box(244,y+14,116,4,IVORY if hot else p[2])
    _tile(248,y+22,26,30,p[0],2)
    _text(255,y+45,str(i+1),19,IVORY,true)
    _text(282,y+45,work.LEVELS[level],23,IVORY if level else INK,true)
    for j in 5:
        _box(340+2*j,y+28+j*2,6,4,IVORY if level else INK)
        _box(340+2*j,y+44-j*2,6,4,IVORY if level else INK)

func _draw() -> void:
    room.rack_labels.draw_notice(self)
    if not work.opened:
        var rect:=_button()
        var w:=int(rect.size.x)
        draw_set_transform(rect.position)
        _wood(w,70)
        _bowl(20,14)
        _text(72,42,"分工" if work.reason.is_empty() else work.reason,22,IVORY,true)
        _tile(w-58,18,38,32,"ffde93" if rect.has_point(pointer) else "7e2627")
        _text(w-49,41,"W",20,INK if rect.has_point(pointer) else PAPER,true)
        return
    draw_set_transform(ORIGIN)
    _wood(396,348)
    _box(14,54,368,226,"bf7446")
    _box(16,58,364,222,PAPER)
    _box(16,58,364,6,"eabe82")
    _bowl(26,12)
    _text(84,44,"洗碗分工",26,IVORY,true)
    _tile(328,18,48,30,"ffce76" if CLOSE.has_point(pointer) else "81272b")
    for i in 8:
        _box(342+i*2,24+i*2,6,4,INK if CLOSE.has_point(pointer) else PAPER)
        _box(356-i*2,24+i*2,6,4,INK if CLOSE.has_point(pointer) else PAPER)
    for x in range(26,370,14):
        _box(x,170,8,2,"cb9562")
    for i in 2:
        _staff(i)
    _box(14,280,368,52,"173c40")
    _box(16,284,364,44,"205655" if work.reason.is_empty() else "89372e")
    _tile(30,300,12,12,"86dfad" if work.reason.is_empty() else "ffd468",4)
    _text(54,313,work.status(room),20,IVORY)
