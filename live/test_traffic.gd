extends SceneTree

func _init() -> void:
    call_deferred("_verify")

func _verify() -> void:
    var ok:=true
    for fps in [25,60,30]:
        var room=preload("res://dining_room.tscn").instantiate()
        root.add_child(room)
        room.set_process(false)
        var s=room.server
        var closest:=1e6
        var info:=[]
        var misses:=0
        var opening_wait:=0
        var stationary_steps:=0
        var longest:=0
        var previous:=Vector2.INF
        var first_sit:=-1.0
        for i in 720*fps:
            room._process(1.0/fps)
            stationary_steps=stationary_steps+1 if s.walking and previous==s.pos else 0
            longest=maxi(longest,stationary_steps)
            previous=s.pos
            if room.on_bridge<0:
                continue
            var g:Dictionary=room.tables[room.on_bridge]
            if g.id==2 and g.trip==0 and first_sit<0:
                if g.state=="enter" and g.stopped:
                    opening_wait+=1
                if g.state=="sit":
                    first_sit=room.sim_time
            var dist:float=g.walk.distance_to(s.ground)
            if dist<closest:
                closest=dist
                info=[room.sim_time,g.id,g.state,g.walk,g.direction,g.segment,s.job,s.table.get("id"),s.clip,s.ground]
            if dist<18.0:
                misses+=1
                if misses==1:
                    print("first conflict ",info)
        print("FPS ",fps," nearest ",closest," ",info," conflicts ",misses," orders ",room.table_orders)
        print("Opening wait ",float(opening_wait)/fps," s, reached chair ",first_sit)
        print("Longest service stride hold ",float(longest)/fps," s")
        ok=ok and longest<=ceilf(0.12*fps)
        ok=ok and misses==0 and room.table_orders>=18 and opening_wait<fps and first_sit>0 and first_sit<17
        room.free()
    quit(0 if ok else 1)
