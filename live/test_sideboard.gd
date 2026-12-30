extends SceneTree
const Decor=preload("res://map_decor.gd")
const Grid=Decor.Grid
const Plan=preload("res://floor_plan.gd")

func _init() -> void:
    call_deferred("_verify")

func _verify() -> void:
    var cells:={}
    var reserved:={}
    var d=Decor.new(Rect2i(0,0,7,7),cells,reserved)
    var pivot:=Vector2i(3,3)
    assert(d.set_cabinet("oak",pivot,0))
    for i in 3:
        assert(d.set_top("oak",i,Decor.TOP_ITEMS[i]))
    var original:Dictionary=d.objects.oak.duplicate(true)
    for heading in 4:
        var obj:Dictionary=d.objects.oak
        assert(obj.heading==heading and cells.size()==3)
        for i in 3:
            var tile:Vector2i=pivot+(i-1)*Decor.FRONTS[(heading+1)%4]
            assert(obj.footprint[i]==tile and cells[tile]=="sideboard")
            assert(Decor.base(obj,i)==Grid.ground_center(tile))
            assert(obj.slots[i]==Decor.TOP_ITEMS[i])
        assert(d.rotate_cabinet("oak",1))
    assert(d.objects.oak==original)
    assert(d.place("pot","bamboo",pivot+Vector2i.RIGHT))
    assert(not d.rotate_cabinet("oak",-1) and d.objects.oak==original)
    assert(d.remove("pot"))
    reserved[pivot+Vector2i.RIGHT]=true
    assert(not d.rotate_cabinet("oak",1) and d.objects.oak==original)
    assert(not d.set_cabinet("oak",Vector2i.ZERO,3))
    assert(not d.set_cabinet("oak",pivot,4))
    assert(d.objects.oak==original and cells.size()==3)
    reserved.clear()
    for heading in 4:
        assert(d.set_cabinet("oak",pivot,heading,true))
        for i in 3:
            var obj:Dictionary=d.objects.oak
            var p:=Decor.base(obj,i)
            assert(Grid.cell(p)==obj.footprint[i])
            assert(p+Vector2(Decor.FRONTS[heading])*3==Grid.ground_center(obj.footprint[i]))
    for i in 4:
        var room=preload("res://sideboard_demo.tscn").instantiate()
        room.view=i
        root.add_child(room)
        room.set_process(false)
        assert(room.circuit.size()==12)
        var obj:Dictionary=room.layout.decor.objects.window
        var passes:={}
        var nearest:=1e5
        for frame in 1500:
            room._process(0.04)
            var g:Dictionary=room.departures[0]
            var tile:=Grid.cell(g.walk)
            assert(not room.layout.cells.has(tile))
            assert(not room.layout.cells.has(Grid.cell(room.server.ground)))
            var gap:float=g.walk.distance_to(room.server.ground)
            nearest=minf(gap,nearest)
            assert(gap>=Grid.SIDE-0.001)
            for j in 3:
                var relative:Vector2i=tile-obj.footprint[j]
                if relative==Decor.FRONTS[i] or relative==-Decor.FRONTS[i]:
                    passes[[j,relative]]=true
        assert(room.laps==4 and passes.size()==6)
        print("Heading ",i," visits ",passes.size()," sides, nearest server ",nearest)
        room.free()
    print("Rotation, occupied tiles, edge alignment, 4 routes OK")
    quit()
