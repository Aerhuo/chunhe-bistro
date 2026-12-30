extends RefCounted

const Grid = preload("res://counter_grid.gd")
const Labels = preload("res://rack_labels.gd")
const MENU = preload("res://floor_plan.gd").MENU
const NUMERALS := "一二三四五六七八九十"
# A repeat ticket is recorded before the previous set returns to the racks.
const PENDING := ["repeat_wait","collecting","returning_set","order","cooking","ready","pickup","carrying","placed"]
const STATUS := {
    "vacant":"空位", "enter":"进店中", "sit":"入座中",
    "waiting_menu":"等菜单", "called":"等点单", "claimed":"等点单",
    "receiving":"接菜单", "reading":"看菜单", "taking":"点单中",
    "order":"等制作", "cooking":"制作中", "ready":"待送餐",
    "pickup":"取餐中", "carrying":"送餐中", "placed":"上菜中",
    "eat":"用餐中", "enjoyed":"想加单", "refill_called":"等加单",
    "refill_claimed":"等加单", "refill_taking":"加单中",
    "repeat_wait":"等收桌", "collecting":"已加单", "returning_set":"已加单",
    "paid":"已结账", "rise":"起身中", "leave":"离店中",
    "dirty":"待清桌", "clearing":"清桌中"
}

static func summary(room) -> Dictionary:
    var seated := 0
    var waiting := 0
    for t in room.tables:
        if t.seated:
            seated += 1
            if t.state in PENDING:
                waiting += 1
    return {"cash":room.cash, "seated":seated, "seats":room.tables.size(),
        "waiting":waiting, "served":room.served_count, "orders":room.table_orders}

static func tables(room) -> Array[Dictionary]:
    var rows:Array[Dictionary] = []
    for t in room.tables:
        var number:String = NUMERALS[t.id] if t.id < NUMERALS.length() else str(t.id+1)
        # The simulation resets a previous guest's bill only on the next arrival.
        var food:int = t.repeat_food if t.repeat_food >= 0 else t.food
        rows.append({
            "name":number+"号位", "status":STATUS.get(t.state,"—"),
            "dish":MENU[food].item if t.seated and food >= 0 else "—",
            "bill":t.bill if t.seated else 0,
            "servings":t.servings if t.seated else 0
        })
    return rows

static func stocks(room) -> Array[Dictionary]:
    const NAMES := {Grid.Slot.CLEAN:"净碗", Grid.Slot.USED:"待洗碗", Grid.Slot.TRAYS:"托盘"}
    const SUPPLY := ["余量充足","余量偏低","已用尽"]
    const USED := ["回收正常","即将堆满","急需清洗"]
    var rows:Array[Dictionary] = []
    var bowls:int = room.residue.size()
    for slot in Grid.RACKS:
        var count:int = room.grid.contents[slot].size()
        var total:int = Grid.OPENING_SETS if slot == Grid.Slot.TRAYS else bowls
        var level:int = Labels.severity(slot,count,bowls)
        rows.append({"name":NAMES[slot], "count":count, "total":total, "level":level,
            "hint":USED[level] if slot == Grid.Slot.USED else SUPPLY[level]})
    return rows
