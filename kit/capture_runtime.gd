extends SceneTree

const USAGE := "Expected --fixed-fps 25 -- [positive_frame_count] [directory_name] [positive_frame_step]"

func _init() -> void:
    root.unfocusable = true
    root.position = Vector2i(-32000, -32000)
    call_deferred("_capture")

func _fail(message: String) -> void:
    push_error(message)
    quit(1)

func _capture() -> void:
    var args := OS.get_cmdline_user_args()
    if args.size() > 3:
        _fail(USAGE)
        return
    var count := 180
    if args.size() > 0:
        if not args[0].is_valid_int() or args[0].to_int() <= 0:
            _fail(USAGE)
            return
        count = args[0].to_int()
    var stride := 1
    if args.size() == 3:
        if not args[2].is_valid_int() or args[2].to_int() <= 0:
            _fail(USAGE)
            return
        stride = args[2].to_int()
    var folder := "Capture"
    if args.size() >= 2:
        folder = args[1]
    if not folder.is_valid_filename() or folder.ends_with(".") or folder != folder.strip_edges():
        _fail("Invalid output directory name")
        return
    var output := ProjectSettings.globalize_path("res://../").simplify_path().path_join(folder)
    var status := DirAccess.make_dir_recursive_absolute(output)
    if status != OK:
        _fail("Cannot create %s: %s" % [output, error_string(status)])
        return
    if DisplayServer.get_name() != "Windows":
        _fail("Windows graphical display required")
        return
    var main_path: String = ProjectSettings.get_setting("application/run/main_scene")
    status = change_scene_to_file(main_path)
    if status != OK:
        _fail("Cannot load %s: %s" % [main_path, error_string(status)])
        return
    await scene_changed
    if not is_instance_valid(current_scene):
        _fail("Missing main scene")
        return
    var time_key := "sim_time" if "sim_time" in current_scene else "elapsed"
    var cash_key := "cash" if "cash" in current_scene else "revenue"
    if not (time_key in current_scene and cash_key in current_scene):
        _fail("Main scene lacks simulation clock or cash")
        return
    print("Recording ", count, " frames, step ", stride, " to ", output)
    for warmup in range(5):
        await RenderingServer.frame_post_draw
    var start_time := 0.0
    for index in range(count):
        await RenderingServer.frame_post_draw
        if not is_instance_valid(current_scene):
            _fail("Main scene exited during capture")
            return
        if index == 0:
            start_time = float(current_scene.get(time_key))
        elif absf(float(current_scene.get(time_key)) - start_time - index / 25.0) > 0.001:
            _fail("Check --fixed-fps 25 at frame %d %.6f vs %.6f" % [index,float(current_scene.get(time_key)), start_time + index/25.0])
            return
        if index % stride != 0:
            continue
        var image := root.get_texture().get_image()
        if image == null or image.is_empty():
            _fail("Empty viewport at frame %d" % index)
            return
        var path := output.path_join("frame%05d.png" % index)
        status = image.save_png(path)
        if status != OK:
            _fail("Cannot write %s: %s" % [path, error_string(status)])
            return
        if index % 25 == 0 or index + 1 == count:
            print("Captured %d/%d" % [index + 1, count])
    print("Engine time ",start_time," .. ",float(current_scene.get(time_key))," sales ",current_scene.get(cash_key))
    quit(0)
