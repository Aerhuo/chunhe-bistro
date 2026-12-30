extends SceneTree
const PLAN=preload("res://floor_plan.gd")
const ORDER=["order","cooking","ready","pickup","carrying","placed","eat","bill","paid","rise","leave","dirty","clearing","returning","vacant"]
var errors := 0
var min_gap:=999.0
var worst_wait:=0.0
var receipts := {}
var series := {}
var totals := [0,0,0]
var money := 0
var costs := 0

func _init():
    call_deferred("_probe")

func check(ok:bool,reason:String):
    if not ok:
        if errors<5:
            push_error(reason)
        errors+=1

func press(sim,code:Key):
    var key:=InputEventKey.new()
    key.pressed=true
    key.keycode=code
    sim._unhandled_key_input(key)

func _probe():
    var sim=load("res://Runtime.tscn").instantiate()
    root.add_child(sim)
    sim.set_process(false)
    if not sim.running:
        quit(1)
        return
    sim.record_events=true
    sim.preferences.seed=20261228
    press(sim,KEY_SPACE)
    sim._process(1.0)
    check(sim.paused and sim.sim_time==0 and sim.hud.menu.visible,"pause didn't freeze")
    press(sim,KEY_H)
    check(not sim.hud.visible,"toggle didn't hide")
    press(sim,KEY_H)
    press(sim,KEY_SPACE)
    press(sim,KEY_3)
    check(sim.special==2 and not sim.paused and sim.hud.visible,"special selection")
    press(sim,KEY_0)
    check(sim.special==-1,"reset menu")
    for part in sim.get_node("Room").get_children():
        if part.is_in_group("people"):
            check(not part.visible,"duplicate static actor")
    # Advance the real state machine at 50 Hz. Check each foot and handoff.
    var pointer:=0
    var s=sim.server
    for frame in range(50*540):
        if frame==50*240 or frame==50*380 or frame==50*480:
            press(sim,{12000:KEY_2,19000:KEY_3,24000:KEY_1}[frame])
        sim.advance(0.02)
        if frame%5==0 or pointer<sim.events.size():
            sim.render()
            check(sim.view.pool.has("Server"),"missing staff")
            check(sim.view.pool.has("Tray") and sim.view.pool.Tray.visible if s.held else not sim.view.pool.has("Tray") or not sim.view.pool.Tray.visible,"dish ownership")
            if sim.kitchen.phase=="ready":
                check(sim.view.pool.Pass.visible,"prepared dish not on pass")
        check(sim.plan.obstruction(s.ground,s.ground)=="","server intersects furniture")
        if s.held:
            check(s.table.portion==-1 and sim.view.cells[s.pose].has("grip"),"no grip or duplicate meal")
        var moving=[s.ground]
        for t in sim.tables:
            if t.state in ["enter","leave","sit","rise"]:
                moving.append(t.walk)
                check(sim.plan.obstruction(t.walk,t.walk)=="","guest intersects furniture")
            if t.state=="eat":
                check(t.seated and t.portion>=0,"eating without a dish")
            if t.state=="paid":
                worst_wait=maxf(worst_wait,t.time)
            if t.time>58.0:
                check(false,"stalled: "+str([sim.sim_time,t.id,t.state]))
        for g in sim.departures:
            moving.append(g.walk)
        for i in moving.size():
            for j in i:
                var gap:float=moving[i].distance_to(moving[j])
                min_gap=minf(min_gap,gap)
                check(gap>=19,"actor collision: "+str([sim.sim_time,moving]))
        while pointer<sim.events.size():
            var row=sim.events[pointer]
            pointer+=1
            var ticket=row[5]
            var action=row[2]
            if row[0]<=95.0:
                print(row)
            if not ORDER.has(action):
                continue
            if action=="order":
                check(not series.has(ticket),"duplicate ticket")
                series[ticket]=0
                if sim.special>=0:
                    check(row[3]==sim.special,"special not applied")
            check(ORDER[series[ticket]]==action,"event out of order: "+str(row))
            series[ticket]+=1
            if action=="carrying" or action=="placed":
                var expected:Vector2=sim.PASS_DISH if action=="carrying" else s.table.plate
                var cell=sim.view.cells["s0_"+s.clip+"_9"]
                var delta:=Vector2(cell.grip[0],cell.grip[1])
                if s.flip:
                    delta.x=-delta.x
                check(s.pos+delta==expected,"discontinuous handoff")
            if action=="paid":
                check(not receipts.has(ticket),"duplicate payment")
                receipts[ticket]=row[3]
                money+=sim.MENU[row[3]].price
                costs+=sim.MENU[row[3]].cost
            if action=="vacant":
                totals[row[1]]+=1
        check(money==sim.cash and receipts.size()==sim.orders_completed and costs==sim.costs,"accounting mismatch")
        if errors>6:
            break
    check(totals.min()>=5,"insufficient table cycles")
    var captured:=JSON.stringify(sim.events)
    var f=FileAccess.open("res://../shift-log.json",FileAccess.WRITE)
    f.store_string(captured)
    f.close()
    print("Sim seconds ",sim.sim_time," full table cycles ",totals," paid ",receipts.size()," sales ",money," cost ",costs," closest ground gap ",min_gap," longest paid wait ",worst_wait," errors ",errors)
    sim.free()
    quit(1 if errors else 0)
