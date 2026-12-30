extends RefCounted

# 24 × 24 transparent cells, lit from the upper left. Trailing blanks are implicit.
const INK := {
	"#": Color("412e30"), "b": Color("764139"), "w": Color("ab603b"),
	"o": Color("df8b46"), "g": Color("ffc55e"), "y": Color("ffe69a"),
	"i": Color("fff6d8"), "p": Color("ecc28d"), "s": Color("c18a64"),
	"r": Color("8c3030"), "R": Color("cd4538"), "h": Color("ff7960"),
	"d": Color("24494c"), "t": Color("32817a"), "a": Color("75c1ae"),
	"m": Color("b7e8cb")
}

const ICONS := {
	"ledger": [
		"",
		".....##############",
		"....#bhhhhhhhhhhhhh#",
		"...#hRbRRRRRRRRRRRr#",
		"...#hRbR#########Rr#",
		"...#hRbR#yyyyyyp#Rr#",
		"...#iibR#ibbbbip#Rr#",
		"...#ppbR#iiiiiip#Rr#",
		"...#hRbR#ibbbiip#Rr#",
		"...#hRbR#ppppppp#Rr#",
		"...#hRbR#########Rr#",
		"...#hRbRRRRRRRRRRRr#",
		"...#iibRRRRRRRRRRRr#",
		"...#ppbRRRRRRRRRRRr#",
		"...#hRbRRRRRRRRRRrr#",
		"...#RRbrrrrrrrrrrrb#",
		"...#rb##############",
		"...#b#iiiiii#at#ip#",
		"...#b#pppppp#at#ps#",
		"....#rrrrrrr#at#rrr#",
		".....########at####",
		"............#d#d",
		"............#..#"
	],
	"staff": [
		"",
		".........######",
		"........#iyyyyp#",
		".......#yp####sy#",
		".......#ip#..#sy#",
		".......#ip#..#sy#",
		"......############",
		"......#maaaaaaaat#",
		"......#attttttttd#",
		"......#attyyytttd#",
		".....#matttytttttd#",
		"..###aattttttttttdd###",
		".#iyi################p#",
		"..###mmmmmmmmmmmaat###",
		"....#attttttttttttd#",
		"....#attddddddddttd#",
		"...#mattdaaaaaadttdd#",
		"...#atttdatttttdtttd#",
		"...#attttddddddttttd#",
		"...#atttttttttttttdd#",
		"...#tddddddddddddddd#",
		"....################"
	],
	"stock": [
		"",
		"",
		".......##########",
		"....###iimmmmmmmm###",
		"..##immaaattttttaamm##",
		".#imattddddddddddtttam#",
		".#mtaaammmmmmmmmmaaatt#",
		".#iimmmmmmmmmmmmmmaaat#",
		"..#aiiiiiiiiiiiiimmtt#",
		"..#mtttttttttttttttdd#",
		"...#miimmmmmmmmmmaat#",
		"..#d#miimaammaammat#d#",
		".#ma#ammattaattmaat#aa#",
		".#ima#taaaaaaaaaat#amd#",
		"..#imm############mat#",
		"..#amiiiiiiimmmmmmaad#",
		"...#ttttttttttttttdd#",
		"....#miimmmmmmmaaat#",
		".....#amaaaaaaaatt#",
		"......##ttttttdd##",
		"........#mmmmat#",
		"........########"
	],
	"settings": [
		"",
		".........######",
		".........#iyyg#",
		"....##...#yggo#...##",
		"...#iy###yggoo###ygw#",
		"..#iyggyyggggggggggow#",
		"..#yggggoowwwwooggoow#",
		"...#gggowgyyyygoooow#",
		"...#ygowgy####ygooow#",
		".##ygowgy#....#ygooow##",
		".#iggowg#......#gooogw#",
		".#yggowg#......#goooow#",
		".#gggowg#......#goooow#",
		".#wooowg#......#gooowb#",
		".##woowog#....#gooowb##",
		"...#goowog####gowowb#",
		"...#ygoowoggggowooow#",
		"..#ygggoowwwwwwooogow#",
		"..#wgoooooooooooooowb#",
		"...#wo###ooooow###wb#",
		"....##...#ooow#...##",
		".........#wwwb#",
		".........######"
	],
	"coin": [
		"",
		"........########",
		"......##iiyyyygg##",
		"....##iygggggggggo##",
		"...#iyggowwwwwooggoo#",
		"...#ygowgyyyyyggogow#",
		"..#igowgyyyyyyyggogow#",
		"..#ygwgyyyggggyygggow#",
		".#igogygooooooooygggow#",
		".#ygwgygo######wygogow#",
		".#ygwgygo#....#wygogow#",
		".#ygwgygo#....#wygogow#",
		".#ggwgggo#....#wggogow#",
		".#ggwgggo#....#wggogow#",
		".#ggogggg######yggogow#",
		".#ogoggggyyyyyyyggogww#",
		"..#ogogggggggggggogww#",
		"..#ogoogggggggggogowb#",
		"...#oggooyyyyyoogowb#",
		"...#woggggggggggowwb#",
		"....##woooooooowwb##",
		"......##wwwwwwbb##",
		"........########"
	],
	"store": [
		"",
		"....################",
		"...#maaaaaaaaaaaaatd#",
		"...#attdttdttdttdttd#",
		"..#ammtaataataataattd#",
		".#attdttdttddttdttdttd#",
		".#dddddddddddddddddddd#",
		"..####################",
		"..#whhhhrhhhhhhrhhhhw#",
		"..#oRRRRrRRRRRRrRRRRo#",
		"..#wRyyRrRRyyRRrRyyRw#",
		"..#wRyyRrRRyyRRrRyyRw#",
		"..#wRRRRrRRRRRRrRRRRw#",
		"..#b#rr#b#rrrr#b#rr#b#",
		"..#o####b######b####w#",
		"..#ow#iyy#dddd#iyy#ow#",
		"..#ow#gyy#dddd#yyg#ow#",
		"..#ow#####dddd#####ow#",
		"..#owbwbw#dddd#wbwbww#",
		"..#wwbwbw#dddd#wbwbww#",
		".#ppppppppppppppppppps#",
		".######################"
	],
	"chair": [
		"",
		"....################",
		"...#pyyyyyyyyyyyyyog#",
		"...#goooooooooooooww#",
		"...#ow############ow#",
		"...#ow#..#poow#..#ow#",
		"...#ow#..#goow#..#ow#",
		"...#ow#..#goow#..#ow#",
		"...#ow#..#goow#..#ow#",
		"...#ow#..#wwwb#..#ow#",
		"...#ww############ww#",
		"...#b#hhhhhhhhhhhh#b#",
		"...#hRRRRRRRRRRRRRRr#",
		"..#hRRRRRRRRRRRRRRRrr#",
		"..#rrrrrrrrrrrrrrrrrr#",
		"..#pgggggggggggggggoo#",
		"..#owwwwwwwwwwwwwwwwb#",
		"..#ow##wb######wb##ow#",
		"..#ow##wb#....#wb##ow#",
		"..#ow####......####ow#",
		"..#ww#............#wb#",
		"..###..............###"
	],
	"bell": [
		"",
		"..........####",
		".........#iyyg#",
		".........#g##o#",
		"........########",
		"......##iyyyyggg##",
		".....#iyggggggggow#",
		"....#iygggggggggoow#",
		"....#yiiggggggggoow#",
		"....#yiiggggggggoow#",
		"....#yigggggggggoow#",
		"....#yggggggggggoow#",
		"...#ygggggggggggooow#",
		"...#goooooooooooooww#",
		"..#iyyyyyyyyyyyyyggow#",
		".#iygggggggggggggggoow#",
		".#gggoooooooooooooowwb#",
		"..#wwbbbbbbbbbbbbbbwb#",
		"...######gyyygo######",
		"........#oyggow#",
		".........#oowb#",
		"..........####"
	]
}


static var textures: Dictionary = {}

static func _texture(key: String) -> ImageTexture:
	var rows: Array = ICONS[key]
	var art := Image.create(24, 24, false, Image.FORMAT_RGBA8)
	art.fill(Color.TRANSPARENT)
	for y in rows.size():
		var row: String = rows[y]
		var x := 0
		while x < row.length():
			var start := x
			var shade := row[x]
			x += 1
			while x < row.length() and row[x] == shade:
				x += 1
			if shade != ".":
				art.fill_rect(Rect2i(start, y, x - start, 1), INK[shade])
	return ImageTexture.create_from_image(art)

static func draw(canvas: CanvasItem, key: String, at: Vector2, unit: int = 2) -> void:
	if not textures.has(key):
		textures[key] = _texture(key)
	canvas.draw_texture_rect(textures[key], Rect2(at.round(), Vector2.ONE * (24 * unit)), false)
