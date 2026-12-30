extends Node2D

const Plan = preload("res://floor_plan.gd")
const Service = preload("res://service.gd")
const MENU = Plan.MENU
const Chef = preload("res://chef.gd")
const PASS_DISH := Chef.PASS_DISH
const WALK_SPEED := [24.0,22.0,19.0]
const PULL_FRAMES := 15
const LOWER_FRAMES := 7
const SEAT_FRAMES := PULL_FRAMES+LOWER_FRAMES
const SIT_TIME := SEAT_FRAMES*0.064
const BITE := 3.6
const EAT_TIME := BITE*3 + 0.6
var atlas:Texture2D
var atlas_mask:=BitMap.new()
var vapor:Texture2D
var sprites:Dictionary
var layout:=Plan.new()
var tables:Array = layout.tables
var server := Service.new()
var kitchen := Chef.new()
const Work=preload("res://work_board.gd")
var work:=Work.new()
var exchange:=preload("res://shift_exchange.gd").new()
var panel:=preload("res://work_panel.gd").new()
signal meal_ready(table_id:int)
signal guest_called(table_id:int)
const TAP_STEP:=0.064
const CALL_AFTER:=0.72
const READ_SECONDS:=1.64
var table_player:=AudioStreamPlayer.new()
var table_calls:=0
var table_orders:=0
var table_socket:Vector2

@export var pass_bell := true
enum BellMount { COUNTER, ARCH, WALL, SIDE }
@export var bell_mount:BellMount=BellMount.WALL
# Separate wall fixture. Its hook belongs to the wall, never to a pass slot.
var scenery:={"bank":[],"pond":[],"base":[],"rear":[],"window":[],"behind":[],"front":[]}
var grid_review:=false
var bell_start := -1.0
var bell_count := 0
var bell_player := AudioStreamPlayer.new()
var garnish := 0
var sim_time := 0.0
var next_blink := 2.24
var blink_start := -1.0
var blink_index := 0
var cash := 0
var served_count:=0
var speed:=1
var bells_enabled:=true
var paused := false
var on_bridge := -1
var departures:Array = []
# Keep the menu ID on the physical bowl, including when two orders share the bin.
var residue:Array[int]=[]
var carried_set := -1
const Grid = Plan.Grid
const Slot = Grid.Slot
var grid:=kitchen.grid
const Labels=preload("res://rack_labels.gd")
var rack_labels:=Labels.new(Grid.LIMITS.max())
var trays:Array=grid.contents[Slot.TRAYS]
var carried_tray := -1
# The meal belongs to the pass until pickup, independent of both workers.
var pass_bowl := -1
var pass_table := -1
var events:Array = []
var record_events := false

func _ready() -> void:
    panel.top_level=true
    add_child(panel)
    draw.connect(panel.queue_redraw)
    for option in OS.get_cmdline_args():
        if option=="--front-wash":
            work.staff[Work.BACK].jobs.wash=Work.OFF
            work.staff[Work.FRONT].jobs.wash=Work.NORMAL
        if option=="--work-panel":
            panel.page=panel.STAFF
        if option.begins_with("--stock-labels="):
            var selection:=option.trim_prefix("--stock-labels=").to_upper()
            if Labels.Mode.has(selection):
                rack_labels.mode=Labels.Mode[selection]
        if option.begins_with("--bell="):
            var mode:=option.trim_prefix("--bell=").to_upper()
            if BellMount.has(mode):
                bell_mount=BellMount[mode]
        if option.begins_with("--directions="):
            var count := option.trim_prefix("--directions=").to_int()
            if count in [4,8,16]:
                server.directions=count
    texture_filter=CanvasItem.TEXTURE_FILTER_NEAREST
    atlas=load("res://atlas.png")
    atlas_mask.create_from_image_alpha(atlas.get_image())
    vapor=load("res://dish_steam.png")
    sprites=JSON.parse_string(FileAccess.get_file_as_string("res://atlas.json"))
    var framing:Dictionary=sprites._meta.viewport
    scale=Vector2.ONE*framing.scale
    position=Vector2(framing.x,framing.y)*scale
    assert(Vector2(framing.width,framing.height)*scale==Vector2(1536,864))
    var map:Dictionary=sprites._meta.mapGrid
    assert(map.side==Grid.SIDE and Vector2(map.first[0],map.first[1])==Grid.FIRST)
    assert(Vector2i(map.door[0],map.door[1])==Plan.DOOR)
    for part in map.parts:
        var tile:=Vector2i(part.u,part.v)
        scenery[part.layer].append({"key":part.key,"tile":tile,"pos":Plan.screen(tile)})
    grid_review="--map-grid" in OS.get_cmdline_args()
    if "--map-variant" in OS.get_cmdline_args():
        layout.decorate_variant()
    assert(sprites._meta.sideboard.height==layout.decor.HEIGHT)
    assert(sprites._meta.sideboard.width+2*layout.decor.INSET==Grid.SIDE)
    var metrics:Dictionary=sprites._meta.interaction
    assert(metrics.side==Grid.SIDE and metrics.height==Grid.HEIGHT and metrics.tableHeight==Grid.TABLE_HEIGHT and metrics.rack==-Grid.REST.y)
    assert(sprites._meta.chairPull.size()==PULL_FRAMES)
    assert(metrics.depth>0 and metrics.depth<=Grid.SIDE)
    assert(metrics.bowlRise==Grid.RISE[Slot.CLEAN] and metrics.trayRise==Grid.RISE[Slot.TRAYS])
    table_socket=Vector2(sprites._meta.tableBell[0],sprites._meta.tableBell[1])
    table_player.stream=preload("res://pass_bell.gd").tone(true)
    table_player.volume_db=-2.0
    table_player.max_polyphony=3
    add_child(table_player)
    guest_called.connect(_call_server)
    for t in tables:
        t.merge({"state":"waiting_menu","called_at":-10.0,"time":0.0,"food":-1,"kind":t.id,"portion":-1,"dish_id":-1,"tray_id":-1,
            "bill":0,"servings":0,"repeat_food":-1,"trip":0,"walk":t.aisle.back(),"direction":Vector2.ZERO,
            "segment":0,"distance":0.0,"stopped":false,"seated":true})
    # Opening stock lives in the dispensers. A staged meal may already be
    # in use in inspection scenes, but never creates surplus in a new shift.
    var mixed:bool="--rack-demo" in OS.get_cmdline_args()
    if mixed:
        # Historical mixed-stock fixture for spring/dirty-stack tests.
        kitchen.clean.resize(3)
        trays.resize(2)
        grid.store(Slot.CLEAN,"clean_bowl",4)
        for id in [5,6,7]:
            grid.store(Slot.USED,"dirty_bowl",id)
        for id in [3,4,5]:
            grid.store(Slot.TRAYS,"tray",id)
    residue.resize(kitchen.clean.size()+kitchen.used.size()+int(mixed))
    residue.fill(-1)
    for id in kitchen.used:
        residue[id]=id-5
    bell_player.stream=preload("res://pass_bell.gd").tone()
    add_child(bell_player)
    meal_ready.connect(_ring)
    # Only the dedicated mid-shift fixtures begin with food already out.
    if mixed or "--long-table-demo" in OS.get_cmdline_args():
        tables[1].food=1
        tables[1].state="eat"
        tables[1].portion=2
        tables[1].dish_id=3 if mixed else grid.take(Slot.CLEAN)
        tables[1].tray_id=2 if mixed else grid.take(Slot.TRAYS)
        tables[1].time=6.3
    if "--long-table-demo" in OS.get_cmdline_args():
        # Mid-shift seating fixture. Draw actual inventory, then use normal service.
        for i in [2,3]:
            var diner:Dictionary=tables[i]
            diner.food=2 if i==2 else 0
            diner.state="eat"
            diner.portion=2
            diner.time=0.0 if i==2 else 2.0
            diner.dish_id=grid.take(Slot.CLEAN)
            diner.tray_id=grid.take(Slot.TRAYS)
    else:
        _walk(tables[2],true)
        _advance_feet(tables[2],101.0)
    queue_redraw()

func _call_server(table_id:int) -> void:
    var t:Dictionary=tables[table_id]
    t.called_at=sim_time
    table_calls+=1
    # Headless shift tests advance minutes in a single engine tick.
    if bells_enabled and DisplayServer.get_name()!="headless":
        table_player.play()

func _ring(_table_id:int) -> void:
    if pass_bell:
        bell_start=sim_time
        bell_count+=1
        if bells_enabled and DisplayServer.get_name()!="headless":
            bell_player.play()

func _state(t:Dictionary,state:String) -> void:
    t.state=state
    t.time=0.0
    if record_events:
        events.append([snappedf(sim_time,0.01),t.id,state,t.food,cash])

# A walk cel advances only when the rendered sole advances. Summing
# floating distances separately disagrees at half pixels on reverse walks.
func _move_guest(t:Dictionary,point:Vector2) -> void:
    var delta:Vector2=(point.round()-t.walk.round()).abs()
    t.distance+=int(delta.x+delta.y)
    t.walk=point

func _process(delta:float) -> void:
    if panel.page>=0:
        return
    if rack_labels.notice_left>0:
        rack_labels.notice_left=maxf(0,rack_labels.notice_left-delta)
        if paused and rack_labels.notice_left==0:
            queue_redraw()
    if paused:
        return
    # Repeat normal ticks so pickup and drop frames are still evaluated at speed.
    for step in speed:
        _tick(delta)
    queue_redraw()

func _tick(delta:float) -> void:
    sim_time+=delta
    _advance_walkers(delta)
    for t in tables:
        _guest(t,delta)
    if not exchange.active and not exchange.pending:
        _seat_next()
    grid.tick(delta)
    _dispatch(delta)
    work.update_status(self)
    if server.clip=="wash_store" and server.wash_bowl>=0:
        grid.press(Slot.CLEAN,smoothstep(5,11,server.frame))
    if kitchen.phase=="replace":
        grid.press(Slot.CLEAN,(kitchen.frame-1)/5.0)
    if server.clip=="unload" and server.held and server.frame>5:
        grid.press(Slot.USED,(server.frame-5)/6.0)
    if server.clip=="stow" and server.has_tray and server.frame>4:
        grid.press(Slot.TRAYS,(server.frame-4)/6.0)
    if sim_time>=next_blink and _eyes_visible():
        blink_start=sim_time
        next_blink=sim_time+[3.68,4.28,2.84,3.56,4.16][blink_index%5]
        blink_index+=1

func _advance_walkers(delta:float) -> void:
    for g in departures:
        _move_guest(g,g.walk+Vector2.DOWN*WALK_SPEED[g.kind%3]*delta)
    while not departures.is_empty() and departures.front().walk.y>=Plan.BRIDGE.y:
        departures.pop_front()

func _oldest(state:String) -> Dictionary:
    var best := {}
    for t in tables:
        if t.state==state and (state not in ["called","refill_called","order","paid"] or Grid.can_use(t.walk,t.cell)) and (best.is_empty() or t.time>best.time):
            best=t
    return best

func _pass_open(stand:Vector2) -> bool:
    return layout.pass_access(Vector2i(Slot.PASS,0),stand)

# The authored routes use opposing docks. A single open side could be
# shared by turns only when both routes can actually reach it.
func can_handoff() -> bool:
    return _pass_open(Chef.WINDOW) and _pass_open(Plan.PASS)

# Candidates are compared only at a safe boundary. Each person can have
# several permissions, with no implicit permission from a costume or lane.
func _front_options() -> Array:
    var options:=[]
    var clear_ok:=grid.accepts(Slot.USED,"dirty_bowl") and grid.accepts(Slot.TRAYS,"tray")
    for t in tables:
        var task:String=Work.FRONT_TASKS.get(t.state,"")
        if task.is_empty() or not _can_work(t):
            continue
        if task=="deliver" and not _pass_open(Plan.PASS):
            continue
        if task=="clear" and not clear_ok:
            continue
        if task=="order" and not Grid.can_use(t.walk,t.cell):
            continue
        options.append({"task":task,"table":t})
    return options

func _best_front(person:int,options:Array) -> Dictionary:
    var best:Dictionary={}
    var top:=-1.0
    for job in options:
        var score:=work.score(person,job.task,job.table.time)
        if score>top:
            best=job
            top=score
    return best

func _can_cook(ticket:Dictionary) -> bool:
    # Reserve a free pass, or one whose previous delivery is already claimed.
    # Never strand a cook behind a meal only that same worker can deliver.
    return not ticket.is_empty() and not kitchen.clean.is_empty() and not trays.is_empty() and can_handoff() and (pass_table<0 or tables[pass_table].state=="pickup")

func _pair_value(a:float,b:float) -> float:
    return maxf(a,b)*10000.0+minf(a,b)

func _pair_score(cook:int,waiter:int,ticket:Dictionary,options:Array) -> float:
    var stove:=-1.0 if ticket.is_empty() else work.score(cook,"cook",ticket.time)
    var floor_job:=_best_front(waiter,options)
    var dining:=-1.0 if floor_job.is_empty() else work.score(waiter,floor_job.task,floor_job.table.time)
    # Compare the best assignment first, then the second. Equal pairings
    # keep their positions instead of walking around the island for no gain.
    var best:=_pair_value(stove,dining)
    # The sink can be reached from either lane but can only be assigned once.
    if work.owner<0 and not kitchen.used.is_empty() and grid.accepts(Slot.CLEAN,"clean_bowl"):
        var age:=sim_time-work.dirty_since if work.dirty_since>=0 else 0.0
        if work.available(layout,work.back):
            best=maxf(best,_pair_value(work.score(cook,"wash",age),dining))
        if work.available(layout,work.front):
            best=maxf(best,_pair_value(stove,work.score(waiter,"wash",age)))
    return best

func _dispatch(dt:float) -> void:
    if exchange.active:
        exchange.advance(self,dt)
        return
    work.blocked=false
    var front_free:=server.job.is_empty() or server.can_chain()
    var back_free:=kitchen.phase in ["idle","prep"]
    if front_free or back_free:
        var options:=_front_options()
        var ticket:=_oldest("order")
        if not _can_cook(ticket):
            ticket={}
        exchange.pending=_pair_score(work.front,work.back,ticket,options)>_pair_score(work.back,work.front,ticket,options)
        if exchange.pending and not exchange.clear_path(self):
            exchange.pending=false
            work.blocked=true
        if exchange.pending and on_bridge==1:
            # The guest uses the end of the counter. Let them clear it first.
            exchange.pending=false
        if exchange.pending and back_free and server.job.is_empty():
            kitchen.enter("idle")
            exchange.begin(self)
            exchange.advance(self,dt)
            return
    if not exchange.pending or not back_free:
        _kitchen(dt)
    if not exchange.pending or not server.job.is_empty():
        _service(dt)

func _wash_score(person:int) -> float:
    if not work.can_claim(self,person):
        return -1.0
    return work.score(person,"wash",sim_time-work.dirty_since if work.dirty_since>=0 else 0.0)

func _assign_back_wash(can_fill:bool) -> bool:
    if exchange.pending:
        return false
    var weight:=_wash_score(work.back)
    if weight<0:
        return false
    if server.job.is_empty() and _wash_score(work.front)>weight:
        var front_task:=_best_front(work.front,_front_options())
        if front_task.is_empty() or _wash_score(work.front)>work.score(work.front,front_task.task,front_task.table.time):
            return false
    if can_fill:
        var ticket:=_oldest("order")
        if not ticket.is_empty() and work.score(work.back,"cook",ticket.time)>=weight:
            return false
    return work.claim(self,work.back)

func _kitchen(dt:float) -> void:
    if not kitchen.can_operate(kitchen.phase):
        return
    kitchen.time+=dt*(work.staff[work.back].speed.wash if kitchen.phase=="wash" else 1.0)
    if kitchen.phase=="prep" and (work.can_claim(self,work.back) or not _oldest("order").is_empty() or not work.priority(work.back,"cook")):
        kitchen.enter("idle")
    match kitchen.phase:
        "idle":
            var ticket := _oldest("order")
            # The wok and the pass are separate work surfaces. Start the
            # next order while the server is finishing the previous pickup.
            var can_fill := work.priority(work.back,"cook")>0 and _can_cook(ticket)
            if _assign_back_wash(can_fill):
                kitchen.enter("fetch")
            elif can_fill:
                kitchen.target=ticket.id
                _state(ticket,"cooking")
                kitchen.enter("cook")
                kitchen.duration=MENU[ticket.food].cook
                if garnish>0:
                    garnish-=1
                    kitchen.duration-=0.48
                kitchen.duration/=work.staff[work.back].speed.cook
            elif work.priority(work.back,"cook") and kitchen.time>=4.2 and garnish<3 and server.clip!="record" and ticket.is_empty() and kitchen.used.is_empty():
                kitchen.enter("prep")
        "prep":
            if kitchen.time>=3.84:
                garnish+=1
                kitchen.enter("idle")
        "cook":
            if kitchen.time>=kitchen.duration:
                kitchen.enter("to_clean")
        _:
            kitchen.sample()
            if kitchen.time<kitchen.TIMES[kitchen.phase]:
                return
            match kitchen.phase:
                "to_clean": kitchen.enter("reach_clean")
                "reach_clean":
                    if not kitchen.can_operate("lift"):
                        return
                    kitchen.dish=grid.take(Slot.CLEAN)
                    kitchen.enter("lift")
                "lift": kitchen.enter("to_stove")
                "to_stove": kitchen.enter("scoop")
                "scoop": kitchen.enter("to_board")
                "to_board":
                    if not grid.accepts(Slot.PASS,"meal") or trays.is_empty() or server.clip=="stow":
                        return
                    kitchen.level=Grid.layer(trays.size()-1)
                    kitchen.enter("lower")
                "lower": kitchen.enter("settle")
                "settle":
                    kitchen.tray=grid.take(Slot.TRAYS)
                    kitchen.enter("raise")
                "raise": kitchen.enter("carry")
                "carry": kitchen.enter("place")
                "place":
                    assert(pass_table<0 and pass_bowl<0)
                    pass_bowl=kitchen.dish
                    pass_table=kitchen.target
                    grid.store(Slot.PASS,"meal",kitchen.tray)
                    kitchen.dish=-1
                    kitchen.target=-1
                    kitchen.tray=-1
                    _state(tables[pass_table],"ready")
                    work.done(work.back,"cook")
                    meal_ready.emit(pass_table)
                    # On the way back the return bin comes before the stove.
                    var queued:=not _oldest("order").is_empty() and not kitchen.clean.is_empty() and not trays.is_empty()
                    var rinse:=_assign_back_wash(queued)
                    kitchen.enter("to_bin" if rinse else "return")
                "return": kitchen.enter("idle")
                "fetch","to_bin": kitchen.enter("reach_used")
                "reach_used":
                    if not kitchen.can_operate("unload"):
                        return
                    kitchen.dish=work.pickup(grid,work.back)
                    kitchen.enter("unload")
                "unload": kitchen.enter("swing")
                "swing": kitchen.enter("bring")
                "bring": kitchen.enter("dip")
                "dip": kitchen.enter("wash")
                "wash":
                    residue[kitchen.dish]=-1
                    kitchen.enter("drain")
                "drain": kitchen.enter("gather")
                "gather": kitchen.enter("restock")
                "restock": kitchen.enter("replace")
                "replace":
                    work.deliver(grid,work.back,kitchen.dish)
                    kitchen.dish=-1
                    kitchen.enter("let_go")
                "let_go": kitchen.enter("home")
                "home": kitchen.enter("idle")

func _conflict(guest_id:int,job_id:int) -> bool:
    # Only the two approaches to the far side cross the service lane.
    return guest_id==job_id or (guest_id in [1,2] and job_id>=2)

func _can_work(t:Dictionary) -> bool:
    if on_bridge<0:
        return true
    var g:Dictionary=tables[on_bridge]
    if g.id==t.id:
        return false
    if g.state not in ["enter","leave"] or not _conflict(g.id,t.id):
        return true
    if g.state=="leave":
        return g.walk.y>=Plan.GATE.y or g.walk.x>=Plan.BRIDGE_X+Grid.SIDE
    return g.walk.x<=Plan.GUEST_LANE or g.walk.y>Plan.CROSSING.y or g.walk.x>=Plan.CROSSING.x

func _available(state:String) -> Dictionary:
    var best:Dictionary={}
    for t in tables:
        if t.state!=state or not _can_work(t):
            continue
        if state in ["called","refill_called"] and not Grid.can_use(t.walk,t.cell):
            continue
        if best.is_empty() or t.time>best.time:
            best=t
    return best

func _service(dt:float) -> void:
    if not exchange.pending and (server.job.is_empty() or server.can_chain()):
        var chosen:=_best_front(work.front,_front_options())
        var score:=-1.0 if chosen.is_empty() else work.score(work.front,chosen.task,chosen.table.time)
        if _wash_score(work.front)>score:
            if server.job.is_empty() and work.claim(self,work.front):
                server.start_wash(work.staff[work.front].speed.wash)
                return
            # Finish walking back to the return bin before picking up a bowl.
        elif not chosen.is_empty():
            var target:Dictionary=chosen.table
            var task:String=chosen.task
            var aisle_busy:bool=on_bridge>=0 and tables[on_bridge].walk.y<=Plan.GATE.y and tables[on_bridge].state in ["enter","leave"]
            var next:String={"order":"claimed","clear":"clearing","deliver":"pickup"}[task]
            var pace:float=work.staff[work.front].speed[task]
            if target.state=="refill_called":
                task="refill"
                next="refill_claimed"
            elif target.state=="repeat_wait":
                next="collecting"
            server.start(target,task,aisle_busy,pace)
            _state(target,next)
            return
        elif server.job.is_empty():
            return
    # The first worker to reach the rim owns its top layer through release.
    # Wait in the first hand pose if the other worker is already lifting.
    if server.clip=="stow" and server.has_tray and kitchen.phase in ["lower","settle","raise"]:
        return
    if server.clip=="unload" and server.held and (kitchen.phase=="unload" or (work.owner==work.back and not work.started)):
        return
    if server.clip=="wash_store" and server.wash_bowl>=0 and kitchen.phase in ["reach_clean","lift"]:
        return
    var event := server.step(dt)
    var t := server.table
    match event:
        "wash_pickup":
            server.wash_bowl=work.pickup(grid,work.front)
        "washed":
            residue[server.wash_bowl]=-1
        "wash_put":
            work.deliver(grid,work.front,server.wash_bowl)
            server.wash_bowl=-1
        "refill_taking":
            assert(t.seated and t.portion==0 and t.state=="refill_claimed" and server.can_operate("record"))
            _state(t,"refill_taking")
        "refill_recorded":
            assert(t.state=="refill_taking" and t.dish_id>=0 and t.tray_id>=0)
            t.repeat_food=t.food
            table_orders+=1
            work.done(work.front,"order")
            _state(t,"repeat_wait")
        "present":
            assert(t.state=="claimed" and server.can_operate("give"))
            _state(t,"receiving")
        "received":
            assert(t.state=="receiving" and server.can_operate("give"))
            _state(t,"reading")
        "taking":
            assert(t.state=="reading" and t.food>=0 and server.can_operate("record"))
            _state(t,"taking")
        "ordered":
            assert(t.state=="taking" and server.can_operate("record"))
            table_orders+=1
            work.done(work.front,"order")
            _state(t,"order")
        "take":
            assert(pass_table==t.id and pass_bowl>=0)
            carried_tray=grid.take(Slot.PASS)
            carried_set=pass_bowl
            pass_bowl=-1
            pass_table=-1
            _state(t,"carrying")
        "set":
            assert(t.state=="carrying" and t.seated and t.tray_id<0 and t.dish_id<0 and t.portion<0)
            t.tray_id=carried_tray
            carried_tray=-1
            t.dish_id=carried_set
            carried_set=-1
            t.portion=2
            _state(t,"placed")
        "served":
            served_count+=1
            work.done(work.front,"deliver")
            _state(t,"eat")
        "lift":
            assert(t.portion==0 and t.tray_id>=0 and t.dish_id>=0)
            assert(t.state=="clearing" or (t.state=="collecting" and t.repeat_food>=0))
            carried_tray=t.tray_id
            t.tray_id=-1
            carried_set=t.dish_id
            t.dish_id=-1
            t.portion=-1
        "cleared":
            _state(t,"returning_set" if t.repeat_food>=0 else "vacant")
        "drop_bowl":
            grid.store(Slot.USED,"dirty_bowl",carried_set)
            carried_set=-1
        "store_tray":
            grid.store(Slot.TRAYS,"tray",carried_tray)
            carried_tray=-1
            work.done(work.front,"clear")
            if t.state=="returning_set":
                assert(t.repeat_food>=0 and t.seated and t.dish_id<0 and t.tray_id<0 and carried_set<0)
                t.food=t.repeat_food
                t.repeat_food=-1
                _state(t,"order")

func _return_bowl() -> Vector2:
    var u:=smoothstep(7,12,server.frame)
    return _grip().lerp(kitchen.used_point(kitchen.used.size()),u).round()

func _return_tray() -> Vector2:
    if server.clip=="stow":
        return _grip().lerp(rack_point(trays.size()),smoothstep(4,11,server.frame)).round()
    return _grip()

func _guest(t:Dictionary,dt:float) -> void:
    if t.state in ["sit","enjoyed","refill_called","refill_claimed","refill_taking","repeat_wait","collecting","returning_set","waiting_menu","receiving","reading","called","claimed","taking","order","eat","paid","rise"] and not Grid.can_use(t.walk,t.cell):
        return
    t.time+=dt
    match t.state:
        "enter","leave":
            _advance_feet(t,dt*WALK_SPEED[t.kind%3])
        "sit":
            if t.time>=SIT_TIME:
                t.seated=true
                on_bridge=-1
                _state(t,"waiting_menu")
        "reading":
            if t.time>=READ_SECONDS and server.clip=="listen" and server.table.id==t.id and server.can_operate("listen"):
                t.food=(t.id+t.trip)%MENU.size()
        "waiting_menu","enjoyed":
            if t.time>=CALL_AFTER:
                _state(t,"refill_called" if t.state=="enjoyed" else "called")
                guest_called.emit(t.id)
        "eat":
            if t.time>=BITE*2+2.25:
                t.portion=0
                residue[t.dish_id]=t.food
            elif t.time>=BITE+0.25:
                t.portion=1
            if t.time>=EAT_TIME:
                t.servings+=1
                t.bill+=MENU[t.food].price
                if wants_another(t):
                    _state(t,"enjoyed")
                else:
                    cash+=t.bill
                    _state(t,"paid")
        "rise":
            if t.time>=SIT_TIME:
                _walk(t,false)

# A favourite dish can earn one extra serving per visit.
func wants_another(t:Dictionary) -> bool:
    const FAVOURITES:=[1,1,0,2,0,1]
    return t.servings==1 and FAVOURITES[t.kind]==t.food

func _seat_next() -> void:
    if on_bridge>=0:
        return
    var leaving := _oldest("paid")
    if not leaving.is_empty() and leaving.time>=0.8 and Grid.can_use(leaving.walk,leaving.cell):
        if server.job!="" and _conflict(leaving.id,server.table.id) and (server.ground.y>Plan.CROSSING.y-Grid.SIDE*0.5-2 or server.clip not in ["back","backCarry"]):
            return
        var path:=layout.exit_path(leaving.chair)
        if path.is_empty():
            return
        leaving.path=path
        on_bridge=leaving.id
        leaving.seated=false
        leaving.walk=leaving.aisle.back()
        _state(leaving,"rise")
        return
    # The centre of the bridge is one lane. Do not spawn an incoming
    # diner inside someone heading out of view.
    if not departures.is_empty():
        return
    var open := _oldest("vacant")
    if not open.is_empty() and open.time>0.7:
        open.trip+=1
        open.kind=(open.id+3*open.trip)%6
        open.food=-1
        open.bill=0
        open.servings=0
        open.repeat_food=-1
        open.called_at=-10.0
        _walk(open,true)

func _walk(t:Dictionary,entering:bool) -> void:
    on_bridge=t.id
    t.seated=false
    if entering:
        t.path=t.aisle
    t.segment=0
    t.walk=t.path.front()
    t.distance=0.0
    t.stopped=false
    t.direction=t.path[1]-t.walk
    _state(t,"enter" if entering else "leave")

func _advance_feet(t:Dictionary,distance:float) -> void:
    var entering:bool=t.state=="enter"
    t.stopped=false
    while distance>0.0001:
        var next:Vector2=t.path[t.segment+1]
        # Yield only at the actual crossing, never for the whole bridge.
        if t.walk.y==next.y and t.walk.y<Plan.GATE.y and minf(t.walk.x,next.x)<=Plan.BRIDGE_X and maxf(t.walk.x,next.x)>Plan.BRIDGE_X:
            if server.job!="" and (_conflict(t.id,server.table.id) or (server.ground.x>Plan.GUEST_LANE and server.ground.y>Plan.PASS.y)):
                if not entering or not server.crossing_clear(t.walk,next,WALK_SPEED[t.kind%3],READ_SECONDS):
                    t.stopped=true
                    return
        t.direction=next-t.walk
        var step := minf(distance,t.direction.length())
        _move_guest(t,t.walk.move_toward(next,step))
        distance-=step
        if t.walk.distance_to(next)<0.001:
            t.walk=next
            t.segment+=1
            if t.segment<t.path.size()-1:
                continue
            if entering:
                if not Grid.can_use(t.walk,t.cell):
                    t.segment-=1
                    return
                _state(t,"sit")
                return
            else:
                # Once off the floor, the diner is independent of the table.
                departures.append({"kind":t.kind,"walk":t.walk,"distance":t.distance,
                    "direction":Vector2.DOWN,"state":"leave","stopped":false})
                on_bridge=-1
                _state(t,"dirty")
                return

func _notification(what:int) -> void:
    if what in [NOTIFICATION_WM_MOUSE_EXIT,NOTIFICATION_WM_WINDOW_FOCUS_OUT]:
        rack_labels.pointer=Vector2.INF
        panel.pointer=Vector2.INF
        queue_redraw()

func _unhandled_input(event:InputEvent) -> void:
    if panel.handle(event):
        if event is InputEventMouseMotion:
            return
        work.update_status(self)
        rack_labels.pointer=Vector2.INF
        queue_redraw()
        return
    if event is InputEventMouseMotion:
        rack_labels.pointer=make_canvas_position_local(event.position).floor()
        if paused:
            queue_redraw()
    if event is InputEventKey and event.pressed and not event.echo and event.keycode==KEY_I:
        rack_labels.cycle()
        queue_redraw()
    if event is InputEventKey and event.pressed and not event.echo and event.keycode==KEY_G:
        grid_review=not grid_review
        queue_redraw()
    if event.is_action_pressed("ui_accept"):
        paused=not paused
        queue_redraw()


func _skin(key:String) -> String:
    var variant:=""
    if key.begins_with("chef") and work.staff[work.back].look=="s0":
        variant="xiaochun_"+key
    elif key.begins_with("s0_") and work.staff[work.front].look=="chef":
        variant="acheng_"+key
    return variant if not variant.is_empty() and sprites.has(variant) else key

func _sprite(key:String,anchor:=Vector2.ZERO,mirror:=false,cutoff:=0,explicit_look:=false) -> void:
    if not explicit_look:
        key=_skin(key)
    var cell:Dictionary=sprites[key]
    var source := Rect2(cell.x,cell.y,cell.w,cell.h)
    var offset := Vector2(cell.dx,cell.dy)
    if cutoff<0:
        source.size.y=minf(source.size.y,cutoff-offset.y)
    if mirror:
        # Reflect around the registered foot pixel, including asymmetric trims.
        draw_set_transform(anchor.round()+Vector2.RIGHT,0,Vector2(-1,1))
        draw_texture_rect_region(atlas,Rect2(offset,source.size),source)
        draw_set_transform(Vector2.ZERO,0,Vector2.ONE)
    else:
        draw_texture_rect_region(atlas,Rect2(anchor.round()+offset,source.size),source)

func _anim(count:int,fps:float,offset:=0) -> int:
    return (floori(sim_time*fps)+offset)%count

func _steam(pos:Vector2,offset:=0) -> void:
    _sprite("steam"+str(_anim(24,10,offset)),pos)

func _vapor(id:int,pos:Vector2) -> void:
    var source := Rect2(_anim(32,20,id*9)*16,0,16,16)
    draw_texture_rect_region(vapor,Rect2(pos+Vector2(-8,-27),source.size),source)

func _food(id:int,portion:int,pos:Vector2,hot:=false) -> void:
    if hot:
        _vapor(id,pos)
    _sprite("food%d_%d" % [id,portion],pos)

func _empty(id:int,point:Vector2) -> void:
    var scraps:=residue[id]
    if scraps>=0:
        _sprite("leftovers"+str(scraps),point)
    else:
        _food(0,0,point)

func _tray(pos:Vector2,mirror:bool,resting:bool) -> void:
    if resting:
        _sprite("trayShade",pos,mirror)
    _sprite("dishTray",pos,mirror)

func _pass_meal() -> void:
    if pass_table>=0:
        _tray(PASS_DISH,false,true)
        _food(tables[pass_table].food,2,PASS_DISH,true)

# Used by the headless shift test and recorded alongside each captured frame.
func dish_locations() -> Dictionary:
    var places := {}
    for index in kitchen.clean.size():
        places[kitchen.clean[index]]=grid.stored_point(Slot.CLEAN,index)
    for index in kitchen.used.size():
        places[kitchen.used[index]]=grid.stored_point(Slot.USED,index)
    if pass_bowl>=0:
        places[pass_bowl]=PASS_DISH
    if kitchen.dish>=0:
        places[kitchen.dish]=kitchen.tray_point(sprites)
    if carried_set>=0:
        places[carried_set]=_return_bowl() if server.clip=="unload" else _grip()
    if server.wash_bowl>=0:
        places[server.wash_bowl]=_wash_point()
    for table in tables:
        if table.dish_id>=0:
            places[table.dish_id]=table.plate
    return places

func rack_point(index:int) -> Vector2:
    return Grid.surface(Slot.TRAYS,index)

func tray_locations() -> Dictionary:
    var places:Dictionary={}
    for index in trays.size():
        places[trays[index]]=grid.stored_point(Slot.TRAYS,index)
    if pass_table>=0:
        places[grid.contents[Slot.PASS].front()]=PASS_DISH
    if kitchen.tray>=0:
        places[kitchen.tray]=kitchen.tray_point(sprites)
    if carried_tray>=0:
        places[carried_tray]=_return_tray()
    for table in tables:
        if table.tray_id>=0:
            places[table.tray_id]=table.plate
    return places

# An arm reaching over one station must not paint over the adjacent
# racks. Render only the source / destination underneath the carried prop.
func _bins(foreground:bool=false) -> void:
    var aisle:=kitchen.phase in ["to_board","restock","carry"]
    if foreground==(aisle and kitchen.phase!="restock"):
        _rack(Slot.CLEAN)
    if foreground==aisle:
        _rack(Slot.USED)
    if foreground==(aisle and kitchen.phase=="restock"):
        _rack(Slot.TRAYS)
        if not _behind_frame():
            _short_frame()

func _rack(slot:int) -> void:
    var items:Array=grid.contents[slot]
    var count:=mini(Grid.VISIBLE,items.size())
    var prefix:String={Slot.CLEAN:"cleanBin",Slot.USED:"dirtyBin",Slot.TRAYS:"trayBin"}[slot]
    var key:=prefix+str(count)
    if slot==Slot.USED and count:
        key+="_"+str(residue[items.back()])
    var offset:int=grid.stroke(slot)
    if offset>0:
        key+="_down"+str(offset)
    _counter_sprite(key,Grid.surface(slot),slot)

# A later opaque pixel wins, just as it does in the actual drawing order.
# The plaque itself is not a hit target. Use the visible stack sprite,
# including its spring travel, rather than a rectangle across nearby racks.
func _counter_sprite(key:String,point:Vector2,slot:int) -> void:
    _sprite(key,point)
    if not rack_labels.pointer.is_finite():
        return
    var part:Dictionary=sprites[key]
    var uv:=rack_labels.pointer-point.round()-Vector2(part.dx,part.dy)
    if Rect2(0,0,part.w,part.h).has_point(uv) and atlas_mask.get_bit(int(part.x+uv.x),int(part.y+uv.y)):
        rack_labels.hovered=slot if slot in Grid.RACKS else -1

func _hanging_bell(hook:Vector2,prefix:='hangBell') -> void:
    var frame:=clampi(floori((sim_time-bell_start)*25),0,19)
    _sprite(prefix+str(frame),hook)

func _behind_frame() -> bool:
    return kitchen.phase in ["lower","settle","raise","carry"]

func _short_frame() -> void:
    if pass_bell and bell_mount==BellMount.SIDE:
        var mount:=Grid.center(Slot.PASS)
        var hook:Array=sprites._meta.sideHook
        _sprite("passSideFrame",mount)
        _hanging_bell(mount+Vector2(hook[0],hook[1]),"shortBell")

func _pass_bell() -> void:
    if pass_bell and bell_mount==BellMount.COUNTER:
        var ring:=clampi(floori((sim_time-bell_start)*25),0,15)
        _sprite("passBell"+str(ring),Grid.center(Slot.PASS))

func _cook_motion() -> void:
    var phase := kitchen.phase
    var arm_key := kitchen.pose+"_arm"
    var moving_dish := kitchen.dish>=0
    var grip := kitchen.tray_point(sprites) if moving_dish else Vector2.ZERO
    var touching := sprites.has(arm_key)
    if touching:
        _sprite(arm_key,kitchen.pos)
    if kitchen.tray>=0:
        # Lowering tray and fingers pass above the recessed bell.
        _pass_bell()
        _tray(grip,false,grip==PASS_DISH)
    if moving_dish:
        if kitchen.target>=0:
            var portion := 0 if phase in ["lift","to_stove"] else (clampi(kitchen.frame-13,0,2) if phase=="scoop" else 2)
            _food(tables[kitchen.target].food,portion,grip)
        else:
            _empty(kitchen.dish,grip)
    if kitchen.pose.begins_with("chef4_"):
        if sprites.has(kitchen.pose+"_hand"):
            _sprite(kitchen.pose+"_hand",kitchen.pos)
    elif touching and moving_dish:
        var arm:Dictionary=sprites[_skin(arm_key)]
        var dy := clampi(int(grip.y-2-kitchen.pos.y-arm.dy),0,int(arm.h))
        if dy<arm.h:
            var strip := Rect2(arm.x,arm.y+dy,arm.w,arm.h-dy)
            draw_texture_rect_region(atlas,Rect2(kitchen.pos+Vector2(arm.dx,arm.dy+dy),strip.size),strip)
    if phase=="scoop" and sprites.has("spoon"+str(kitchen.frame)):
        _sprite("spoon"+str(kitchen.frame),Grid.STOVE)
    if phase in ["dip","wash","drain"]:
        _sprite("washLip",Chef.TUB)
    if phase=="wash":
        _sprite("suds"+str(floori(kitchen.time*10)%12),Chef.TUB)

func _layer(name:String) -> void:
    for part in scenery[name]:
        _sprite(part.key,part.pos)

func _furniture(obj:Dictionary,index:int,pos:Vector2) -> void:
    if obj.kind!="sideboard":
        _sprite(obj.kind,pos)
        return
    _sprite("sideboard_%d_%d" % [obj.heading,index],pos)
    if obj.slots.has(index):
        var key:String=obj.slots[index]
        if key=="cat":
            key+=str(_anim(16,2.8))
        _sprite(key,pos+Vector2.UP*layout.decor.HEIGHT)

func _mounts(lights:bool) -> void:
    for mount in layout.decor.mounts.values():
        if (mount.kind=="lamp")!=lights:
            continue
        var pos:=Plan.screen(mount.tile)
        match mount.kind:
            "lamp":
                pos+=Vector2(-20,-72) if mount.edge=="window" else Vector2(12,-67)
                _sprite("lamp"+str(_anim(8,1.5,mount.phase)),pos)
            "spiceRack":
                _sprite("spiceRack",pos)
            "bell":
                if pass_bell and bell_mount==BellMount.WALL:
                    var hook:=pos+Vector2(-6,-56)
                    _sprite("bellBracket",hook)
                    _hanging_bell(hook)

func _exchange_actor(lane:int) -> void:
    var person:int=work.back if lane==0 else work.front
    var heading:int=exchange.headings[lane]
    var key:="s0_walk%d_%d"%[mini(heading,16-heading),exchange.steps[lane]]
    if work.staff[person].look=="chef":
        key="acheng_"+key
    _sprite(key,Plan.project(exchange.points[lane]),heading>8,0,true)

func _scenery() -> void:
    _layer("bank")
    _layer("pond")
    _sprite("stoneLight",Vector2(-66,179))
    _sprite("stoneLight",Vector2(568,176))
    for a in [[2,9,0,-9,1],[2,9,15,4,5],[7,9,-10,-4,3],[10,4,5,-8,2],[10,1,6,-8,7],[9,0,-19,1,3],[3,8,0,6,0],[10,5,-14,4,5]]:
        var p:=Plan.screen(Vector2i(a[0],a[1]))
        _sprite("glint"+str(_anim(8,2,a[4])),p+Vector2(a[2]+3*sin(sim_time*0.44+a[4]),a[3]))
    var wave := sim_time*0.23
    _sprite("fish"+str(_anim(8,2.4,2)),Vector2(-42+24*sin(wave),274-12*sin(wave)),true)
    _sprite("fish"+str(_anim(8,2.8,6)),Vector2(214+36*sin(wave),350-18*sin(wave)))
    _sprite("fish"+str(_anim(8,3)),Plan.screen(Vector2i(2,9))+Vector2(12+16*sin(wave),5-7*sin(wave)+2*sin(wave*3)))
    _sprite("fish"+str(_anim(8,2.6,3)),Plan.screen(Vector2i(10,2))+Vector2(-16-19*sin(wave+2),-2-8*sin(wave+2)+2*sin(wave*2)),true)
    for tile in layout.water_plants:
        _sprite(layout.water_plants[tile],Plan.screen(tile))
    _sprite("riverSkiff",Vector2(557,276+sin(sim_time*1.6)))
    _layer("base")
    for tile in layout.surfaces:
        _sprite(tile.key,tile.pos)
    for obj in layout.decor.objects.values():
        if obj.kind!="sideboard":
            _sprite("potShadow",Plan.screen(obj.tile))
    if exchange.active:
        for point in exchange.points:
            _sprite("shadow",Plan.project(point))
    else:
        _sprite("shadow",server.pos)
    for g in departures:
        _sprite("shadow",_walker_point(g))
    if on_bridge>=0:
        var g:Dictionary=tables[on_bridge]
        _sprite("shadow",_walker_point(g) if g.state in ["enter","leave"] else _chair_point(g))
    _layer("window")
    _layer("rear")
    _mounts(false)
    # The rear row always occludes the skirting. The cook walks in front
    # of that row, behind the service counter, including on tile boundaries.
    for tile in layout.rear_counters:
        _sprite("counterCell",Grid.worktop(tile))
    for tile in layout.rear_stock:
        _sprite(layout.rear_stock[tile],Grid.worktop(tile))
    if exchange.active:
        for lane in 2:
            if exchange.points[lane].y<Grid.FIRST.y:
                _exchange_actor(lane)
    else:
        _sprite("shadow",kitchen.pos)
    # Heat drifts past the far shoulder. Keep the face silhouette intact
    # even when the chef brings the steaming bowl across the chest.
    if kitchen.moving and not kitchen.leaving_pass and kitchen.target>=0 and kitchen.dish>=0:
        if kitchen.phase not in ["lift","to_stove"] and (kitchen.phase!="scoop" or kitchen.frame>=15):
            var drift:=roundi(-8*(1-smoothstep(0.0,0.5,kitchen.time))) if kitchen.phase=="place" else -8
            _vapor(tables[kitchen.target].food,kitchen.tray_point(sprites)+Vector2(drift,0))
    # Behind the counter the far bowl is seen past the silhouette.
    # Composite it once, then the cook and the supporting near arm. The
    # whole group stays behind the diagonal worktop and its fixtures.
    var back_turn:bool=kitchen.phase in ["swing","dip"] and sprites._meta.chefMotion.layers[kitchen.pose].behind
    var behind_cook:bool=kitchen.phase=="bring" or (kitchen.phase=="to_stove" and sprites._meta.chefMotion.layers[kitchen.pose].behind) or (kitchen.phase=="swing" and back_turn)
    if behind_cook:
        _empty(kitchen.dish,kitchen.tray_point(sprites))
    var stove_pose:="chefIdle0"
    if kitchen.phase=="cook":
        stove_pose="chef"+str(floori(kitchen.time/kitchen.duration*48)%24)
    elif kitchen.phase=="prep":
        stove_pose="chefIdle"+str([0,1,2,3,4,4,4,4,5,6,7][mini(10,floori(kitchen.time*7))])
    if kitchen.moving:
        _sprite(kitchen.pose,kitchen.pos)
    elif not exchange.active:
        _sprite(stove_pose,kitchen.pos)
    if behind_cook:
        _sprite(kitchen.pose+"_arm",kitchen.pos)
    for slot in Grid.TYPES.size():
        var body:="counterCell"
        if slot in Grid.RACKS:
            var kind:String={Slot.CLEAN:"clean",Slot.USED:"dirty",Slot.TRAYS:"tray"}[slot]
            var below:int=maxi(0,grid.contents[slot].size()-Grid.VISIBLE)
            var depth:=mini(6,2*below+roundi(grid.travel[slot]*2.0))
            body=kind+"Cabinet"+str(depth)
        _counter_sprite(body,Grid.center(slot),slot)
    if pass_bell and bell_mount==BellMount.ARCH:
        var mount:=Grid.center(Slot.PASS)
        var hook:Array=sprites._meta.archHook
        _sprite("passArch",mount)
        _hanging_bell(mount+Vector2(hook[0],hook[1]))
    # Carrying along the back aisle passes behind the short frame.
    # Once the cook places the meal, the bowl occludes the far post.
    _sprite("burner",Grid.STOVE)
    _sprite("washTub",Chef.TUB)
    match kitchen.phase:
        "cook","prep","idle":
            if exchange.active:
                _sprite("chefWok",Grid.STOVE)
            else:
                _sprite(stove_pose+"_tool",kitchen.pos)
                if kitchen.phase=="cook":
                    _steam(Grid.STOVE+Vector2(-2,-13),13)
        "to_clean","reach_clean","lift","to_stove":
            _sprite("hotWok",Grid.STOVE)
        "scoop":
            _sprite("pan"+str(kitchen.frame),Grid.STOVE)
        _:
            _sprite("chefWok",Grid.STOVE)
    if behind_cook:
        _bins()
    elif kitchen.phase=="dip":
        # The bowl passes over the rear rim before the cook lowers it.
        # Only the foreground lip can occlude the bowl at this station.
        if back_turn:
            _empty(kitchen.dish,kitchen.tray_point(sprites))
            _sprite(kitchen.pose,kitchen.pos,false,-16)
            _sprite(kitchen.pose+"_arm",kitchen.pos)
            _sprite("washLip",Chef.TUB)
        else:
            _cook_motion()
        _bins()
    else:
        _bins()
        if kitchen.moving and not kitchen.leaving_pass:
            _cook_motion()
        _bins(true)
    if not server.at_pass:
        _pass_meal()
    if _behind_frame():
        _short_frame()
    # At rest the bell is in front of the cook, even on the return walk.
    if kitchen.leaving_pass or kitchen.tray<0:
        _pass_bell()

func _bite(t:Dictionary) -> int:
    if t.state=="paid" and t.time>1.4:
        return mini(23,floori(fmod(t.time-1.4,5.2)*9))
    if t.state!="eat" or (t.portion==0 and t.food!=2):
        return -2 if fmod(sim_time+1.34*t.id,4.68)<0.16 else -1
    var phase:=fmod(t.time,BITE)
    return mini(23,floori(phase*10.0))

func _action(t:Dictionary) -> int:
    if t.state=="paid":
        return 2
    if t.food==2 and t.state=="eat" and t.time<BITE*2:
        return 3
    return maxi(0,t.food)

func _menu_frame(t:Dictionary) -> int:
    if t.state=="receiving":
        return 0
    if t.state!="reading":
        return -1
    if t.time<0.30:
        return 0
    if t.time<0.80:
        return 1+floori((t.time-0.30)/0.05)
    if t.time<READ_SECONDS-0.42:
        return 11+floori((t.time-0.80)/0.07)%6
    return mini(23,17+floori((t.time-READ_SECONDS+0.42)/0.06))

func _seat_tick(t:Dictionary) -> int:
    if t.state not in ["sit","rise"]:
        return SEAT_FRAMES-1
    var tick:=clampi(floori(t.time*SEAT_FRAMES/SIT_TIME),0,SEAT_FRAMES-1)
    return SEAT_FRAMES-1-tick if t.state=="rise" else tick

func _seat_phase(t:Dictionary) -> int:
    return clampi(_seat_tick(t)-PULL_FRAMES,0,LOWER_FRAMES-1)

func _chair_offset(t:Dictionary) -> int:
    var track:Array=sprites._meta.chairPull
    if t.state not in ["sit","rise"]:
        return int(track.back() if t.seated else track.front())
    return int(track[mini(_seat_tick(t),PULL_FRAMES-1)])

func _chair_point(t:Dictionary) -> Vector2:
    var axis:=Vector2(t.cell-t.chair)
    return Plan.project(Grid.ground_center(t.chair)+axis*_chair_offset(t))

# Match the final stride to the planted feet in the pull sprite. The
# avatar stays within the reserved seat cell. Tasks use the grid centre.
func _stance_offset(t:Dictionary) -> Vector2:
    var pose:Dictionary=sprites._meta.chairStance
    var dx:int=int(pose.x) if t.back else -int(pose.x)
    return Vector2(-dx if t.seat_flip else dx,pose.backY if t.back else pose.frontY)

func _walker_point(t:Dictionary) -> Vector2:
    var feet:=Plan.project(t.walk.round())
    if not t.has("chair"):
        return feet
    var remaining:float=t.walk.round().distance_to(Grid.ground_center(t.chair))
    if remaining>=Grid.SIDE:
        return feet
    return feet+(_stance_offset(t)*(1.0-remaining/Grid.SIDE)).round()

func _seat_anchor(t:Dictionary) -> Vector2:
    if t.state not in ["sit","rise"]:
        return t.seat
    var stand:=Plan.project(Grid.ground_center(t.chair))+_stance_offset(t)
    return stand.lerp(t.seat,smoothstep(0,5,_seat_phase(t))).round()

func _tap(t:Dictionary) -> int:
    var elapsed:float=t.time-CALL_AFTER if t.state in ["waiting_menu","enjoyed"] else sim_time-t.called_at
    return floori(elapsed/TAP_STEP)+6

# Two unequal syllables and a closed-mouth beat. Use the server's 21
# writing cels so a pause, a refill or a change of FPS stays in sync.
const SPEECH:=[0,1,1,2,2,2,2,3,1,0,0,0,1,3,3,3,1,1,0,0,0]
func _speaking(t:Dictionary) -> int:
    if t.state not in ["taking","refill_taking"] or server.clip!="record" or server.table.id!=t.id:
        return -1
    return server.frame

func _chair(t:Dictionary) -> void:
    _sprite("bench"+str(t.fabric),_chair_point(t),t.seat_flip)
    if not t.back or not (t.seated or t.state in ["sit","rise"]):
        return
    var menu:=_menu_frame(t)
    var tap:=_tap(t)
    var bite:=_bite(t)
    var tick:=_seat_tick(t)
    var key:="pull_"+str(tick) if tick<PULL_FRAMES else "sit_"+str(_seat_phase(t))
    var speaking:=_speaking(t)
    if speaking>=0:
        if speaking>=7 and speaking<=15:
            key="nod"
    elif menu>=0:
        key="menu_"+str(menu)
    elif tap>=0 and tap<=12:
        key="press_"+str(tap)
    elif t.seated and bite>=0:
        key="eat_%d_%d" % [_action(t),bite]
    _sprite("g%d_rear_%s" % [t.kind,key],_seat_anchor(t),t.seat_flip)
    _satisfaction(t)

func _satisfaction(t:Dictionary) -> void:
    if t.state=="enjoyed" or (t.state in ["refill_called","refill_claimed"] and sim_time-t.called_at<0.6):
        var rise:float=t.time if t.state=="enjoyed" else CALL_AFTER+sim_time-t.called_at
        _sprite("enjoyed",t.seat+Vector2(0,-52-roundi(5*rise)))

func _table(t:Dictionary) -> void:
    var suffix := str(t.fabric)
    var pose := "g%d_%d_" % [t.kind,_action(t)]
    var menu_frame:=_menu_frame(t)
    var speaking:=_speaking(t)
    var giving:bool=server.clip=="give" and server.table.id==t.id
    var bite := _bite(t)
    var n := str(bite)
    var sitting:bool=t.state in ["sit","rise"]
    var tick:=_seat_tick(t)
    var action:="pull" if tick<PULL_FRAMES else "sit"
    var phase:=tick if tick<PULL_FRAMES else _seat_phase(t)
    var hips:=_seat_anchor(t)
    _sprite("diningLegs" if t.part.is_empty() else "longLegs"+t.part,t.pos)
    if not t.back:
        if sitting:
            _sprite("g%d_%s_body_%d" % [t.kind,action,phase],hips,t.seat_flip)
        elif menu_frame>=0:
            _sprite("g%d_menu_body_%d" % [t.kind,menu_frame],t.seat,t.seat_flip)
        elif speaking>=0 and SPEECH[speaking]>0:
            _sprite("g%d_speak_%d" % [t.kind,SPEECH[speaking]],t.seat,t.seat_flip)
        elif speaking>=0:
            _sprite(pose+"body_-1",t.seat,t.seat_flip)
        elif t.seated:
            _sprite(pose+"body_"+n,t.seat,t.seat_flip)
    _sprite("diningTop"+suffix if t.part.is_empty() else "longTop"+t.part+"_"+suffix,t.pos,t.mirror)
    var elapsed:float=sim_time-t.called_at
    var chime:=clampi(1+floori(elapsed*25),1,12) if t.state in ["called","claimed","refill_called","refill_claimed"] else 0
    var at:Vector2=t.seat+Vector2(-12 if t.seat_flip else 12,-23) if t.back else t.plate+Vector2(-table_socket.x if t.seat_flip else table_socket.x,table_socket.y)
    _sprite("deskBell"+str(chime),at)
    if t.state=="reading" and menu_frame<3:
        _sprite("menuFlat",t.plate,t.seat_flip)
    var tap:=_tap(t)
    if not t.back:
        if sitting and action=="sit":
            _sprite("g%d_sit_front_%d" % [t.kind,phase],hips,t.seat_flip)
        elif menu_frame>=0:
            _sprite("g%d_menu_front_%d" % [t.kind,menu_frame],t.seat,t.seat_flip)
        elif t.seated and tap>=0 and tap<=12:
            _sprite("g%d_press_%d" % [t.kind,tap],t.seat,t.seat_flip)
        elif t.seated and bite<0:
            _sprite(pose+"hand_"+n,t.seat,t.seat_flip)
        _satisfaction(t)
    if giving:
        _sprite(server.pose+"_arm",server.pos,server.flip)
    var reaching:bool=server.at_table and server.table.id==t.id
    if _above_rim() and server.table.id==t.id:
        # Only the tray and upper torso clear the tabletop on the approach.
        # Leave feet on the floor layer, including in the last step at the rim.
        _sprite(server.pose,server.pos,server.flip,-10)
        _blink()
        _held_dish()
    if reaching:
        _held_dish()
    if t.portion>=0:
        _tray(t.plate,t.mirror,true)
        if t.portion==0:
            _empty(t.dish_id,t.plate)
        else:
            _food(t.food,t.portion,t.plate,t.portion==2)
    if reaching:
        _sprite(server.pose+"_arm",server.pos,server.flip)
    if t.seated and not t.back and bite>=0:
        _sprite(pose+"hand_"+n,t.seat,t.seat_flip)

func _walker(t:Dictionary) -> void:
    var anchor := _walker_point(t)
    var d:Vector2=t.direction
    var back := d.x+d.y<0
    var mirror := d.x<d.y
    var step := -1 if t.stopped else (int(t.distance)+4)%16
    _sprite("g%d_%s_%d" % [t.kind,"back" if back else "walk",step],anchor,mirror)

func _eyes_visible() -> bool:
    return server.job.is_empty() or server.clip=="listen" or (server.walking and server.angle==6)

func _above_rim() -> bool:
    return server.held and server.walking and not server.behind and server.pos.distance_to(server.table.pos)<52

func _wash_point() -> Vector2:
    var grip:=_grip()
    # Use continuous reach time. A high stack adds eight pixels of lift,
    # so inferring height from a skipped wrist cel makes the bowl jump.
    var lift:=server.elapsed if server.clip=="wash_store" else 0.88-server.elapsed
    var reach:=smoothstep(0.06,0.49,lift)
    var start:=server.pos+Vector2(18,-22)
    match server.clip:
        "wash_take":return start.lerp(kitchen.used_point(kitchen.used.size()),reach).round()
        "wash_store":return start.lerp(kitchen.stack_point(kitchen.clean.size()),reach).round()
        "dip","drain":return grip.lerp(Chef.TUB,smoothstep(4,10,server.frame)).round()
        "scrub":return Chef.TUB+Vector2(server.frame-10,0)
    return grip

func _draw_washer() -> void:
    var behind:=server.walking and server.angle==2
    if behind and server.wash_bowl>=0:
        _empty(server.wash_bowl,_wash_point())
    _sprite(server.pose,server.pos,server.flip)
    if not behind and server.wash_bowl>=0:
        _empty(server.wash_bowl,_wash_point())
    if server.clip in ["dip","scrub","drain"]:
        _sprite("washLip",Chef.TUB)
        if server.clip=="scrub":
            _sprite("suds"+str(floori(server.elapsed*12)%12),Chef.TUB)
    if server.clip in Service.WASH_AT:
        _sprite(server.pose+"_arm",server.pos)

func _server() -> void:
    if server.job=="wash":
        _draw_washer()
        return
    var far_side := server.behind
    if far_side:
        _held_dish()
    var cel := server.pose
    if server.job.is_empty():
        # Settle the sleeve and ponytail without moving the planted feet or gaze.
        var phase := _anim(20,5)
        var rest := 9 if phase in [4,5,6] else (12 if phase in [12,13,14] else 10)
        cel="s0_wait_"+str(rest)
    _sprite(cel,server.pos,server.flip)
    _blink()
    if server.clip in ["unload","retract","stow"]:
        if server.has_tray:
            _sprite("dishTray",_return_tray())
        if server.held:
            _empty(carried_set,_return_bowl())
        _sprite(server.pose+"_arm",server.pos)
    elif server.at_pass:
        if server.held:
            _held_dish()
        else:
            _pass_meal()
        _sprite(server.pose+"_arm",server.pos,server.flip)
    elif not server.at_table and not far_side and not _above_rim():
        _held_dish()

func _blink() -> void:
    if work.staff[work.front].look!="s0":
        return
    var tick := roundi((sim_time-blink_start)*25)
    if tick>=0 and tick<5 and _eyes_visible():
        var offset := Vector2(-1 if server.flip else 1,-39)
        _sprite("lids0" if tick==0 or tick==4 else "lids1",server.pos+offset,server.flip)

func _grip() -> Vector2:
    var grip:Array=sprites[server.pose].grip
    return server.pos+Vector2(-grip[0] if server.flip else grip[0],grip[1])

func _held_dish() -> void:
    if server.held:
        var point := _grip()
        if server.at_pass or server.at_table:
            if server.has_tray:
                _tray(point,server.flip,server.frame>=11)
        elif server.behind:
            _sprite("dishTray",point,server.flip)
        if server.job=="deliver":
            _food(server.food,2,point,true)
        else:
            _empty(carried_set,point)

func _draw() -> void:
    rack_labels.hovered=-1
    _scenery()
    # Sort whole units at their soles. Only the reaching sleeve and held dish
    # cross the table edge. The rear bridge railing stays behind pedestrians.
    var units := []
    for t in tables:
        units.append([t.pos.y,t.id])
        # The approaching guest owns the last step onto the stool. Switch
        # before the silhouettes overlap, not when the two soles coincide.
        var chair_center:=Grid.ground_center(t.chair)
        var depth:=_chair_point(t).y
        if t.state in ["enter","leave"] and t.walk.distance_to(chair_center)<=Grid.SIDE:
            depth=minf(depth,_walker_point(t).y)
        units.append([depth-0.25,-5,t])
    for obj in layout.decor.objects.values():
        for i in obj.footprint.size():
            var base:=Plan.project(layout.decor.base(obj,i))
            units.append([base.y-0.125,-6,obj,i,base])
    if exchange.active:
        for lane in 2:
            if exchange.points[lane].y>=Grid.FIRST.y:
                units.append([Plan.project(exchange.points[lane]).y,-7,lane])
    else:
        units.append([server.pos.y,-1])
    # The back parapet and its end post cover feet on the dining floor.
    # Once the walker is on the bridge they both go behind the walker.
    units.append([Plan.screen(Plan.DOOR).y+2.5,-4])
    for g in departures:
        units.append([Plan.project(g.walk.round()).y,-3,g])
    if on_bridge>=0:
        var guest:Dictionary=tables[on_bridge]
        if guest.state not in ["sit","rise"]:
            units.append([_walker_point(guest).y,-2])
    units.sort_custom(func(a,b):return a[0]<b[0])
    for unit in units:
        match unit[1]:
            -7: _exchange_actor(unit[2])
            -6: _furniture(unit[2],unit[3],unit[4])
            -5: _chair(unit[2])
            -4: _layer("behind")
            -3: _walker(unit[2])
            -2: _walker(tables[on_bridge])
            -1: _server()
            _: _table(tables[unit[1]])
    _mounts(true)
    _layer("front")
    _sprite("nearTrees")
    if panel.clean_view:
        return
    if grid_review:
        _draw_map_grid()
    _draw_stock()

func _draw_stock() -> void:
    # The label belongs to the stationary housing, not the moving lift.
    for slot in Grid.RACKS:
        rack_labels.draw(self,slot,grid.contents[slot].size(),residue.size())

func _draw_map_grid() -> void:
    var colors:={"plant":"78ef83","sideboard":"78ef83","storage":"ffbd5b","counter":"ffbd5b",
        "chair":"e9c0ff","table":"e9c0ff","bridge":"56ece1","access":"56ece1","floor":"fff7ce"}
    for part in scenery.pond:
        _outline(part.pos,Color("5bbad8",0.6))
    for tile in layout.surfaces:
        var kind:String=layout.cells.get(tile.cell,"access" if layout.reserved.has(tile.cell) else "floor")
        _outline(tile.pos,Color(colors[kind]))
    for v in range(Plan.DOOR.y+1,Plan.BRIDGE_END.y+1):
        _outline(Plan.screen(Vector2i(Plan.DOOR.x,v)),Color(colors.bridge))

func _outline(p:Vector2,c:Color) -> void:
    var u:=Vector2(Grid.SIDE,0)
    var v:=Vector2(0,Grid.SIDE*0.5)
    var outline:=PackedVector2Array([p-v,p+u,p+v,p-u,p-v])
    draw_colored_polygon(outline.slice(0,4),Color(c,0.22*c.a))
    draw_polyline(outline,Color(c,0.85*c.a),1.0)
    draw_rect(Rect2(p-Vector2.ONE,Vector2(3,3)),c)

