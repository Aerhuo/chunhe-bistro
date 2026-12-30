extends RefCounted
# Axes follow the floorboards. Walking distances and furniture share ground units.
const Grid = preload("res://counter_grid.gd")
const PASS := Grid.HANDOFF+Vector2.RIGHT*Grid.SIDE*Grid.Slot.PASS
const DROP := Grid.HANDOFF+Vector2.RIGHT*Grid.SIDE*Grid.Slot.USED
const SHELF := Grid.HANDOFF+Vector2.RIGHT*Grid.SIDE*Grid.Slot.TRAYS
const TRAY_BASE := Grid.TRAYS
# Stand in the staff aisle when no jobs remain. The middle lane is for guests.
const WAIT := DROP
# The clear opening is between the posts at 130 and 183. Column 5
# runs down its centre. The last floor row is inset from the rail.
const DOOR := Vector2i(5,6)
const BRIDGE_X := Grid.FIRST.x+DOOR.x*Grid.SIDE
const BRIDGE_END := DOOR+Vector2i.DOWN*9
const BRIDGE := Vector2(BRIDGE_X,Grid.FIRST.y+Grid.SIDE*BRIDGE_END.y+4)
const GATE := Vector2(BRIDGE_X,Grid.FIRST.y+DOOR.y*Grid.SIDE-4)
const THRESHOLD := Vector2(BRIDGE_X,Grid.FIRST.y+(DOOR.y+1)*Grid.SIDE+8)
const CROSSING := Grid.FIRST+Vector2(6,3)*Grid.SIDE
const GUEST_LANE := Grid.FIRST.x+4*Grid.SIDE
const STAFF_SPEED := 56.0
const LOADED_SPEED := 48.0
const MENU := [
    {"item":"笋尖汤面","price":22,"cook":2.40},
    {"item":"茄汁蛋包饭","price":27,"cook":2.80},
    {"item":"小笼配茶","price":18,"cook":2.16}
]
const POND_BOUNDS := Rect2i(-1,-3,16,18)
const WATER := "water"
const DECK := "bridge"
const FLOOR := Rect2i(0,-2,8,9)
var rear_stock:={}
var rear_counters:Array[Vector2i]=[]
var tables := []
var cells := {}
var surfaces := []
var reserved := {}
var decor:=preload("res://map_decor.gd").new(FLOOR,cells,reserved)
var lanes:={}
var water_plants:={}
var dining:=preload("res://dining_layout.gd").new(FLOOR,cells,reserved)

static func terrain(tile:Vector2i) -> String:
    if FLOOR.has_point(tile):
        return "floor"
    if tile.x==DOOR.x and tile.y>DOOR.y and tile.y<=BRIDGE_END.y:
        return DECK
    return WATER if POND_BOUNDS.has_point(tile) else "bank"

func add_water_plant(tile:Vector2i,kind:String) -> bool:
    if terrain(tile)!=WATER or water_plants.has(tile) or kind not in ["lily","lotus","reeds"]:
        return false
    var p:=screen(tile)
    if not Rect2(-15,-15,542,366).has_point(p):
        return false
    water_plants[tile]=kind
    return true

static func screen(tile:Vector2i) -> Vector2:
    return project(Grid.ground_center(tile))

static func screen_cell(point:Vector2) -> Vector2i:
    var d:=point-Vector2(256,80)
    return Grid.cell(Vector2(d.y+d.x*0.5,d.y-d.x*0.5))

static func service_corner(a:Vector2,b:Vector2) -> Vector2:
    if b.y<=PASS.y or a.y>b.y:
        return Vector2(a.x,b.y)
    return Vector2(b.x,a.y)

func _protect(a:Vector2,b:Vector2) -> void:
    var start:=Grid.cell(a)
    var finish:=Grid.cell(b)
    assert(start.x==finish.x or start.y==finish.y)
    var step:=(finish-start).sign()
    var p:=start
    while true:
        if FLOOR.has_point(p) and not cells.has(p):
            lanes[p]=true
            reserved[p]=true
        if p==finish:
            break
        p+=step

func _protect_routes() -> void:
    # Keep the exact approach, service bends and door clear, including
    # walks that chain straight from one order to the next.
    var docks:=[PASS,DROP,SHELF]
    _protect(Grid.HANDOFF,DROP)
    for t in tables:
        docks.append(Grid.ground_center(t.service))
        for i in range(1,t.aisle.size()):
            _protect(t.aisle[i-1],t.aisle[i])
        var path:=exit_path(t.chair)
        for i in range(1,path.size()):
            _protect(path[i-1],path[i])
    for a in docks:
        for b in docks:
            var corner:=service_corner(a,b)
            _protect(a,corner)
            _protect(corner,b)

func free_cell(tile:Vector2i) -> bool:
    return FLOOR.has_point(tile) and not cells.has(tile) and not reserved.has(tile)

# A socket on the worktop never reserves a neighbouring floor cell.
# A reserved aisle is walkable, but furniture on it blocks interaction.
func pass_access(target:Vector2i,stand:Vector2) -> bool:
    var tile:=Grid.cell(stand)
    return FLOOR.has_point(tile) and not cells.has(tile) and Grid.can_use(stand,target)

func _occupy(tile:Vector2i, kind:String) -> void:
    if not free_cell(tile):
        push_error("Cannot place %s at %s" % [kind,tile])
        return
    cells[tile]=kind

func _reserve(tile:Vector2i) -> void:
    assert(free_cell(tile))
    reserved[tile]=true

static func project(p:Vector2) -> Vector2:
    return Vector2(256 + roundf(p.x-p.y),80 + floorf((p.x+p.y)*0.5))

func _init(walkthrough:=false):
    for v in range(FLOOR.position.y,FLOOR.end.y):
        for u in range(FLOOR.position.x,FLOOR.end.x):
            var tile:=Vector2i(u,v)
            surfaces.append({"cell":tile,"pos":project(Grid.ground_center(tile)),"key":"ground_%d_%d" % [u,v]})
    for u in Grid.TYPES.size():
        var rear:=Vector2i(u,-2)
        _occupy(rear,"storage")
        rear_counters.append(rear)
        _occupy(Vector2i(u,0),"counter")
        _reserve(Vector2i(u,-1))
        if u>=Grid.Slot.USED:
            _reserve(Vector2i(u,1))
    rear_stock[rear_counters.front()]="stock0"
    rear_stock[rear_counters.back()]="stock1"
    # A group owns its furniture. Every top gets its own order and dish slot.
    _furnish([Vector2i(2,6 if walkthrough else 5)],[Vector2i.LEFT],[Vector2i.UP],
        [[Vector2i(4,6),Vector2i(4,3),Vector2i(1,3)]],0)
    _furnish([Vector2i(7,1)],[Vector2i.UP],[Vector2i.LEFT],
        [[Vector2i(4,6),Vector2i(4,2),Vector2i(6,2),Vector2i(6,0)]],1)
    _furnish([Vector2i(6,4),Vector2i(6,5)],[Vector2i.UP,Vector2i.RIGHT],[Vector2i.LEFT,Vector2i.LEFT],
        [[Vector2i(4,6),Vector2i(4,3)],[Vector2i(7,6)]],2)
    if not walkthrough:
        _protect_routes()
    decor.furnish()
    for tile in [Vector2i(0,8),Vector2i(3,11),Vector2i(9,-1),Vector2i(11,2),Vector2i(0,12),Vector2i(7,12),Vector2i(13,6),Vector2i(14,-1)]:
        add_water_plant(tile,"lotus")
    for tile in [Vector2i(-1,7),Vector2i(9,-2),Vector2i(12,2),Vector2i(-1,10),Vector2i(-1,12),Vector2i(11,-3)]:
        add_water_plant(tile,"reeds")
    for tile in [Vector2i(11,5),Vector2i(3,10),Vector2i(12,3),Vector2i(0,11),Vector2i(1,13),Vector2i(7,11),Vector2i(14,5)]:
        add_water_plant(tile,"lily")

# Preview a different furnishing without changing the room or its actors.
func decorate_variant() -> void:
    var ok:=[
        decor.remove("left"),
        decor.place("window","sideboard",Vector2i(0,2)),
        decor.place("fruit","orange",Vector2i(0,5)),
        decor.place("basket","planter",Vector2i(7,3)),
        decor.place("right","bamboo",Vector2i(7,-2)),
        decor.set_top("window",0,""),decor.set_top("window",1,""),
        decor.set_top("window",2,""),decor.set_top("window",0,"sideboardDishes"),
        decor.set_top("window",1,"flowers"),decor.set_top("window",2,"cat"),
        decor.mount("table","lamp",Vector2i(0,3),"window",3),
        add_water_plant(Vector2i(1,9),"lotus"),add_water_plant(Vector2i(10,1),"lily")]
    if false in ok:
        push_error("Preview placement failed")

# Find the shortest cardinal route from a chair to the door, without
# retracing the arrival queue. Prefer continuing down a clear aisle.
func exit_path(chair:Vector2i) -> Array[Vector2]:
    var frontier:Array[Vector2i]=[chair]
    var parent:={chair:chair}
    var i:=0
    while i<frontier.size() and not parent.has(DOOR):
        var current:=frontier[i]
        i+=1
        for step:Vector2i in [Vector2i.DOWN,Vector2i.LEFT,Vector2i.RIGHT,Vector2i.UP]:
            var tile:=current+step
            # Service docks are walkable. Only furniture and out-of-bounds
            # tiles block a route. The scheduler arbitrates occupied docks.
            if tile.y<0 or not FLOOR.has_point(tile) or cells.has(tile) or parent.has(tile):
                continue
            parent[tile]=current
            frontier.append(tile)
    var path:Array[Vector2]=[]
    if not parent.has(DOOR):
        return path
    var tile:=DOOR
    while true:
        var p:=Grid.ground_center(tile)
        if tile.y==DOOR.y:
            p.y=GATE.y
        path.push_front(p)
        if tile==chair:
            break
        tile=parent[tile]
    path.append(THRESHOLD)
    return path

func _furnish(desks:Array, sides:Array, docks:Array, approaches:Array, fabric:int) -> void:
    var chairs:=[]
    var service_cells:=[]
    for i in desks.size():
        chairs.append(desks[i]+sides[i])
        service_cells.append(desks[i]+docks[i])
    var group:=dining.place(desks,chairs,service_cells)
    assert(not group.is_empty())
    if group.is_empty():
        return
    for i in desks.size():
        var part:=""
        if desks.size()==2:
            var link:Vector2i=desks[1-i]-desks[i]
            part=("U" if link.x else "V")+("0" if link.x+link.y>0 else "1")
        var target:Vector2i=desks[i]
        var chair:Vector2i=chairs[i]
        var service:Vector2i=service_cells[i]
        var mirror:bool=docks[i]==Vector2i.UP
        var back:bool=sides[i] in [Vector2i.DOWN,Vector2i.RIGHT]
        var face_right:bool=sides[i] in [Vector2i.LEFT,Vector2i.DOWN]
        var origin:=Grid.ground_center(target)
        var center:=project(origin)
        var seat:=project(Grid.ground_center(chair))+Vector2(6 if face_right else -6,-2 if back else 2)
        var aisle:=[BRIDGE,THRESHOLD,GATE]
        for point:Vector2i in approaches[i]:
            var p:=Grid.ground_center(point)
            if point.y==DOOR.y:
                p.y=GATE.y
            aisle.append(p)
        aisle.append(Grid.ground_center(chair))
        tables.append({"id":tables.size(),"group":group.id,"part":part,"fabric":fabric,
            "cell":target,"origin":origin,"pos":center,"mirror":mirror,"back":back,
            "seat_flip":not face_right if back else face_right,"chair":chair,"service":service,
            "seat":seat,"plate":center+Vector2.UP*Grid.TABLE_HEIGHT,"aisle":aisle,"path":[],
            "route":[PASS,Grid.ground_center(service)]})
