extends SceneTree

const VARIANTS := ["A", "B", "C", "D"]
const EXPECTED_SIZE := Vector2i(512, 336)

func _init() -> void:
	var failures := 0
	for variant in VARIANTS:
		if not _check_variant(variant):
			failures += 1
	quit(1 if failures > 0 else 0)

func _check_variant(variant: String) -> bool:
	var scene_path := "res://%s.tscn" % variant
	var image_path := "res://../%s.png" % variant
	var packed := load(scene_path) as PackedScene
	if packed == null:
		push_error("%s: could not load %s" % [variant, scene_path])
		return false
	var room := packed.instantiate()
	if room == null or room.name != "Room":
		push_error("%s: scene root must be named Room" % variant)
		if room != null:
			room.free()
		return false

	var reference := Image.load_from_file(ProjectSettings.globalize_path(image_path))
	if reference == null or reference.is_empty():
		push_error("%s: could not load reference image %s" % [variant, image_path])
		room.free()
		return false
	if reference.get_size() != EXPECTED_SIZE * 3:
		push_error("%s: expected reference size %s, got %s" % [variant, EXPECTED_SIZE, reference.get_size()])
		room.free()
		return false
	reference.resize(512,336,Image.INTERPOLATE_NEAREST)
	reference.convert(Image.FORMAT_RGBA8)

	var sprite_count := room.get_child_count()
	var layout = JSON.parse_string(FileAccess.get_file_as_string("res://%s.json" % variant))
	if sprite_count != layout.objects.size():
		push_error("%s: mismatch against layout" % variant)
		room.free()
		return false
	var composed := Image.create_empty(EXPECTED_SIZE.x, EXPECTED_SIZE.y, false, Image.FORMAT_RGBA8)
	var unique_textures: Dictionary = {}
	var valid := true
	for child in room.get_children():
		if not child is Sprite2D:
			push_error("%s: child %s is not a Sprite2D" % [variant, child.name])
			valid = false
			continue
		var sprite := child as Sprite2D
		if sprite.centered:
			push_error("%s: %s must use centered=false" % [variant, sprite.name])
			valid = false
		if sprite.texture == null:
			push_error("%s: %s has no texture" % [variant, sprite.name])
			valid = false
			continue
		# Duplicate before flipping or converting; texture resources may share backing image data.
		var tile: Image = sprite.texture.get_image().duplicate()
		if tile == null or tile.is_empty():
			push_error("%s: %s texture has no image data" % [variant, sprite.name])
			valid = false
			continue
		tile.convert(Image.FORMAT_RGBA8)
		var key := sprite.texture.resource_path
		if key.is_empty():
			key = str(sprite.texture.get_instance_id())
		unique_textures[key] = true
		if sprite.flip_h:
			tile.flip_x()
		var pos := Vector2i(roundi(sprite.position.x), roundi(sprite.position.y))
		if pos.x < 0 or pos.y < 0 or pos.x + tile.get_width() > EXPECTED_SIZE.x or pos.y + tile.get_height() > EXPECTED_SIZE.y:
			push_error("%s: %s at %s with size %s is outside the reference image" % [variant, sprite.name, pos, tile.get_size()])
			valid = false
			continue
		composed.blend_rect(tile, Rect2i(Vector2i.ZERO, tile.get_size()), pos)

	var differences := 0
	var first_differences: Array[String] = []
	var low := EXPECTED_SIZE
	var high := Vector2i.ZERO
	for y in range(EXPECTED_SIZE.y):
		for x in range(EXPECTED_SIZE.x):
			if reference.get_pixel(x, y) != composed.get_pixel(x, y):
				if first_differences.size() < 6:
					first_differences.append("(%d,%d) %s -> %s" % [x, y, reference.get_pixel(x, y), composed.get_pixel(x, y)])
				low = low.min(Vector2i(x, y))
				high = high.max(Vector2i(x, y))
				differences += 1
	if differences > 0:
		push_error("%s: %d differing pixels, bounds %s..%s; samples: %s" % [variant, differences, low, high, "; ".join(first_differences)])
		valid = false
	if valid:
		print("%s: OK (%d sprites, %d unique textures, exact %dx%d match)" % [variant, sprite_count, unique_textures.size(), EXPECTED_SIZE.x, EXPECTED_SIZE.y])
	else:
		print("%s: FAILED (%d sprites, %d unique textures, %d differing pixels)" % [variant, sprite_count, unique_textures.size(), differences])
	room.free()
	return valid
