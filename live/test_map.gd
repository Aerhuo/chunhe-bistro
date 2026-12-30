extends SceneTree
const Plan=preload("res://floor_plan.gd")
const Grid=Plan.Grid

func _init() -> void:
    call_deferred("_verify")

func _verify() -> void:
    var room=preload("res://dining_room.tscn").instantiate()
    root.add_child(room)
    room.set_process(false)
    var key:=InputEventKey.new()
    key.keycode=KEY_G
    key.pressed=true
    room._unhandled_input(key)
    assert(room.grid_review)
    room._unhandled_input(key)
    assert(not room.grid_review)
    var layout=room.layout
    var decor=layout.decor
    assert(room.scenery.window.size()==9 and room.scenery.rear.size()==8)
    var pond:={}
    for layer in room.scenery.values():
        for item in layer:
            assert(room.sprites.has(item.key))
            assert(Plan.screen_cell(item.pos)==item.tile)
    for item in room.scenery.pond:
        assert(Plan.terrain(item.tile)=="water" and not pond.has(item.tile))
        pond[item.tile]=true
    for tile in layout.water_plants:
        assert(pond.has(tile) and not layout.add_water_plant(tile,"lily"))
    assert(not layout.add_water_plant(Plan.DOOR,"lotus"))
    assert(not layout.add_water_plant(Plan.DOOR+Vector2i.DOWN,"reeds"))
    for v in range(7,16):
        assert(Plan.terrain(Vector2i(5,v))=="bridge")
        assert(not decor.place("pot","orange",Vector2i(5,v)))
    assert(decor.objects.size()==4 and decor.mounts.size()==6)
    assert(decor.objects.window.slots.size()==3)
    assert(not decor.mount("other","lamp",Vector2i(0,4),"window"))
    assert(not decor.mount("other","lamp",Vector2i(1,4),"window"))
    assert(not decor.mount("other","bell",Vector2i(1,-2),"rear"))
    assert(not decor.mount("spices","spiceRack",Vector2i(4,-2),"rear"))
    assert(decor.mounts.spices.tile==Vector2i(0,-2))
    var old:Dictionary=layout.cells.duplicate()
    assert(not decor.place("window","sideboard",Vector2i(0,2)))
    assert(not decor.place("window","sideboard",Vector2i(1,1)))
    assert(not decor.set_top("window",1,"flowers"))
    assert(not decor.set_top("left",0,"flowers"))
    assert(not decor.set_top("window",3,"flowers"))
    assert(not decor.place("left","bamboo",Plan.DOOR))
    assert(layout.cells==old)
    assert(decor.place("left","bamboo",Vector2i(0,5)))
    assert(decor.place("window","sideboard",Vector2i(0,2)))
    assert(decor.objects.window.slots[1]=="cat" and layout.free_cell(Vector2i(0,1)))
    assert(decor.place("window","sideboard",Vector2i(0,1)))
    assert(decor.place("left","bamboo",Vector2i(0,4)))
    assert(layout.cells==old)
    # A deliberately crowded room exercises all authored bends and
    # chained orders. Every single legally available cell is occupied.
    var count:=0
    for tile in layout.surfaces:
        var p:Vector2i=tile.cell
        assert(Plan.screen_cell(tile.pos)==p and Plan.terrain(p)=="floor")
        var expected:bool=layout.free_cell(p)
        var accepted:bool=decor.place("stress"+str(count),"planter",p)
        assert(accepted==expected)
        if accepted:
            count+=1
    assert(count>0)
    var guests:={}
    for frame in range(25*720):
        room._process(0.04)
        assert(not layout.cells.has(Grid.cell(room.server.ground)))
        assert(not layout.cells.has(Grid.cell(room.kitchen.ground)))
        for t in room.tables:
            if t.state in ["enter","leave"]:
                var p:=Grid.cell(t.walk)
                assert(p==t.chair or not layout.cells.has(p))
                if t.state=="leave":
                    guests[t.id]=true
    assert(guests.size()==4 and room.cash>0)
    print("Grid OK. Water ",pond.size()," plants ",layout.water_plants.size()," lanes ",layout.lanes.size()," filled ",count," sales ",room.cash)
    room.free()
    quit()