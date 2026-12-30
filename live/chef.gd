extends RefCounted

const Plan = preload("res://floor_plan.gd")
const Grid = Plan.Grid
const Slot = Grid.Slot
# All stations share a straight aisle one tile behind the counter.
const WORK := Grid.FIRST + Vector2.UP*Grid.SIDE
const STOVE := WORK+Vector2.RIGHT*Grid.SIDE*Slot.STOVE
const STACK := WORK+Vector2.RIGHT*Grid.SIDE*Slot.CLEAN
const BOARD := WORK+Vector2.RIGHT*Grid.SIDE*Slot.TRAYS
const WINDOW := WORK+Vector2.RIGHT*Grid.SIDE*Slot.PASS
const BIN := WORK+Vector2.RIGHT*Grid.SIDE*Slot.USED
const BASIN := WORK
const TUB := Grid.ORIGIN
const STACK_BASE := Grid.CLEAN
const PASS_DISH := Grid.PASS
const DIRTY_BASE := Grid.USED

# A pass holds one complete order. The return bin is independent of the pass.
var grid:=Grid.new()
var clean:Array=grid.contents[Grid.Slot.CLEAN]
var used:Array=grid.contents[Grid.Slot.USED]
var dish := -1
var tray := -1
var level := 0
var phase := "idle"
var time := 0.0
var duration := 0.0
var target := -1
var ground := STOVE
var pos:Vector2:
    get: return Plan.project(ground)
const WORK_AT := {
    "cook":Slot.STOVE, "prep":Slot.STOVE, "scoop":Slot.STOVE,
    "reach_clean":Slot.CLEAN, "reach_used":Slot.USED, "let_go":Slot.CLEAN,
    "lift":Slot.CLEAN, "replace":Slot.CLEAN,
    "lower":Slot.TRAYS, "settle":Slot.TRAYS, "raise":Slot.TRAYS,
    "place":Slot.PASS, "unload":Slot.USED,
    "dip":Slot.SINK, "wash":Slot.SINK, "drain":Slot.SINK, "gather":Slot.SINK
}

func can_operate(state:String) -> bool:
    if not WORK_AT.has(state):
        return true
    var slot:int=WORK_AT[state]
    return Grid.can_use_slot(ground,slot) and Grid.cell(ground)==Vector2i(slot,-1)

var pose := ""
var frame := 0
const ROUTES := {
    "to_clean":[STOVE,STACK,"free_se"], "to_stove":[STACK,STOVE,"bowl_nw"],
    "home":[STACK,STOVE,"free_nw"],
    "to_board":[STOVE,BOARD,"bowl_se"], "carry":[BOARD,WINDOW,"tray_se"],
    "return":[WINDOW,STOVE,"free_nw"],
    "to_bin":[WINDOW,BIN,"free_nw"],
    "fetch":[STOVE,BIN,"free_se"], "bring":[BIN,BASIN,"bowl_nw"],
    "restock":[BASIN,STACK,"bowl_se"]
}
# Match the server's walking pace, allowing a slower gait with dishes.
# Round up to full 25 Hz frames. Turns and hand contact keep their own time.
const FREE_STEP := ceilf(Grid.SIDE*25.0/Plan.STAFF_SPEED)/25.0
const LOADED_STEP := ceilf(Grid.SIDE*25.0/Plan.LOADED_SPEED)/25.0
const EASE := 0.08
const PIVOT := 0.16
const BOWL_PIVOT := 0.20
const STROKE := 0.32
const TIMES := {
    "to_clean":FREE_STEP+EASE+PIVOT*2,"to_stove":LOADED_STEP+EASE+BOWL_PIVOT*2,"home":FREE_STEP+EASE+PIVOT*2,
    "reach_clean":STROKE,"reach_used":STROKE,"let_go":STROKE,
    "lift":0.36,"scoop":1.00,"to_board":3*LOADED_STEP+EASE,"lower":PIVOT+STROKE,"settle":0.12,"raise":STROKE+PIVOT,
    "carry":LOADED_STEP+EASE,"place":PIVOT+0.52,"return":PIVOT+4*FREE_STEP+EASE,
    "fetch":2*FREE_STEP+EASE,"to_bin":PIVOT+2*FREE_STEP+EASE,"unload":0.36,"swing":0.40,"bring":3*LOADED_STEP+EASE,
    "dip":0.36,"wash":0.96,"drain":0.36,"gather":0.36,"restock":2*LOADED_STEP+EASE,"replace":0.40
}
var moving:bool:
    get: return phase in TIMES
var leaving_pass:bool:
    get: return phase in ["return","to_bin"]

func stack_point(index:int) -> Vector2:
    return Grid.surface(Grid.Slot.CLEAN,index)

func used_point(index:int) -> Vector2:
    return Grid.surface(Grid.Slot.USED,index)

func enter(state:String) -> void:
    if not can_operate(state):
        push_error("Unreachable chef station: "+state)
        return
    phase=state
    time=0.0
    if moving:
        sample()
    else:
        pose=""

func sample() -> void:
    var u := clampf(time/TIMES[phase],0,1)
    frame=mini(7,floori(u*8))
    var action:String
    if phase in ["drain","gather"]:
        frame=7-frame
    if phase in ROUTES:
        if phase in ["to_stove","home","to_clean"]:
            var outward:=phase=="to_clean"
            var held:=phase=="to_stove"
            var facing:=12 if outward else 28
            var prefix:="chef4_bowl_t" if held else "chef4_free_t"
            var pivot:=BOWL_PIVOT if held else PIVOT
            if time<pivot:
                pose=prefix+str(roundi(lerpf(20,facing,time/pivot)))
                return
            var end_time:float=TIMES[phase]-pivot
            if time>=end_time:
                ground=ROUTES[phase][1]
                pose=prefix+str(roundi(lerpf(facing,20,clampf((time-end_time)/pivot,0,1))))
                return
            u=(time-pivot)/(end_time-pivot)
        if leaving_pass:
            # Release the meal before turning back along the counter.
            if time<PIVOT:
                pose="chef4_free_t"+str(20+roundi(time*8/PIVOT))
                return
            u=clampf((time-PIVOT)/(TIMES[phase]-PIVOT),0,1)
        var path:Array=ROUTES[phase]
        var start:Vector2=path[0]
        var end:Vector2=path[1]
        var edge := minf(u,1-u)
        var progress := (edge*edge/0.16 if edge<0.08 else edge-0.04)/0.92
        if u>0.5:
            progress=1-progress
        var foot:=start.lerp(end,progress)
        ground=foot.round()
        frame=(roundi(ground.distance_to(start))+4)%16
        pose="chef4_"+path[2]+"_"+str(frame)
        var remain:float=TIMES[phase]-time
        if (leaving_pass or phase in ["restock","fetch"]) and remain<=PIVOT:
            var start_angle:=28 if leaving_pass else 12
            var look:=roundi(lerpf(20,start_angle,clampf(remain/PIVOT,0,1)))
            pose=("chef4_bowl_t" if phase=="restock" else "chef4_free_t")+str(look)
        if phase in ["to_board","restock"] and time<PIVOT:
            pose="chef4_out_"+str(mini(7,floori(time*8/PIVOT)))
        return
    elif phase in ["reach_clean","reach_used","let_go"]:
        var top:int=(used.size() if phase=="reach_used" else clean.size())-1
        pose="chef4_reach%d_%d" % [Grid.layer(top),7-frame if phase=="let_go" else frame]
        return
    elif phase in ["lift","replace"]:
        pose="chef4_"+("stack" if phase=="lift" else "replace")+str(Grid.layer(clean.size()))+"_"+str(frame)
        return
    elif phase=="scoop":
        frame=mini(23,floori(u*24))
        action="scoop"
    elif phase in ["lower","settle","raise"]:
        if phase=="settle":
            pose="chef4_lower"+str(level)+"_7"
        elif phase=="lower" and time<PIVOT:
            pose="chef4_bowl_t"+str(12+roundi(time*8/PIVOT))
        elif phase=="raise" and time>=STROKE:
            pose="chef4_tray_t"+str(maxi(12,20-roundi((time-STROKE)*8/PIVOT)))
        else:
            frame=clampi(floori((time-(PIVOT if phase=="lower" else 0.0))*25),0,7)
            pose="chef4_"+phase+str(level)+"_"+str(frame)
        return
    elif phase=="place":
        if time<PIVOT:
            frame=0
            pose="chef4_tray_t"+str(12+roundi(time*8/PIVOT))
        else:
            frame=clampi(floori((time-PIVOT)*13/(TIMES[phase]-PIVOT)),0,12)
            pose="chef4_pass_"+str(frame)
        return
    elif phase=="unload":
        pose="chef4_stack%d_%d" % [Grid.layer(used.size()),frame]
        return
    elif phase in ["swing","gather"]:
        if phase=="swing":
            pose="chef4_swing_"+str(frame)
            return
        action="cleanSide"
    else:
        if phase=="dip":
            pose="chef4_dip_"+str(frame)
            return
        action="wash" if phase=="wash" else "dip"
        if phase=="wash":
            frame=floori(u*16)%8
    pose="chef_"+action+"_"+str(frame)

func tray_point(atlas:Dictionary) -> Vector2:
    var grip:Array=atlas[pose].grip
    return pos+Vector2(grip[0],grip[1])

