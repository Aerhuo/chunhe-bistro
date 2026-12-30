extends SceneTree

func _init():
    root.unfocusable = true
    root.position = Vector2i(-32000,-32000)
    call_deferred("capture")

func fail(reason:String):
    push_error(reason)
    quit(1)

func capture():
    var dir := ProjectSettings.globalize_path("res://../../preview/CastStudy/WalkFlow/frames/").simplify_path()
    if DirAccess.make_dir_recursive_absolute(dir) != OK:
        fail("Cannot create frame directory")
        return
    if change_scene_to_file("res://Walk.tscn") != OK:
        fail("Cannot open preview")
        return
    await scene_changed
    var scene = current_scene
    for i in 4:
        await RenderingServer.frame_post_draw
    scene.elapsed = -1.0 / scene.SPEED
    for i in scene.TRAVEL:
        await RenderingServer.frame_post_draw
        if scene.tick != i:
            fail("Capture requires --fixed-fps 20, expected %d got %d" % [i,scene.tick])
            return
        var image = root.get_texture().get_image()
        if not image or image.get_size() != Vector2i(192,120):
            fail("Invalid viewport")
            return
        var err = image.save_png(dir.path_join("f%04d.png" % i))
        if err != OK:
            fail(error_string(err))
            return
    print("Godot viewport captured ",scene.TRAVEL," consecutive frames at 20 fps.")
    quit(0)

