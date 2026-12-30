'use strict'

// NPC identity matrix for the restaurant game.
// These are data templates, separate from drawing code. A sprite renderer can
// combine one face, one body, one outfit and one movement profile. The rule is
// to vary at least three identity axes before changing a character's colors.

const identities = [
  {
    id: 'grandmother', name: '林阿姨',
    face: {shape:'round', width:1.18, eyeGap:5, eyeSize:2, brow:'soft', nose:'short', mouth:'smile', skin:'warm2', age:'elder'},
    hair: {style:'silver_bob', color:'h4', accessory:'glasses_round'},
    body: {height:'short', build:'soft', shoulder:0.90},
    outfit: {top:'teal_cardigan', apron:'cream', accent:'red_scarf'},
    palette: ['t4','b7','r3'], pace:'slow', gestures:['adjust_glasses','pat_table','small_wave']
  },
  {
    id: 'student', name: '小周',
    face: {shape:'oval', width:.92, eyeGap:6, eyeSize:2, brow:'straight', nose:'dot', mouth:'open', skin:'light1', age:'young'},
    hair: {style:'short_fringe', color:'k2', accessory:'blue_headphones'},
    body: {height:'tall', build:'slim', shoulder:1.02},
    outfit: {top:'blue_hoodie', apron:'none', accent:'yellow_backpack'},
    palette: ['d3','t2','w6'], pace:'fast', gestures:['check_phone','bounce','raise_hand']
  },
  {
    id: 'office_worker', name: '陈先生',
    face: {shape:'long', width:.84, eyeGap:5, eyeSize:1, brow:'tired', nose:'long', mouth:'flat', skin:'warm1', age:'adult'},
    hair: {style:'side_part', color:'k1', accessory:'none'},
    body: {height:'tall', build:'angular', shoulder:1.08},
    outfit: {top:'white_shirt', apron:'none', accent:'green_tie'},
    palette: ['c7','g4','b5'], pace:'measured', gestures:['loosen_tie','look_clock','slow_nod']
  },
  {
    id: 'child', name: '豆豆',
    face: {shape:'wide', width:1.30, eyeGap:7, eyeSize:3, brow:'none', nose:'none', mouth:'open', skin:'light2', age:'child'},
    hair: {style:'two_pigtails', color:'h3', accessory:'orange_clips'},
    body: {height:'tiny', build:'round', shoulder:.78},
    outfit: {top:'red_overall', apron:'none', accent:'yellow_shoes'},
    palette: ['r4','w7','g6'], pace:'burst', gestures:['kick_feet','point_food','clap']
  },
  {
    id: 'traveler', name: '阿海',
    face: {shape:'square', width:1.05, eyeGap:5, eyeSize:1, brow:'thick', nose:'broad', mouth:'grin', skin:'deep1', age:'adult'},
    hair: {style:'curly', color:'k3', accessory:'green_bandana'},
    body: {height:'medium', build:'broad', shoulder:1.25},
    outfit: {top:'brown_jacket', apron:'none', accent:'teal_scarf'},
    palette: ['w2','t5','g5'], pace:'relaxed', gestures:['scan_menu','shoulder_roll','big_laugh']
  },
  {
    id: 'artist', name: '小麦',
    face: {shape:'heart', width:.98, eyeGap:6, eyeSize:2, brow:'arched', nose:'tiny', mouth:'smirk', skin:'light3', age:'adult'},
    hair: {style:'asym_bob', color:'r2', accessory:'paint_clip'},
    body: {height:'medium', build:'slim', shoulder:.94},
    outfit: {top:'mustard_sweater', apron:'none', accent:'purple_bag'},
    palette: ['w7','r2','d3'], pace:'distracted', gestures:['sketch','tilt_head','snap_photo']
  },
  {
    id: 'chef', name: '高师傅',
    face: {shape:'square', width:1.12, eyeGap:5, eyeSize:2, brow:'heavy', nose:'broad', mouth:'moustache', skin:'warm3', age:'elder'},
    hair: {style:'receding', color:'h1', accessory:'chef_toque'},
    body: {height:'medium', build:'broad', shoulder:1.20},
    outfit: {top:'white_chef', apron:'red', accent:'wooden_towel'},
    palette: ['c7','r3','b2'], pace:'steady', gestures:['stir','taste','wipe_brow']
  },
  {
    id: 'server', name: '阿桃',
    face: {shape:'diamond', width:.94, eyeGap:4, eyeSize:2, brow:'straight', nose:'short', mouth:'smile', skin:'warm2', age:'young'},
    hair: {style:'high_bun', color:'h2', accessory:'flower_pin'},
    body: {height:'medium', build:'athletic', shoulder:1.00},
    outfit: {top:'cream_shirt', apron:'jade', accent:'red_sash'},
    palette: ['g3','c6','r4'], pace:'quick', gestures:['balance_tray','bow','point_seat']
  },
  {
    id: 'regular', name: '罗叔',
    face: {shape:'pear', width:1.08, eyeGap:4, eyeSize:1, brow:'low', nose:'round', mouth:'beard', skin:'deep2', age:'adult'},
    hair: {style:'bald_sides', color:'k1', accessory:'square_glasses'},
    body: {height:'short', build:'stocky', shoulder:1.16},
    outfit: {top:'navy_vest', apron:'none', accent:'cream_scarf'},
    palette: ['d0','b7','c8'], pace:'slow', gestures:['sip_tea','tap_table','read_menu']
  },
  {
    id: 'musician', name: '小满',
    face: {shape:'oval', width:.90, eyeGap:5, eyeSize:2, brow:'raised', nose:'dot', mouth:'sing', skin:'warm1', age:'young'},
    hair: {style:'long_ponytail', color:'h5', accessory:'red_ribbon'},
    body: {height:'tall', build:'lean', shoulder:.88},
    outfit: {top:'purple_jacket', apron:'none', accent:'blue_case'},
    palette: ['v4','d4','r3'], pace:'sway', gestures:['tap_rhythm','hum','sway']
  },
  {
    id: 'gardener', name: '田爷爷',
    face: {shape:'round', width:1.15, eyeGap:5, eyeSize:1, brow:'white', nose:'broad', mouth:'gentle', skin:'deep1', age:'elder'},
    hair: {style:'white_curls', color:'h4', accessory:'straw_hat'},
    body: {height:'medium', build:'soft', shoulder:1.10},
    outfit: {top:'green_vest', apron:'none', accent:'brown_boots'},
    palette: ['g5','w4','b3'], pace:'slow', gestures:['smell_tea','tip_hat','wave']
  },
  {
    id: 'tourist', name: '美纪',
    face: {shape:'triangle', width:.88, eyeGap:7, eyeSize:2, brow:'soft', nose:'tiny', mouth:'surprised', skin:'light2', age:'adult'},
    hair: {style:'short_curls', color:'h6', accessory:'pink_camera'},
    body: {height:'medium', build:'compact', shoulder:.96},
    outfit: {top:'coral_coat', apron:'none', accent:'mint_scarf'},
    palette: ['r5','t5','c6'], pace:'curious', gestures:['photograph','look_around','point_menu']
  }
]

const requiredAxes = ['face','hair','body','outfit','palette','pace','gestures']
function validate(identity) {
  for (const key of requiredAxes) if (!identity[key]) throw new Error('Missing identity axis: ' + key)
  if (!identity.face.shape || !identity.face.eyeGap || !identity.face.skin) throw new Error('Incomplete face identity')
  if (!Array.isArray(identity.gestures) || identity.gestures.length < 2) throw new Error('Need at least two gestures')
  return identity
}
function pick(seed=0) {
  const n = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) : 0
  return identities[n % identities.length]
}

for (const identity of identities) validate(identity)
module.exports = {identities, pick, validate}
