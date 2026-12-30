extends SceneTree

func _init() -> void:
    call_deferred("_run")

func _run() -> void:
    var room=preload("res://dining_room.tscn").instantiate()
    root.add_child(room)
    room.set_process(false)
    assert(not room.sprites.has("tip0"))
    for t in room.tables:
        var path:Array=room.layout.exit_path(t.chair)
        var seat:Vector2=room.Grid.ground_center(t.chair)
        var end:Vector2=room.Plan.THRESHOLD
        assert(path.size()>2 and path.front()==seat and path.back()==end)
        var length:=0.0
        for i in range(1,path.size()):
            var step:Vector2=path[i]-path[i-1]
            assert(step.x*step.y==0 and step.y>=0)
            assert(absf(path[i].x-end.x)<=absf(path[i-1].x-end.x))
            if i<path.size()-1:
                assert(not room.layout.cells.has(room.Grid.cell(path[i])))
            length+=step.length()
        assert(length==absf(seat.x-end.x)+absf(seat.y-end.y))
        print("Seat ",t.id," length ",length," aligned exit ",path)
    var seen:={}
    var opposing:=false
    var cash:=0
    for i in range(25*300):
        var previous:Array=room.tables.map(func(t):return t.state)
        room._process(0.04)
        for t in room.tables:
            if previous[t.id]!="paid" and t.state=="paid":
                cash+=t.bill
            if t.state=="leave":
                seen[t.id]=true
                # The last floor row is still a transverse walkway.
                if t.walk.y>room.Plan.GATE.y:
                    assert(t.walk.x==room.Plan.BRIDGE_X)
            if t.state=="enter" and t.walk.y>room.Plan.THRESHOLD.y:
                for g in room.departures:
                    if absf(g.walk.y-t.walk.y)<1.5:
                        opposing=true
                        assert(absf(room._walker_point(t).x-room._walker_point(g).x)>=10)
        assert(cash==room.cash)
        for g in room.departures:
            assert(g.walk.x==room.Plan.BRIDGE_X)
    assert(seen.size()==4 and cash>0 and opposing)
    print("All exits seen, cash ",cash," opposing bridge traffic ",opposing)
    room.free()
    quit()
