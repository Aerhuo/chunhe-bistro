extends RefCounted

const Grid=preload("res://counter_grid.gd")
const Slot=Grid.Slot
const BACK:=0
const FRONT:=1
const OFF:=0
const FIRST:=1
const NORMAL:=2
const SPARE:=3
const LEVELS:=["关闭","优先","常规","空闲"]

# The two existing controllers still own their original jobs. Washing
# is the first shared task, with one physical sink and one reservation.
var staff:=[
    {"id":"cheng","name":"阿诚","look":"chef","jobs":{"wash":SPARE},"speed":{"wash":1.0}},
    {"id":"chun","name":"小春","look":"s0","jobs":{"wash":OFF},"speed":{"wash":1.2}}]
var owner:=-1
var bowl:=-1
var started:=false
var finished:=[0,0]
var opened:=false
var font:SystemFont
var reason:=""

func priority(index:int) -> int:
    return staff[index].jobs.wash

func cycle(index:int) -> void:
    staff[index].jobs.wash=(priority(index)+1)%LEVELS.size()

func available(layout,index:int) -> bool:
    var side:=1 if index==FRONT else -1
    for u in range(Slot.SINK,Slot.USED+1):
        var cell:=Vector2i(u,side)
        if not layout.FLOOR.has_point(cell) or layout.cells.has(cell):
            return false
    for slot in [Slot.USED,Slot.SINK,Slot.CLEAN]:
        if layout.cells.get(Vector2i(slot,0))!="counter":
            return false
    return true

func can_claim(room,index:int) -> bool:
    return owner<0 and priority(index)>OFF and not room.kitchen.used.is_empty() and room.grid.accepts(Slot.CLEAN,"clean_bowl") and available(room.layout,index)

func claim(room,index:int) -> bool:
    if not can_claim(room,index):
        return false
    owner=index
    bowl=room.kitchen.used.back()
    started=false
    return true

func pickup(grid,index:int) -> int:
    assert(owner==index and not started and grid.contents[Slot.USED].back()==bowl)
    started=true
    return grid.take(Slot.USED)

func deliver(grid,index:int,id:int) -> void:
    assert(owner==index and started and bowl==id)
    grid.store(Slot.CLEAN,"clean_bowl",id)
    finished[index]+=1
    owner=-1
    bowl=-1
    started=false

func update_status(room) -> void:
    reason=""
    if owner>=0 or room.kitchen.used.is_empty():
        return
    if not priority(BACK) and not priority(FRONT):
        reason="无人负责洗碗"
    elif not room.grid.accepts(Slot.CLEAN,"clean_bowl"):
        reason="净碗柜已满"
    elif not can_claim(room,BACK) and not can_claim(room,FRONT):
        reason="洗碗通道被挡"

func input(event:InputEvent,point:Vector2) -> bool:
    if event is InputEventKey and event.pressed and not event.echo:
        if event.keycode==KEY_W or (opened and event.keycode==KEY_ESCAPE):
            opened=not opened
            return true
        if opened and event.keycode in [KEY_1,KEY_2]:
            cycle(0 if event.keycode==KEY_1 else 1)
            return true
    if event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_LEFT:
        if (opened and Rect2(422,186,82,30).has_point(point)) or (not opened and _button().has_point(point)):
            opened=not opened
            return true
        if opened:
            for i in 2:
                if Rect2(287,216+i*26,211,24).has_point(point):
                    cycle(i)
                    return true
    return false

func _text(canvas,at:Vector2,label:String,color:Color) -> void:
    canvas.draw_string(font,at,label,HORIZONTAL_ALIGNMENT_LEFT,-1,13,color)

func _button() -> Rect2:
    return Rect2(430,8,74,24) if reason.is_empty() else Rect2(361,8,143,24)

func _status(room) -> String:
    if owner<0:
        if not reason.is_empty():
            return reason
        return "暂无待洗碗" if room.kitchen.used.is_empty() else "等待员工完成手头工作"
    var action:="取脏碗"
    if started:
        if room.residue[bowl]<0:
            action="送回净碗"
        elif room.server.clip in ["dip","scrub"] or room.kitchen.phase in ["dip","wash"]:
            action="正在清洗"
        else:
            action="前往水槽"
    return "%s · %s%s" % [staff[owner].name,action,"（完成后停）" if not priority(owner) else ""]

func draw(canvas,room) -> void:
    if font==null:
        font=SystemFont.new()
        font.font_names=PackedStringArray(["Microsoft YaHei","Noto Sans CJK SC","PingFang SC"])
    var cream:=Color("fff3c6")
    var mint:=Color("94e4c1")
    var gold:=Color("ffcc70")
    var dark:=Color("142937")
    if not opened:
        var rect:=_button()
        canvas.draw_rect(rect,dark)
        _text(canvas,rect.position+Vector2(8,17),"分工  W" if reason.is_empty() else reason+"  [W]",cream if reason.is_empty() else gold)
        return
    # Place the controls below the work aisle so the player can watch it.
    canvas.draw_rect(Rect2(281,186,223,127),dark)
    canvas.draw_rect(Rect2(283,188,219,123),Color("164240"))
    _text(canvas,Vector2(292,207),"洗碗分工                 W 收起",cream)
    for i in 2:
        var y:=234+i*26
        canvas.draw_rect(Rect2(287,y-18,211,24),dark)
        _text(canvas,Vector2(293,y),"%d  %s   %s" % [i+1,staff[i].name,LEVELS[priority(i)]],mint if priority(i) else Color("c0b6a8"))
        _text(canvas,Vector2(415,y),"洗好 %d 只" % finished[i],cream)
    _text(canvas,Vector2(292,284),_status(room),gold)
    _text(canvas,Vector2(292,303),"点击员工或按 1 / 2 调整",cream)
