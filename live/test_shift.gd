extends SceneTree

func _init() -> void:
    call_deferred("_verify")

# Contact frames must survive relocation to another pair of tiles unchanged.
func _contact(room,key:String,source:Vector2,target:Vector2,flip:=false) -> void:
    var p:Array=room.sprites[key].grip
    var offset:=Vector2(-p[0] if flip else p[0],p[1])
    assert(room.Plan.project(source)+offset==target,key)
    var delta:Vector2=Vector2(-3,2)*room.Grid.SIDE
    var shift:Vector2=room.Plan.project(delta)-room.Plan.project(Vector2.ZERO)
    assert(room.Plan.project(source+delta)+offset==target+shift,key)

func _verify() -> void:
    var room = preload("res://dining_room.tscn").instantiate()
    root.add_child(room)
    room.set_process(false)
    room.record_events=true
    for count in [4,8,16]:
        for i in range(16):
            var theta := i*TAU/16
            var tangent := Vector2(sin(theta)-cos(theta),-sin(theta)-cos(theta))
            var h:int=room.server.facing(tangent,count)
            var a := mini(h,16-h)
            assert((h%4==2 if count==4 else h%2==0 if count==8 else h==i))
            for t in range(-1,20):
                assert(room.sprites.has("s0_walk%d_%d" % [a,t]))
                assert(room.sprites["s0_carry%d_%d" % [a,t]].has("grip"))
    var layout=room.layout
    # Synthetic occupancy is isolated from the playable room. Only a
    # cardinal neighbour can operate the pass, even in a packed island.
    var cell:=Vector2i(room.Grid.Slot.PASS,0)
    var blocked=room.Plan.new()
    var cardinal:=[Vector2i.UP,Vector2i.RIGHT,Vector2i.DOWN,Vector2i.LEFT]
    assert(room.can_handoff())
    for side in cardinal:
        blocked.cells[cell+side]="counter"
    for side in cardinal:
        assert(not blocked.pass_access(cell,room.Grid.ground_center(cell+side)))
    for side in cardinal:
        blocked.cells.erase(cell+side)
        for other in cardinal:
            assert(blocked.pass_access(cell,room.Grid.ground_center(cell+other))==(other==side))
        assert(not blocked.pass_access(cell,room.Grid.ground_center(cell+Vector2i(1,1))))
        blocked.cells[cell+side]="counter"
    room.layout=blocked
    assert(not room.can_handoff())
    blocked.cells.erase(cell+Vector2i.DOWN)
    assert(room._pass_open(room.Plan.PASS) and not room.can_handoff())
    room.layout=layout
    assert(layout.surfaces.size()==layout.FLOOR.get_area())
    assert(layout.rear_counters.size()==room.Grid.TYPES.size())
    for rear in layout.rear_counters:
        assert(layout.cells[rear]=="storage" and layout.cells[rear+2*Vector2i.DOWN]=="counter")
        assert(layout.reserved.has(rear+Vector2i.DOWN) and not layout.cells.has(rear+Vector2i.DOWN))
        assert(room.Grid.worktop(rear)==room.Plan.project(room.Grid.ground_center(rear))+Vector2.UP*room.Grid.HEIGHT)
    var seen:={}
    for tile in layout.surfaces:
        assert(room.sprites.has(tile.key) and not seen.has(tile.cell))
        assert(room.Grid.cell(room.Grid.ground_center(tile.cell))==tile.cell)
        assert(tile.pos==room.Plan.project(room.Grid.ground_center(tile.cell)))
        seen[tile.cell]=true
    assert(not layout.free_cell(Vector2i(8,1)))
    for t in room.tables:
        assert(layout.cells[t.cell]=="table" and layout.cells[t.chair]=="chair")
        assert(layout.reserved.has(t.service) and not layout.cells.has(t.service))
        assert(not layout.free_cell(t.service) and not layout.free_cell(t.cell))
        assert(t.origin==room.Grid.ground_center(t.cell))
        assert(t.plate==t.pos+Vector2.UP*room.Grid.TABLE_HEIGHT)
        var chairs:=0
        for dir in cardinal:
            if layout.cells.get(t.cell+dir)=="chair":
                chairs+=1
        assert(chairs==1 and room.Grid.adjacent(t.chair,t.cell))
        # Exercise every authored chair sample in both directions, independent of FPS.
        var seat_probe:Dictionary=t.duplicate()
        for state in ["sit","rise"]:
            seat_probe.state=state
            var previous:int=-3
            for frame in room.SEAT_FRAMES:
                seat_probe.time=(frame+0.5)*room.SIT_TIME/room.SEAT_FRAMES
                var tick:int=frame if state=="sit" else room.SEAT_FRAMES-1-frame
                assert(room._seat_tick(seat_probe)==tick)
                var offset:int=room._chair_offset(seat_probe)
                var origin:Vector2=room.Grid.ground_center(t.chair)
                assert(room.Grid.cell(origin+Vector2(t.cell-t.chair)*offset)==t.chair)
                if frame>0:
                    assert(abs(offset-previous)<=2)
                    assert(offset>=previous if state=="sit" else offset<=previous)
                previous=offset
                if tick<room.PULL_FRAMES:
                    assert(room._seat_anchor(seat_probe)==room.Plan.project(origin)+room._stance_offset(t))
                else:
                    assert(offset==6)
                if tick==0:
                    assert(offset==-3)
                    seat_probe.walk=origin
                    assert(room._seat_anchor(seat_probe)==room._walker_point(seat_probe))
                if tick==room.SEAT_FRAMES-1:
                    assert(offset==6 and room._seat_anchor(seat_probe)==t.seat)
        _contact(room,"s0_tableServe_11",t.route.back(),t.plate,t.mirror)
    assert(layout.tables[2].group==layout.tables[3].group and layout.tables[2].chair!=layout.tables[3].chair)
    _contact(room,"s0_counterServe_11",room.Plan.PASS,room.Grid.PASS)
    _contact(room,"chef4_pass_5",room.Chef.WINDOW,room.Grid.PASS)
    _contact(room,"chef4_dip_7",room.Chef.BASIN,room.Grid.ORIGIN)
    _contact(room,"chef_dip_7",room.Chef.BASIN,room.Grid.ORIGIN)
    for level in 3:
        _contact(room,"chef4_stack%d_0"%level,room.Chef.STACK,room.kitchen.stack_point(level))
        _contact(room,"chef4_replace%d_7"%level,room.Chef.STACK,room.kitchen.stack_point(level))
        _contact(room,"chef4_stack%d_0"%level,room.Chef.BIN,room.kitchen.used_point(level))
        _contact(room,"chef4_reach%d_7"%level,room.Chef.BIN,room.kitchen.used_point(level))
        _contact(room,"chef4_reach%d_7"%level,room.Chef.STACK,room.kitchen.stack_point(level))
        _contact(room,"chef4_lower%d_7"%level,room.Chef.BOARD,room.rack_point(level))
        _contact(room,"chef4_raise%d_0"%level,room.Chef.BOARD,room.rack_point(level))
    var probe=room.Grid.new()
    for slot in room.Grid.TYPES.size():
        var center:Vector2=room.Plan.project(room.Grid.FIRST+Vector2.RIGHT*slot*room.Grid.SIDE)-Vector2.DOWN*room.Grid.HEIGHT
        assert(center==room.Grid.center(slot))
        for other in room.Grid.TYPES.size():
            if other!=slot:
                assert(not probe.put(slot,room.Grid.TYPES[other],99))
    assert(probe.put(room.Slot.PASS,"meal",1))
    assert(not probe.put(room.Slot.PASS,"meal",2))
    for rack in room.Grid.RACKS:
        while not probe.contents[rack].is_empty():
            probe.take(rack)
        for id in room.Grid.LIMITS[rack]:
            probe.press(rack,1.0)
            assert(probe.put(rack,room.Grid.TYPES[rack],id))
            assert(probe.stored_point(rack,id)==room.Grid.surface(rack,mini(id,2)))
        assert(not probe.put(rack,room.Grid.TYPES[rack],99))
        for id in range(room.Grid.LIMITS[rack]-1,-1,-1):
            assert(probe.take(rack)==id)
            if id>=3:
                assert(probe.stroke(rack)==room.Grid.RISE[rack])
                assert(probe.stored_point(rack,id-1)==room.Grid.surface(rack,1))
            probe.tick(0.25)
            assert(probe.stroke(rack)==0)
            if id>0:
                assert(probe.stored_point(rack,id-1)==room.Grid.surface(rack,mini(2,id-1)))
    assert(probe.take(room.Slot.PASS)==1)
    assert(probe.accepts(room.Slot.PASS,"meal"))
    # Test the global grid with both positive and negative coordinates.
    for origin in [Vector2i.ZERO, Vector2i(4,-2), Vector2i(-2,3)]:
        for dx in range(-2,3):
            for dy in range(-2,3):
                var p:Vector2=room.Grid.FIRST+Vector2(origin+Vector2i(dx,dy))*room.Grid.SIDE
                assert(room.Grid.can_use(p,origin)==(absi(dx)+absi(dy)==1))
    # Try each actor's actual action gate from a diagonal cell.
    var offender=room.Chef.new()
    for task in offender.WORK_AT:
        var slot:int=offender.WORK_AT[task]
        offender.ground=offender.WORK+Vector2.RIGHT*(slot+1)*room.Grid.SIDE
        assert(not offender.can_operate(task))
        offender.ground.x-=room.Grid.SIDE
        assert(offender.can_operate(task))
        offender.ground.x+=1
        assert(not offender.can_operate(task))
    var waiter=room.Service.new()
    for task in ["counterServe","stow","unload","retract","record","give","listen","tableServe"]:
        waiter.table=room.tables[0]
        waiter.ground=room.Grid.FIRST+Vector2(1,-1)*room.Grid.SIDE
        var target:Vector2i=waiter.table.cell if task in ["tableServe","record","give","listen"] else Vector2i({"counterServe":5,"stow":4,"unload":3,"retract":3}[task],0)
        waiter.ground+=Vector2(target)*room.Grid.SIDE
        assert(not waiter.can_operate(task))
        var diagonal:Vector2=waiter.ground
        waiter.ground=waiter.table.route.back() if task in ["tableServe","record","give","listen"] else room.Grid.ground_center(target+Vector2i.DOWN)
        assert(waiter.can_operate(task))
        waiter.ground.y-=1
        assert(not waiter.can_operate(task))
        waiter.ground=diagonal
        waiter.job="deliver"
        waiter.elapsed=0.0
        waiter.actions=[{"clip":task,"duration":1.0}]
        assert(waiter.step(0.8)=="" and waiter.elapsed==0.0 and not waiter.held)
    var diner:Dictionary=room.tables[1].duplicate(true)
    diner.state="eat"
    diner.portion=2
    diner.walk=room.Grid.FIRST+Vector2(diner.cell+Vector2i(-1,-1))*room.Grid.SIDE
    var old_cash:int=room.cash
    room._guest(diner,30.0)
    assert(diner.state=="eat" and diner.portion==2 and room.cash==old_cash)
    diner.walk=room.Grid.ground_center(diner.chair)+Vector2.RIGHT
    room._guest(diner,30.0)
    assert(diner.state=="eat" and diner.portion==2 and room.cash==old_cash)
    var operations:={}
    var nearest := 1000.0
    var closest := 0.0
    var poses := {}
    var contacts := {}
    var last_point := Vector2.ZERO
    var was_held := false
    var last_arm := ""
    var orig := []
    for t in room.tables:
        orig.append(t.pos)
    var chef=room.kitchen
    var speech_shapes:={}
    var speech_states:={}
    for kind in 6:
        assert(room.sprites.has("g%d_rear_nod" % kind))
        for shape in range(1,4):
            assert(room.sprites.has("g%d_speak_%d" % [kind,shape]))
    var travel := {}
    var last_tray := Vector2.ZERO
    var max_motion := 0.0
    var sets_at_open:int=room.Grid.OPENING_SETS
    assert(room.trays.size()==sets_at_open and room.kitchen.clean.size()==sets_at_open)
    assert(room.kitchen.used.is_empty() and room.residue.size()==sets_at_open)
    assert(room.tables.all(func(t):return t.dish_id==-1 and t.tray_id==-1))
    var before_sets:Dictionary=room.dish_locations()
    var before_trays:Dictionary=room.tray_locations()
    var was_on_tray:=false
    var transfers:=0
    var max_jump:=0.0
    var washed:=0
    var returned:=0
    var previous_residue:Array=room.residue.duplicate()
    var last_phase: String=chef.phase
    for i in range(5,13):
        var p:Array=room.sprites["chef4_pass_"+str(i)].grip
        assert(Vector2(p[0],p[1])+room.Plan.project(chef.WINDOW)==room.PASS_DISH)
    var last_ground:Vector2=room.server.ground
    var last_flip:=false
    var last_server_tray:=-1
    var last_server_dish:=-1
    var flip_count:=0
    var menus:={}
    var repeats:=0
    var forward_steps:=0
    for i in range(25*720):
        room._process(1.0/25)
        var s=room.server
        assert(s.clip in ["counterServe","tableServe","record","give","listen","walk","back","carry","backCarry","unload","retract","stow"])
        if s.job=="clear" and s.has_tray and not s.held:
            var shift:Vector2=s.ground-last_ground
            if s.walking:
                assert(s.pose=="s0_carry6_"+str(s.frame))
                assert(not s.flip and s.heading==6)
                if shift.length_squared()>0:
                    assert(s.heading==s.facing(shift,4))
                    assert(shift.x>0 and is_zero_approx(shift.y))
                    forward_steps+=1
            else:
                assert(s.clip in ["unload","retract","stow"])
                assert(s.ground==(room.Plan.SHELF if s.clip=="stow" else room.Plan.DROP))
        # At a direct cut the carried sprite mirrors with the wrist.
        # Remove only that exact change of grip, never a handoff or a jump.
        var mirror_delta:=Vector2.ZERO
        if s.directions==4 and was_held and s.held and s.flip!=last_flip:
            assert(room.carried_set==last_server_dish and room.carried_tray==last_server_tray)
            assert(s.ground.distance_to(last_ground)<=s.LOADED_SPEED/25.0+0.001)
            mirror_delta=Vector2(-36 if s.flip else 36,0)
            assert(room._grip()==s.pos+Vector2(-18 if s.flip else 18,-22))
            assert(last_tray==room.Plan.project(last_ground.round())+Vector2(-18 if last_flip else 18,-22))
            flip_count+=1
        last_flip=s.flip
        last_server_tray=room.carried_tray
        last_server_dish=room.carried_set
        last_ground=s.ground
        if s.walking and s.directions==4:
            assert(s.angle in [2,6])
            assert(s.pose=="s0_%s%d_%d" % ["carry" if s.has_tray else "walk",s.angle,s.frame])
            assert(s.flip==(s.heading>8))
        if chef.WORK_AT.has(chef.phase):
            var slot:int=chef.WORK_AT[chef.phase]
            assert(room.Grid.cell(chef.ground)==Vector2i(slot,-1))
            assert(room.Grid.can_use_slot(chef.ground,slot))
            assert(chef.pos==room.Plan.project(chef.ground))
            operations[chef.phase]=true
        # An adjacent foot anchor alone can leave the shoes on the drawers.
        # Verify the full approach, turn and departure, including empty walks.
        var server_tile:Vector2i=room.Grid.cell(s.ground)
        assert(layout.FLOOR.has_point(server_tile) and not layout.cells.has(server_tile))
        if s.at_table or s.clip in ["record","give","listen"]:
            assert(server_tile==s.table.service)
        if s.clip=="give":
            assert(s.job=="order" and not s.has_tray and not s.held)
            assert(room.sprites.has(s.pose+"_arm"))
            assert(s.table.state==("receiving" if s.frame<11 else "reading"))
            if s.frame>=11:
                menus[s.table.id]=true
        if s.clip=="listen":
            assert(s.job=="order" and s.table.state=="reading" and not s.has_tray)
        for diner_table in room.tables:
            var speaking:int=room._speaking(diner_table)
            if diner_table.state in ["taking","refill_taking"]:
                assert(diner_table.seated and s.table.id==diner_table.id and s.clip=="record")
                assert(speaking>=0 and speaking<room.SPEECH.size())
                assert(room._menu_frame(diner_table)<0)
                speech_shapes[room.SPEECH[speaking]]=true
                speech_states[diner_table.state]=true
            else:
                assert(speaking==-1)
            if diner_table.state in ["receiving","reading","taking"]:
                assert(s.table.id==diner_table.id and s.clip in ["give","listen","record"])
                assert(s.ground==diner_table.route.back() and s.flip==diner_table.mirror)
            if diner_table.state in ["waiting_menu","called","claimed","receiving","reading","enter","sit"]:
                assert(diner_table.food==-1)
            if diner_table.state in ["taking","order"] and diner_table.servings==0:
                assert(menus.has(diner_table.id) and diner_table.food>=0)
        if s.clip=="record":
            assert(not s.held and ((s.table.state in ["taking","order"] and s.job=="order") or (s.table.state in ["refill_taking","repeat_wait"] and s.job=="refill")))
        for place in room.tables:
            if place.state in ["enjoyed","refill_called","refill_claimed","refill_taking","repeat_wait","collecting","returning_set"]:
                assert(place.seated and place.servings==1 and place.bill==room.MENU[place.food].price)
                assert(chef.target!=place.id)
                if place.state not in ["repeat_wait","collecting","returning_set"]:
                    assert(place.dish_id>=0 and place.tray_id>=0 and place.portion==0)
            if place.state in ["cooking","order","pickup","carrying"]:
                assert(place.portion==-1 and place.dish_id==-1 and place.tray_id==-1)
        assert(room.table_orders<=room.table_calls)
        assert(room.table_calls-room.table_orders==room.tables.filter(func(t):return t.state in ["called","claimed","receiving","reading","taking","refill_called","refill_claimed","refill_taking"]).size())
        var cabinet_front:float=room.Grid.FIRST.y+room.Grid.SIDE*0.5
        assert(s.ground.y-cabinet_front>=room.Grid.AISLE_CLEARANCE-0.01)
        if s.job!="":
            assert(s.can_operate(s.clip))
            if s.clip in ["counterServe","unload","retract","stow"]:
                var dock:Vector2=room.Plan.PASS if s.at_pass else (room.Plan.SHELF if s.clip=="stow" else room.Plan.DROP)
                assert(s.ground==dock)
        if chef.moving:
            assert(room.sprites.has(chef.pose))
            assert(chef.ground.y==chef.WORK.y and chef.ground.x>=chef.WORK.x and chef.ground.x<=chef.WINDOW.x)
            if chef.phase=="carry":
                travel[chef.pos.x]=true
                assert(chef.pose.begins_with("chef4_tray_se_"))
                assert(chef.tray_point(room.sprites)==chef.pos+Vector2(8,-16))
            if chef.phase=="to_board":
                if absf(chef.pos.x-chef.DIRTY_BASE.x)<8:
                    assert(chef.tray_point(room.sprites).y<=chef.DIRTY_BASE.y-11)
            if chef.phase=="place" and chef.frame>=5:
                assert(chef.tray_point(room.sprites)==room.PASS_DISH)
        for slot in room.Grid.TYPES.size():
            assert(room.grid.contents[slot].size()<=room.Grid.LIMITS[slot])
        var meal:Array=room.grid.contents[room.Slot.PASS]
        assert(meal.size()==int(room.pass_table>=0))
        assert((room.pass_table>=0)==(room.pass_bowl>=0))
        if not meal.is_empty():
            assert(room.tables[room.pass_table].state in ["pickup","ready"])
            assert(room.dish_locations()[room.pass_bowl]==room.PASS_DISH)
            assert(room.tray_locations()[meal[0]]==room.PASS_DISH)
            assert(chef.dish!=room.pass_bowl and chef.tray!=meal[0])
        if chef.phase=="settle":
            assert(chef.tray_point(room.sprites)==room.rack_point(chef.level))
        var sets:Dictionary=room.dish_locations()
        var boards:Dictionary=room.tray_locations()
        var board_total:int=room.trays.size()+int(s.has_tray)+int(chef.tray>=0)+meal.size()
        assert(s.has_tray==(room.carried_tray>=0))
        assert(s.held==s.has_tray or (s.has_tray and s.clip in ["unload","retract","carry","stow"]))
        if chef.tray>=0 and chef.target>=0:
            assert(boards[chef.tray]==sets[chef.dish])
        for t in room.tables:
            assert((t.tray_id>=0)==(t.dish_id>=0))
            if t.tray_id>=0:
                board_total+=1
                assert(sets[t.dish_id]==boards[t.tray_id])
        assert(board_total==sets_at_open and boards.size()==board_total)
        for id in sets_at_open:
            var delta_board:float=boards[id].distance_to(before_trays[id]+(mirror_delta if id==room.carried_tray else Vector2.ZERO))
            max_jump=maxf(max_jump,delta_board)
            if delta_board>6.1:
                print("Tray jump ",i," ",s.pose," ",delta_board)
        if s.has_tray!=was_on_tray and s.clip=="stow":
            var stowed:int=room.trays.back()
            assert(before_trays[stowed]==boards[stowed])
            transfers+=1
            contacts[[s.table.id,s.job,s.clip]]=true
        if s.has_tray!=was_on_tray and s.at_pass:
            assert(room._grip()==room.PASS_DISH if s.has_tray else last_tray==room.PASS_DISH)
            assert(before_trays==boards)
            transfers+=1
        was_on_tray=s.has_tray
        var total:int=chef.clean.size()+chef.used.size()+int(chef.dish>=0)+int(s.held)+int(room.pass_bowl>=0)
        assert(s.held==(room.carried_set>=0))
        for t in room.tables:
            assert((t.portion>=0)==(t.dish_id>=0))
            total+=int(t.dish_id>=0)
        assert(total==sets_at_open and sets.size()==total)
        for id in sets_at_open:
            var jump:float=sets[id].distance_to(before_sets[id]+(mirror_delta if id==room.carried_set else Vector2.ZERO))
            max_jump=maxf(max_jump,jump)
            if jump>6.1:
                print("discontinuity ",i," ",id," ",last_phase," to ",chef.phase," ",before_sets[id]," -> ",sets[id])
        if last_phase!=chef.phase:
            if last_phase=="wash":
                washed+=1
            if last_phase=="replace":
                returned+=1
                assert(washed==returned)
            # Other sets may be moving simultaneously in the dining room.
            if chef.phase in ["lift","unload"]:
                if sets[chef.dish]!=before_sets[chef.dish]:
                    print("handoff ",i," ",chef.phase," ",chef.dish," ",before_sets[chef.dish]," -> ",sets[chef.dish]," server ",s.clip," ",s.frame," dirty ",chef.used)
                assert(sets[chef.dish]==before_sets[chef.dish])
            if chef.phase=="raise":
                assert(boards[chef.tray]==before_trays[chef.tray])

            if last_phase=="replace":
                var top:int=chef.clean.back()
                assert(sets[top]==before_sets[top])
        for id in sets_at_open:
            if id in chef.clean:
                assert(room.residue[id]<0)
            if id in chef.used:
                assert(room.residue[id]>=0)
            if room.residue[id]!=previous_residue[id]:
                if previous_residue[id]>=0:
                    assert(last_phase=="wash" and chef.phase=="drain" and chef.dish==id and room.residue[id]==-1)
                else:
                    assert(room.tables.any(func(t):return t.dish_id==id and t.portion==0 and t.food==room.residue[id]))
        if s.held and s.job=="clear":
            assert(room.residue[room.carried_set]==s.food)
        previous_residue=room.residue.duplicate()
        before_trays=boards
        before_sets=sets
        last_phase=chef.phase
        for g in room.tables:
            if g.seated and g.walk.distance_to(s.ground)<nearest:
                nearest=g.walk.distance_to(s.ground)
                closest=room.sim_time
        for t in room.tables:
            assert(t.pos==orig[t.id])
            if t.state in ["enter","leave"]:
                var guest_tile:Vector2i=room.Grid.cell(t.walk)
                assert(guest_tile==t.chair or not layout.cells.has(guest_tile))
            if t.seated or t.state in ["sit","rise"]:
                assert(room.Grid.can_use(t.walk,t.cell) and t.walk==room.Grid.ground_center(t.chair))
            if t.seated:
                assert(room.sprites.has("g%d_%d_body_%d" % [t.kind,room._action(t),room._bite(t)]))
                assert(room.sprites.has("g%d_%d_hand_%d" % [t.kind,room._action(t),room._bite(t)]))
            if t.state=="eat":
                assert(t.portion>=0)
        assert(room.sprites.has(s.pose))
        if s.at_table or s.at_pass:
            assert(room.sprites.has(s.pose+"_arm"))
            var target:Vector2 = s.table.plate if s.at_table else room.PASS_DISH
            var point:Vector2 = room._grip() if s.held else target
            if s.frame>=11:
                assert(point==target)
            if s.held!=was_held:
                assert(last_point==target and point==target)
                # The same fingers must remain over the rim when ownership changes.
                var before:Dictionary=room.sprites[last_arm]
                var after:Dictionary=room.sprites[s.pose+"_arm"]
                assert(before==after)
                contacts[[s.table.id,s.job,s.clip]]=true
            last_arm=s.pose+"_arm"
            last_point=point
        if s.clip=="unload" and s.held!=was_held:
            assert(sets[chef.used.back()]==before_sets[chef.used.back()])
        if s.held and was_held:
            var motion:float=(last_tray+mirror_delta).distance_to(room._grip())
            if motion>max_motion:
                max_motion=motion
                if motion>6.1 and s.directions==4:
                    print("tray jump ",motion," at ",room.sim_time," ",s.pose," ",last_tray," -> ",room._grip())
        if s.held:
            last_tray=room._grip()
        was_held=s.held
        if s.held:
            assert(room.sprites[s.pose].has("grip"))
            assert(s.table.portion==-1)
        poses[s.pose]=true
    assert(menus.size()==room.tables.size())
    assert(speech_shapes.size()==4 and speech_states.size()==2)
    assert(forward_steps>0)
    assert(room.server.directions!=4 or flip_count>0)
    print("Desk bell calls ",room.table_calls," orders ",room.table_orders)
    assert(room.table_orders>=6)
    print("Direct changes of carried side ",flip_count)
    for task in chef.WORK_AT:
        assert(operations.has(task))
    print("Orthogonal operations verified ",operations.size()," kitchen phases, all tables, all handoffs")
    print("Tray return forward movement frames ",forward_steps)
    var completed := [0,0,0,0]
    for row in room.events:
        if row[0]<=100:
            print(row)
        if row[2]=="refill_taking":
            repeats+=1
        if row[2]=="paid":
            completed[row[1]]+=1
    assert(repeats>0)
    print("Repeat orders ",repeats)
    print(room.server.directions," directions after 720s: ",completed," sales ",room.cash," nearest ",nearest," at ",closest," poses ",poses.size()," handoffs ",contacts.size())
    print("Chef route samples ",travel.size()," max server tray motion excluding exact mirrors ",max_motion)
    print("18000 frames x ",sets_at_open," bowls + ",sets_at_open," trays, transfers ",transfers," washes ",washed," returned ",returned," max motion excluding exact mirrors ",max_jump)
    var smooth:bool=room.server.directions!=4 or (max_motion<=6.1 and max_jump<=6.1)
    room.free()
    quit(0 if completed.min()>=2 and nearest>13 and contacts.size()==16 and travel.size()>=15 and returned>=6 and smooth else 1)

