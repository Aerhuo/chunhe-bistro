extends SceneTree

func _init() -> void:
    call_deferred("_verify")

func _verify() -> void:
    var room=preload("res://dining_room.tscn").instantiate()
    root.add_child(room)
    room.set_process(false)
    var chef=room.kitchen
    var grid=room.grid
    # A blocked older request cannot veto a reachable one.
    var left:Dictionary=room.tables[0]
    var far:Dictionary=room.tables[3]
    left.state="called"
    far.state="called"
    far.time=10.0
    # The bridge and the parallel aisle are clear of the service lane.
    room.tables[2].walk=room.Plan.GATE
    assert(room._available("called").id==far.id)
    room.tables[2].walk=Vector2(room.Plan.GUEST_LANE,136)
    assert(room._available("called").id==far.id)
    room.tables[2].walk=Vector2(room.Plan.PASS.x,136)
    assert(room._available("called").id==left.id)
    left.state="order"
    left.food=0
    far.state="waiting_menu"
    room.on_bridge=-1
    # A ticket preempts optional prep. Leave the finished meal unclaimed.
    chef.enter("prep")
    room._kitchen(0.04)
    assert(chef.phase=="cook" and room.garnish==0)
    var dirty:int=grid.take(room.Slot.CLEAN)
    grid.store(room.Slot.USED,"dirty_bowl",dirty)
    room.residue[dirty]=1
    for i in 600:
        room._kitchen(0.04)
        if left.state=="ready":
            break
    assert(chef.phase=="to_bin" and room.pass_table==left.id)
    var meal:int=room.pass_bowl
    assert(meal>=0 and meal!=dirty and chef.dish==-1)
    for i in 300:
        room._kitchen(0.04)
        if chef.phase=="wash":
            break
    assert(chef.phase=="wash" and chef.dish==dirty and room.pass_bowl==meal)
    # Hold the cook on this frame and exercise the real pickup stroke.
    for i in 150:
        room._service(0.04)
        if room.carried_set>=0:
            break
    assert(room.carried_set==meal and room.pass_table==-1 and room.pass_bowl==-1)
    assert(chef.dish==dirty and chef.phase=="wash" and room.residue[dirty]==1)
    for i in 250:
        room._kitchen(0.04)
        if chef.phase=="idle":
            break
    assert(dirty in chef.clean and room.residue[dirty]==-1)
    grid.store(room.Slot.USED,"dirty_bowl",grid.take(room.Slot.CLEAN))
    chef.enter("prep")
    room._kitchen(0.04)
    assert(chef.phase=="fetch" and room.garnish==0)
    print("OK: blocked call skipped, prep interrupted, meal picked up during washing")
    room.free()
    quit()
