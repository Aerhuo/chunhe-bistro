extends SceneTree

const Room=preload("res://dining_room.tscn")

func _init() -> void:
    root.unfocusable=true
    if DisplayServer.get_name()!="headless":
        root.position=Vector2i(-32000,-32000)
    call_deferred("_run")

func _run() -> void:
    var capture:=DisplayServer.get_name()!="headless"
    var folder:="res://../preview/Passing/after/"
    if capture:
        DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(folder))
    for fps in ([25] if capture else [25,30,60]):
        var r=Room.instantiate()
        root.add_child(r)
        r.set_process(false)
        var swap=r.exchange
        # Old route required an empty recess beside the kitchen.
        if not capture:
            r.layout.cells[Vector2i(6,-2)]="plant"
        var jobs:Dictionary=r.work.staff[0].jobs
        r.work.staff[0].jobs=r.work.staff[1].jobs
        r.work.staff[1].jobs=jobs
        var last:=[]
        var same:=[0,0]
        var held:=0
        var start:=-1
        var finish:=-1
        var shared:=0
        var still:=0
        var longest:=0
        var previous=Vector2.INF
        for tick in fps*(10 if capture else 80):
            r._process(1.0/fps)
            if swap.active:
                if start<0:
                    start=tick
                for i in 2:
                    if last.size() and last[i]==swap.points[i]:
                        same[i]+=1
                        held=maxi(held,same[i])
                    else:
                        same[i]=0
                    assert(not r.layout.cells.has(r.Grid.cell(swap.points[i])))
                if r.Grid.cell(swap.points[0])==r.Grid.cell(swap.points[1]):
                    shared+=1
                last=swap.points.duplicate()
            elif start>=0 and finish<0:
                finish=tick
            if not swap.active and r.server.walking and previous==r.server.pos:
                still+=1
                longest=maxi(longest,still)
            else:
                still=0
            previous=r.server.pos
            if capture:
                r.queue_redraw()
                await RenderingServer.frame_post_draw
                assert(root.get_texture().get_image().save_png(folder+"%04d.png"%tick)==OK)
        print(fps," FPS, exchange ",float(finish-start)/fps,"s, longest frozen step ",float(held)/fps,"s, shared ticks ",shared,", service hold ",float(longest)/fps,"s")
        assert(start>=0 and finish>start and finish-start<5*fps)
        assert(shared>0 and held<=ceilf(fps*0.08) and longest<=ceilf(fps*0.12))
        assert(r.work.back==1 and r.work.front==0)
        r.free()
    print("Passing checks passed")
    quit()
