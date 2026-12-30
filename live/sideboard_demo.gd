extends "res://restaurant.gd"
# Four inspection setups. The standard room owns the clock, movement cels,
# kitchen, service, depth sort and drawing. Only guest routing is isolated.
const CENTRES := [Vector2i(1,3),Vector2i(3,3),Vector2i(4,4),Vector2i(2,4)]
var view:=0
var circuit:Array[Vector2i]=[]
var next_cell:=0
var laps:=0

func _init() -> void:
    layout=Plan.new(true)
    tables=layout.tables
    for option in OS.get_cmdline_args():
        if option.begins_with("--cabinet="):
            view=clampi(option.trim_prefix("--cabinet=").to_int(),0,3)

func _ready() -> void:
    super._ready()
    var decor=layout.decor
    decor.remove("left")
    decor.remove("table")
    if not decor.set_cabinet("window",CENTRES[view],view,view==0):
        push_error("Cabinet placement failed")
        return
    if view in [1,2]:
        decor.place("basket","planter",Vector2i(0,2))
    var obj:Dictionary=decor.objects.window
    var n:Vector2i=decor.FRONTS[view]
    var along:Vector2i=decor.FRONTS[(view+1)%4]
    var start:Vector2i=CENTRES[view]-2*along-n
    var p:=start
    for leg:Vector2i in [4*along,2*n,-4*along,-2*n]:
        for i in absi(leg.x+leg.y):
            if not layout.FLOOR.has_point(p) or layout.cells.has(p):
                push_error("Obstructed inspection path at "+str(p))
                return
            circuit.append(p)
            layout.reserved[p]=true
            p+=leg.sign()
    assert(p==start and circuit.size()==12)
    # The right table places an order while a second diner eats at the
    # low table. No unrelated arrival crosses the inspection loop.
    on_bridge=-1
    for i in [2,3]:
        tables[i].seated=false
        _state(tables[i],"vacant")
    # A prepared meal belongs to this inspection scene only. The kitchen
    # and tray dispensers open with their normal stock.
    tables[0].dish_id=residue.size()
    residue.append(-1)
    tables[0].tray_id=trays.size()
    tables[0].portion=2
    # Only the right table has an active service aisle in this fixture.
    # Choose a single serving at the left table so no refill is dispatched.
    tables[0].food=0
    _state(tables[0],"eat")
    _state(tables[1],"waiting_menu")
    departures.append({"kind":3,"walk":Grid.ground_center(circuit[0]),"direction":Vector2(along),
        "distance":0,"state":"inspect","stopped":false})
    next_cell=1
    print("Cabinet ",view," segments ",obj.footprint," route ",circuit)

func _seat_next() -> void:
    pass

func _advance_walkers(delta:float) -> void:
    if circuit.size()!=12:
        return
    var g:Dictionary=departures[0]
    var remaining:float=WALK_SPEED[g.kind%3]*delta
    while remaining>0.00001:
        var target:=Grid.ground_center(circuit[next_cell])
        var step:Vector2=target-g.walk
        g.direction=step.normalized()
        var travel:=minf(remaining,step.length())
        _move_guest(g,g.walk.move_toward(target,travel))
        remaining-=travel
        if g.walk==target:
            if next_cell==0:
                laps+=1
            next_cell=(next_cell+1)%circuit.size()
