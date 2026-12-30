extends SceneTree

# Intercept draw calls without drawing the restaurant or mutating the project.
class Inspector extends "res://restaurant.gd":
    var commands: Array = []
    func _sprite(key:String,anchor:=Vector2.ZERO,mirror:=false) -> void:
        var c:Dictionary=sprites[key]
        var p := anchor.round()
        commands.append([key,int(p.x),int(p.y),1 if mirror else 0])

func _init() -> void:
    call_deferred("inspect")

func inspect():
    var room=Inspector.new()
    root.add_child(room)
    room.set_process(false)
    var frames := []
    var used := {}
    for i in range(2179):
        room._process(1.0/25)
        if i<4: continue
        room.commands=[]
        room._draw()
        for cmd in room.commands:
            used[cmd[0]]=used.get(cmd[0],0)+1
        frames.append(room.commands)
    var path=ProjectSettings.globalize_path("res://../kit/draws.json").simplify_path()
    var stream=FileAccess.open(path,FileAccess.WRITE)
    stream.store_string(JSON.stringify({"frames":frames,"uses":used}))
    stream.close()
    print(path," frames ",frames.size()," keys ",used.size()," cash ",room.cash)
    room.free()
    quit()

