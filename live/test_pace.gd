extends SceneTree

func _init() -> void:
    call_deferred("_run")

func _run() -> void:
    var room=preload("res://dining_room.tscn").instantiate()
    root.add_child(room)
    room.set_process(false)
    room.record_events=true
    var idle_dirty:=0
    var wash_count:=0
    var empty_distance:=0.0
    var idle_pending:=0
    var idle_streak:=0
    var longest_idle:=0
    for i in 18000:
        var pos:Vector2=room.server.ground
        var phase:String=room.kitchen.phase
        room._process(0.04)
        var pending:=false
        if room.server.job.is_empty() and room.server.actions.is_empty():
            for table in room.tables:
                if table.state in ["called","refill_called"]:
                    pending=true
                    break
        if pending:
            idle_pending+=1
            idle_streak+=1
            longest_idle=maxi(longest_idle,idle_streak)
        else:
            idle_streak=0
        if not room.server.has_tray:
            empty_distance+=pos.distance_to(room.server.ground)
        if room.kitchen.phase in ["idle","ready","prep"] and not room.kitchen.used.is_empty():
            idle_dirty+=1
        if phase=="wash" and room.kitchen.phase=="drain":
            wash_count+=1
    var starts:={}
    var totals:={}
    var maxima:={}
    var counts:={}
    var first:={}
    var fired:={}
    var pass_times:=[]
    var cook_seconds:=0.0
    var elder_wait:=-1.0
    var pairs:={"called":"receiving","refill_called":"refill_taking","ready":"carrying","order":"eat","dirty":"vacant","waiting_menu":"taking"}
    for row in room.events:
        var t:float=row[0]
        var id:int=row[1]
        var state:String=row[2]
        if state=="cooking":
            fired[id]=t
        if state=="ready":
            cook_seconds+=t-fired[id]
            pass_times.append(t)
        if state in pairs:
            starts[[id,pairs[state]]]=t
        if starts.has([id,state]):
            var delay:float=t-starts[[id,state]]
            if state=="eat" and id==2 and elder_wait<0:
                elder_wait=delay
            starts.erase([id,state])
            if not first.has(state):
                first[state]=delay
            totals[state]=totals.get(state,0.0)+delay
            maxima[state]=maxf(maxima.get(state,0.0),delay)
            counts[state]=counts.get(state,0)+1
        if state=="eat" and not first.has("first_meal"):
            first.first_meal=t
    for key in totals:
        totals[key]=snappedf(totals[key]/counts[key],0.01)
        maxima[key]=snappedf(maxima[key],0.01)
    var mean_prep:=cook_seconds/maxi(1,pass_times.size())
    print("PASS first four ",pass_times.slice(0,4)," total ",pass_times.size()," mean cooking to pass ",snappedf(mean_prep,0.01)," opening elder order to eat ",elder_wait)
    print("FIRST ",first)
    print("MEAN ",totals)
    print("COUNT ",counts)
    print("MAX ",maxima)
    print("IDLE_WITH_CALL_SECONDS ",idle_pending*0.04," LONGEST_IDLE_WITH_CALL_SECONDS ",longest_idle*0.04)
    print("DIRTY_IDLE ",idle_dirty*0.04," WASHED ",wash_count," EMPTY_TRAVEL ",empty_distance," CASH ",room.cash)
    # In the stock four-seat layout an outstanding bell should not see
    # a stationary server for longer than the time to cross one aisle.
    var responsive:bool=longest_idle<=25 and counts.get("receiving",0)>=12 and totals.get("receiving",INF)<5.0
    # Check both kitchen time and the wait at the end of the opening queue.
    var timely:bool=pass_times.size()>=4 and mean_prep<11.0 and elder_wait>0 and elder_wait<33.0
    room.free()
    quit(0 if responsive and timely else 1)
