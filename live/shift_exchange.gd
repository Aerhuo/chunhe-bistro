extends RefCounted

# Both employees follow the same walkable tiles in opposite directions.
# A shared transit tile is allowed. A counter or chair still blocks the route.
const Grid=preload("res://counter_grid.gd")
const Service=preload("res://service.gd")
const CORNER=Vector2i(Grid.Slot.PASS+1,-1)
const PASS_OFFSET:=7.0
var active:=false
var pending:=false
var finish_count:=0
var progress:=0.0
var points:=[Vector2.ZERO,Vector2.ZERO]
var headings:=[6,6]
var steps:=[-1,-1]
var route:Array[Vector2i]=[]

func clear_path(room) -> bool:
    route.clear()
    var cell:=Grid.cell(room.Chef.STOVE)
    route.append(cell)
    for end in [CORNER,CORNER+Vector2i.DOWN*2,Grid.cell(room.Plan.WAIT)]:
        assert(cell.x==end.x or cell.y==end.y)
        while cell!=end:
            cell+=(end-cell).sign()
            route.append(cell)
    for tile in route:
        if not room.layout.FLOOR.has_point(tile) or room.layout.cells.has(tile):
            return false
    return true

func begin(room) -> void:
    assert(room.kitchen.dish<0 and room.kitchen.tray<0 and room.work.owner<0)
    assert(not room.server.held and not room.server.has_tray and room.server.wash_bowl<0)
    assert(room.kitchen.ground==room.Chef.STOVE and room.server.ground==room.Plan.WAIT)
    assert(route.size()>1)
    active=true
    progress=0
    steps=[-1,-1]
    points=[room.kitchen.ground,room.server.ground]

func advance(room,dt:float) -> void:
    var length:=route.size()-1
    progress=minf(length,progress+dt*room.Plan.STAFF_SPEED/Grid.SIDE)
    var index:=mini(floori(progress),length-1)
    # Spread the silhouettes slightly within the aisle as they pass. The
    # offset has zero projected depth, so it cannot change the drawing order.
    var offset:=PASS_OFFSET*(1.0-smoothstep(0.0,2.0,absf(progress-length*0.5)))
    for lane in 2:
        var sign_dir:=1 if lane==0 else -1
        var i:=index if lane==0 else length-index
        var start:=Grid.ground_center(route[i])
        var end:=Grid.ground_center(route[i+sign_dir])
        headings[lane]=Service.facing(end-start,4)
        var point:=start.lerp(end,progress-index)+Vector2(-offset,offset)*sign_dir
        points[lane]=point.round()
        steps[lane]=(roundi(progress*Grid.SIDE)+6)%Service.STRIDE
    if progress>=length:
        var old:int=room.work.back
        room.work.back=room.work.front
        room.work.front=old
        active=false
        pending=false
        finish_count+=1
