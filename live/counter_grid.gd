extends RefCounted
# One fixture per square. Only its own contents can stack inside it.
enum Slot { SINK, STOVE, CLEAN, USED, TRAYS, PASS }
const SIDE := 26
const FIRST := Vector2(28,58)
const HEIGHT := 18
const TABLE_HEIGHT := 22
const ORIGIN := Vector2(256+FIRST.x-FIRST.y,80+(FIRST.x+FIRST.y)/2-HEIGHT)
const STEP := Vector2(SIDE,SIDE/2)
const TYPES := ["sink","stove","clean_bowl","dirty_bowl","tray","meal"]
const LIMITS := [1,1,12,12,12,1]
const OPENING_SETS := 6
const VISIBLE := 3
const RACKS := [Slot.CLEAN, Slot.USED, Slot.TRAYS]
# Positive travel lowers the stack into the cabinet. The rim never moves.
var travel := [0.0,0.0,0.0,0.0,0.0,0.0]

static func layer(index:int) -> int:
    return clampi(index,0,VISIBLE-1)

func stroke(slot:int) -> int:
    return roundi(travel[slot]*RISE[slot])

func tick(dt:float) -> void:
    for slot in RACKS:
        travel[slot]=move_toward(travel[slot],0.0,dt/0.24)

func press(slot:int,progress:float) -> void:
    if contents[slot].size()>=VISIBLE:
        travel[slot]=clampf(progress,0.0,1.0)

func stored_point(slot:int,index:int) -> Vector2:
    # Inventory retains every ID, including items below the opening.
    var hidden:=maxi(0,contents[slot].size()-VISIBLE)
    return surface(slot)+Vector2.DOWN*((hidden-index)*RISE[slot]+stroke(slot))

const RISE := [0,0,4,4,3,0]
const REST := Vector2.UP*2
const CLEAN := ORIGIN + STEP*Slot.CLEAN + REST
const USED := ORIGIN + STEP*Slot.USED + REST
const TRAYS := ORIGIN + STEP*Slot.TRAYS + REST
const PASS := ORIGIN + STEP*Slot.PASS
const STOVE := ORIGIN + STEP*Slot.STOVE
# Put the whole shoe in the aisle. At its centre the soles have half a
# tile of clearance from the cabinet face, including on approach.
const HANDOFF := FIRST + Vector2(0,SIDE)
const AISLE_CLEARANCE := SIDE * 0.5
# Ground coordinates only. Rendering anchors (feet, hands, dish rims)
# have no authority over where an NPC may interact.
static func ground_center(tile:Vector2i) -> Vector2:
    return FIRST + Vector2(tile)*SIDE

static func cell(ground:Vector2) -> Vector2i:
    return Vector2i(((ground-FIRST)/SIDE+Vector2(0.5,0.5)).floor())

static func adjacent(actor:Vector2i,target:Vector2i) -> bool:
    var delta:Vector2i=(actor-target).abs()
    return delta.x+delta.y==1

static func can_use(ground:Vector2,target:Vector2i) -> bool:
    var source:=cell(ground)
    return adjacent(source,target) and ground==ground_center(source)

static func can_use_slot(ground:Vector2,slot:int) -> bool:
    return slot>=0 and slot<TYPES.size() and can_use(ground,Vector2i(slot,0))

var contents := [[],[],[],[],[],[]]

# Counter rows project from the same occupied cells as the floor plan.
static func worktop(tile:Vector2i) -> Vector2:
    return ORIGIN+STEP*tile.x+Vector2(-SIDE,SIDE/2)*tile.y

static func center(slot:int) -> Vector2:
    return worktop(Vector2i(slot,0))

static func surface(slot:int,index:=0) -> Vector2:
    assert(index>=0 and index<LIMITS[slot])
    var foot := REST if slot in [Slot.CLEAN,Slot.USED,Slot.TRAYS] else Vector2.ZERO
    return center(slot)+foot+Vector2.UP*RISE[slot]*layer(index)

func accepts(slot:int,kind:String) -> bool:
    return slot>=0 and slot<TYPES.size() and TYPES[slot]==kind and contents[slot].size()<LIMITS[slot]

func put(slot:int,kind:String,item:int) -> bool:
    if not accepts(slot,kind) or item<0 or item in contents[slot]:
        return false
    travel[slot]=0.0
    contents[slot].append(item)
    return true

func store(slot:int,kind:String,item:int) -> void:
    var ok:=put(slot,kind,item)
    if not ok:
        push_error("Illegal cabinet placement: %s at %s" % [kind,slot])
    assert(ok)

func take(slot:int) -> int:
    assert(not contents[slot].is_empty())
    travel[slot]=1.0 if contents[slot].size()>VISIBLE else 0.0
    return contents[slot].pop_back()

func _init():
    store(Slot.SINK,"sink",0)
    store(Slot.STOVE,"stove",0)
    for slot in [Slot.CLEAN,Slot.TRAYS]:
        assert(OPENING_SETS<=LIMITS[slot])
        for id in OPENING_SETS:
            store(slot,TYPES[slot],id)
