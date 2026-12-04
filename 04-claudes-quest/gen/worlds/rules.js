// Fixed rule sets shared by the stages. A stage's `rules` are the rules it has without any words on the floor.
const YOU = ['CLAUDE', 'YOU'], PUSH = ['CRATE', 'PUSH'], STOP = ['WALL', 'STOP'];
const CLASSIC = [YOU, PUSH, STOP];
const LEARN = CLASSIC.concat([['DISK', 'PUSH'], ['DISK', 'KEEP']]);
const ICE = [['CRATE', 'SLIP']];                         // crates keep moving once shoved
const BOTS = [['BOT', 'AUTO'], ['BOT', 'STOP']];         // bots walk by themselves and cannot be shoved
const PUSHBOTS = [['BOT', 'AUTO'], ['BOT', 'PUSH']];     // ...or can be
const VOIDS = [['VOID', 'ERASE']];
const plus = (...sets) => [].concat(...sets);
module.exports = { YOU, PUSH, STOP, CLASSIC, LEARN, ICE, BOTS, PUSHBOTS, VOIDS, plus };
