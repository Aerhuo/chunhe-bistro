extends SceneTree

func _init():
    var scene=load("res://Room.tscn").instantiate()
    var info=JSON.parse_string(FileAccess.get_file_as_string("res://layout.json"))
    var image=Image.create_empty(512,336,false,Image.FORMAT_RGBA8)
    var reference=Image.load_from_file(ProjectSettings.globalize_path("res://../Map.png"))
    reference.resize(512,336,Image.INTERPOLATE_NEAREST)
    reference.convert(Image.FORMAT_RGBA8)
    var unique={}
    for i in range(scene.get_child_count()):
        var sprite=scene.get_child(i)
        var data:Dictionary=info.objects[i]
        if sprite.name!=data.id or sprite.flip_h!=data.flip or sprite.position!=Vector2(data.x,data.y):
            push_error(str("Map placement mismatch ",i))
            quit(1)
            return
        # In headless mode shared textures may return the same backing image.
        var tex:Image=sprite.texture.get_image().duplicate()
        tex.convert(Image.FORMAT_RGBA8)
        unique[sprite.texture.resource_path]=1
        if sprite.flip_h:
            tex.flip_x()
        image.blend_rect(tex,Rect2i(Vector2i.ZERO,tex.get_size()),Vector2i(sprite.position))
    var differences:=0
    var max_err:=0.0
    var lo:=Vector2i(512,336)
    var hi:=Vector2i.ZERO
    for y in range(336):
        for x in range(512):
            if reference.get_pixel(x,y)!=image.get_pixel(x,y):
                if differences<6:
                    print(x,",",y," ",reference.get_pixel(x,y)," -> ",image.get_pixel(x,y))
                lo=lo.min(Vector2i(x,y))
                hi=hi.max(Vector2i(x,y))
                var diff=reference.get_pixel(x,y)-image.get_pixel(x,y)
                max_err=maxf(max_err,max(abs(diff.r),abs(diff.g),abs(diff.b),abs(diff.a)))
                differences+=1
    print("bounds ",lo,hi," peak ",max_err)
    print("Room placements ",scene.get_child_count()," textures ",unique.size()," different pixels ",differences)
    scene.free()
    quit(0 if differences==0 else 1)
