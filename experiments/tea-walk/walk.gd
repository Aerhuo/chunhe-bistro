extends Node2D

# Sampling is distance-based. Only this short study uses a straight route.
const ASSETS := "res://../../preview/CastStudy/WalkFlow/"
const ROOM := "res://../../preview/FourRooms/Godot/"
const ROOM_LEN := 70
const LOOP_LEN := 160
const TRAVEL := ROOM_LEN*2+LOOP_LEN*2
const SPEED := 20.0
# Absolute ticks in the 23-second study, independent of the walk cycle.
const BLINKS := [27, 105, 167, 246, 336, 410]
const LIDS := [0, 1, 1, 0] # half, closed, closed, half
var atlas: Dictionary
var gallery := Node2D.new()
var veranda := Sprite2D.new()
var walker := Node2D.new()
var actor := Sprite2D.new()
var eyelids := Sprite2D.new()
var bowl := Sprite2D.new()
var steam := Sprite2D.new()
var contacts := [Sprite2D.new(),Sprite2D.new()]
var tick := 0
var elapsed := 0.0
var textures := {}

func load_art(src:String) -> Texture2D:
    if not textures.has(src):
        var frame := Image.load_from_file(ProjectSettings.globalize_path(src).simplify_path())
        assert(frame != null and not frame.is_empty(), src)
        textures[src] = ImageTexture.create_from_image(frame)
    return textures[src]

func place(parent: Node, item: Sprite2D, source:String, x:int=0, y:int=0) -> void:
    item.texture = load_art(source)
    item.centered = false
    item.position = Vector2(x,y)
    parent.add_child(item)

func _ready():
    texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
    atlas = JSON.parse_string(FileAccess.get_file_as_string(ASSETS+"B-walk.json"))
    var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(ROOM+"A.json"))
    add_child(gallery)
    gallery.position = Vector2(-172,-101)
    for o in data.objects:
        if o.actor: continue
        var item := Sprite2D.new()
        place(gallery,item,ROOM+"textures/"+o.texture+".png",int(o.x),int(o.y))
        item.flip_h = o.flip
    place(self,veranda,ASSETS+"Veranda.png")
    add_child(walker)
    place(walker,Sprite2D.new(),ASSETS+"Shadow.png",-15,-5)
    for shade in contacts:
        place(walker,shade,ASSETS+"Sole.png")
    place(walker,actor,ASSETS+"B-walk.png",-int(atlas.origin[0]),-int(atlas.origin[1]))
    actor.hframes = int(atlas.stride)
    actor.vframes = 2
    place(actor,eyelids,ASSETS+"Eyelids.png",int(atlas.eyes[0]),int(atlas.eyes[1]))
    eyelids.hframes = 2
    place(walker,bowl,ASSETS+"Dish.png")
    var offset: Array = atlas.steam.offset
    place(bowl,steam,ASSETS+"DishSteam.png",int(offset[0]),int(offset[1]))
    steam.hframes = int(atlas.steam.frames)
    pose_at(0)

func _process(delta):
    elapsed += delta
    # Clamp the first sampling tick. Capture starts one frame before zero,
    # and a negative GDScript modulo would address the last cel.
    pose_at(maxi(0,roundi(elapsed*SPEED))%TRAVEL)

func pose_at(distance:int):
    tick = distance
    var tracking := distance >= ROOM_LEN*2
    var tracking_distance := distance-ROOM_LEN*2
    var local := tracking_distance%LOOP_LEN if tracking else distance%ROOM_LEN
    var serving := tracking and tracking_distance>=LOOP_LEN or (not tracking and distance>=ROOM_LEN)
    var travel := Vector2i(local,floori(local*0.5))
    gallery.visible = not tracking
    veranda.visible = tracking
    # Projected floor tile and support shoe are snapped with the same rounding.
    if tracking:
        # The patio repeats diagonally every 160 by 80 pixels.
        veranda.position = -Vector2(travel)
        walker.position = Vector2(96,84)
    else:
        walker.position = Vector2(232,173) + gallery.position + Vector2(travel)
    var step := local%actor.hframes
    for i in 2:
        var pos: Array = atlas["near" if i==0 else "far"][step]
        var air := int(pos[2])
        var f := (step+10*i)%actor.hframes
        var shade: Sprite2D = contacts[i]
        shade.position = Vector2(pos[0]-5, pos[1]+air-1)
        shade.modulate.a = 1.0 if air==0 and f<10 else (0.46 if air==1 or f==10 else 0.12)
    actor.frame_coords = Vector2i(step,int(serving))
    eyelids.visible = false
    for start in BLINKS:
        var phase: int = distance - start
        if phase >= 0 and phase < LIDS.size():
            eyelids.frame = LIDS[phase]
            eyelids.visible = true
            break
    bowl.visible = serving
    var anchor: Array = atlas.bowl[step]
    bowl.position = actor.position + Vector2(anchor[0],anchor[1])
    # Inherit the bowl's visibility and grip, with a separate heat cycle.
    steam.frame = distance % steam.hframes

