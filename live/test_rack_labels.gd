extends SceneTree
const Labels=preload("res://rack_labels.gd")
const Grid=Labels.Grid
const Slot=Grid.Slot
const Level=Labels.Level
const Mode=Labels.Mode
const OUT="res://../preview/StockModes/"
var room
var failures:=0

func _init() -> void:
    if DisplayServer.get_name()!="headless":
        root.unfocusable=true
        root.position=Vector2i(-32000,-32000)
    call_deferred("_run")

func _check(condition:bool,detail:String) -> void:
    if not condition:
        failures+=1
        push_error(detail)

func _move(point:Vector2) -> void:
    var motion:=InputEventMouseMotion.new()
    motion.position=room.get_global_transform_with_canvas()*point
    root.push_input(motion,true)

func _cycle() -> void:
    var key:=InputEventKey.new()
    key.keycode=KEY_I
    key.pressed=true
    root.push_input(key,true)
    key.pressed=false
    root.push_input(key,true)

func _state(tag:String,expected:Array,hovered:=-1) -> void:
    room.queue_redraw()
    await RenderingServer.frame_post_draw
    var image:=root.get_texture().get_image()
    _check(room.rack_labels.hovered==hovered,tag+" unexpected hover "+str(room.rack_labels.hovered))
    for i in 3:
        var slot:int=Grid.RACKS[i]
        var transform:Transform2D=room.get_global_transform_with_canvas()
        var location:=Grid.center(slot)+Labels.OFFSET
        var observed:=image.get_pixelv(Vector2i(transform*(location+Vector2.ONE)))
        if expected[i]<0:
            _check(not observed in Labels.BACKGROUNDS,tag+" unexpected label "+str(i))
        else:
            var texture:Image=room.rack_labels.textures[expected[i]][room.grid.contents[slot].size()].get_image()
            var correct:=true
            for x in texture.get_width():
                for y in texture.get_height():
                    var color:=texture.get_pixel(x,y)
                    if color.a>0.5 and color.to_rgba32()!=image.get_pixelv(Vector2i(transform*(location+Vector2(x,y)))).to_rgba32():
                        correct=false
            _check(correct,tag+" incorrect digits or color at "+str(i))
    _check(image.save_png(OUT+tag+".png")==OK,"Cannot save "+tag)

func _run() -> void:
    room=preload("res://dining_room.tscn").instantiate()
    root.add_child(room)
    room.paused=true
    var labels=room.rack_labels
    _check(labels.mode==Mode.SMART,"Smart mode by default")
    for n in 13:
        var want:=Level.CRITICAL if n==0 else (Level.WARNING if n<=2 else Level.NORMAL)
        for slot in [Slot.CLEAN,Slot.TRAYS]:
            _check(Labels.severity(slot,n,6)==want,"Incorrect supply threshold")
        for owned in [1,6,8,12,13]:
            var limit:=mini(12,owned)
            var threshold:=ceili(5.0*limit/6.0)
            var expected:=Level.CRITICAL if n>=limit else (Level.WARNING if n>=threshold else Level.NORMAL)
            _check(Labels.severity(Slot.USED,n,owned)==expected,"Incorrect return threshold")
    if DisplayServer.get_name()=="headless":
        for mode in Mode.size():
            _check(labels.mode==mode,"Mode cycle failed")
            labels.hovered=-1
            _check((labels.visible_level(Slot.CLEAN,6,6)>=0)==(mode==Mode.ALWAYS),"Normal visibility")
            _check((labels.visible_level(Slot.USED,6,6)>=0)==(mode!=Mode.HIDDEN),"Alert visibility")
            labels.hovered=Slot.CLEAN
            _check(labels.visible_level(Slot.CLEAN,6,6)==Level.NORMAL,"Hover override")
            _cycle()
        _check(labels.mode==Mode.SMART,"Mode wrap failed")
        print("Smart thresholds and keyboard checks, failures ",failures)
        room.free()
        quit(1 if failures else 0)
        return
    DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(OUT))
    for i in 4:
        await RenderingServer.frame_post_draw
    var none:=[-1,-1,-1]
    _move(Vector2.ZERO)
    await _state("smart",none)
    _cycle()
    await _state("always",[0,0,0])
    _cycle()
    await _state("hidden",none)
    for i in 3:
        var slot:int=Grid.RACKS[i]
        var expected:=none.duplicate()
        expected[i]=0
        for point in [Grid.surface(slot),Grid.center(slot)+Vector2(-10,14)]:
            _move(point)
            await _state("hover"+str(i),expected,slot)
    _move(Grid.center(Slot.STOVE))
    await _state("off",none)
    _cycle()
    _move(Grid.surface(Slot.CLEAN)+Vector2.UP*10)
    await _state("inspect",[0,-1,-1],Slot.CLEAN)
    room.notification(Node.NOTIFICATION_WM_MOUSE_EXIT)
    await _state("leave",none)
    var g=room.grid
    var out_trays:=[]
    # Staged stock levels verify every warning, including all crockery in
    # the return bin. Each test bowl keeps its original ID.
    for i in 6:
        var id:int=g.take(Slot.CLEAN)
        room.residue[id]=0
        g.store(Slot.USED,"dirty_bowl",id)
        out_trays.append(g.take(Slot.TRAYS))
        g.tick(0.3)
        if i==3:
            await _state("low",[1,-1,1])
        if i==4:
            await _state("warning",[1,1,1])
    await _state("critical",[2,2,2])
    _cycle()
    await _state("always_red",[2,2,2])
    _cycle()
    await _state("silent",none)
    _move(Grid.center(Slot.USED))
    await _state("silent_hover",[-1,2,-1],Slot.USED)
    _move(Vector2.ZERO)
    _cycle()
    for i in 6:
        var id:int=g.take(Slot.USED)
        room.residue[id]=-1
        g.store(Slot.CLEAN,"clean_bowl",id)
        g.store(Slot.TRAYS,"tray",out_trays.pop_back())
    g.tick(0.3)
    await _state("restored",none)
    print("Rendered labels, hover, warnings, replenishment. Failures ",failures)
    room.free()
    quit(1 if failures else 0)
