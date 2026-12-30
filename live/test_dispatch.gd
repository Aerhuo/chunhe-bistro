extends SceneTree
const Room=preload("res://dining_room.tscn")
const Board=preload("res://work_board.gd")

func _init() -> void:
    if DisplayServer.get_name()!="headless":
        root.unfocusable=true
        root.position=Vector2i(-32000,-32000)
    call_deferred("_run")

func _room():
    var r=Room.instantiate()
    root.add_child(r)
    r.set_process(false)
    return r

func _exclusive(r,job:String,worker:int) -> void:
    for i in 2:
        r.work.staff[i].jobs[job]=1 if i==worker else 0

func _run() -> void:
    if DisplayServer.get_name()!="headless":
        if "--record-stove" in OS.get_cmdline_args():
            await _record_stove(false)
            await _record_stove(true)
        else:
            await _captures()
        quit()
        return
    var r=_room()
    for key in r.sprites:
        if key.begins_with("s0_") or (key.begins_with("chef") and key!="chefWok"):
            var other:String=("acheng_" if key.begins_with("s0_") else "xiaochun_")+key
            assert(r.sprites.has(other),other)
            assert(r.sprites[key].get("grip")==r.sprites[other].get("grip"),other)
    var options:=[{"task":"order","table":{"time":2.0}},{"task":"clear","table":{"time":9.0}}]
    assert(r._best_front(1,options).task=="clear")
    r.work.staff[1].jobs.order=1
    assert(r._best_front(1,options).task=="order")
    _exclusive(r,"order",-1)
    for i in 100:
        r._process(0.04)
    assert(r.table_orders==0 and r.work.reason=="无人负责点单")
    _exclusive(r,"order",1)
    for i in 1000:
        r._process(0.04)
        if r.server.held and r.server.job=="deliver":
            break
    assert(r.server.held and r.carried_set>=0)
    _exclusive(r,"deliver",0)
    _exclusive(r,"cook",1)
    var cooking:int=r.kitchen.target
    assert(cooking>=0)
    var last:int=r.work.completed[0].get("cook",0)
    for i in 800:
        r._process(0.04)
        if r.work.completed[0].get("cook",0)>last:
            break
    assert(r.work.completed[1].get("deliver",0)==1)
    assert(r.work.completed[0].get("cook",0)==last+1)
    r.free()
    for mode in ["swap","clear","solo","both","closed","blocked"]:
        _shift(mode)
    print("Dispatch tests passed")
    quit()

func _record_stove(swap:bool) -> void:
    var folder:="res://../preview/Stove/"+("chun/" if swap else "cheng/")
    DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(folder))
    var r=_room()
    if swap:
        for job in Board.JOBS:
            _exclusive(r,job,1 if job in ["cook","wash"] else 0)
    var count:=0
    var tail:=-1
    for tick in 1500:
        r._process(0.04)
        if not count and r.kitchen.phase!="cook":
            continue
        if r.server.held and r.server.job=="deliver" and tail<0:
            tail=86
        r.queue_redraw()
        await RenderingServer.frame_post_draw
        var path:=folder+"%04d.png"%count
        assert(root.get_texture().get_image().save_png(path)==OK)
        count+=1
        if tail==0:
            break
        if tail>0:
            tail-=1
    assert(tail==0)
    print(folder,count," frames")
    r.free()

func _captures() -> void:
    const OUT="res://../preview/Management/"
    DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(OUT))
    var r=_room()
    for job in Board.JOBS:
        _exclusive(r,job,1 if job in ["cook","wash"] else 0)
    var captured:={}
    for tick in 2500:
        r._process(0.04)
        var pose:=""
        if r.exchange.active and tick%20==0:
            pose="walk"+str(tick)
        elif r.server.held and r.server.job in ["deliver","clear"]:
            pose=r.server.job
        elif r.kitchen.phase=="cook":
            pose="cook"
        if pose.is_empty() or captured.has(pose):
            continue
        captured[pose]=true
        r.queue_redraw()
        await RenderingServer.frame_post_draw
        assert(root.get_texture().get_image().save_png(OUT+pose+".png")==OK)
    print("Captured role exchange ",captured.keys())
    r.free()

func _shift(mode:String) -> void:
    var r=_room()
    var w=r.work
    match mode:
        "swap","blocked":
            for job in Board.JOBS:
                _exclusive(r,job,1 if job in ["cook","wash"] else 0)
            if mode=="blocked":
                r.layout.cells[Vector2i(6,0)]="plant"
        "clear": _exclusive(r,"clear",0)
        "solo":
            for job in Board.JOBS:
                _exclusive(r,job,0)
        "both":
            for job in Board.JOBS:
                for i in 2:
                    w.staff[i].jobs[job]=2
        "closed": _exclusive(r,"clear",-1)
    var crossings:=0
    var handoff:=false
    var saw_refill:=false
    for tick in 25*280:
        r._process(0.04)
        assert(r.dish_locations().size()==6 and r.tray_locations().size()==6)
        if mode=="blocked" and tick==100:
            assert(w.blocked and r.table_orders==0)
            r.layout.cells.erase(Vector2i(6,0))
        if r.exchange.active:
            assert(r.server.job.is_empty() and r.kitchen.phase=="idle" and w.owner<0)
            # The corner is shared while walking, never while handling an item.
            assert(r.exchange.points[0]!=r.exchange.points[1])
            for point in r.exchange.points:
                assert(not r.layout.cells.has(r.Grid.cell(point)))
                for guest in r.tables:
                    if guest.seated:
                        assert(guest.walk.distance_to(point)>=18)
        else:
            for guest in r.tables:
                if guest.state in ["enter","leave"] and r.Grid.cell(guest.walk)==r.Grid.cell(r.server.ground):
                    crossings+=1
        if mode=="closed" and tick==25*110:
            assert(w.completed[1].get("clear",0)==0 and w.reason=="无人负责收桌")
            _exclusive(r,"clear",1)
        if mode=="clear" and r.server.job=="clear" and r.server.held and not handoff:
            assert(w.front==0)
            _exclusive(r,"clear",1)
            handoff=true
        if r.server.job=="refill":
            saw_refill=true
    print(mode," paid ",r.cash," swaps ",r.exchange.finish_count," shared ticks ",crossings," jobs ",w.completed)
    assert(r.cash>0 and r.served_count>=3)
    if mode in ["swap","blocked"]:
        assert(w.completed[0].get("order",0)>0 and w.completed[1].get("cook",0)>0)
        assert(w.completed[1].get("order",0)==0 and w.completed[0].get("cook",0)==0)
        assert(w.completed[0].get("clear",0)>0 and r.exchange.finish_count==1)
    if mode=="solo":
        assert(w.completed[1].is_empty() and w.completed[0].size()==5)
    if mode=="clear":
        assert(handoff and w.completed[0].get("clear",0)==1 and w.completed[1].get("clear",0)>0 and saw_refill)
    r.free()
