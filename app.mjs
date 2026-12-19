import { demo, isComplete, bestPair, balance, applyPair, shelfStep } from './model.mjs';

const $ = id => document.getElementById(id);
const labels = {
  ja: {
    title:'貸出袋の返却台', lead:'袋どうしで文具を戻してから、予備棚を開けます。', progress:'そろった袋',
    items:['鉛筆','消しゴム','定規'], names:['星','月','雲','雨','雪','花','葉','波'],
    action:'次の作業', ledger:'回収した袋', hint:'袋名を押して、実際に数えた中身を記録してください。',
    bag:'袋', add:'＋ 袋を追加', kit:'一組の必要数', editKit:'一組の必要数を変更', shelf:'教室全体の不足', shelfHelp:'全袋の実数を品目ごとに合計します。',
    undo:'一手戻す', reset:'実演を最初から', credit:'制作　しば', cancel:'閉じる', save:'数を保存', unknown:'未確認に戻す',
    error:'各欄に0から99までの整数を入力してください。', emptyKit:'一組には少なくとも一点必要です。',
    edit:'袋の中身', wait:'未確認の袋を数える', waitHelp:'未確認は空袋と区別します。袋名を押して入力してください。',
    pending:'全袋の確認待ち', noStock:'不足なし', complete:'すべての袋がそろいました', doneHelp:'表の袋名を押すと内容を見直せます。',
    transfer:'この二袋を並べる', record:'移動を記録', shelfTask:'予備棚と受け渡す', shelfName:'予備棚', recordShelf:'受け渡しを記録',
    physical:'実物を動かしてから記録してください。', initial:'実演を初期状態に戻しますか？', ready:'そろった袋', notChecked:'未確認',
  },
  en: {
    title:'Kit return desk', lead:'Put supplies back in the right bags before reaching for spares.', progress:'kits ready',
    items:['Pencils','Erasers','Rulers'], names:['Star','Moon','Cloud','Rain','Snow','Flower','Leaf','Wave'],
    action:'Next task', ledger:'Returned bags', hint:'Select a bag name to enter its actual contents.',
    bag:'Bag', add:'+ Add bag', kit:'Kit recipe', editKit:'Edit kit recipe', shelf:'Missing from the room', shelfHelp:'Totals use the counted items across all bags.',
    undo:'Undo one step', reset:'Restart demo', credit:'By しば', cancel:'Close', save:'Save counts', unknown:'Mark as unchecked',
    error:'Enter a whole number from 0 to 99 in every field.', emptyKit:'A kit must include at least one item.',
    edit:'Count this bag', wait:'Count the unchecked bags', waitHelp:'An unchecked bag may contain supplies. Select its name to record the count.',
    pending:'Waiting for all counts', noStock:'Nothing missing', complete:'All kits are ready', doneHelp:'Select a bag in the ledger to review its contents.',
    transfer:'Bring these bags together', record:'Record transfer', shelfTask:'Use the supply shelf', shelfName:'Shelf', recordShelf:'Record shelf move',
    physical:'Move the items first, then record the change.', initial:'Restore the three demo bags?', ready:'Kit is ready', notChecked:'Unchecked',
  }
};
const marks = ['★','☾','☁','☂','❄','✿','❧','≈'];
let locale = navigator.language.startsWith('ja') ? 'ja' : 'en';
let state = demo();
const history = [];
let editing = 'kit';

function label() { return labels[locale]; }
function name(i) { return marks[i] + ' ' + label().names[i]; }
function setState(next) {
  history.push(state);
  state = next;
  render();
}
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(text, action, className) {
  const node = element('button',text,className);
  node.type = 'button';
  node.onclick = action;
  return node;
}
function moveList(counts, positiveFrom, positiveTo) {
  const list = element('ul',undefined,'moves');
  counts.forEach((n,i) => {
    if (!n) return;
    const item = element('li');
    item.append(element('strong',label().items[i]+' × '+Math.abs(n)));
    const route = n > 0 ? [positiveFrom,positiveTo] : [positiveTo,positiveFrom];
    item.append(element('small',route.join(' → ')));
    list.append(item);
  });
  return list;
}

function showNext() {
  const t = label(), panel = $('next');
  const pair = bestPair(state);
  panel.replaceChildren();
  if (pair) {
    panel.append(element('p',t.transfer),element('h3',name(pair.a)+' ＋ '+name(pair.b)),
      moveList(pair.move,name(pair.a),name(pair.b)),element('p',t.physical),
      button(t.record,()=>setState(applyPair(state,pair))));
    return;
  }
  const step = shelfStep(state);
  if (step) {
    panel.append(element('p',t.shelfTask),element('h3',name(step.index)),
      moveList(step.change,t.shelfName,name(step.index)),element('p',t.physical),
      button(t.recordShelf,()=>replaceBag(step.index,state.kit.slice())));
    return;
  }
  const waiting = state.bags.includes(null);
  panel.append(element('h3',waiting?t.wait:t.complete),element('p',waiting?t.waitHelp:t.doneHelp));
}
function replaceBag(index, bag) {
  const bags = state.bags.slice();
  bags[index] = bag;
  setState({...state,bags});
}

function showLedger() {
  const t = label(), header = element('tr');
  for (const title of [t.bag,...t.items]) {
    const cell = element('th',title);
    cell.scope = 'col';
    header.append(cell);
  }
  $('columns').replaceChildren(header);
  $('bags').replaceChildren();
  state.bags.forEach((bag,i) => {
    const row = element('tr'), title = element('th');
    title.scope='row';
    title.append(button(name(i),()=>openEditor(i),'bag'));
    if (isComplete(bag,state.kit)) {
      const check = element('span',' ✓','good');
      check.setAttribute('aria-label',t.ready);
      title.append(check);
    }
    row.append(title);
    state.kit.forEach((need,j) => {
      const value = bag?.[j];
      const cell = element('td',value ?? '—');
      if (bag === null) cell.setAttribute('aria-label',t.notChecked);
      else if (value < need) cell.className='lack';
      else if (value > need) cell.className='extra';
      row.append(cell);
    });
    $('bags').append(row);
  });
  $('add').disabled=state.bags.length>=marks.length;
  $('edit-kit').textContent=t.kit+' · '+state.kit.map((n,i)=>t.items[i]+' × '+n).join(' / ');
}
function showStock() {
  const room = balance(state), t = label();
  const lines = room?.flatMap((n,i)=>n>0 ? [t.items[i]+' × '+n] : []);
  $('stock').replaceChildren(...(lines?.length ? lines : [room?t.noStock:t.pending]).map(s=>element('strong',s)));
}
function render() {
  const t = label();
  document.documentElement.lang=locale;
  $('language').textContent=locale==='ja'?'English':'日本語';
  const fixed={'title':'title','lead':'lead','progress-label':'progress','action-label':'action','ledger-label':'ledger','ledger-hint':'hint',
    'add':'add','shelf-label':'shelf','shelf-help':'shelfHelp','undo':'undo','reset':'reset','credit':'credit'};
  for (const [id,key] of Object.entries(fixed)) $(id).textContent=t[key];
  $('progress').textContent=state.bags.filter(b=>isComplete(b,state.kit)).length+' / '+state.bags.length;
  $('undo').disabled=!history.length;
  showNext();
  showLedger();
  showStock();
}

function openEditor(index) {
  editing=index;
  const t = label(), kitMode=index==='kit';
  const counts=kitMode?state.kit:state.bags[index];
  $('edit-title').textContent=kitMode?t.editKit:name(index)+' · '+t.edit;
  $('fields').replaceChildren();
  t.items.forEach((item,i)=>{
    const line=element('label',item), input=element('input');
    input.type='number'; input.min='0'; input.max='99'; input.step='1'; input.required=true;
    input.value=counts?.[i] ?? '';
    line.append(input); $('fields').append(line);
  });
  $('error').textContent='';
  $('unknown').textContent=t.unknown; $('unknown').hidden=kitMode||counts===null;
  $('cancel').textContent=t.cancel; $('save').textContent=t.save;
  $('editor').showModal();
}
$('edit-form').onsubmit=e=>{
  e.preventDefault();
  const fields=Array.from($('fields').querySelectorAll('input'));
  const nums=fields.map(input=>input.valueAsNumber);
  if (nums.some(n=>!Number.isInteger(n)||n<0||n>99)) { $('error').textContent=label().error; return; }
  if (editing==='kit' && nums.every(n=>n===0)) { $('error').textContent=label().emptyKit; return; }
  $('editor').close();
  if (editing==='kit') setState({...state,kit:nums});
  else replaceBag(editing,nums);
};
$('unknown').onclick=()=>{ $('editor').close(); replaceBag(editing,null); };
$('cancel').onclick=()=>$('editor').close();
$('edit-kit').onclick=()=>openEditor('kit');
$('add').onclick=()=>setState({...state,bags:[...state.bags,null]});
$('undo').onclick=()=>{ if(history.length) { state=history.pop(); render(); } };
$('reset').onclick=()=>{ if(confirm(label().initial)) setState(demo()); };
$('language').onclick=()=>{ locale=locale==='ja'?'en':'ja'; render(); };
render();
