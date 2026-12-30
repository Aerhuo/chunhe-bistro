extends SceneTree

const Dining = preload("res://dining_layout.gd")
const A := Vector2i(3,3)
const B := A + Vector2i.RIGHT
const U := Vector2i.UP
const D := Vector2i.DOWN
const L := Vector2i.LEFT
const R := Vector2i.RIGHT

func _init():
    var cells := {Vector2i.ZERO:"counter"}
    var reserved := {Vector2i(0,1):true}
    var layout := Dining.new(Rect2i(0,0,8,8), cells, reserved)
    for side in [L,R,U,D]:
        var single := layout.preview([A], [A+side])
        assert(single.services[0] != A+side)
        for first in [L,R,U,D]:
            for second in [L,R,U,D]:
                var long := layout.preview([A,A+side], [A+first,A+side+second])
                assert(long.is_empty() == (first == side or second == -side))
    assert(cells.size() == 1 and reserved.size() == 1)
    assert(layout.place([], []).is_empty())
    assert(layout.place([A], [A+U,A+D]).is_empty())
    assert(layout.place([A], [A+U+R]).is_empty())
    assert(layout.place([A,B], [A+U,A+U]).is_empty())
    assert(layout.place([A,A+R+D], [A+U,A+R+D+D]).is_empty())
    assert(layout.place([Vector2i.ZERO], [R]).is_empty())
    assert(layout.place([D], [D+D]).is_empty())
    assert(layout.place([R], [R+U]).is_empty())
    assert(layout.place([A], [A+U], [A+U]).is_empty())
    assert(layout.place([Vector2i(7,7)], [Vector2i(7,6)], [Vector2i(8,7)]).is_empty())
    # At the upper edge, the counter and chair leave only one possible stand.
    assert(layout.preview([R], [R+R]).services == [R+D])
    reserved[R+D] = true
    assert(layout.place([R], [R+R]).is_empty())
    reserved.erase(R+D)
    var group := layout.place([A,B], [A+U,B+D], [A+L,B+R])
    assert(group.id == 0 and cells.size() == 5 and reserved.size() == 3)
    assert(layout.place([A+U+U], [A+U+U+L]).is_empty())
    assert(layout.place([A+D+D], [A+D]).is_empty())
    var before := cells.duplicate()
    var aisles := reserved.duplicate()
    group.desks.clear()
    assert(layout.rearrange(0, [A,B], [A+L,B+L]).is_empty())
    assert(cells == before and reserved == aisles)
    var changed := layout.rearrange(0, [A,B], [A+L,B+R], [A+U,B+D])
    assert(changed.id == 0 and cells[A+L] == "chair" and reserved.has(A+U))
    assert(layout.remove(0) and not layout.remove(0))
    assert(cells == {Vector2i.ZERO:"counter"} and reserved == {D:true})
    assert(layout.place([A], [A+L]).id == 1)
    print("Dining layout OK: 4 single orientations, 64 long-table combinations, edits and conflicts")
    quit()
