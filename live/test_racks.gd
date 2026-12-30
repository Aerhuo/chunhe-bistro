extends SceneTree
func _init():
    call_deferred("_verify")

func _verify() -> void:
    var room=preload("res://dining_room.tscn").instantiate()
    root.add_child(room)
    room.set_process(false)
    assert(room.kitchen.clean.size()==4 and room.kitchen.used.size()==3)
    var g=room.grid
    # Extra used bowls ensure the return stack stays loaded while the
    # cook washes during menu delivery, reading and the first call.
    const STOCK := 13
    for id in range(8,STOCK):
        room.residue.append(id%3)
        g.store(g.Slot.USED,"dirty_bowl",id)
    var before=room.dish_locations()
    var prev_trays=room.tray_locations()
    var rings:=0
    var last_phase:=""
    var up:={}
    var down:={}
    for i in 18000:
        room._process(0.04)
        var phase:String=room.kitchen.phase
        if last_phase=="place" and phase in ["return","to_bin"]:
            rings+=1
        assert(room.bell_count==rings)
        last_phase=phase
        var now=room.dish_locations()
        var trays=room.tray_locations()
        assert(now.size()==STOCK and trays.size()==6)
        for id in STOCK:
            assert(now.has(id))
        for id in 6:
            assert(trays.has(id))
        for slot in g.RACKS:
            var rack:Array=g.contents[slot]
            var prev:Dictionary=prev_trays if slot==g.Slot.TRAYS else before
            var loc:Dictionary=trays if slot==g.Slot.TRAYS else now
            for id in rack:
                var p:Vector2=loc[id]
                assert(p.y>=g.surface(slot,2).y)
                var dy:float=p.y-prev[id].y
                if dy>0:
                    down[slot]=true
                if dy<0:
                    up[slot]=true
                assert(absf(dy)<=1.0,str([i,phase,room.server.clip,slot,id,prev[id],p]))
            if g.stroke(slot):
                assert(rack.size()>=3)
        before=now
        prev_trays=trays
    print("High stock: ",rings," alerts, down ",down," up ",up," cash ",room.cash)
    assert(rings>=6 and down.size()==3 and up.size()==3)
    room.free()
    quit(0)
