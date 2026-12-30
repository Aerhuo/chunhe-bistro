const fs = require('fs')
const p = 'experiments/tea-walk/cloth.cjs'
let s = fs.readFileSync(p, 'utf8')
const bt = String.fromCharCode(96)
const replacement = [
  '// Sash tied to the near hip. The short tail stays attached to the apron edge.',
  'const ribbons=[',
  bt+'..K\n.KyyK\n..KyyK\n...KyK\n....K'+bt+','+bt+'...K\n..KyyK\n...KyyK\n....KyK\n.....K'+bt+','+bt+'....K\n...KyyK\n....KyyK\n.....KyK\n......K'+bt+']',
  '// Unlike'
].join('\n')
const start = s.indexOf('// Sash tied to the near hip.')
const end = s.indexOf('// Unlike', start)
if (start < 0 || end < 0) throw new Error('ribbon block not found')
s = s.slice(0, start) + replacement + s.slice(end)
fs.writeFileSync(p, s)
