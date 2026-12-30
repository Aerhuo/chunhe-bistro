extends SceneTree

const Room=preload("res://dining_room.tscn")
var room

func _init() -> void:
    if DisplayServer.get_name()!="headless":
        root.unfocusable=true
        root.position=Vector2i(-32000,-32000)
    call_deferred("_run")

func _key(code:Key) -> void:
    var event:=InputEventKey.new()
    event.keycode=code
    event.pressed=true
    room._unhandled_input(event)

func _click(rect:Rect2,button:MouseButton=MOUSE_BUTTON_LEFT) -> void:
    var event:=InputEventMouseButton.new()
    event.position=rect.get_center()
    event.button_index=button
    event.pressed=true
    room._unhandled_input(event)

func _run() -> void:
    room=Room.instantiate()
    root.add_child(room)
    room.set_process(false)
    var panel=room.panel
    assert(panel.page==-1)
    for speed in [2,3,1,2]:
        _click(panel.speed_rect(speed))
        assert(not room.paused and room.speed==speed)
    var before:float=room.sim_time
    var grid_visible:bool=room.grid_review
    for i in 4:
        _click(panel.dock_rect(i))
        assert(panel.page==i)
        for page in [(i+1)%4,i]:
            _click(panel.tab_rect(page))
            assert(panel.page==page)
            _key(KEY_SPACE)
            _key(KEY_G)
            room._process(0.04)
            assert(panel.page==page and room.grid_review==grid_visible)
            assert(room.sim_time==before and not room.paused and room.speed==2)
        _click(panel.close_rect())
        assert(panel.page==-1)
    _key(KEY_W)
    assert(panel.page==1)
    _scroll_staff()
    _key(KEY_ESCAPE)
    assert(panel.page==-1 and not room.paused and room.speed==2)
    room._process(0.04)
    assert(room.sim_time>before)
    _click(panel.speed_rect(0))
    assert(room.paused)
    before=room.sim_time
    var saved_speed:int=room.speed
    _key(KEY_W)
    assert(panel.page==1)
    _key(KEY_W)
    room._process(0.04)
    assert(panel.page==-1 and room.paused and room.speed==saved_speed)
    assert(room.sim_time==before)
    _click(panel.speed_rect(3))
    room._process(0.04)
    assert(not room.paused and room.speed==3 and is_equal_approx(room.sim_time,before+0.12))
    _click(panel.dock_rect(panel.OPTIONS))
    for row in 4:
        _click(panel._choice(row,0))
    assert(room.speed==1 and not room.grid_review and not room.bells_enabled)
    _click(panel._choice(1,1))
    _click(panel._choice(2,1))
    assert(room.grid_review and room.bells_enabled)
    _click(panel._choice(1,0))
    _click(panel.tab_rect(panel.STOCK))
    _click(panel._choice(3,2))
    assert(room.rack_labels.mode==2)
    _click(panel._choice(3,0))
    _key(KEY_ESCAPE)
    _key(KEY_H)
    assert(panel.clean_view)
    _key(KEY_H)
    assert(not panel.clean_view)
    for frame in 25*72:
        room._process(0.04)
        var totals:=preload("res://ledger.gd").summary(room)
        assert(totals.orders==totals.served+totals.waiting)
    var summary:=preload("res://ledger.gd").summary(room)
    assert(summary.cash>0 and summary.orders==summary.served+summary.waiting)
    if DisplayServer.get_name()!="headless":
        await _screens()
    var normal=Room.instantiate()
    root.add_child(normal)
    normal.set_process(false)
    for i in 25*72+5:
        normal._process(0.04)
    assert(is_equal_approx(normal.sim_time,room.sim_time))
    room.speed=3
    for i in 25*40:
        room._process(0.04)
        for j in 3:
            normal._process(0.04)
    assert(normal.cash==room.cash and normal.served_count==room.served_count)
    assert(normal.work.finished==room.work.finished and normal.dish_locations()==room.dish_locations())
    normal.free()
    room.free()
    print("Management input checks passed")
    quit()

func _scroll_staff() -> void:
    var work=room.work
    var panel=room.panel
    var count:int=work.staff.size()
    var original:Array=work.staff.duplicate(true)
    for i in 12:
        var employee:Dictionary=work.staff[0].duplicate(true)
        employee.id="extra_%d"%i
        work.staff.append(employee)
        work.finished.append(0)
    assert(panel.first_row==0)
    _click(panel.job_rect(0,4),MOUSE_BUTTON_WHEEL_DOWN)
    assert(panel.first_row==1)
    var level:int=(work.priority(1)+1)%4
    _click(panel.job_rect(0,4))
    assert(work.priority(1)==level and work.staff[0]==original[0])
    _click(panel.job_rect(0,4),MOUSE_BUTTON_WHEEL_UP)
    assert(panel.first_row==0)
    _key(KEY_PAGEDOWN)
    assert(panel.first_row==5)
    _click(Rect2(246,732,112,50))
    assert(panel.first_row==9)
    _click(panel.job_rect(4,4))
    _click(panel.level_rect(2))
    assert(work.priority(count+11)==2)
    for col in 5:
        var key:String=room.Work.JOBS[col]
        var old:int=work.priority(count+11,key)
        _click(panel.job_rect(4,col))
        assert(work.priority(count+11,key)==(old+1)%4)
        _click(panel.job_rect(4,col),MOUSE_BUTTON_RIGHT)
        assert(work.priority(count+11,key)==old and panel.page==panel.STAFF)
    _key(KEY_PAGEDOWN)
    assert(panel.first_row==9)
    _key(KEY_PAGEUP)
    _key(KEY_PAGEUP)
    assert(panel.first_row==0)
    work.staff[1].jobs.wash=original[1].jobs.wash
    work.staff.resize(count)
    work.finished.resize(count)
    _click(Rect2(118,292,208,82))
    _click(Rect2(340,238,112,52))
    assert(panel.selected_employee==0 and panel.selected_job==0 and work.staff==original)
    for code in [KEY_1,KEY_3,KEY_2,KEY_0]:
        _key(code)
        assert(work.priority(0,"order")==code-KEY_0)
    assert(work.staff==original)

func _screens() -> void:
    const OUT="res://../preview/Management/"
    DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(OUT))
    var panel=room.panel
    var clock:float=room.sim_time
    for i in range(-1,4):
        if i==0:
            _click(panel.dock_rect(i))
        elif i>0:
            _click(panel.tab_rect(i))
        assert(panel.page==i)
        room.queue_redraw()
        for frame in 3:
            await RenderingServer.frame_post_draw
        var image:=root.get_texture().get_image()
        assert(image.get_size()==Vector2i(1536,864))
        var name:String=["room","sales","staff","stock","options"][i+1]
        assert(image.save_png(OUT+name+".png")==OK)
    _key(KEY_ESCAPE)
    assert(room.sim_time==clock and panel.page==-1)
    print("Captured the restaurant and four menus")
