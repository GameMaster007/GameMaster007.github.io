// Original pixel art for the portfolio's arcade layer. Each string is one row; '.' is transparent.
export const PALETTE: Record<string, string> = {
    w: '#f1f1e9', // shell
    s: '#a2a598', // shell shade
    k: '#10110e', // visor
    l: '#d0f88a', // visor light
    o: '#f0a35e', // scarf
    d: '#6f7466', // feet
    r: '#f0745e', // bug body
    m: '#8a3a2e', // bug legs
    h: '#f6ffdf', // chip highlight
    c: '#8ae6f0'  // wings and shield
};
const HEAD = [
    '....wwwww...',
    '...wwwwwww..',
    '..wwwwwwwww.',
    '..wkkkkkkkw.',
    '..wklkkklkw.',
    '..wkkkkkkkw.',
    '...wwwwwww..',
    'oooooooooo..',
    'o..wwwwww...',
    '...wsswww...',
    '...wwwwww...'
];
export const BYTE_RUN_A = [...HEAD, '...ww..ww...', '..ww....ww..', '..dd....ddd.'];
export const BYTE_RUN_B = [...HEAD, '....wwww....', '....w.ww....', '....dd.dd...'];
export const BYTE_JUMP = [...HEAD, '..www..www..', '.dd......dd.', '............'];
export const BUG = [
    '....rrrrrr..',
    '..rrrrhrrrr.',
    '.mrrrrrrhrrr',
    'mmwkrrrrrrrr',
    'mmmmrrrrrrrr',
    '.mmrrrrrrrr.',
    '..m..m..m...',
    '.m..m..m....'
];
export const CHIP = [
    '..ll..',
    '.lhhl.',
    'lhhhhl',
    'lhhhhl',
    '.lhhl.',
    '..ll..'
];
export const FLY = [
    'cc........cc',
    '.cc.rrrr.cc.',
    '..rrrrrrrr..',
    '.rrwkrrwkrr.',
    '..rrrrrrrr..',
    '...m....m...',
    '............'
];
export const SHIELD = [
    '.cccccc.',
    'cchhhhcc',
    'cch..hcc',
    'cchhhhcc',
    '.cchhcc.',
    '..cccc..',
    '...cc...',
    '........'
];
