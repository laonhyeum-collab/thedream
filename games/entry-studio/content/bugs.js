// 🐞 버그 탐정 — 이름과 도움말(LINT), 그리고 고쳐 보는 문제 여덟 가지(MISSIONS). 여기만 고치면 문제가 바뀌어요.
//   val [변수, 값]: 처음에 꼭 정해야 하는 값
//   {v} 신호·변수 이름
export const LINT = {
  once: ['한 번만 물어보고 끝나요', '「만일」이 「계속 반복하기」 밖에 있어요. 시작할 때 딱 한 번만 확인해요. 「계속 반복하기」 안으로 옮겨 봐요.'],
  wait: ['기다리기가 반복 아래에 있어요', '「계속 반복하기」는 끝나지 않아서 아래 블록까지 내려오지 못해요. 기다리기를 반복 안으로 옮겨 봐요.'],
  under: ['이 블록은 실행되지 않아요', '「계속 반복하기」는 끝나지 않아서 아래 블록까지 내려오지 못해요. 반복 안이나 위로 옮겨 봐요.'],
  nosignal: ['「{v}」 신호를 받는 곳이 없어요', '신호를 보내기만 하면 아무 일도 안 일어나요. 받을 오브젝트에 「{v} 신호를 받았을 때」를 만들어 봐요.'],
  nosend: ['「{v}」 신호를 보내는 곳이 없어요', '아무도 신호를 보내지 않아서 시작되지 않아요. 「{v} 신호 보내기」를 넣어 봐요. 이름이 같은지도 봐요.'],
  loose: ['시작 블록과 떨어져 있어요', '맨 위에 시작 블록이 없으면 실행되지 않아요. 시작 블록 아래로 옮겨 붙여 봐요.'],
  stay: ['같은 자리로만 가요', '「위치로 이동하기」는 늘 그 자리로 가요. 조금씩 움직이려면 「좌표를 ~만큼 바꾸기」를 써 봐요.'],
  scene: ['게임 화면에서는 시작되지 않아요', '「장면이 시작되었을 때」는 다른 장면에서 넘어올 때 실행돼요. 첫 화면에서는 「시작하기 버튼을 클릭했을 때」를 써요.'],
  scene2: ['종료 화면에서는 시작되지 않아요', '이 오브젝트는 종료 화면에 있어요. 「장면이 시작되었을 때」로 바꿔 봐요.'],
  noend: ['종료 화면으로 가는 곳이 없어요', '게임 화면 어딘가에 「종료 화면 시작하기」가 있어야 해요.'],
  novalue: ['「{v}」의 처음 값이 없어요', '변수는 0에서 시작해요. 시작 블록 바로 아래에 「{v} 를 ~ (으)로 정하기」를 넣어 봐요.'],
  clones: ['복제본이 자꾸 쌓여요', '만들기만 하고 지우지 않으면 화면이 가득 차고 느려져요. 할 일을 마친 복제본에 「이 복제본 삭제하기」를 넣어 봐요.'],
  fast: ['복제본이 너무 빨리 만들어져요', '1초에 수십 개가 생겨요. 만들기 아래에 「기다리기」를 넣어 봐요.'],
  always: ['조건이 비어 있어요', '「만일」 안의 칸을 눌러 무엇을 물어볼지 골라 봐요.'],
  todo: ['아직 블록이 되지 못한 말이에요', '실행할 때 이 칸은 건너뛰어요. 순서도에서 문장 카드로 바꾸거나, 블록을 골라 넣어 봐요.'],
};
// want 바란 것 · got 실제로 일어나는 일(3개 가운데 맞는 것이 a) · at 이상한 블록의 번호(#) · fix 고친 코드의 짜임 · no 남으면 안 되는 버그 · hint 도움말
// 코드 적는 법: [블록, 칸 값, 안에 든 블록] · 번호는 블록 이름 앞 '#'
const R = (h, ...k) => ['when_run_button_click', [], h ? [h, ...k] : k], INF = (...k) => ['repeat_inf', [], k], IF = (c, ...k) => ['_if', [c], k];
const key = (k) => ({ t: 'is_press_some_key', p: [k] }), hit = (o) => ({ t: 'reach_something', p: [o] });
const bounce = () => R(['direction_absolute', [60]], INF(['move_direction', [3]], ['bounce_wall', []]));
export const MISSIONS = [
  { id: 'loop', name: '꿈쩍 않는 고양이', em: '🐱', want: '오른쪽 화살표 키를 누르고 있으면 고양이가 계속 오른쪽으로 가야 해요.', got: ['키를 눌러도 움직이지 않아요', '왼쪽으로 가요', '너무 빨리 가요'], a: 0, kind: 'once', bg: '숲',
    hint: '컴퓨터는 「만일」을 몇 번이나 확인할까요? 시작할 때 딱 한 번이에요.', fix: ['when_run_button_click > repeat_inf|repeat_while_true > _if|if_else[is_press_some_key] > move_x|move_direction'], no: ['once', 'under', 'loose'],
    objs: [{ id: 'a', n: '고양이', r: '주인공', pic: '고양이', x: -120, y: -40, code: [R(['#_if', [key('39')], [['move_x', [5], []]]])] }] },
  { id: 'wait', name: '정신없는 새', em: '🐤', want: '새가 1초마다 한 번씩 자리를 옮겨야 해요.', got: ['새가 움직이지 않아요', '쉬지 않고 정신없이 자리를 옮겨요', '새가 사라져요'], a: 1, kind: 'wait', bg: '하늘',
    hint: '「계속 반복하기」 아래에 있는 블록까지 내려올 수 있을까요?', fix: ['when_run_button_click > repeat_inf > wait_second'], no: ['wait', 'under', 'loose'],
    objs: [{ id: 'a', n: '노란 새', r: '주인공', pic: '새', x: 0, y: 0, code: [R(INF(['locate_xy', [{ t: 'calc_rand', p: [-180, 180] }, { t: 'calc_rand', p: [-90, 90] }], []]), ['#wait_second', [1], []])] }] },
  { id: 'signal', name: '열리지 않는 보물상자', em: '🎁', want: '열쇠를 누르면 보물상자가 「짠!」 하고 말해야 해요.', got: ['열쇠를 눌러도 상자가 가만히 있어요', '상자가 사라져요', '열쇠가 커져요'], a: 0, kind: 'nosend', bg: '바닷속',
    hint: '열쇠가 보내는 신호와 상자가 기다리는 신호의 이름을 비교해 봐요.', fix: ['when_object_click > message_cast|message_cast_wait', 'when_message_cast > dialog_time|dialog'], no: ['nosignal', 'nosend', 'loose'],
    objs: [{ id: 'a', n: '열쇠', r: '아이템', pic: '열쇠', x: -110, y: 0, code: [['when_object_click', [], [['#message_cast', ['열려라'], []], ['change_scale_size', [5], []]]]] }, { id: 'b', n: '보물상자', r: '기타', pic: '보물상자', x: 100, y: -20, size: 90, code: [['#when_message_cast', ['상자열기'], [['dialog_time', ['짠!', 2, 'speak'], []]]]] }] },
  { id: 'loose', name: '떨어진 블록', em: '🧲', want: '시작하면 로켓이 위로 계속 날아가야 해요.', got: ['로켓이 아래로 떨어져요', '로켓이 빙글빙글 돌아요', '로켓이 말만 하고 날아가지 않아요'], a: 2, kind: 'loose', bg: '우주',
    hint: '맨 위에 시작 블록이 없는 묶음을 찾아봐요.', fix: ['when_run_button_click > repeat_inf|repeat_basic > move_y|move_direction'], no: ['loose', 'under'],
    objs: [{ id: 'a', n: '로켓', r: '주인공', pic: '로켓', x: 0, y: -70, code: [R(['dialog_time', ['출발!', 1, 'speak'], []]), [null, [], [['#repeat_inf', [], [['move_y', [2], []]]]]]] }] },
  { id: 'stay', name: '제자리로 가는 잠수함', em: '🚢', want: '오른쪽 화살표 키를 누를 때마다 잠수함이 앞으로 조금씩 나아가야 해요.', got: ['한 번 옮겨 간 뒤로 그 자리에 멈춰 있어요', '뒤로 가요', '키를 떼도 계속 가요'], a: 0, kind: 'stay', bg: '바닷속',
    hint: '「x: 10 위치로 이동하기」와 「x 좌표를 10만큼 바꾸기」는 어떻게 다를까요?', fix: ['when_run_button_click > repeat_inf > _if|if_else[is_press_some_key] > move_x|move_direction'], no: ['stay', 'once', 'under', 'loose'],
    objs: [{ id: 'a', n: '잠수함', r: '주인공', pic: '잠수함', x: -150, y: 0, code: [R(INF(IF(key('39'), ['#locate_x', [10], []])))] }] },
  { id: 'scene', name: '가만히 있는 상어', em: '🦈', want: '게임을 시작하면 상어가 돌아다니며 벽에 튕겨야 해요.', got: ['상어가 벽을 뚫고 나가요', '상어가 움직이지 않아요', '상어가 작아져요'], a: 1, kind: 'scene', bg: '바닷속',
    hint: '맨 위 시작 블록을 봐요. 이 상어는 처음 화면에 있어요.', fix: ['when_run_button_click > repeat_inf > bounce_wall'], no: ['scene', 'loose'],
    objs: [{ id: 'a', n: '상어', r: '방해물', pic: '상어', x: -60, y: 20, code: [['#when_scene_start', [], bounce()[2]]] }] },
  { id: 'value', name: '시작하자마자 끝', em: '❤️', want: '체력이 3으로 시작하고, 불꽃에 닿을 때마다 1씩 줄어야 해요. 체력이 1보다 작아지면 끝나요.', got: ['체력이 계속 늘어나요', '불꽃이 사라져요', '시작하자마자 끝났다고 말해요'], a: 2, kind: 'novalue', bg: '숲',
    hint: '화면에 보이는 체력의 숫자를 봐요. 처음에 몇이어야 할까요?', fix: ['when_run_button_click > set_variable'], val: ['체력', 3], no: ['novalue', 'under', 'loose', 'once'],
    objs: [{ id: 'a', n: '공룡', r: '주인공', pic: '공룡', x: -100, y: -30, code: [R(['#repeat_inf', [], [IF(hit('b'), ['change_variable', ['체력', -1], []], ['wait_second', [1], []]), IF({ t: 'boolean_basic_operator', p: [{ t: 'get_variable', p: ['체력'] }, 'LESS', 1] }, ['dialog', ['끝났어…', 'speak'], []], ['stop_object', ['all'], []])]])] }, { id: 'b', n: '불꽃', r: '방해물', pic: '불꽃', x: 80, y: 0, code: [bounce()] }] },
  { id: 'clone', name: '쌓이는 눈덩이', em: '⛄', want: '하늘에서 눈덩이가 떨어지고, 바닥에 닿으면 사라져야 해요.', got: ['눈덩이가 바닥에 계속 쌓여요', '눈덩이가 위로 올라가요', '눈덩이가 하나도 안 나와요'], a: 0, kind: 'clones', bg: '눈밭',
    hint: '복제본이 바닥에 닿은 다음에 할 일을 정해 줘요.', fix: ['when_clone_start > delete_clone'], no: ['clones', 'under', 'loose'],
    objs: [{ id: 'a', n: '눈덩이', r: '아이템', pic: '눈덩이', x: 0, y: 110, size: 34, code: [R(['hide', [], []], INF(['locate_xy', [{ t: 'calc_rand', p: [-200, 200] }, 110], []], ['create_clone', ['self'], []], ['wait_second', [0.4], []])), ['#when_clone_start', [], [['show', [], []], ['repeat_while_true', [hit('wall_down'), 'until'], [['move_y', [-6], []]]]]]] }] },
];
