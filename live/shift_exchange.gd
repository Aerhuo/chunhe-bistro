extends RefCounted

# The clear end of the counter is a single lane. Use the recessed square
# behind the opening to pass without crossing the guest chair at (7,0).
const Grid=preload("res://counter_grid.gd")
const Service=preload("res://service.gd")
const ROUTES:=[
    [[0,1,-1],[5,6,-1],[6,6,-2],[8,6,-2],[11,6,1],[14,3,1]],
    [[0,3,1],[3,6,1],[5,6,1],[7,6,-1],[12,1,-1],[14,1,-1]]
]
var active:=false
var pending:=false
var finish_count:=0
var progress:=0.0
var points:=[Vector2.ZERO,Vector2.ZERO]
var headings:=[6,6]
var steps:=[0,0]

func clear_path(room) -> bool:
    for route in ROUTES:
        var cell:=Vector2i(route[0][1],route[0][2])
        for node in route:
            var end:=Vector2i(node[1],node[2])
            while cell!=end:
                cell+=(end-cell).sign()
                if not room.layout.FLOOR.has_point(cell) or room.layout.cells.has(cell):
                    return false
    return true

func begin(room) -> void:
    assert(room.kitchen.dish<0 and room.kitchen.tray<0 and room.work.owner<0)
    assert(not room.server.held and not room.server.has_tray and room.server.wash_bowl<0)
    assert(room.kitchen.ground==room.Chef.STOVE and room.server.ground==room.Plan.WAIT)
    active=true
    progress=0
    steps=[0,0]
    points=[room.kitchen.ground,room.server.ground]

func advance(room,dt:float) -> void:
    progress=minf(14,progress+dt*room.Plan.STAFF_SPEED/Grid.SIDE)
    for lane in 2:
        var route:Array=ROUTES[lane]
        for i in range(1,route.size()):
            var a:Array=route[i-1]
            var b:Array=route[i]
            if progress>b[0]:
                continue
            var start:=Grid.ground_center(Vector2i(a[1],a[2]))
            var end:=Grid.ground_center(Vector2i(b[1],b[2]))
            var next:=start.lerp(end,(progress-a[0])/(b[0]-a[0])).round()
            if start!=end:
                headings[lane]=Service.facing(end-start,4)
                steps[lane]=(steps[lane]+roundi(next.distance_to(points[lane])))%Service.STRIDE
            else:
                steps[lane]=0
            points[lane]=next
            break
    if progress>=14:
        var old:int=room.work.back
        room.work.back=room.work.front
        room.work.front=old
        active=false
        pending=false
        finish_count+=1
