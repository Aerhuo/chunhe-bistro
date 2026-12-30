extends "res://bistro_skin.gd"

const Ledger=preload("res://ledger.gd")
enum { SALES, STAFF, STOCK, OPTIONS }
const NAMES:=["营业","分工","库存","设置"]
const SYMBOLS:=["ledger","staff","stock","settings"]
const PORTRAITS:={"chef":["staffPortraitCheng",0,30],"s0":["s0_wait_10",0,29]}
const Board=preload("res://work_board.gd")
const DESCRIPTIONS:=["递菜单、记录点单和加单","取碗、烹饪、装盘和出餐","从出餐台取菜并送到桌上","收碗和托盘，送回柜台","从回收柜取碗，洗净入柜"]
var selected_employee:=0
var selected_job:=4
const ROWS:=5
const TILL:=Rect2(24,20,510,90)
const CLOCK:=Rect2(1084,20,424,90)
var page:=-1
var first_row:=0
var clean_view:=false

func tab_rect(i:int) -> Rect2:
    return Rect2(360+i*204,74,194,76)

func dock_rect(i:int) -> Rect2:
    return Rect2(922+i*142,764,140,66)

func close_rect() -> Rect2:
    return Rect2(1264,80,156,58)

func job_rect(row:int,col:int) -> Rect2:
    return Rect2(340+col*130,306+row*84,112,56)

func level_rect(level:int) -> Rect2:
    return Rect2(1050,436+posmod(level-1,4)*60,342,52)

func _cell_click(p:Vector2,step:int) -> bool:
    for row in mini(ROWS,work.staff.size()-first_row):
        for col in Board.JOBS.size():
            if job_rect(row,col).has_point(p):
                selected_employee=first_row+row
                selected_job=col
                work.cycle(selected_employee,Board.JOBS[col],step)
                return true
    return false

func speed_rect(i:int) -> Rect2:
    return Rect2(1236+i*64,36,60,54)

func _choice(row:int,col:int) -> Rect2:
    return Rect2(828+col*186,282+row*112,168,58)

func _show(target:int) -> void:
    page=target
    if page>=0:
        clean_view=false
        room.rack_labels.notice_left=0
        _scroll(0)
    queue_redraw()

func _key_input(code:Key) -> bool:
    if code==KEY_W:
        _show(-1 if page==STAFF else STAFF)
        return true
    if code==KEY_ESCAPE:
        _show(-1 if page>=0 or clean_view else OPTIONS)
        clean_view=false
        return true
    if page<0:
        if code==KEY_H:
            clean_view=not clean_view
            return true
        return false
    if page==STAFF and not work.staff.is_empty() and code in [KEY_0,KEY_1,KEY_2,KEY_3]:
        _scroll(0)
        work.staff[selected_employee].jobs[Board.JOBS[selected_job]]=int(code)-int(KEY_0)
    if page==STAFF and code in [KEY_PAGEUP,KEY_PAGEDOWN,KEY_UP,KEY_DOWN]:
        _scroll({KEY_PAGEUP:-ROWS,KEY_PAGEDOWN:ROWS,KEY_UP:-1,KEY_DOWN:1}[code])
    return true

func _scroll(delta:int) -> void:
    first_row=clampi(first_row+delta,0,maxi(work.staff.size()-ROWS,0))
    selected_employee=clampi(selected_employee,first_row,mini(first_row+ROWS-1,work.staff.size()-1))

func _main_click(p:Vector2) -> bool:
    if clean_view:
        return false
    if TILL.has_point(p):
        _show(SALES)
        return true
    for i in 4:
        if dock_rect(i).has_point(p):
            _show(i)
            return true
        if speed_rect(i).has_point(p):
            if i==0:
                room.paused=not room.paused
            else:
                room.paused=false
                room.speed=i
            return true
    if not work.reason.is_empty() and Rect2(1116,684,392,62).has_point(p):
        _show(STAFF)
        return true
    return false

func _menu_click(p:Vector2) -> void:
    if close_rect().has_point(p):
        _show(-1)
        return
    for i in 4:
        if tab_rect(i).has_point(p):
            _show(i)
            return
    match page:
        STAFF:
            _scroll(0)
            for row in mini(ROWS,work.staff.size()-first_row):
                if Rect2(118,292+84*row,208,82).has_point(p):
                    selected_employee=first_row+row
                    return
            for col in Board.JOBS.size():
                if Rect2(340+col*130,238,112,52).has_point(p):
                    selected_job=col
                    return
            if _cell_click(p,1):
                return
            for level in 4:
                if not work.staff.is_empty() and level_rect(level).has_point(p):
                    work.staff[selected_employee].jobs[Board.JOBS[selected_job]]=level
                    return
            if work.staff.size()>ROWS:
                if Rect2(118,732,112,50).has_point(p):
                    _scroll(-ROWS)
                elif Rect2(246,732,112,50).has_point(p):
                    _scroll(ROWS)
        STOCK:
            for i in 3:
                if _choice(3,i).has_point(p):
                    room.rack_labels.mode=i
        OPTIONS:
            for i in 3:
                if _choice(0,i).has_point(p):
                    room.rack_labels.mode=i
                if _choice(3,i).has_point(p):
                    room.speed=i+1
            for i in 2:
                if _choice(1,i).has_point(p):
                    room.grid_review=i==1
                if _choice(2,i).has_point(p):
                    room.bells_enabled=i==1

func handle(event:InputEvent) -> bool:
    if event is InputEventKey and event.pressed and not event.echo:
        return _key_input(event.keycode)
    if event is InputEventMouseMotion:
        pointer=event.position
        queue_redraw()
    if event is InputEventMouseButton and event.pressed:
        if page<0:
            return event.button_index==MOUSE_BUTTON_LEFT and _main_click(event.position)
        match event.button_index:
            MOUSE_BUTTON_LEFT: _menu_click(event.position)
            MOUSE_BUTTON_RIGHT:
                if page!=STAFF or not _cell_click(event.position,-1):
                    _show(-1)
            MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN:
                if page==STAFF:
                    _scroll(1 if event.button_index==MOUSE_BUTTON_WHEEL_DOWN else -1)
        return true
    return page>=0

func _hud() -> void:
    if clean_view:
        return
    var stats:=Ledger.summary(room)
    _wood(TILL)
    _icon("store",46,38)
    _text(104,73,"春和小馆",26,IVORY,true)
    _box(226,40,2,46,"4c8272")
    _icon("coin",238,40)
    _text(294,73,str(stats.cash),26 if stats.cash<10000 else 20,GOLD,true)
    _icon("chair",380,40)
    _text(436,73,"%d/%d"%[stats.seated,stats.seats],25,IVORY,true)
    _wood(CLOCK)
    var seconds:=int(room.sim_time)
    _text(1112,73,"%02d:%02d"%[seconds/60,seconds%60],25 if seconds<6000 else 21,IVORY,true)
    for i in 4:
        var r:=speed_rect(i)
        var selected:bool=room.paused if i==0 else (not room.paused and room.speed==i)
        _key(r,"" if not i else "%d×"%i,selected,RED,21)
        if not i:
            if room.paused:
                for n in 5:
                    _box(1258+n*4,48+n*2,4,26-4*n,IVORY)
            else:
                _box(1256,50,6,22,INK)
                _box(1270,50,6,22,INK)
    _wood(Rect2(906,748,602,100),RED)
    for i in 4:
        var r:=dock_rect(i)
        var x:=int(r.position.x)
        var hot:=r.has_point(pointer)
        _tile(x,764,140,64,"812a2b")
        _tile(x,764,140,58,"ffdc8c" if hot else "bf412c")
        _box(x+4,764,132,2,IVORY if hot else "f7773c")
        _icon(SYMBOLS[i],x+12,770)
        _text(x+70,802,NAMES[i],24,INK if hot else IVORY,true)
    if not work.reason.is_empty():
        _tile(1116,684,392,62,INK)
        _tile(1120,688,384,54,RED)
        _icon("bell",1130,690)
        _text(1192,724,work.reason,24,IVORY,true)
        _chevron(1470,704,true,GOLD)
    room.rack_labels.draw_notice(self)

func _draw() -> void:
    if page<0:
        _hud()
        return
    draw_rect(Rect2(0,0,1536,864),Color("14212dc4"))
    _wood(Rect2(64,46,1408,766),"742e2b")
    _box(80,60,1376,92,RED)
    _box(80,60,1376,4,"e95933")
    _icon("store",110,80)
    _text(174,116,"春和小馆",31,IVORY,true)
    _tile(80,152,1376,642,PAPER)
    _box(80,152,1376,4,"ffcf7c")
    for i in 4:
        var r:=tab_rect(i)
        var x:=int(r.position.x)
        var active:=page==i
        _tile(x,74,194,76,"6f2729",6)
        _tile(x+4,78,186,72,PAPER if active else ("d66035" if r.has_point(pointer) else "8f2b2c"),6)
        if active:
            _box(x+4,94,186,62,PAPER)
        _icon(SYMBOLS[i],x+24,90)
        _text(x+88,124,NAMES[i],27,INK if active else IVORY,true)
    _key(close_rect(),"返回小馆",false,JADE,23)
    match page:
        SALES: _sales()
        STAFF: _staff()
        STOCK: _stock()
        OPTIONS: _options()

func _portrait(i:int,y:int) -> void:
    var look:String=work.staff[i].look
    _tile(132,y,72,72,"914d30",6)
    _tile(134,y+2,68,68,"f7c87b" if look=="chef" else "9ad3ab")
    if not PORTRAITS.has(look):
        _icon("staff",144,y+12)
        return
    var portrait:Array=PORTRAITS[look]
    var a:Dictionary=room.sprites[portrait[0]]
    var src:=Rect2(a.x+portrait[1],a.y,mini(portrait[2],a.w-portrait[1]),mini(32,a.h))
    draw_texture_rect_region(room.atlas,Rect2(Vector2(168-src.size.x,y+4),src.size*2),src)

func _staff() -> void:
    _scroll(0)
    _heading(120,218,"员工分工")
    _text(310,215,"%d 名员工"%work.staff.size(),22,SEPIA)
    _text(578,215,"数字越小越优先，同级先处理等得久的",21,JADE)
    _tile(118,238,876,52,JADE)
    _text(154,272,"员工",22,IVORY,true)
    for col in Board.JOBS.size():
        var head:=Rect2(340+col*130,238,112,52)
        var allowed:bool=work.staff.any(func(person): return person.jobs[Board.JOBS[col]]>0)
        if col==selected_job:
            _box(int(head.position.x),284,112,6,GOLD)
        _center(head,Board.TITLES[col] if allowed else Board.TITLES[col]+" !",22,IVORY if allowed else GOLD)
    var visible_count:=mini(ROWS,work.staff.size()-first_row)
    for row in visible_count:
        var y:=292+84*row
        var index:=row+first_row
        if index==selected_employee:
            _box(118,y,876,82,"ffe0a0")
        _line(y+82,118,994)
        _portrait(index,y+6)
        var employee:String=work.staff[index].name
        _text(220,y+50,employee if employee.length()<=4 else employee.left(3)+"…",25,INK,true)
        for col in Board.JOBS.size():
            var cell:=job_rect(row,col)
            var level:int=work.priority(index,Board.JOBS[col])
            if col==selected_job and index==selected_employee:
                _tile(int(cell.position.x)-4,int(cell.position.y)-4,120,64,"df8339")
            _key(cell,Board.LEVELS[level],level>0,COLOURS[level],24 if level else 20)
    if work.staff.size()>ROWS:
        _key(Rect2(118,732,112,50),"上一页")
        _key(Rect2(246,732,112,50),"下一页")
        _text(384,764,"%d – %d / %d"%[first_row+1,first_row+visible_count,work.staff.size()],21,SEPIA)
    elif visible_count<ROWS:
        var bottom:=322+84*visible_count
        _text(126,bottom+18,"左键切换档位，右键反向切换。点姓名和列名可查看详情。",21,SEPIA)
        _text(126,bottom+56,"按 1、2、3 设定优先级，按 0 关闭。员工会先完成手里的任务。",21,SEPIA)
    if work.staff.is_empty():
        return
    var job:String=Board.JOBS[selected_job]
    var who:Dictionary=work.staff[selected_employee]
    var total:int=work.completed[selected_employee].get(job,0) if selected_employee<work.completed.size() else 0
    _tile(1026,190,390,560,"bd7d49",8)
    _tile(1030,194,382,552,"ffdf9c",6)
    _tile(1042,206,358,76,"8a3b2b")
    _icon(["ledger","store","bell","chair","stock"][selected_job],1066,220)
    _text(1134,254,who.name.left(4)+"  ·  "+Board.TITLES[selected_job],26,IVORY,true)
    _text(1056,330,DESCRIPTIONS[selected_job],21,INK)
    _text(1056,382,"速度 %d%%     已完成 %d 次"%[roundi(who.speed[job]*100),total],21,JADE)
    _line(408,1054,1388)
    for level in 4:
        var title:String=["关    禁止领取","1    最先处理","2    其次处理","3    最后处理"][level]
        _key(level_rect(level),title,level==work.priority(selected_employee,job),COLOURS[level],22)
    var count:=0
    for person in work.staff:
        count+=int(person.jobs[job]>0)
    _text(1058,718,"%d 人获准%s"%[count,Board.TITLES[selected_job]] if count else "无人负责"+Board.TITLES[selected_job],22,JADE if count else RED,true)

func _sales() -> void:
    _heading(120,218,"本次营业")
    var s:=Ledger.summary(room)
    var stats:=[["营业额",str(s.cash)+" 文"],["入座","%d / %d"%[s.seated,s.seats]],["已点单",str(s.orders)+" 份"],["已上菜",str(s.served)+" 份"],["待上菜",str(s.waiting)+" 份"]]
    _tile(118,246,1298,108,JADE)
    for i in stats.size():
        var x:=118+260*i
        if i:
            _box(x,266,2,68,"518679")
        _center(Rect2(x,256,256,32),stats[i][0],20,"b9e2be")
        _center(Rect2(x,290,256,50),stats[i][1],28,GOLD if i==0 else IVORY)
    _heading(120,416,"桌位")
    _heading(1018,416,"今日菜单")
    for col in [[142,"座位"],[290,"状态"],[464,"菜品"],[690,"已吃完"],[844,"已记账"]]:
        _text(col[0],468,col[1],21,SEPIA,true)
    var rows:=Ledger.tables(room)
    for i in rows.size():
        var y:=484+70*i
        var row:Dictionary=rows[i]
        _line(y,120,954)
        _text(142,y+44,row.name,24,INK,true)
        _text(290,y+44,row.status,23,JADE,true)
        _text(464,y+44,row.dish,23)
        _text(704,y+44,"%d 份"%row.servings,22)
        _text(852,y+44,"%d 文"%row.bill,22)
    for i in room.MENU.size():
        var y:int=444+108*i
        _tile(1018,y,398,96,"edbd7e")
        _tile(1020,y+2,394,90,"ffdda0")
        _art("food%d_2"%i,1080,y+46,4)
        _text(1144,y+56,room.MENU[i].item,24,INK,true)
        _text(1310,y+56,"%d 文"%room.MENU[i].price,22,RED,true)

func _stock() -> void:
    _heading(120,218,"餐具库存")
    var rows:=Ledger.stocks(room)
    var sprites:=["food0_0","leftovers0","trayDeck"]
    for i in rows.size():
        var row:Dictionary=rows[i]
        var y:=246+112*i
        var c:String=[JADE,"ab5a1c",RED][row.level]
        _line(y)
        _art(sprites[i],202,y+60,4)
        _text(300,y+68,row.name,27,INK,true)
        _text(484,y+68,"%d / %d"%[row.count,row.total],27,c,true)
        var count:int=maxi(row.total,1)
        var block:=floori(444.0/count)
        for j in count:
            _tile(636+j*block,y+42,block-6,34,"ba8057")
            _tile(638+j*block,y+44,block-10,30,c if j<row.count else "f4ce8f")
        _text(1180,y+68,row.hint,24,c,true)
    _line(582)
    _heading(120,660,"柜台数量显示")
    _text(144,716,"智能模式只在余量不足或回收柜接近满载时提示。",21,SEPIA)
    _choices(3,room.rack_labels.MODE_NAMES,room.rack_labels.mode)

func _choices(row:int,names:Array,selected:int) -> void:
    for i in names.size():
        _key(_choice(row,i),names[i],selected==i)

func _options() -> void:
    _heading(120,218,"小馆设置")
    var entries:=[
        ["柜台数量","鼠标移到柜台上可查看数量。",room.rack_labels.MODE_NAMES,room.rack_labels.mode],
        ["布局网格","显示地板、家具和操作位的占格。",["隐藏","显示"],int(room.grid_review)],
        ["铃声","顾客呼叫和厨房出餐时响铃。",["关闭","开启"],int(room.bells_enabled)],
        ["营业速度","返回小馆后按所选速度营业。",["1 倍","2 倍","3 倍"],room.speed-1]]
    for i in entries.size():
        var y:=254+i*112
        _line(y)
        _text(146,y+48,entries[i][0],26,INK,true)
        _text(146,y+86,entries[i][1],21,SEPIA)
        _choices(i,entries[i][2],entries[i][3])
    _line(702)
    _text(146,756,"空格  暂停或继续       W  员工分工       I  柜台数量       G  布局网格       H  隐藏或显示界面       Esc  返回",21,JADE,true)
