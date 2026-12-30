extends Node2D

const ATLAS: Texture2D = preload("res://atlas.png")
const SCENE_PATH := "res://scene.json"

var _regions: Array[Rect2] = []
var _frames: Array = []
var _fps: float
var _index := 0
var _fraction := 0.0
var _speed := 1.0
var _paused := false


func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(SCENE_PATH))
	if not data is Dictionary or not data.has_all(["width", "height", "fps", "sprites", "frames"]):
		push_error("Missing or invalid scene data: " + SCENE_PATH)
		return
	_fps = float(data["fps"])
	if _fps <= 0.0 or data["frames"].is_empty():
		push_error("The animation requires a positive frame rate and at least one frame.")
		return
	get_window().content_scale_size = Vector2i(int(data["width"]), int(data["height"]))
	for sprite in data["sprites"]:
		_regions.append(Rect2(sprite[0], sprite[1], sprite[2], sprite[3]))
	_frames = data["frames"]
	queue_redraw()


func _draw() -> void:
	if _frames.is_empty():
		return
	var frame: Array = _frames[_index]
	for i in range(0, frame.size(), 3):
		var source := _regions[int(frame[i])]
		var position_px := Vector2(frame[i + 1], frame[i + 2])
		draw_texture_rect_region(ATLAS, Rect2(position_px, source.size), source)


func _process(delta: float) -> void:
	if _paused or _frames.is_empty():
		return
	_fraction += delta * _fps * _speed
	var advance := floori(_fraction)
	if advance > 0:
		_fraction -= advance
		_index = (_index + advance) % _frames.size()
		queue_redraw()


func _seek(frame: int, pause: bool) -> void:
	_index = posmod(frame, _frames.size())
	_fraction = 0.0
	_paused = pause
	queue_redraw()


func _unhandled_input(event: InputEvent) -> void:
	if _frames.is_empty():
		return
	if event is InputEventMouseButton:
		if event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
			_paused = not _paused
		return
	if not event is InputEventKey or not event.pressed:
		return
	if event.echo and event.keycode != KEY_LEFT and event.keycode != KEY_RIGHT:
		return
	match event.keycode:
		KEY_SPACE:
			_paused = not _paused
		KEY_R:
			_seek(0, false)
		KEY_LEFT:
			_seek(_index - 1, true)
		KEY_RIGHT:
			_seek(_index + 1, true)
		KEY_F:
			var window := get_window()
			if window.mode == Window.MODE_FULLSCREEN:
				window.mode = Window.MODE_WINDOWED
			else:
				window.mode = Window.MODE_FULLSCREEN
		KEY_1:
			_speed = 1.0
		KEY_2:
			_speed = 0.5
