extends RefCounted
# All positions are ground cells. Only the sprite anchor can depend on height.
const Grid = preload("res://counter_grid.gd")
const FLOOR_ITEMS := {"bamboo":1,"orange":1,"planter":1,"sideboard":3}
const TOP_ITEMS := ["cat","flowers","sideboardDishes"]
const WALL_ITEMS := {"spiceRack":5,"bell":1,"lamp":1}
const HEIGHT := 22
const FRONTS := [Vector2i.RIGHT,Vector2i.DOWN,Vector2i.LEFT,Vector2i.UP]
# Either centred or flush with the back edge of the owning tiles.
const INSET := (Grid.SIDE-20)*0.5
var objects := {}
var mounts := {}
var _floor:Rect2i
var _cells:Dictionary
var _reserved:Dictionary
var _owners := {}
var _hooks := {}

func _init(bounds:Rect2i, cells:Dictionary, reserved:Dictionary) -> void:
    _floor=bounds
    _cells=cells
    _reserved=reserved

# Try a whole footprint before releasing the original one. The three slots
# belong to the cabinet, so moving it cannot leave a floating vase behind.
func place(id:String,kind:String,tile:Vector2i,heading:int=-1,flush_back:Variant=null) -> bool:
    if id.is_empty() or not FLOOR_ITEMS.has(kind) or mounts.has(id):
        return false
    var existing:Dictionary=objects.get(id,{})
    if not existing.is_empty() and existing.kind!=kind:
        return false
    if heading==-1:
        heading=existing.get("heading",0)
    if heading<0 or heading>=FRONTS.size():
        return false
    if flush_back==null:
        flush_back=existing.get("flush_back",false)
    if not flush_back is bool or (kind!="sideboard" and (heading!=0 or flush_back)):
        return false
    var axis:Vector2i=FRONTS[(heading+1)%4]
    var footprint:Array[Vector2i]=[]
    for i in FLOOR_ITEMS[kind]:
        var p:Vector2i=tile+axis*i
        if not _floor.has_point(p) or _reserved.has(p):
            return false
        if _cells.has(p) and _owners.get(p)!=id:
            return false
        footprint.append(p)
    var slots:Dictionary=existing.get("slots",{})
    remove(id)
    for p in footprint:
        _cells[p]="sideboard" if kind=="sideboard" else "plant"
        _owners[p]=id
    objects[id]={"kind":kind,"tile":tile,"footprint":footprint,"slots":slots,
        "heading":heading,"flush_back":flush_back}
    return true

# Rotate around the centre of the middle tile. Slot indices belong to
# the cabinet, so a half-turn reverses their order on the floor.
func set_cabinet(id:String,center:Vector2i,heading:int,flush_back:=false) -> bool:
    if heading<0 or heading>=FRONTS.size():
        return false
    return place(id,"sideboard",center-FRONTS[(heading+1)%4],heading,flush_back)

func rotate_cabinet(id:String,quarter_turns:int) -> bool:
    var obj:Dictionary=objects.get(id,{})
    if obj.get("kind")!="sideboard":
        return false
    return set_cabinet(id,obj.footprint[1],posmod(obj.heading+quarter_turns,4),obj.flush_back)

static func base(obj:Dictionary,index:int) -> Vector2:
    var p:=Grid.ground_center(obj.footprint[index])
    if obj.flush_back:
        p-=Vector2(FRONTS[obj.heading])*INSET
    return p

func set_top(id:String,slot:int,kind:String) -> bool:
    var obj:Dictionary=objects.get(id,{})
    if obj.get("kind")!="sideboard" or slot<0 or slot>=obj.footprint.size():
        return false
    if kind=="":
        return obj.slots.erase(slot)
    if kind not in TOP_ITEMS or obj.slots.has(slot):
        return false
    obj.slots[slot]=kind
    return true

# Separate sockets for a wall fixture and a hanging light on the same beam.
func mount(id:String,kind:String,tile:Vector2i,edge:String,phase:=0) -> bool:
    if id.is_empty() or objects.has(id) or not WALL_ITEMS.has(kind):
        return false
    if edge not in ["rear","window"] or (kind!="lamp" and edge!="rear"):
        return false
    var sockets:=[]
    for i in WALL_ITEMS[kind]:
        var p:Vector2i=tile+(Vector2i.RIGHT if edge=="rear" else Vector2i.DOWN)*i
        if not _floor.has_point(p) or (p.y!=_floor.position.y if edge=="rear" else p.x!=_floor.position.x):
            return false
        var key:=[edge,p,kind=="lamp"]
        if _hooks.has(key) and _hooks[key]!=id:
            return false
        sockets.append(key)
    remove(id)
    for key in sockets:
        _hooks[key]=id
    mounts[id]={"kind":kind,"tile":tile,"edge":edge,"sockets":sockets,"phase":phase}
    return true

func remove(id:String) -> bool:
    if objects.has(id):
        for p in objects[id].footprint:
            _owners.erase(p)
            _cells.erase(p)
        return objects.erase(id)
    if mounts.has(id):
        for socket in mounts[id].sockets:
            _hooks.erase(socket)
        return mounts.erase(id)
    return false

func furnish() -> void:
    var placed:=[
        set_cabinet("window",Vector2i(0,3),0,true),
        set_top("window",0,"flowers"), set_top("window",1,"cat"), set_top("window",2,"sideboardDishes"),
        place("left","bamboo",Vector2i(0,5)), place("fruit","orange",Vector2i(0,6)),
        place("right","bamboo",Vector2i(7,-1)),
        mount("spices","spiceRack",Vector2i(0,-2),"rear"),
        mount("order","bell",Vector2i(5,-2),"rear"),
        mount("kitchen","lamp",Vector2i(0,0),"window"),
        mount("table","lamp",Vector2i(0,4),"window",3),
        mount("door","lamp",Vector2i(7,-2),"rear",6),
        mount("corner","lamp",Vector2i(0,6),"window",9)]
    if false in placed:
        push_error("Invalid default decoration footprint or wall mount")
