extends RefCounted
# Three-pixel-wide tabular digits, with no font rasterization or fractional
# offsets. Cache one plaque per count and alert level, shared by all racks.
const Grid=preload("res://counter_grid.gd")
enum Mode { SMART, ALWAYS, HIDDEN }
enum Level { NORMAL, WARNING, CRITICAL }
const MODE_NAMES := ["智能","常驻","隐藏"]
const BACKGROUNDS := [Color("164240"),Color("553415"),Color("601e29")]
const DIGIT_COLORS := [Color("fff3c6"),Color("ffdb46"),Color("ff7263")]
const ACCENTS := [Color("d7924e"),Color("ffcf3e"),Color("ff5746")]
var mode:Mode=Mode.SMART
var hovered:=-1
var pointer:=Vector2.INF
var notice_left:=0.0
var notice_font:SystemFont

const DIGITS := [
    [7,5,5,5,7], [2,6,2,2,7], [7,1,7,4,7], [7,1,7,1,7], [5,5,7,1,1],
    [7,4,7,1,7], [7,4,7,5,7], [7,1,2,2,2], [7,5,7,5,7], [7,5,7,1,7]
]
const INK := Color("172433")
const SIZE := Vector2i(13,13)
const OFFSET := Vector2(-6,-28)
var textures:Array=[]

func _init(limit:int) -> void:
    for level in Level.size():
        var row:Array[Texture2D]=[]
        for n in range(limit+1):
            row.append(ImageTexture.create_from_image(_plaque(n,level)))
        textures.append(row)

static func severity(slot:int,count:int,bowls:int) -> Level:
    if slot==Grid.Slot.USED:
        # Count all owned bowls, including those on tables and in transit.
        var limit:=mini(Grid.LIMITS[slot],bowls)
        if count==0:
            return Level.NORMAL
        if count>=limit:
            return Level.CRITICAL
        return Level.WARNING if count*6>=limit*5 else Level.NORMAL
    if count==0:
        return Level.CRITICAL
    return Level.WARNING if count<=2 else Level.NORMAL

func visible_level(slot:int,count:int,bowls:int) -> int:
    var level:=severity(slot,count,bowls)
    if mode==Mode.ALWAYS or hovered==slot or (mode==Mode.SMART and level!=Level.NORMAL):
        return level
    return -1

func cycle() -> void:
    mode=(mode+1)%Mode.size() as Mode
    notice_left=1.5

func draw(target:CanvasItem,slot:int,count:int,bowls:int) -> void:
    var level:=visible_level(slot,count,bowls)
    if level>=0:
        target.draw_texture(textures[level][count],Grid.center(slot)+OFFSET)

func draw_notice(target:CanvasItem) -> void:
    if notice_left<=0.0:
        return
    if notice_font==null:
        notice_font=SystemFont.new()
        notice_font.font_names=PackedStringArray(["Microsoft YaHei","Noto Sans CJK SC","PingFang SC"])
    var label:="库存 · "+str(MODE_NAMES[mode])
    var width:=ceili(notice_font.get_string_size(label,HORIZONTAL_ALIGNMENT_LEFT,-1,21).x)
    target.draw_rect(Rect2(24,126,width+64,50),INK)
    target.draw_rect(Rect2(26,128,width+60,46),BACKGROUNDS[0])
    target.draw_rect(Rect2(34,138,26,26),DIGIT_COLORS[0])
    target.draw_string(ThemeDB.fallback_font,Vector2(34,158),"I",HORIZONTAL_ALIGNMENT_CENTER,26,19,INK)
    target.draw_string(notice_font,Vector2(72,159),label,HORIZONTAL_ALIGNMENT_LEFT,-1,21,DIGIT_COLORS[0])

static func _plaque(count:int,level:int) -> Image:
    var trim:Color=ACCENTS[level]
    var badge:=Image.create(SIZE.x,SIZE.y,false,Image.FORMAT_RGBA8)
    badge.fill(Color.TRANSPARENT)
    badge.fill_rect(Rect2i(1,0,11,11),INK)
    badge.fill_rect(Rect2i(0,1,13,9),INK)
    badge.fill_rect(Rect2i(1,1,11,9),BACKGROUNDS[level])
    badge.fill_rect(Rect2i(2,1,9,1),trim)
    badge.fill_rect(Rect2i(2,9,9,1),Color("538578") if level==Level.NORMAL else trim)
    badge.fill_rect(Rect2i(4,11,5,1),INK)
    badge.fill_rect(Rect2i(5,12,3,1),INK)
    badge.fill_rect(Rect2i(5,10,3,1),trim)
    badge.set_pixel(6,11,trim)
    var digits:=str(count)
    var start:=6-(digits.length()*2-1)
    for i in digits.length():
        var glyph:Array=DIGITS[digits.unicode_at(i)-48]
        for y in 5:
            for x in 3:
                if glyph[y] & (4 >> x):
                    badge.set_pixel(start+i*4+x,y+3,DIGIT_COLORS[level])
    return badge
