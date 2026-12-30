extends RefCounted

const Grid=preload("res://counter_grid.gd")
const Slot=Grid.Slot
const BACK:=0
const FRONT:=1
const OFF:=0
const FIRST:=1
const NORMAL:=2
const SPARE:=3
const LEVELS:=["关","1","2","3"]
const JOBS:=["order","cook","deliver","clear","wash"]
const FRONT_TASKS:={"called":"order","refill_called":"order","ready":"deliver","dirty":"clear","repeat_wait":"clear"}
const TITLES:=["点单","烹饪","送餐","收桌","洗碗"]
# Work belongs to people. The two physical lanes serialize access to
# the stove and to the dining aisle, independent of each person's look.
var staff:=[
    {"id":"cheng","name":"阿诚","look":"chef","jobs":{"cook":NORMAL,"order":OFF,"deliver":OFF,"clear":OFF,"wash":SPARE},"speed":{"cook":1.0,"order":0.85,"deliver":0.9,"clear":0.9,"wash":1.0}},
    {"id":"chun","name":"小春","look":"s0","jobs":{"cook":OFF,"order":NORMAL,"deliver":FIRST,"clear":NORMAL,"wash":OFF},"speed":{"cook":0.8,"order":1.0,"deliver":1.0,"clear":1.0,"wash":1.2}}]
var back:=BACK
var front:=FRONT
var completed:=[{},{}]
var blocked:=false
var dirty_since:=-1.0
var owner:=-1
var bowl:=-1
var started:=false
var finished:=[0,0]
var reason:=""

func priority(index:int,job:="wash") -> int:
    return staff[index].jobs.get(job,OFF)

func cycle(index:int,job:="wash",step:=1) -> void:
    staff[index].jobs[job]=posmod(priority(index,job)+step,LEVELS.size())

func done(index:int,job:String) -> void:
    completed[index][job]=completed[index].get(job,0)+1

func score(index:int,job:String,age:float) -> float:
    var rank:=priority(index,job)
    if rank==OFF:
        return -1.0
    # Wait time breaks ties, never promotes disabled or lower-ranked work.
    return (4-rank)*1000.0+clampf(age,0,900)

func available(layout,index:int) -> bool:
    var side:=1 if index==front else -1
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
    done(index,"wash")
    owner=-1
    bowl=-1
    started=false

func update_status(room) -> void:
    reason=""
    if room.kitchen.used.is_empty():
        dirty_since=-1.0
    elif dirty_since<0:
        dirty_since=room.sim_time
    if blocked:
        reason="换岗通道被挡"
        return
    for t in room.tables:
        if t.state=="order" or t.state in FRONT_TASKS:
            var task:String=FRONT_TASKS.get(t.state,"cook")
            if not priority(back,task) and not priority(front,task):
                reason="无人负责"+TITLES[JOBS.find(task)]
                return
    if owner>=0 or room.kitchen.used.is_empty():
        return
    if not priority(BACK) and not priority(FRONT):
        reason="无人负责洗碗"
    elif not room.grid.accepts(Slot.CLEAN,"clean_bowl"):
        reason="净碗柜已满"
    elif not can_claim(room,BACK) and not can_claim(room,FRONT):
        reason="洗碗通道被挡"
