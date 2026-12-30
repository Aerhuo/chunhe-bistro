'use strict'

// Two contacts per 32 px cycle. During stance the shoe moves exactly
// 2 px back for every 2 px of forward root motion. Recovery starts with
// the heel, follows the advancing knee and eases back into heel strike.
const reach = [7,5,3,1,-1,-3,-5,-7, -8,-8,-6,-3,1,5,8,8]
const lift  = [0,0,0,0, 0, 0, 0, 0,  1, 2, 3, 4,4,3,2,1]
// During recovery the knee bends under the apron. Project the raised
// foot separately so it doesn't stretch beyond the planted stride in Y.
const toward = [-5,-4,-3,-2,-1,1,3,5]
const away   = [ 4, 2, 0,-2,-3,-4,-5,-6]
const rise  = [0,0,-1,-1,-2,-2,-1,-1]
const q = Math.SQRT1_2
// Heading, hip offset, depth of the still pose, walking track offset.
const view = {
  side: [1,0,0,1,0], down: [q,q,-3,1,-2], up: [q,-q,3,1,2],
  front: [0,1,-5,0,-5], back: [0,-1,5,0,5]
}

// Shoe clusters are anchored on the sole, not on the ankle. The roll at
// toe-off leaves the last point of contact in place while the heel rises.
const shapes = {
  side:  '.#####...../#aaabb##.../#bbbcdd###./#bccbbbaaa#/##aaaaaaaa#/.#########.',
  roll:  '..####...../.#abcb#..../.#abbbc##../..##abcdd#./....##abaa#/......####.',
  heel:  '......####./.#####cddd#/#abbcbbbaa#/#bccba####./#aaa##...../.###.......',
  down:  '.######.../#abbbba#../#abcccbb#./#abcdccba#/#abbbbbaa#/.#aaaaaa#./..######..',
  up:    '...######./.##abccd#./#abbbbaa#./#abbaaa#../#aaaaa#.../.#####....',
  front: '..#####../.#abbba#./#abcccba#/#bcdccba#/#abbbbba#/.#aaaaa#./..#####..',
  forward: '..#####../.#abbba#./#abcccba#/#bcdccba#/#abbbbba#/#aaaaaaa#/.#aaaaa#./.#######./..#####..',
  raised:  '.#######./#abbbbba#/#accccba#/#abbbbba#/#aaaaaaa#/#abababa#/#aaaaaaa#/.#######.',
  tip:   '..#####../.#abbba#./#abcbbba#/.#aaaaa#./..#####..',
  away:  '.#######./#abbbbba#/#aaaaaaa#/.#######.',
  back:  '.#######./#abbbbba#/#accbbba#/#abbbbba#/#aaaaaaa#/.#######.'
}
const lit = {'#':'k0',a:'w0',b:'w2',c:'w3',d:'w5'}
const dim = {'#':'k0',a:'h1',b:'w1',c:'w2',d:'w3'}

function stride(d,heading,step,bend=0) {
  const [dx,dy,ox,oy,track] = view[heading]
  const still = step < 0
  const bob = bend + (still ? 0 : rise[step & 7])
  const sway = still ? 0 : Math.round(Math.sign(ox)*Math.sin(step*Math.PI/8))
  const hipY = 93+bob
  for(const sign of [-1,1]) {
    const phase = (step+(sign===1?0:8))&15
    const advance = still ? 0 : reach[phase]
    const air = still ? 0 : lift[phase]
    const hipX = 94+sway+sign*(ox || (still?-2:0))
    const x = 94+sign*(still?(ox || -3):track)+Math.round(advance*dx)
    let depth = advance*dy
    if (still) depth = sign*oy
    else if (!dy) depth = -air
    else if (phase>=8) depth = Math.abs(dy)*(dy>0?toward:away)[phase-8]
    const y = 110+Math.round(depth)
    // Foreshorten the far shoe and show the sole of the near shoe. The
    // cuff follows the ankle instead of stretching all the way to the toe.
    const ankle = y-5-Math.round((y-110)*Math.abs(dy)*.28)
    const kneeX = Math.round((hipX+x)*.5+dx*(air+bend)*.8+(dx?0:sign*air*.35))
    const kneeY = Math.round((hipY+ankle)*.5)
    const shade = oy && sign < 0

    // Keep the toe and heel steady during a bend. Only the hips and knees
    // shift forward, so the upper body can lean without moving the shoes.
    function trouser(c,left,right) {
      d.poly(c,hipX-left,hipY,hipX+right,hipY,kneeX+right,kneeY,
        x+right,ankle,x-left,ankle,kneeX-left,kneeY)
    }
    trouser('k0',4,3)
    trouser(shade?'d0':'t0',3,2)
    trouser(shade?'t0':'t1',2,0)
    d.box(x-3,ankle-2,x+2,ankle+2,'k0')
    d.box(x-2,ankle-2,x+1,ankle+1,shade?'b4':'b5')
    d.box(x-2,ankle-2,x,ankle,shade?'b5':'b7')
    let pose = heading
    if (!still && heading==='side') {
      if (phase>=7 && phase<=10) pose='roll'
      if (phase===15 || phase===0) pose='heel'
    }
    if (!dx && y>114) pose=dy>0?'forward':'raised'
    if (!dx && y<106) pose=dy>0?'tip':'away'
    const sprite=shapes[pose]
    d.pic(x-4,y-sprite.split('/').length+1,sprite,shade?dim:lit)
  }
  return {bob,sway}
}

module.exports={stride}
