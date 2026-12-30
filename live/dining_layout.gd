extends RefCounted

const Grid = preload("res://counter_grid.gd")
const DIRECTIONS := [Vector2i.UP, Vector2i.LEFT, Vector2i.DOWN, Vector2i.RIGHT]

var _floor:Rect2i
var _cells:Dictionary
var _reserved:Dictionary
var _groups := {}
var _next_id := 0

func _init(bounds:Rect2i, cells:Dictionary, reserved:Dictionary):
    _floor = bounds
    _cells = cells
    _reserved = reserved

# Each array uses absolute floor cells, paired by index. Only a successful
# commit touches the floor plan. A preview may reuse its own old footprint.
func preview(desks:Array, chairs:Array, preferred_services:Array = [], replace_id:int = -1) -> Dictionary:
    var count := desks.size()
    if count < 1 or count > 2 or chairs.size() != count:
        return {}
    if not preferred_services.is_empty() and preferred_services.size() != count:
        return {}
    var cells := _cells.duplicate()
    var reserved := _reserved.duplicate()
    if replace_id != -1:
        if not _groups.has(replace_id):
            return {}
        _clear(_groups[replace_id], cells, reserved)
    for tile in desks + chairs:
        if not tile is Vector2i or not _floor.has_point(tile) or cells.has(tile) or reserved.has(tile):
            return {}
        cells[tile] = "table" if tile in desks else "chair"
    if count == 2 and not Grid.adjacent(desks[0], desks[1]):
        return {}
    var services := []
    for i in count:
        var desk:Vector2i = desks[i]
        var chair:Vector2i = chairs[i]
        if not Grid.adjacent(desk, chair):
            return {}
        # Check both directions, including neighbours from older groups.
        for direction in DIRECTIONS:
            var near_desk:Vector2i = desk + direction
            var near_chair:Vector2i = chair + direction
            if near_desk != chair and cells.get(near_desk) in ["chair", "stool"]:
                return {}
            if near_chair != desk and cells.get(near_chair) == "table":
                return {}
        for direction in DIRECTIONS:
            var stand:Vector2i = desk + direction
            if not preferred_services.is_empty() and preferred_services[i] != stand:
                continue
            if _floor.has_point(stand) and not cells.has(stand) and not reserved.has(stand):
                services.append(stand)
                break
        # Two orthogonally adjacent desks cannot share an orthogonal neighbour.
        if services.size() != i + 1:
            return {}
    return {"id":_next_id if replace_id == -1 else replace_id,
        "desks":desks.duplicate(), "chairs":chairs.duplicate(), "services":services}

func place(desks:Array, chairs:Array, preferred_services:Array = []) -> Dictionary:
    var plan := preview(desks, chairs, preferred_services)
    if not plan.is_empty():
        _commit(plan)
        _next_id += 1
    return plan

func rearrange(id:int, desks:Array, chairs:Array, preferred_services:Array = []) -> Dictionary:
    if not _groups.has(id):
        return {}
    var plan := preview(desks, chairs, preferred_services, id)
    if not plan.is_empty():
        remove(id)
        _commit(plan)
    return plan

func remove(id:int) -> bool:
    if not _groups.has(id):
        return false
    _clear(_groups[id], _cells, _reserved)
    _groups.erase(id)
    return true

func _commit(plan:Dictionary) -> void:
    for tile in plan.desks:
        _cells[tile] = "table"
    for tile in plan.chairs:
        _cells[tile] = "chair"
    for tile in plan.services:
        _reserved[tile] = true
    _groups[plan.id] = plan.duplicate(true)

func _clear(plan:Dictionary, cells:Dictionary, reserved:Dictionary) -> void:
    for tile in plan.desks + plan.chairs:
        cells.erase(tile)
    for tile in plan.services:
        reserved.erase(tile)
