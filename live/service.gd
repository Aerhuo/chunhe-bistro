extends RefCounted
# Each job owns its dish from the pickup frame to the release frame.
const Plan = preload("res://floor_plan.gd")
const SPEED := Plan.STAFF_SPEED
const LOADED_SPEED := Plan.LOADED_SPEED
const STRIDE := 20
const TRANSFER := 26
const SWITCH := 14
const WASH_SINK:=Plan.Grid.HANDOFF
const WASH_CLEAN:=WASH_SINK+Vector2.RIGHT*Plan.Grid.SIDE*Plan.Grid.Slot.CLEAN
const WASH_AT:={"wash_take":Plan.Grid.Slot.USED,"dip":Plan.Grid.Slot.SINK,"scrub":Plan.Grid.Slot.SINK,"drain":Plan.Grid.Slot.SINK,"wash_store":Plan.Grid.Slot.CLEAN}
var wash_bowl:=-1
var job := ""
var table: Dictionary = {}
var actions := []
var ground := Plan.WAIT
var elapsed := 0.0
var clip := "counterServe"
var frame := TRANSFER-1
var flip := false
var held := false
var food := -1
var at_table := false
var at_pass := false
var directions := 4
var heading := 6
var idle_heading := 6
var rate:=1.0
var has_tray := false
var angle: int:
    get: return mini(heading,16-heading)
var walking: bool:
    get: return clip in ["walk","carry","back","backCarry"]
var behind: bool:
    get: return walking and angle<=1
var pose: String:
    get:
        if job=="wash":
            if walking and wash_bowl>=0:
                if angle==2:
                    var edge:=minf(elapsed,actions[0].duration-elapsed)
                    if edge<0.16:
                        return "s0_tuck%d_%d" % [clampi(floori(edge*25),0,3),frame]
                return "s0_bowl%d_%d" % [angle,frame]
            if clip in ["cup","extend"]:
                return "s0_cup_"+str(frame)
            if clip in WASH_AT:
                return "s0_counterServe_"+str(frame)
        if clip=="listen":
            return "s0_wait_10"
        if clip in ["retract","stow"]:
            return "s0_counterServe_"+str(frame)
        if walking:
            return "s0_%s%d_%d" % ["carry" if has_tray else "walk",angle,frame]
        return "s0_%s_%d" % [clip,frame]
var pos: Vector2:
    get: return Plan.project(ground.round())

func _act(name:String, count:int, mirror:bool, reverse:=false, seconds:=0.0) -> void:
    actions.append({"clip":name,"count":count,"flip":mirror,"reverse":reverse,
        "duration":seconds if seconds>0 else count*0.064})

# Select an authored direction directly. Use the unrounded floor tangent so
# a one-pixel stair step in the projected trajectory cannot change the pose.
static func facing(delta:Vector2,count:int) -> int:
    var index := atan2(delta.x-delta.y,-delta.x-delta.y)*16.0/TAU
    var offset := 2 if count==4 else 0
    var step_size := 16.0/count
    return posmod(offset+roundi((index-offset)/step_size)*int(step_size),16)

# Every playable walk follows the two floor axes used to draw the feet.
# Corners fall on even cell centres, so a 2:1 step keeps its pixel phase.
func _stride(route:Array,loaded:bool,returning:bool) -> void:
    var a:Vector2=route.front()
    var b:Vector2=route.back()
    var corner:=Plan.service_corner(a,b)
    var first:=a.distance_to(corner)
    var length:=first+corner.distance_to(b)
    assert(length>0)
    var name := ("backCarry" if loaded else "back") if returning else ("carry" if loaded else "walk")
    _act(name,STRIDE,false,returning,length/((LOADED_SPEED if loaded else SPEED)*rate)+0.12)
    var start_delta:Vector2=corner-a if first>0 else b-a
    var end_delta:Vector2=b-corner if first<length else b-a
    var sign_dir:float=-1 if returning else 1
    var start_dir:=facing(start_delta*sign_dir,directions)
    var end_dir:=facing(end_delta*sign_dir,directions)
    actions.back().merge({"origin":a,"corner":corner,"destination":b,"length":length,"bend":first,
        "start":b if returning else a,"to":a if returning else b,"from_dir":end_dir if returning else start_dir,
        "to_dir":start_dir if returning else end_dir})

func can_chain() -> bool:
    # Only the optional empty walk remains. Never cancel a handoff.
    return job!="wash" and not has_tray and not held and actions.size()==1 and actions[0].has("origin") and actions[0].to==Plan.WAIT and ground==actions[0].get("start")

func start_wash(wash_rate:float) -> void:
    assert(job.is_empty() and ground==Plan.WAIT and not held and not has_tray)
    job="wash"
    rate=1.0
    table={"id":-1}
    elapsed=0.0
    _act("wash_take",26,false,true,0.88)
    _act("cup",6,false,true,0.24)
    _stride([Plan.DROP,WASH_SINK],true,false)
    _act("extend",6,false,false,0.24)
    _act("dip",11,false,false,0.44)
    _act("scrub",12,false,false,1.2/wash_rate)
    _act("drain",11,false,true,0.44)
    _stride([WASH_SINK,WASH_CLEAN],true,false)
    _act("wash_store",26,false,false,0.88)
    _stride([WASH_CLEAN,Plan.WAIT],false,false)
    _sample()

func start(t:Dictionary, task:String, aisle_busy:=false,pace:=1.0) -> void:
    if can_chain():
        actions.clear()
        job=""
    assert(job.is_empty() and actions.is_empty())
    job=task
    rate=pace
    food=t.food
    table=t
    elapsed=0.0
    var deliver := job=="deliver"
    var route:Array=t.route.duplicate()
    if not deliver:
        route[0]=Plan.DROP
    # Empty walks end clear of the packing bench. Loaded walks always
    # connect the hand-off point to the table.
    var origin:=ground
    var dock:Vector2=t.route.back()
    # If a guest is walking between the two dining sections, stay on the
    # staff side for the crossing instead of cutting through their lane.
    if not deliver and aisle_busy and minf(origin.y,dock.y)>Plan.PASS.y and origin.x!=dock.x:
        var junction:=Vector2(origin.x,Plan.PASS.y)
        _stride([origin,junction],false,false)
        origin=junction
    var empty_route:=[origin,dock]
    var home:=[Plan.WAIT,t.route.back()]
    if job in ["order","refill"]:
        assert(not held and not has_tray)
        if origin!=dock:
            _stride(empty_route,false,false)
        if job=="order":
            _act("give",21,t.mirror,false,0.76)
            _act("listen",1,t.mirror)
        _act("record",21,t.mirror,false,0.64)
        _stride(home,false,true)
        idle_heading=10 if actions.back().to_dir in [10,14] else 6
        _sample()
        return
    if deliver and ground!=Plan.PASS:
        _stride([ground,Plan.PASS],false,false)
    if deliver:
        _act("counterServe",TRANSFER,false,true,0.80)
    if deliver or origin!=dock:
        _stride(route if deliver else empty_route,deliver,false)
    _act("tableServe",TRANSFER,t.mirror,not deliver,0.80)
    _stride(home if deliver else route,not deliver,true)
    if not deliver:
        _act("unload",16,false,false,0.60)
        # Retract using the normal pickup. The loaded walk already has a
        # tray in the sprite. Only the bowl has been handed off.
        _act("retract",14,false,true,0.28)
        _stride([Plan.DROP,Plan.SHELF],true,false)
        _act("stow",TRANSFER,false,false,0.80)
        _stride([Plan.SHELF,Plan.WAIT],false,false)
    if directions==4:
        # The final walk determines which side the resting sprite faces.
        idle_heading=10 if actions.back().to_dir in [10,14] else 6
    _sample()

# Compress holds and recovery, keeping the illustrated contact and loaded
# wrist path at one sample per frame at 25 Hz, in either direction.
const HANDOFF_KEYS := [0,1,2,3,4,5,6,7,8,9,10,11,13,14,16,18,20,22,24,25]
const GIVE_KEYS := [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,16,18,19,20]
const UNLOAD_KEYS := [0,1,2,3,4,5,6,7,8,9,10,11,13,14,15]

static func _stride_distance(a:Dictionary,seconds:float) -> float:
    var u:=clampf(seconds/a.duration,0,1)
    var ramp:float=0.12/a.duration
    var k:float=u*u/(2*ramp) if u<ramp else (u-ramp*0.5 if u<=1-ramp else 1-ramp-(1-u)*(1-u)/(2*ramp))
    var travelled:float=a.length*(k/(1-ramp))
    return a.length-travelled if a.reverse else travelled

static func _stride_point(a:Dictionary,distance:float) -> Vector2:
    var corner:Vector2=a.corner
    var origin:Vector2=a.origin
    return origin.move_toward(corner,distance) if distance<a.bend else corner.move_toward(a.destination,distance-a.bend)

# Check only the time needed to cross the lane. Sample the same walk as
# the renderer, including the return trip. The extra clearance over the
# 18-unit collision radius covers motion between samples.
func crossing_clear(start:Vector2,end:Vector2,speed:float,read_seconds:float) -> bool:
    var until:=start.distance_to(end)/speed
    var point:=ground
    var clock:=-elapsed
    for a in actions:
        var finish:float=clock+a.duration
        if a.clip=="listen":
            # Reading starts during the menu handoff.
            var remaining:=maxf(0,read_seconds-table.time) if table.state=="reading" else read_seconds
            finish=maxf(clock,remaining)
        var time:=maxf(clock,0)
        while time<=minf(until,finish):
            if a.has("origin"):
                point=_stride_point(a,_stride_distance(a,time-clock))
            if point.distance_squared_to(start.move_toward(end,time*speed))<22.0*22.0:
                return false
            time+=0.04
        if finish>=until:
            return true
        if a.has("to"):
            point=a.to
        clock=finish
    return true

func _sample() -> void:
    var a:Dictionary=actions.front()
    clip=a.clip
    flip=a.flip
    at_table=clip=="tableServe"
    at_pass=clip=="counterServe"
    var u := clampf(elapsed/a.duration,0,1)
    if a.has("origin"):
        var distance:=_stride_distance(a,elapsed)
        ground=_stride_point(a,distance)
        var passed:bool=distance<=a.bend if a.reverse else distance>=a.bend
        heading=a.to_dir if passed else a.from_dir
        flip=heading>8
        # Use the very same snapped floor pixel as pos, including half-pixel ties.
        var start:Vector2=a.destination if a.reverse else a.origin
        var delta:Vector2=(ground.round()-start).abs()
        frame=(int(delta.x+delta.y)+6)%STRIDE
    else:
        var keys:Array=[]
        if clip=="scrub":
            frame=[9,10,11,10,9,8][floori(u*18)%6]
            return
        if clip in ["counterServe","tableServe","stow"]:
            keys=HANDOFF_KEYS
        elif clip in ["wash_take","wash_store"]:
            # Keep every contact cel, compress only empty-hand recovery.
            keys=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,19,21,23,25]
        elif clip=="give":
            keys=GIVE_KEYS
        elif clip=="unload":
            keys=UNLOAD_KEYS
        var count:int=a.count if keys.is_empty() else keys.size()
        var index:=mini(count-1,floori(u*count))
        if a.reverse:
            index=count-1-index
        frame=index if keys.is_empty() else keys[index]

func can_operate(name:String) -> bool:
    # Recheck before the grip or ownership flags change, including the
    # first frame after a walk and the last frame of a handoff.
    if name in WASH_AT:
        return Plan.Grid.can_use_slot(ground,WASH_AT[name])
    match name:
        "counterServe":return ground.is_equal_approx(Plan.PASS) and Plan.Grid.can_use_slot(ground,Plan.Grid.Slot.PASS)
        "unload","retract":return ground.is_equal_approx(Plan.DROP) and Plan.Grid.can_use_slot(ground,Plan.Grid.Slot.USED)
        "stow":return ground.is_equal_approx(Plan.SHELF) and Plan.Grid.can_use_slot(ground,Plan.Grid.Slot.TRAYS)
        "tableServe","record","give","listen":return ground.is_equal_approx(table.route.back()) and Plan.Grid.can_use(ground,table.cell)
    return true

func step(dt:float) -> String:
    if job.is_empty():
        return ""
    if not can_operate(actions.front().clip):
        return ""
    if actions.front().clip=="listen":
        if table.food<0:
            return ""
        elapsed=actions.front().duration
    else:
        elapsed+=dt
    var event := ""
    if elapsed>=actions.front().duration:
        var previous:Dictionary=actions.pop_front()
        elapsed-=previous.duration
        if previous.has("to"):
            ground=previous.to
        if previous.clip=="scrub":
            event="washed"
        if previous.clip=="wash_take" and wash_bowl<0:
            event="wash_pickup"
        if previous.clip=="wash_store" and wash_bowl>=0:
            event="wash_put"
        if previous.clip=="record":
            # Commit while still centred at the table, before sampling
            # even a fraction of the first step of the return walk.
            return "refill_recorded" if job=="refill" else "ordered"
        if previous.clip=="tableServe":
            if job=="deliver":
                return "served"
            event="cleared"
        if previous.clip=="stow":
            return "racked"
        if actions.is_empty():
            clip="counterServe"
            frame=TRANSFER-1
            heading=idle_heading
            flip=heading>8
            held=false
            at_pass=false
            at_table=false
            job=""
            return "home"
    if not can_operate(actions.front().clip):
        return event
    _sample()
    if clip=="wash_take" and frame<=13 and wash_bowl<0:
        return "wash_pickup"
    if clip=="wash_store" and frame>=14 and wash_bowl>=0:
        return "wash_put"
    if clip=="give" and table.state=="claimed":
        return "present"
    if clip=="give" and frame>=11 and table.state=="receiving":
        return "received"
    if clip=="record" and table.state=="refill_claimed":
        return "refill_taking"
    if clip=="record" and table.state=="reading":
        food=table.food
        return "taking"
    if clip=="unload" and frame>=14 and held:
        held=false
        return "drop_bowl"
    if clip=="stow" and frame>=SWITCH and has_tray:
        has_tray=false
        return "store_tray"
    if at_pass or at_table:
        var holding := frame<SWITCH
        if holding!=held:
            held=holding
            has_tray=holding
            return "take" if at_pass else ("lift" if held else "set")
    return event

