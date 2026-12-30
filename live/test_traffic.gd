extends SceneTree

const Room=preload("res://dining_room.tscn")

func _init() -> void:
    call_deferred("_verify")

func _verify() -> void:
    var loaded_seen:=false
    for fps in [25,30,60]:
        var room=Room.instantiate()
        root.add_child(room)
        room.set_process(false)
        var s=room.server
        var stationary_steps:=0
        var longest:=0
        var previous:=Vector2.INF
        var first_sit:=-1.0
        var peak:=0
        var carrying:=-1
        var opposing:=-1
        var last:={}
        for i in 720*fps:
            room._process(1.0/fps)
            stationary_steps=stationary_steps+1 if s.walking and previous==s.pos else 0
            longest=maxi(longest,stationary_steps)
            previous=s.pos
            var walkers:int=room.departures.size()
            for g in room.tables:
                if g.id==2 and g.trip==0 and first_sit<0 and g.state=="sit":
                    first_sit=room.sim_time
                if g.state not in ["enter","leave"]:
                    last.erase(g.id)
                    continue
                walkers+=1
                var tile:Vector2i=room.Grid.cell(g.walk)
                assert(tile==g.chair or not room.layout.cells.has(tile))
                assert(not g.stopped and last.get(g.id,Vector2.INF)!=g.walk)
                last[g.id]=g.walk
                if carrying<0 and s.walking and s.held and g.walk.distance_to(s.ground)<10:
                    carrying=i
                    print("Loaded crossing ",i," ",s.job)
                if opposing<0 and g.state=="enter":
                    for other in room.departures:
                        if absf(other.walk.y-g.walk.y)<1.5:
                            opposing=i
                            print("Opposing bridge crossing ",i)
                            break
            peak=maxi(peak,walkers)
        print("FPS ",fps," peak ",peak," orders ",room.table_orders," first sit ",first_sit," longest held step ",float(longest)/fps)
        loaded_seen=loaded_seen or carrying>=0
        assert(longest<=ceilf(0.12*fps) and peak>=2 and opposing>=0)
        assert(room.table_orders>=18 and first_sit>0 and first_sit<17)
        room.free()
    assert(loaded_seen)
    print("Traffic checks passed")
    quit()
