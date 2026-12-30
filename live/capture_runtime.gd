extends SceneTree

const USAGE := "Expected --fixed-fps 25 -- [positive_frame_count] [directory_name]"

func _init() -> void:
    root.unfocusable = true
    root.position = Vector2i(-32000, -32000)
    call_deferred("_capture")

func _fail(message: String) -> void:
    push_error(message)
    quit(1)

func _capture() -> void:
    var args := OS.get_cmdline_user_args()
    if args.size() > 2:
        _fail(USAGE)
        return
    var count := 180
    if args.size() > 0:
        if not args[0].is_valid_int() or args[0].to_int() <= 0:
            _fail(USAGE)
            return
        count = args[0].to_int()
    var folder := "Capture"
    if args.size() == 2:
        folder = args[1]
    if not folder.is_valid_filename() or folder.ends_with(".") or folder != folder.strip_edges():
        _fail("Invalid output directory name")
        return
    var output := ProjectSettings.globalize_path("res://../preview/").simplify_path().path_join(folder)
    var status := DirAccess.make_dir_recursive_absolute(output)
    if status != OK:
        _fail("Cannot create %s: %s" % [output, error_string(status)])
        return
    if DisplayServer.get_name() != "Windows":
        _fail("Windows graphical display required")
        return
    var main_path: String = ProjectSettings.get_setting("application/run/main_scene")
    for option in OS.get_cmdline_args():
        if option.begins_with("--cabinet="):
            main_path="res://sideboard_demo.tscn"
    status = change_scene_to_file(main_path)
    if status != OK:
        _fail("Cannot load %s: %s" % [main_path, error_string(status)])
        return
    await scene_changed
    # Advance the ordinary shift to the first return, without seeding bowls.
    var show_scrub:="--capture-scrub" in OS.get_cmdline_args()
    if show_scrub or "--capture-wash" in OS.get_cmdline_args():
        var saved_page:int=current_scene.panel.page
        current_scene.panel.page=-1
        var clip:="scrub" if show_scrub else "unload"
        for i in 25*120:
            if current_scene.server.clip==clip:
                break
            current_scene._process(0.04)
        if current_scene.server.clip!=clip:
            _fail("No "+clip+" during the first two minutes")
            return
        current_scene.bell_player.stop()
        current_scene.table_player.stop()
        current_scene.panel.page=saved_page
        current_scene.queue_redraw()
    # Start with the near diner finishing the last bite. All movement,
    # billing, clearing and subsequent visits use the ordinary lunch shift.
    if "--exit-demo" in OS.get_cmdline_args():
        if not "--long-table-demo" in OS.get_cmdline_args():
            _fail("The exit demo requires an occupied long table")
            return
        current_scene.tables[3].time=current_scene.EAT_TIME-1.4
    if "--rear-seat-demo" in OS.get_cmdline_args():
        # Swap the opening arrival to the other side of the long table.
        # The room's normal guest path, timers and draw order run from here.
        var seated:Dictionary=current_scene.tables[2]
        seated.walk=seated.aisle.back()
        seated.seated=true
        current_scene._state(seated,"waiting_menu")
        var arriving:Dictionary=current_scene.tables[3]
        current_scene._walk(arriving,true)
        var distance:=0.0
        for i in range(1,arriving.aisle.size()):
            distance+=arriving.aisle[i-1].distance_to(arriving.aisle[i])
        current_scene._advance_feet(arriving,distance-42.0)
    print("Bell mount ",current_scene.bell_mount)
    print("Recording ", count, " frames to ", output)
    for warmup in range(5):
        await RenderingServer.frame_post_draw
    var floor_map:=FileAccess.open(output.path_join("floor.csv"),FileAccess.WRITE)
    if floor_map==null:
        _fail("Cannot write floor map")
        return
    floor_map.store_line("u,v,x,y,sprite,fixture")
    var layout=current_scene.layout
    for part in layout.surfaces:
        var tile:Vector2i=part.cell
        var kind:String=layout.cells.get(tile,"access" if layout.reserved.has(tile) else "floor")
        floor_map.store_line("%d,%d,%d,%d,%s,%s" % [tile.x,tile.y,part.pos.x,part.pos.y,part.key,kind])
    floor_map.close()
    var inventory:=FileAccess.open(output.path_join("stock_total.txt"),FileAccess.WRITE)
    if inventory==null:
        _fail("Cannot record total stock")
        return
    inventory.store_line(str(current_scene.residue.size()))
    inventory.close()
    var start_time := 0.0
    var trace := FileAccess.open(output.path_join("shift.csv"),FileAccess.WRITE)
    if trace==null:
        _fail("Cannot record shift data")
        return
    trace.store_line("frame,seconds,x,y,clip,pose,mirror,held,kitchen,left,right,center,cash,directions,heading,chef_x,chef_y,chef_pose,server_pose,clean,chef_set,server_set,d0x,d0y,d1x,d1y,d2x,d2y,d3x,d3y,rack,server_tray,t0x,t0y,t1x,t1y,t2x,t2y,chef_tray,used,r0,r1,r2,r3")
    # Sidecar in ground cells, independent of screen projection or sprite offsets.
    var reach:=FileAccess.open(output.path_join("reach.csv"),FileAccess.WRITE)
    if reach==null:
        _fail("Cannot open operation trace")
        return
    reach.store_line("frame,actor,phase,actor_u,actor_v,target_u,target_v,ground_u,ground_v")
    var fixtures:=FileAccess.open(output.path_join("fixtures.csv"),FileAccess.WRITE)
    if fixtures==null:
        _fail("Cannot record spring positions")
        return
    fixtures.store_line("frame,clean,used,trays,clean_down,used_down,trays_down,rings")
    var tone:AudioStreamWAV=current_scene.bell_player.stream
    tone.save_to_wav(output.path_join("bell.wav"))
    var desk_tone:AudioStreamWAV=current_scene.table_player.stream
    desk_tone.save_to_wav(output.path_join("table.wav"))
    var calls:=FileAccess.open(output.path_join("calls.csv"),FileAccess.WRITE)
    if calls==null:
        _fail("Cannot record service calls")
        return
    calls.store_line("frame,calls,orders,job,table_id")
    var dining:=FileAccess.open(output.path_join("dining.csv"),FileAccess.WRITE)
    if dining==null:
        _fail("Cannot write dining trace")
        return
    dining.store_line("frame,table,group,state,visit,guest,seated,food,portion,bowl,tray,bill,servings,kitchen_target")
    var tour:="--capture-management" in OS.get_cmdline_args()
    var expected_time:=0.0
    for index in range(count):
        if tour:
            _menu_input(index)
        await RenderingServer.frame_post_draw
        if not is_instance_valid(current_scene):
            _fail("Main scene exited during capture")
            return
        if index == 0:
            start_time = current_scene.sim_time
            expected_time=start_time
        elif current_scene.panel.page<0 and not current_scene.paused:
            expected_time+=current_scene.speed/25.0
        if absf(current_scene.sim_time-expected_time)>0.001:
            _fail("Check --fixed-fps 25 at frame %d %.6f vs %.6f" % [index,current_scene.sim_time,expected_time])
            return
        var image := root.get_texture().get_image()
        if image == null or image.is_empty():
            _fail("Empty viewport at frame %d" % index)
            return
        var actor = current_scene.server
        var seats:Array = current_scene.tables
        calls.store_line("%d,%d,%d,%s,%d" % [index,current_scene.table_calls,current_scene.table_orders,actor.job,actor.table.id if not actor.job.is_empty() else -1])
        var cook = current_scene.kitchen
        var grid=current_scene.Grid
        fixtures.store_line("%d,%d,%d,%d,%d,%d,%d,%d" % [index,cook.clean.size(),cook.used.size(),current_scene.trays.size(),cook.grid.stroke(grid.Slot.CLEAN),cook.grid.stroke(grid.Slot.USED),cook.grid.stroke(grid.Slot.TRAYS),current_scene.bell_count])
        if cook.WORK_AT.has(cook.phase):
            _reach(reach,index,"chef",cook.phase,cook.ground,Vector2i(cook.WORK_AT[cook.phase],0))
        if actor.clip in actor.WASH_AT:
            _reach(reach,index,"server",actor.clip,actor.ground,Vector2i(actor.WASH_AT[actor.clip],0))
        if actor.job!="" and actor.clip in ["counterServe","unload","retract","stow","tableServe","record","give","listen"]:
            var target:Vector2i=actor.table.cell
            if actor.clip not in ["tableServe","record","give","listen"]:
                target=Vector2i({"counterServe":grid.Slot.PASS,"unload":grid.Slot.USED,"retract":grid.Slot.USED,"stow":grid.Slot.TRAYS}[actor.clip],0)
            _reach(reach,index,"server",actor.clip,actor.ground,target)
        for t in seats:
            dining.store_line("%d,%d,%d,%s,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d" % [index,t.id,t.group,t.state,t.trip,t.kind,int(t.seated),t.food,t.portion,t.dish_id,t.tray_id,t.bill,t.servings,cook.target])
            if t.state in ["sit","enjoyed","refill_called","refill_claimed","refill_taking","collecting","returning_set","waiting_menu","receiving","reading","called","claimed","taking","order","eat","paid","rise"]:
                _reach(reach,index,"guest"+str(t.id),t.state,t.walk,t.cell)
        var loc:Dictionary=current_scene.dish_locations()
        var boards:Dictionary=current_scene.tray_locations()
        trace.store_line("%d,%.2f,%d,%d,%s,%d,%d,%d,%s,%s,%s,%s,%d,%d,%d,%d,%d,%s,%s,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d,%d" % [
            index,current_scene.sim_time,actor.pos.x,actor.pos.y,actor.clip,actor.frame,
            int(actor.flip),int(actor.held),current_scene.kitchen.phase,seats[0].state,
            seats[1].state,seats[2].state,current_scene.cash,actor.directions,
            actor.heading if actor.walking else -1,cook.pos.x,cook.pos.y,cook.pose,actor.pose,
            cook.clean.size(),cook.dish,current_scene.carried_set,loc[0].x,loc[0].y,
            loc[1].x,loc[1].y,loc[2].x,loc[2].y,loc[3].x,loc[3].y,
            current_scene.trays.size(),current_scene.carried_tray,boards[0].x,boards[0].y,
            boards[1].x,boards[1].y,boards[2].x,boards[2].y,cook.tray,cook.used.size(),current_scene.residue[0],current_scene.residue[1],current_scene.residue[2],current_scene.residue[3]])
        var path := output.path_join("frame%05d.png" % index)
        status = image.save_png(path)
        if status != OK:
            _fail("Cannot write %s: %s" % [path, error_string(status)])
            return
        if (index + 1) % 25 == 0 or index + 1 == count:
            print("Captured %d/%d" % [index + 1, count])
    dining.close()
    calls.close()
    fixtures.close()
    trace.close()
    reach.close()
    print("Engine time ",start_time," .. ",current_scene.sim_time," sales ",current_scene.cash)
    quit(0)

# Replay clicks through the game viewport, never the system pointer.
func _menu_input(index:int) -> void:
    var panel=current_scene.panel
    var target:Rect2
    match index:
        50: target=panel.dock_rect(panel.SALES)
        110: target=panel.tab_rect(panel.STAFF)
        142: target=panel.job_rect(1,4)
        160: target=panel.level_rect(current_scene.work.NORMAL)
        184: target=panel.tab_rect(panel.STOCK)
        232: target=panel.tab_rect(panel.OPTIONS)
        270: target=panel._choice(3,1)
        290: target=panel.close_rect()
        _: return
    var click:=InputEventMouseButton.new()
    click.position=target.get_center()
    click.button_index=MOUSE_BUTTON_LEFT
    click.pressed=true
    root.push_input(click,true)
    click.pressed=false
    root.push_input(click,true)

func _reach(file:FileAccess,index:int,actor:String,phase:String,ground:Vector2,target:Vector2i) -> void:
    var grid=current_scene.Grid
    var source:Vector2i=grid.cell(ground)
    if not grid.can_use(ground,target):
        _fail("Off-centre or nonadjacent interaction at frame %d: %s %s" % [index,actor,phase])
    file.store_line("%d,%s,%s,%d,%d,%d,%d,%d,%d" % [index,actor,phase,source.x,source.y,target.x,target.y,ground.x,ground.y])
