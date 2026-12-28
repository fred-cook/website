'use strict';
let solution, transpose, targets, current;
const positions = Array.from({length:16}, (_, i) => i);
const rows = [0,4,8,12].map(i => positions.slice(i,i+4));
const columns = rows.map((_,i) => rows.map(row => row[i]));
const lines = [...rows, ...columns];
const get = id => document.getElementById(id);
const board = get('board');
const tiles = positions.slice(0,15).map(id => {
  const tile = document.createElement('button');
  tile.className = 'tile';
  tile.onclick = () => move(order.indexOf(id));
  board.append(tile);
  return tile;
});
const labels = lines.map(() => {
  const label = document.createElement('span');
  get('words').append(label);
  return label;
});
let order, historyStack, won;
// Derive elapsed time from the clock so throttled callbacks never lose seconds.
let elapsed = 0, startedAt = 0, ticker = null;
function displayTime(){
  const total = elapsed + (ticker === null ? 0 : performance.now() - startedAt);
  const seconds = Math.floor(total / 1000);
  const pad = value => String(value).padStart(2, '0');
  get('timer').textContent = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
}
function startTimer(){
  if(ticker !== null) return;
  startedAt = performance.now();
  ticker = setInterval(displayTime, 250);
}
function stopTimer(){
  if(ticker === null) return;
  elapsed += performance.now() - startedAt;
  clearInterval(ticker);
  ticker = null;
  displayTime();
}
function loadGrid(index){
  current = index;
  solution = grids[current]+' ';
  transpose = columns.flat().map(i => solution[i]).join('');
  targets = lines.map(line => line.map(i => solution[i]).join('').trim()).sort();
  tiles.forEach((tile,id) => tile.textContent=solution[id]);
  labels.forEach((label,i) => label.textContent=targets[i]);
  get('number').textContent=String(current+1).padStart(3,'0');
  get('answer').textContent=rows.map(row=>row.map(i=>solution[i]).join(' ')).join('\n');
  try { localStorage.setItem('wordslide-grid',current); } catch {}
  scramble();
}
function aligned(i,j){
  return i>=0 && i<16 && i!==j && (i%4===j%4 || (i>>2)===(j>>2));
}
function adjacent(i,j) {
  return i>=0 && i<16 && Math.abs(i%4-j%4)+Math.abs((i>>2)-(j>>2))===1;
}
function swap(i,j) {
  [order[i],order[j]] = [order[j],order[i]];
}
function scramble() {
  const previous = order?.map(id => solution[id]).join('');
  let layout;
  do {
    order = positions.slice();
    let gap = 15, last = -1;
    for(let step=0;step<30 || gap!==15;step++){
      const options = positions.filter(i => adjacent(i,gap) && i!==last);
      const next = options[Math.floor(Math.random()*options.length)];
      swap(next,gap);
      last = gap;
      gap = next;
      if(step>75) break;
    }
    layout = order.map(id => solution[id]).join('');
  } while(order[15]!==15 || layout===previous ||
    [solution,transpose].some(goal => positions.filter(i => layout[i]!==goal[i]).length<11) ||
    lines.some(line => targets.includes(line.map(i=>layout[i]).join('').trim())));
  stopTimer();
  elapsed = 0;
  displayTime();
  historyStack = [];
  render();
}
function render(){
  const found = new Set(), green = new Set();
  for(const line of lines){
    const word = line.map(i => solution[order[i]]).join('').trimEnd();
    if(word.length===3 && line[3]!==15) continue;
    if(targets.includes(word) && !found.has(word)){
      found.add(word);
      line.forEach(i => green.add(i));
    }
  }
  const gap = order.indexOf(15);
  won = found.size===8 && gap===15;
  tiles.forEach((tile,id) => {
    const i = order.indexOf(id);
    tile.style.left = (3.2+23.87*(i%4))+'%';
    tile.style.top = (3.2+23.87*(i>>2))+'%';
    tile.classList.toggle('done',green.has(i));
    tile.setAttribute('aria-label',solution[id]+', row '+((i>>2)+1)+', column '+(i%4+1));
    tile.setAttribute('aria-disabled',won || !aligned(i,gap));
    tile.tabIndex = aligned(i,gap) && !won ? 0 : -1;
  });
  labels.forEach(label => label.classList.toggle('found',found.has(label.textContent)));
  get('moves').textContent = historyStack.length;
  get('count').textContent = found.size+' / 8';
  get('undo').disabled = !historyStack.length;
  if(won){
    stopTimer();
    get('result').textContent = 'Solved in '+get('timer').textContent+' with '+historyStack.length+' moves.';
    get('win').showModal();
  }
}
function move(i){
  const gap = order.indexOf(15);
  if(won || !aligned(i,gap)) return;
  startTimer();
  historyStack.push(order.slice());
  const step = Math.sign(i-gap) * (i%4===gap%4 ? 4 : 1);
  for(let j=gap;j!==i;j+=step) swap(j,j+step);
  render();
}
function slide(delta){
  const gap=order.indexOf(15);
  if(adjacent(gap-delta,gap)) move(gap-delta);
}
get('undo').onclick = () => {
  if(historyStack.length){
    if(won) startTimer();
    order=historyStack.pop();
    render();
  }
};
get('shuffle').onclick = scramble;
get('new').onclick = () => loadGrid((current+1)%grids.length);
get('next').onclick = () => {
  get('win').close();
  get('new').onclick();
};
get('help').onclick = () => {
  document.querySelector('details').open=false;
  get('rules').showModal();
};
document.addEventListener('keydown', e => {
  if(e.altKey || e.metaKey || e.ctrlKey || document.querySelector('dialog[open]')) return;
  const delta = {ArrowUp:-4,ArrowDown:4,ArrowLeft:-1,ArrowRight:1}[e.key];
  if(delta){ e.preventDefault(); slide(delta); }
});
let start, swiped;
board.onpointerdown = e => { if(e.isPrimary){start=e;swiped=false;} };
board.onpointercancel = () => start=null;
board.onpointerup = e => {
  if(!start || start.pointerId!==e.pointerId) return;
  const x=e.clientX-start.clientX, y=e.clientY-start.clientY;
  start=null;
  if(Math.max(Math.abs(x),Math.abs(y))<20) return;
  swiped=true;
  slide(Math.abs(x)>Math.abs(y) ? Math.sign(x) : 4*Math.sign(y));
};
board.addEventListener('click', e=>{if(swiped && e.detail) e.stopPropagation();}, true);
let first = 0;
try { first = Number(localStorage.getItem('wordslide-grid')); } catch {}
loadGrid(Number.isInteger(first) && grids[first] ? first : 0);
