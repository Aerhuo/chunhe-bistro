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

func status(room) -> String:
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
