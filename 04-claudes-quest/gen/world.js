// The world builder lives in src/world.js (the game uses it too). Run this file to print the assembled world.
module.exports = require('../src/world.js');
if (require.main === module) {
  const E = require('../src/engine.js'), { STAGES, PHASES } = require('./worlds/index.js'), { show } = require('./util.js');
  const W = module.exports.buildWorld(STAGES, PHASES), L = E.compile(W.src);
  console.log('world: ' + L.places.length + ' places, ' + L.rooms.length + ' rooms, ' + L.n + ' things, ' + L.ncell + ' cells, state ' + L.len);
  console.log(show(L, L.init, { rooms: [0, 1, 2, 6] }));
}
