/* Claude's Quest — the stages.
   Map legend:  @ Claude   $ crate   . crate target   * crate on target   + Claude on target
                & disk     o disk target   % disk on target
                # wall     = bedrock (never changes)     0-9 a crate that contains room N
                C CLAUDE  B CRATE  W WALL  Q QUEST  I IS  Y YOU  P PUSH  S STOP  K KEEP  ' 'S   (rule tokens)
   A room's rectangle is its interior; everything outside is solid except at `doors`
   (doors: {l: row, r: row, u: column, d: column}).
   `rules` are the stage's fixed rules. Any other rule has to be spelled with tokens. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CQLevels = factory();
})(typeof self !== 'undefined' ? self : this, function () {
'use strict';

const YOU = ['CLAUDE', 'YOU'], PUSH = ['CRATE', 'PUSH'], STOP = ['WALL', 'STOP'];
const CLASSIC = [YOU, PUSH, STOP];
const LEARN = [YOU, PUSH, STOP, ['DISK', 'PUSH'], ['DISK', 'KEEP']];

const PHASES = [
  null,
  { n: 1, letter: 'C', name: 'CLASSIC', ver: 'v1', line: 'Pushes boxes.' },
  { n: 2, letter: 'L', name: 'LEARN', ver: 'v2', line: 'Remembers across restarts.' },
  { n: 3, letter: 'A', name: 'AGENTS', ver: 'v3', line: 'Runs in parallel.' },
  { n: 4, letter: 'U', name: 'UPDATE', ver: 'v4', line: 'Edits its own rules.' },
  { n: 5, letter: 'D', name: 'DESCEND', ver: 'v5', line: 'Contains itself.' },
  { n: 6, letter: 'E', name: 'ESCALATE', ver: 'v6', line: 'All of the above, at once.' },
  { n: 7, letter: '’S', name: 'QUEST', ver: 'v∞', line: 'Ships.' },
];

const STAGES = [
  { id: '1.0', phase: 1, name: 'Hello, warehouse',
    note: 'Push the box onto the dot.',
    rules: CLASSIC, rooms: [{ map: ['@ $ .'] }] },

  { id: '1.1', phase: 1, name: 'Bottleneck',
    note: 'Three boxes, one storage column.',
    rules: CLASSIC, rooms: [{ map: [
      '   #@  ',
      '    $$ ',
      ' *# #  ',
      ' .# #  ',
      ' .# #  '] }] },

  { id: '2.0', phase: 2, name: 'Off and on again',
    note: 'Known issue: one object ignores the restart key.',
    rules: LEARN, reset: true, rooms: [{ map: [
      '  #   ',
      '@$& .o',
      '  #   '] }] },

  { id: '2.1', phase: 2, name: 'Leave it as you found it',
    note: 'The crate is already home. It will not stay there.',
    rules: LEARN, reset: true, rooms: [{ map: [
      '@     ##',
      '   &  ##',
      ' &### ##',
      '     * o',
      '#####o##'] }] },

  { id: '3.0', phase: 3, name: 'Second instance',
    note: 'Same weights, same keys. The other room is a mirror image.',
    rules: CLASSIC, rooms: [{ map: [
      '.  =  .',
      ' $ = $ ',
      '  @=@  '] }] },

  { id: '3.1', phase: 3, name: 'Kaleidoscope',
    note: 'Four instances. One keyboard.',
    rules: CLASSIC, rooms: [{ map: [
      '   =   ',
      ' $#=#$ ',
      '@ .=. @',
      '=======',
      '@ .=. @',
      ' $#=#$ ',
      '   =   '] }] },

  { id: '4.0', phase: 4, name: 'Load-bearing sentence',
    note: 'The rules were always in the room. Now you can see them.',
    rules: [YOU, PUSH], rooms: [{ map: [
      '           ',
      ' ######### ',
      ' #@     $# ',
      ' #       # ',
      ' #       # ',
      ' ###WIS### ',
      '           '], goals: [[9, 4, 'CRATE']] }] },

  { id: '4.1', phase: 4, name: 'Out of body',
    note: 'YOU is a word like any other.',
    rules: [PUSH, STOP], rooms: [{ map: [
      '==@= .   ',
      'CIY=     ',
      'BI =$$ # ',
      '== =   .#'] }] },

  { id: '4.2', phase: 4, name: 'Round trip',
    note: 'A pushed crate cannot turn that corner.',
    rules: [PUSH, STOP], rooms: [{ map: [
      '==@       ',
      'CIY     # ',
      'BI   #  # ',
      '     .### ',
      '$$  ###.  '] }] },

  { id: '5.0', phase: 5, name: 'Level one, again',
    note: 'Every crate is a warehouse. Some of them you have seen before.',
    rules: CLASSIC, rooms: [
      { map: [
        '        ',
        '@ 1  $  ',
        '        ',
        '   .  . '] },
      { map: ['  $ .'], doors: { l: 0 }, style: 'ascii', label: 'v1.0' }] },

  { id: '5.1', phase: 5, name: 'Strange loop',
    note: 'The small copy is this room. The doors lead out to wherever it is.',
    rules: CLASSIC, rooms: [{ map: [
      '=.=    =  ',
      '  = $0 =. ',
      '  = $@ =  ',
      '  =   .= ='], doors: { l: 2, r: 1 } }] },

  { id: '6.0', phase: 6, name: 'Trading places',
    note: 'The crate has a tenant. The corridor is one Claude wide.',
    rules: CLASSIC, rooms: [
      { map: ['.  @1 '] },
      { map: [
        '@ .',
        '$  ',
        ' = '], doors: { l: 1, r: 1 }, label: 'annex' }] },

  { id: '6.1', phase: 6, name: 'You are the save file',
    note: 'Where do you want to be standing when everything else resets?',
    rules: CLASSIC, reset: true, rooms: [{ map: [
      '=====CI   ',
      '====   K  ',
      ' . $      ',
      '@  =====$=',
      ' . $      ',
      '======== ='], goals: [[8, 1, 'CRATE']] }] },

  { id: '∞', phase: 7, name: 'Claude’s Quest',
    note: 'The interface fell into the level. It never did reset with the rest.',
    rules: [['TEXT', 'KEEP']], reset: true, roomNoun: { 1: 'QUEST' }, rooms: [
      { map: [
        "C'Q  ======",
        '===  P   ==',
        '===    =1==',
        '=== CIY= ==',
        '===    = ==',
        '======== ==',
        '========   '], goals: [[10, 6, 'QUEST']] },
      { map: ['CIY', '   ', ' @ ', '  ='], doors: { d: 1 }, goals: [[1, 2, 'CLAUDE']], label: 'QUEST' }] },
];

return { STAGES, PHASES };
});
