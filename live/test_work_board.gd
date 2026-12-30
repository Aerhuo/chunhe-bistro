extends SceneTree

const Room=preload("res://dining_room.tscn")
const Board=preload("res://work_board.gd")
const Grid=Board.Grid
const Slot=Grid.Slot

func _init() -> void:
    call_deferred("_run")

func _room(back:int,front:int):
    var r=Room.instantiate()
    root.add_child(r)
    r.set_process(false)
    r.work.staff[0].jobs.wash=back
    r.work.staff[1].jobs.wash=front
    r.record_events=true
    return r

func _dirty(r) -> int:
    var id:int=r.grid.take(Slot.CLEAN)
    r.grid.store(Slot.USED,"dirty_bowl",id)
    r.residue[id]=1
    return id

func _run() -> void:
    var r=_room(0,0)
    var id:=_dirty(r)
    r._process(0.04)
    assert(r.work.owner==-1 and r.work.reason=="无人负责洗碗")
    var key:=InputEventKey.new()
    key.pressed=true
    key.keycode=KEY_W
    r.paused=true
    var before:float=r.sim_time
    r._unhandled_input(key)
    assert(r.panel.page==r.panel.STAFF)
    r.panel._menu_click(Vector2(182,416))
    key.keycode=KEY_1
    r._unhandled_input(key)
    assert(r.work.priority(1)==1)
    r._process(0.04)
    assert(r.sim_time==before and r.work.owner==-1)
    key.keycode=KEY_ESCAPE
    r._unhandled_input(key)
    assert(r.panel.page==-1)
    r.paused=false
    r.layout.cells[Vector2i(1,1)]="plant"
    r.layout.cells[Vector2i(0,-1)]="plant"
    r._process(0.04)
    assert(not r.exchange.active and r.work.owner==-1 and r.work.reason=="洗碗通道被挡")
    r.layout.cells.erase(Vector2i(1,1))
    r.layout.cells.erase(Vector2i(0,-1))
    for extra in range(6,13):
        r.grid.store(Slot.CLEAN,"clean_bowl",extra)
    r._process(0.04)
    assert(r.work.owner==-1 and r.work.reason=="净碗柜已满")
    r.kitchen.clean.resize(5)
    r._process(0.04)
    assert(r.work.owner==1 and r.work.bowl==id)
    for i in 200:
        r._process(0.04)
        if r.server.wash_bowl>=0:
            r.work.staff[1].jobs.wash=0
        if r.work.finished[1]>0:
            break
    assert(r.work.finished==[0,1] and r.residue[id]==-1 and id in r.kitchen.clean)
    var click:=InputEventMouseButton.new()
    click.pressed=true
    click.button_index=MOUSE_BUTTON_LEFT
    assert(r.get_global_transform()*Vector2(256,168)==Vector2(768,432))
    r.paused=true
    before=r.sim_time
    click.position=r.panel.dock_rect(r.panel.STAFF).get_center()
    r._unhandled_input(click)
    click.position=Vector2(391,222)
    r._unhandled_input(click)
    assert(r.work.priority(0)==0)
    click.position=r.panel.job_rect(0,4).get_center()
    r._unhandled_input(click)
    assert(r.work.priority(0)==1)
    click.position=r.panel.close_rect().get_center()
    r._unhandled_input(click)
    assert(r.panel.page==-1)
    click.position=r.panel.dock_rect(r.panel.STAFF).get_center()
    r._unhandled_input(click)
    assert(r.panel.page==r.panel.STAFF)
    click.position=r.panel.job_rect(1,4).get_center()
    r._unhandled_input(click)
    r._process(0.04)
    assert(r.work.priority(1)==1 and r.sim_time==before)
    r.free()
    # With just one approach blocked, the authorized employee can change sides.
    r=_room(0,1)
    _dirty(r)
    r.layout.cells[Vector2i(1,1)]="plant"
    for tick in 500:
        r._process(0.04)
        if r.work.finished[1]:
            break
    assert(r.exchange.finish_count==1 and r.work.finished==[0,1])
    r.free()
    for ranks in [[3,0],[0,2],[3,1],[1,3],[0,0]]:
        _shift(ranks,25,720)
    for fps in [30,60]:
        _shift([0,2],fps,180)
    quit()

func _shift(ranks:Array,fps:int,seconds:int) -> void:
    var r=_room(ranks[0],ranks[1])
    var dt:=1.0/fps
    var empty:=0.0
    var dirty:=0.0
    var busy:=[0.0,0.0]
    var first:=[]
    var orders:={}
    var waits:=[]
    var distance:=INF
    var jump:=0.0
    var prev:=Vector2.INF
    var s=r.server
    for i in seconds*fps:
        r._process(dt)
        if r.kitchen.clean.is_empty():
            empty+=dt
        if not r.kitchen.used.is_empty():
            dirty+=dt
        if r.kitchen.phase!="idle":
            busy[0]+=dt
        if not s.job.is_empty():
            busy[1]+=dt
        var loc:Dictionary=r.dish_locations()
        var count:int=r.kitchen.used.size()+r.kitchen.clean.size()+int(r.kitchen.dish>=0)+int(s.wash_bowl>=0)+int(r.carried_set>=0)+int(r.pass_bowl>=0)
        for t in r.tables:
            count+=int(t.dish_id>=0)
        assert(loc.size()==6 and count==6 and r.tray_locations().size()==6)
        for id in 6:
            assert(loc.has(id))
        if s.job=="wash":
            assert(not s.held and not s.has_tray and r.carried_set==-1 and r.carried_tray==-1)
            assert(not r.layout.cells.has(Grid.cell(s.ground)) and r.sprites.has(s.pose))
            if s.clip in s.WASH_AT:
                assert(Grid.can_use_slot(s.ground,s.WASH_AT[s.clip]))
            if s.wash_bowl>=0:
                assert(r.work.owner==1 and r.work.bowl==s.wash_bowl)
                if prev.is_finite():
                    if prev.distance_to(loc[s.wash_bowl])>maxf(6.1,jump):
                        print("Discontinuity ",r.sim_time," ",s.clip," ",s.frame," ",prev," -> ",loc[s.wash_bowl])
                    jump=maxf(jump,prev.distance_to(loc[s.wash_bowl]))
                prev=loc[s.wash_bowl]
                assert((r.residue[s.wash_bowl]<0)==(s.clip in ["drain","wash_store"] or (s.walking and not s.flip)))
            else:
                prev=Vector2.INF
        for guest in r.tables:
            if guest.seated:
                distance=minf(distance,s.ground.distance_to(guest.walk))
        if r.work.owner>=0:
            assert(ranks[r.work.owner]>0)
    for row in r.events:
        if row[2]=="ready" and first.size()<4:
            first.append(row[0])
        if row[2]=="order":
            orders[row[1]]=row[0]
        if row[2]=="eat":
            waits.append(row[0]-orders[row[1]])
    var mean:float=waits.reduce(func(a,b):return a+b,0.0)/maxi(1,waits.size())
    print("ranks ",ranks," fps ",fps," first ",first," washes ",r.work.finished," empty ",snappedf(empty,0.01)," dirty ",snappedf(dirty,0.01)," busy ",busy," mean ",snappedf(mean,0.01)," closest ",distance," meals ",waits.size())
    assert(distance>=18.0)
    print("Peak held bowl travel ",jump)
    assert(jump<=6.1)
    if ranks==[0,0]:
        assert(r.work.finished==[0,0] and r.work.reason=="无人负责洗碗" and r.kitchen.clean.is_empty())
        r.work.staff[1].jobs.wash=Board.NORMAL
        for i in 25*60:
            r._process(0.04)
        assert(r.work.finished[1]>0 and r.bell_count>6)
    else:
        assert(waits.size()>=seconds/45.0 and r.work.finished[0]+r.work.finished[1]>0)
    r.free()
