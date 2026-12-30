extends Node2D

# All geometry and text use native window coordinates. Pixel art uses whole texels.
const Icons=preload("res://menu_icons.gd")
const INK:="422437"
const PAPER:="ffedbf"
const IVORY:="fff8dc"
const SEPIA:="825134"
const JADE:="205452"
const GOLD:="ffdc84"
const RED:="ad3729"
const COLOURS:=["796554","bd412b","1c7262","956120"]
var pointer:=Vector2.INF
const BODY=preload("res://fonts/fusion/fusion-pixel-10px-proportional-zh_hans.ttf")
const DISPLAY=preload("res://fonts/ark/ark-pixel-12px-proportional-zh_hans.ttf")
@onready var room=get_parent()
@onready var work=room.work

# Scale each face on its own grid. Use one face throughout a label if Ark
# lacks a glyph so that the replacement never lands on a fractional grid.
func _pixel_size(s:String,size:int,strong:bool) -> int:
    if size<=22 or (size==23 and not strong):
        return 20
    if size>=28 and size<33:
        return 30
    for ch in s:
        if not DISPLAY.has_char(ch.unicode_at(0)):
            return 20 if size<28 else 30
    return 24 if size<28 else 36

func _box(x:int,y:int,w:int,h:int,color:String) -> void:
    draw_rect(Rect2(x,y,w,h),Color(color))

func _tile(x:int,y:int,w:int,h:int,color:String,r:=4) -> void:
    _box(x+r,y,w-2*r,h,color)
    _box(x,y+r,w,h-2*r,color)
    if r>2:
        _box(x+2,y+2,w-4,h-4,color)

func _text(x:int,y:int,s:String,size:=24,c:=INK,strong:=false) -> void:
    size=_pixel_size(s,size,strong)
    draw_string(DISPLAY if size%12==0 else BODY,Vector2(x,y),s,HORIZONTAL_ALIGNMENT_LEFT,-1,size,Color(c))

func _center(rect:Rect2,s:String,size:=24,c:=INK,strong:=true) -> void:
    size=_pixel_size(s,size,strong)
    var y:=roundi(rect.get_center().y+size*(0.375 if size%12==0 else 0.35))
    draw_string(DISPLAY if size%12==0 else BODY,Vector2(rect.position.x,y),s,HORIZONTAL_ALIGNMENT_CENTER,rect.size.x,size,Color(c))

func _icon(key:String,x:int,y:int,unit:=2) -> void:
    Icons.draw(self,key,Vector2(x,y),unit)

func _art(key:String,x:int,y:int,unit:=2) -> void:
    var a:Dictionary=room.sprites[key]
    var source:=Rect2(a.x,a.y,a.w,a.h)
    draw_texture_rect_region(room.atlas,Rect2((Vector2(x,y)-source.size*unit/2).floor(),source.size*unit),source)

func _wood(rect:Rect2,inside:=JADE) -> void:
    var x:=int(rect.position.x)
    var y:=int(rect.position.y)
    var w:=int(rect.size.x)
    var h:=int(rect.size.y)
    _tile(x+4,y+6,w,h,"30243a",8)
    _tile(x,y,w,h,INK,8)
    _tile(x+4,y+4,w-8,h-8,"93432c",6)
    _tile(x+4,y+4,w-8,h-14,"df8044",6)
    _tile(x+6,y+4,w-12,6,"ffd17a",2)
    _tile(x+10,y+10,w-20,h-24,"692f30")
    _tile(x+12,y+12,w-24,h-28,inside)
    for u in [x+4,x+w-10]:
        for v in range(y+22,y+h-24,42):
            _box(u,v,2,12,"b05432")
            _box(u+2,v+6,2,10,"ffa853")
    for u in [x+6,x+w-10]:
        for v in [y+6,y+h-12]:
            _box(u-2,v,8,6,"863b26")
            _box(u,v,4,4,"ffe192")

func _key(rect:Rect2,label:String,selected:=false,color:=JADE,size:=22) -> void:
    var x:=int(rect.position.x)
    var y:=int(rect.position.y)
    var w:=int(rect.size.x)
    var h:=int(rect.size.y)
    var hot:=rect.has_point(pointer)
    _tile(x,y,w,h,INK if selected else "9e5935")
    _tile(x+2,y+2,w-4,h-4,"522f35" if selected else "ce894f")
    _tile(x+2,y+2,w-4,h-8,color if selected else ("ffdb7b" if hot else "ffe1a3"))
    _box(x+6,y+2,w-12,2,IVORY if hot or not selected else "ffffff60")
    _center(Rect2(rect.position+Vector2(0,-2),rect.size),label,size,IVORY if selected else INK)

func _line(y:int,x:=120,end:=1416) -> void:
    _box(x,y,end-x,2,"dcac70")
    _box(x,y+2,end-x,2,IVORY)

func _heading(x:int,y:int,label:String) -> void:
    _tile(x,y-28,10,30,RED,2)
    _text(x+24,y,label,30,INK,true)

func _chevron(x:int,y:int,right:bool,c:String) -> void:
    for j in 5:
        var offset:=2*j if right else 8-2*j
        _box(x+offset,y+j*2,6,4,c)
        _box(x+offset,y+16-j*2,6,4,c)
