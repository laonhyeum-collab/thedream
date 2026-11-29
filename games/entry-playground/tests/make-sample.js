// 견본 작품 samples/sample.ent 만들기: 시작하면 네모 친구가 오른쪽으로 걸어가며 벽에 닿으면 튕겨요
// 실행: node tests/make-sample.js
import { writeFileSync } from 'node:fs';
import { makeEnt } from './tarw.js';

const svg = (c) => `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect x="10" y="10" width="80" height="80" rx="18" fill="${c}"/><circle cx="35" cy="42" r="8" fill="#222"/><circle cx="65" cy="42" r="8" fill="#222"/><rect x="32" y="62" width="36" height="8" rx="4" fill="#222"/></svg>`;
const blk = (id, type, params = [], statements = []) => ({ id, x: 0, y: 0, type, params, statements });
const num = (v) => ({ id: 'n' + v, type: 'number', params: [String(v)] });
const script = [[
  { ...blk('s1', 'when_run_button_click', [null]), x: 40, y: 50 },
  blk('s2', 'repeat_inf', [null, null], [[blk('s3', 'move_direction', [num(6), null]), blk('s4', 'bounce_wall', [null])]]),
]];
export const sampleProject = {
  objects: [{
    id: 'ob01', name: '네모 친구', objectType: 'sprite', rotateMethod: 'vertical', scene: 'sc01', lock: false,
    script: JSON.stringify(script),
    sprite: {
      pictures: [{ id: 'pc01', name: '네모', filename: 'aa11bb22', imageType: 'svg', dimension: { width: 100, height: 100 }, fileurl: 'temp/aa/11/image/aa11bb22.svg' }],
      sounds: [],
    },
    selectedPictureId: 'pc01',
    entity: { x: -150, y: 0, regX: 50, regY: 50, scaleX: 1, scaleY: 1, rotation: 0, direction: 90, width: 100, height: 100, visible: true },
  }],
  scenes: [{ id: 'sc01', name: '장면 1' }],
  variables: [], messages: [], functions: [], tables: [], speed: 60, interface: { menuWidth: 264 },
  expansionBlocks: [], aiUtilizeBlocks: [], hardwareLiteBlocks: [], externalModules: [], externalModulesLite: [],
};
export const sampleEnt = () => makeEnt([
  { name: 'temp/project.json', data: JSON.stringify(sampleProject) },
  { name: 'temp/aa/11/image/aa11bb22.svg', data: svg('#F08A24') },
]);
if (process.argv[1] && process.argv[1].endsWith('make-sample.js')) {
  writeFileSync(new URL('../samples/sample.ent', import.meta.url), sampleEnt());
  console.log('samples/sample.ent 만들었어요');
}
