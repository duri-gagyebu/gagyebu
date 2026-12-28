(() => {
const $ = id => document.getElementById(id);
const PAGES = ['home', 'amount', 'detail', 'search', 'stats', 'spent', 'report', 'notes', 'settings'];
const TYPES = ['지출', '수입', '이체'];
const PEOPLE = ['민석', '동주'];
const NOTE_TO = ['공통', ...PEOPLE];
const NONE = '미분류';
const CARDS = ['우리카드(체크)', '우리카드', '국민카드', '신한카드', '카카오페이', '현금'];
const MAX = 1000000000;
const today = () => new Date().toLocaleDateString('sv-SE', {timeZone: 'Asia/Seoul'});
const shift = (date, days) => { const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const won = n => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('ko-KR') + '원';
const sum = list => list.reduce((s, x) => s + x.amount, 0);

// f는 채운 면, k는 바탕색으로 뚫은 면, c는 바탕색 선
const ICONS = {
  '식비': '<path class="f" d="M3 11h18a9 9 0 0 1-5.500 8.300V21h-7v-1.700A9 9 0 0 1 3 11z"/><path d="M9 7.500c0-1.500 1.200-1.500 1.200-3M14 7.500c0-1.500 1.200-1.500 1.200-3"/>',
  '카페·간식': '<path class="f" d="M4 8h13v6.500a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.200a2.400 2.400 0 0 1 0 4.800H17M8 4.700v-1M12.500 4.700v-1"/>',
  '생활용품': '<rect class="f" x="6" y="9.500" width="12" height="12" rx="3.500"/><path d="M12 9V5h4.500v1.200"/><path class="c" d="M9.500 15.500h5"/>',
  '교통': '<rect class="f" x="5" y="3" width="14" height="14.500" rx="4"/><rect class="k" x="7.500" y="6" width="9" height="5" rx="1.400"/><circle class="k" cx="8.800" cy="14.200" r="1.100"/><circle class="k" cx="15.200" cy="14.200" r="1.100"/><path d="m8 18-1.500 2.700M16 18l1.500 2.700"/>',
  '주거·관리비': '<path class="f" d="M10.600 3.500a2.200 2.200 0 0 1 2.800 0l6 5a2.200 2.200 0 0 1 .8 1.700v8.300a2.500 2.500 0 0 1-2.500 2.500H6.300a2.500 2.500 0 0 1-2.500-2.500v-8.300a2.200 2.200 0 0 1 .8-1.700z"/><path class="k" d="M9.800 21v-4.800a2.200 2.200 0 0 1 4.400 0V21z"/>',
  '통신': '<rect class="f" x="6.500" y="2.500" width="11" height="19" rx="3"/><path class="c" d="M11 18h2"/>',
  '의료': '<rect class="f" x="9.200" y="3.500" width="5.600" height="17" rx="1.800"/><rect class="f" x="3.500" y="9.200" width="17" height="5.600" rx="1.800"/>',
  '경조사': '<rect class="f" x="3" y="5" width="18" height="14" rx="3"/><path class="c" d="M6.500 9 12 13l5.500-4"/>',
  '쇼핑': '<path class="f" d="M6 8.500h12l1 10.300a2.200 2.200 0 0 1-2.200 2.400H7.200A2.200 2.200 0 0 1 5 18.800z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  '여가': '<path class="f" d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path class="c" d="M14 9v.01M14 12v.01M14 15v.01"/>',
  '기타': '<circle class="f" cx="5.500" cy="12" r="2.200"/><circle class="f" cx="12" cy="12" r="2.200"/><circle class="f" cx="18.500" cy="12" r="2.200"/>',
  '장보기': '<path class="f" d="M3 10h18l-1.800 8.800a2.200 2.200 0 0 1-2.200 1.700H7a2.200 2.200 0 0 1-2.200-1.700z"/><path d="M7.500 10 11 4M16.500 10 13 4"/><path class="c" d="M9.500 13.500v3.500M14.500 13.500v3.500"/>',
  '미용': '<circle class="f" cx="6.500" cy="17.500" r="3.300"/><circle class="f" cx="17.500" cy="17.500" r="3.300"/><circle class="k" cx="6.500" cy="17.500" r="1.200"/><circle class="k" cx="17.500" cy="17.500" r="1.200"/><path d="M8.500 15 16 3.500M15.500 15 8 3.500"/>',
  '여행': '<rect class="f" x="4" y="8" width="16" height="12.500" rx="3"/><path d="M9 8V5.500A1.500 1.500 0 0 1 10.500 4h3A1.500 1.500 0 0 1 15 5.500V8"/><path class="c" d="M9 11.500v5.500M15 11.500v5.500"/>',
  '주유·차량': '<path class="f" d="M5 11l1.700-4.700A2 2 0 0 1 8.600 5h6.800a2 2 0 0 1 1.900 1.300L19 11a2 2 0 0 1 2 2v4.500H3V13a2 2 0 0 1 2-2z"/><path class="c" d="M7.500 10.500 8.600 7.500h6.800l1.100 3z"/><path d="M6.500 18v2M17.500 18v2" stroke-width="3"/>',
  '공과금': '<path class="f" d="M13.500 2.500 5 13.500h5.500L9.500 21.500 19 10h-5.800z"/>',
  '구독료': '<rect class="f" x="3" y="4.500" width="18" height="13" rx="3"/><path class="k" d="M10 8v6l5-3z"/><path d="M8.500 20.500h7"/>',
  '보험': '<path class="f" d="M12 2.800 20 6v5.500c0 4.800-3.300 8-8 9.700-4.700-1.700-8-4.900-8-9.700V6z"/><path class="c" d="M8.500 11.800l2.500 2.500 4.500-4.800"/>',
  [NONE]: '<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.300M12 18.500h.01" stroke-width="2.800"/>',
  '수입': '<path d="M12 4v12M6.500 11 12 16.500 17.500 11M5 20.500h14" stroke-width="2.600"/>',
  '이체': '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  tag: '<path class="f" d="M4 5.500A1.500 1.500 0 0 1 5.500 4H12l8 8a1.500 1.500 0 0 1 0 2l-6 6a1.500 1.500 0 0 1-2 0l-8-8z"/><circle class="k" cx="8.500" cy="8.500" r="1.500"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  plus: '<path d="M12 5v14M5 12h14" stroke-width="2.600"/>', edit: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  erase: '<path d="M8 5h13v14H8l-6-7zM12 9.500l5 5M17 9.500l-5 5"/>',
  chart: '<rect class="f" x="4" y="11" width="4.200" height="9.500" rx="1.600"/><rect class="f" x="9.900" y="3.500" width="4.200" height="17" rx="1.600"/><rect class="f" x="15.800" y="7.500" width="4.200" height="13" rx="1.600"/>',
  search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
  calendar: '<rect x="4" y="5" width="16" height="16" rx="4"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4"/>',
  notes: '<path class="f" d="M4.500 9H8l8.300-4.600A1.100 1.100 0 0 1 18 5.400v13.200a1.100 1.100 0 0 1-1.700 1L8 15H4.500A1.500 1.500 0 0 1 3 13.500v-3A1.500 1.500 0 0 1 4.500 9z"/><path d="M21 10v4"/>',
  cash: '<rect class="f" x="2" y="5.500" width="20" height="13" rx="2.500"/><circle class="c" cx="12" cy="12" r="2.800"/><path class="c" d="M5.500 9v.01M18.500 15v.01"/>',
  card: '<rect class="f" x="2.500" y="5" width="19" height="14" rx="3"/><path class="c" d="M3 10h18M6.500 15h3.500"/>',
  moon: '<path class="f" d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>',
  target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle class="f" cx="12" cy="12" r="1.200"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500" stroke-width="3.200"/>', cross: '<path d="M12 5v8.500M12 19h.01" stroke-width="3.600"/>',
  gear: '<path d="M4 7.500h8M19 7.500h1M4 16.500h1M12 16.500h8"/><circle class="f" cx="15.500" cy="7.500" r="2.800"/><circle class="f" cx="8.500" cy="16.500" r="2.800"/>'
};
const svg = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.tag}</svg>`;

/* 분류마다 정해 둔 바탕색, 도형(꽃잎 수), 그림 색 */
const LOOK = {cash: ['#d9f2df', 8, '#23784a'], moon: ['#dfdefa', 8, '#4b47a8'], calendar: ['#fcecc8', 6, '#8f6400'], target: ['#dce8ff', 12, '#1b64da'], '식비': ['#ffe4d0', 8, '#c2500f'], '카페·간식': ['#f3e6da', 12, '#8a5a36'], '생활용품': ['#d8f0f3', 5, '#14727f'], '교통': ['#dce7ff', 4, '#2a5fd0'], '주거·관리비': ['#e0f0d8', 6, '#3f7a2c'], '통신': ['#d5f2e8', 5, '#0f7a66'], '의료': ['#ffe0e0', 4, '#c23b3b'], '경조사': ['#fbe0ef', 8, '#b03a7c'], '쇼핑': ['#e9e1ff', 6, '#6a43c9'], '여가': ['#fcecc8', 12, '#8f6400'], '장보기': ['#e6f2cf', 6, '#557316'], '미용': ['#ffe0ea', 12, '#b8336a'], '여행': ['#d3eefa', 5, '#15698f'], '주유·차량': ['#e0e4f5', 4, '#47558f'], '공과금': ['#fdf0b8', 8, '#7d6300'], '구독료': ['#f1dffb', 5, '#8436ad'], '보험': ['#d3efe0', 6, '#1f7350'], '수입': ['#dce7ff', 12, '#1b64da']};
const look = name => LOOK[name] || ['#e8ecf3', 8, '#566074'];
const petals = {4: .09, 5: .08, 6: .07, 8: .07, 12: .045};
const flower = n => 'M' + Array.from({length: n * 14}, (_, i) => { const t = i * 2 * Math.PI / (n * 14), r = 48 * (1 - petals[n] + petals[n] * Math.cos(n * t)); return (50 + r * Math.cos(t)).toFixed(1) + ' ' + (50 + r * Math.sin(t)).toFixed(1); }).join('L') + 'z';
/* 두 사람 얼굴. 로고(icon-*.png)와 같은 그림 */
const FACES = {
  '민석': '<circle cx="13" cy="60" r="7" fill="#ffe6d3"/><circle cx="87" cy="60" r="7" fill="#ffe6d3"/><path d="M14 54C14 30 30 20 50 20s36 10 36 34c0 24-14 38-36 38S14 78 14 54z" fill="#ffe6d3"/><path d="M13 54C6 36 12 20 27 15 34 5 52 2 66 7 85 10 95 32 87 54 84 51 83 46 82 41 80 34 74 30 66 30 55 31 42 31 32 25 30 31 22 35 19 42 18 47 16 51 13 54z" fill="#35334a"/><path d="M39 23C41 17 47 13 55 12.5M59 24.5C62 19 68 17 74 19" fill="none" stroke="#66638a" stroke-width="3" stroke-linecap="round"/><path d="M29 45.5q5-3 10-.8M71 45.5q-5-3-10-.8" fill="none" stroke="#35334a" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="21" cy="74" rx="6" ry="4" fill="#ffb1a6"/><ellipse cx="79" cy="74" rx="6" ry="4" fill="#ffb1a6"/><g fill="#fff" fill-opacity=".55" stroke="#4a5a86" stroke-width="2.8"><circle cx="35" cy="62" r="12"/><circle cx="65" cy="62" r="12"/></g><path d="M47 60.5q3-2 6 0" fill="none" stroke="#4a5a86" stroke-width="2.8"/><ellipse cx="36" cy="63" rx="4" ry="4.8" fill="#3a3a55"/><circle cx="37.3" cy="61.3" r="1.4" fill="#fff"/><ellipse cx="64" cy="63" rx="4" ry="4.8" fill="#3a3a55"/><circle cx="65.3" cy="61.3" r="1.4" fill="#fff"/><path d="M45 78q5 5 10 0" fill="none" stroke="#3a3a55" stroke-width="2.8" stroke-linecap="round"/>',
  '동주': '<path d="M50 3.5C25 3.5 12 20 13 38 13 47 5 51 6 60 7 67 13 69 10 76 7 82 2 85 6 92 11 100 27 99 32 91 34 88 35 86 36 83Q50 87 64 83C65 86 66 88 68 91 73 99 89 100 94 92 98 85 93 82 90 76 87 69 93 67 94 60 95 51 87 47 87 38 88 20 75 3.5 50 3.5z" fill="#2c2a36"/><path d="M19 46C19 28 32 18 50 18s31 10 31 28c0 21-13 32-31 32S19 67 19 46z" fill="#ffe6d3"/><path d="M41 10C43 26 60 36 76 41 80 47 79 57 85 63 92 48 90 12 58 8 51 7 45 8 41 10zM41 10C40 24 33 35 23 41 20 48 21 57 15 63 8 48 11 14 41 10z" fill="#2c2a36"/><g fill="none" stroke="#5f5b70" stroke-width="2.6" stroke-linecap="round"><path d="M52 14C64 16 74 23 78 33M31 18C24 22 20 28 19 35M14 57C10 64 20 69 16 77 14 82 11 85 13 90M24 72C27 78 21 84 23 91M86 57C90 64 80 69 84 77 86 82 89 85 87 90M76 72C73 78 79 84 77 91"/></g><ellipse cx="29" cy="64" rx="5.5" ry="3.8" fill="#ffb1a6"/><ellipse cx="71" cy="64" rx="5.5" ry="3.8" fill="#ffb1a6"/><ellipse cx="38" cy="56" rx="4.1" ry="4.9" fill="#3a3a55"/><circle cx="39.3" cy="54.3" r="1.4" fill="#fff"/><ellipse cx="62" cy="56" rx="4.1" ry="4.9" fill="#3a3a55"/><circle cx="63.3" cy="54.3" r="1.4" fill="#fff"/><path d="M42.6 53Q38 49.2 33.6 52.4L30.8 50.6M57.4 53Q62 49.2 66.4 52.4L69.2 50.6" fill="none" stroke="#3a3a55" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 45.2Q37 42.6 32 44.6M58 45.2Q63 42.6 68 44.6" fill="none" stroke="#4b4858" stroke-width="1.8" stroke-linecap="round"/><path d="M42.8 65.6C45 65.4 46.6 64 48.2 64 49.1 64 49.5 64.7 50 64.7 50.5 64.7 50.9 64 51.8 64 53.4 64 55 65.4 57.2 65.6 55.6 70.8 53 73 50 73S44.4 70.8 42.8 65.6z" fill="#f2837f"/><path d="M42.6 65.4Q46 68.6 50 68.4 54 68.6 57.4 65.4" fill="none" stroke="#d9626b" stroke-width="1.3" stroke-linecap="round"/><path d="M48.2 70.7h3.6" stroke="#ffd3cd" stroke-width="1.4" stroke-linecap="round"/>'
};
const face = p => `<svg class="face" aria-hidden="true"><use href="#face${PEOPLE.indexOf(p)}"/></svg>`;
document.body.insertAdjacentHTML('beforeend', `<svg hidden>${PEOPLE.map((p, i) => `<symbol id="face${i}" viewBox="0 0 100 100">${FACES[p]}</symbol>`).join('')}${Object.keys(petals).map(n => `<symbol id="shape${n}" viewBox="0 0 100 100"><path d="${flower(Number(n))}"/></symbol>`).join('')}</svg>`);
const shape = n => `<svg class="shape" aria-hidden="true"><use href="#shape${n}"/></svg>`;
const badge = name => `<span class="badge" style="--k:${look(name)[0]};--c:${look(name)[2]}">${shape(look(name)[1])}${svg(name)}</span>`;
/* 자리에 맞게 글자 크기가 줄어드는 큰 금액 */
const number = n => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('ko-KR');
const big = (n, unit = '원') => `<span class="fit" style="--n:${number(n).length + (unit ? .7 : 0)}">${number(n)}${unit && `<small>${unit}</small>`}</span>`;
const subject = p => p === '민석' ? '민석이' : '동주가';

let cfg = {}, items = [], cats = [], month = today().slice(0, 7), who = '', draft = {}, homeY = 0, loadNo = 0, queue = [];
let info = {planned: [], upcoming: 0, goal: 0, lastAlert: {}, cards: [], asks: [], notes: []}, more = false, statsWho = '', calendar = false, day = '', found = [], searchNo = 0, askQueue = [], note = null, seenAt = '';
const thisMonth = () => today().slice(0, 7);
const addMonth = (m, n) => { const [y, mm] = m.split('-').map(Number); return new Date(Date.UTC(y, mm - 1 + n, 1)).toISOString().slice(0, 7); };

/* 화면 이동: 휴대폰의 뒤로 가기 버튼도 똑같이 동작하게 history를 쓴다 */
const depth = () => history.state?.depth || 0;
function show(page) {
  if (!$('home').hidden) homeY = scrollY;
  PAGES.forEach(p => { $(p).hidden = p !== page; });
  $('error').hidden = true;
  if (page === 'amount') renderAmount();
  if (page === 'detail') renderDetail();
  if (page === 'stats') loadStats();
  if (page === 'report') loadReport();
  if (page === 'spent') { renderSpent(); if (!shown && !loading) load(); }
  if (page === 'notes') { seenAt = localStorage.getItem('notes-seen') || ''; renderNotes(); load(); }
  if (page === 'settings') renderSettings();
  $('dock').hidden = !connected() || !TABS.some(t => t[0] === page); renderDock();
  [...$('nav').children].forEach(b => { b.dataset.page === page ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  $(page).querySelector('h1').focus({preventScroll: true});
  scrollTo(0, page === 'home' ? homeY : 0);
}
function renderDock() {
  const notes = !$('notes').hidden;
  $('noteAdd').hidden = !notes; $('add').hidden = notes || (!$('home').hidden && month > thisMonth());
}
function open(page) { history.pushState({page, depth: depth() + 1, from: history.state?.page}, ''); show(page); }
function goHome() { depth() ? history.go(-depth()) : show('home'); }
addEventListener('popstate', e => show(e.state?.page || 'home'));

function fail(message, retry) { $('errorText').textContent = message; $('retry').hidden = !retry; $('error').hidden = false; }
let toastTimer;
function toast(message) { $('toast').textContent = message; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2200); }

async function api(action, data = {}, to = cfg) {
  let r, j;
  try { r = await fetch(to.url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({token: to.token, action, ...data})}); }
  catch { throw Error('연결하지 못했어요. 인터넷과 웹 앱 주소를 확인해 주세요'); }
  try { j = await r.json(); } catch { throw Error('가계부 시트가 아닌 곳에서 답이 왔어요. 웹 앱 주소를 확인해 주세요'); }
  if (!r.ok || !j.ok) throw Error(j.error || '요청을 처리하지 못했어요');
  return j;
}
/* 처리 중에는 버튼을 잠가 두 번 저장되지 않게 한다 */
async function busy(button, text, work) {
  const label = button.textContent;
  button.disabled = true; button.textContent = text; $('error').hidden = true;
  try { await work(); } catch (e) { fail(e.message); } finally { button.disabled = false; button.textContent = label; }
}

let loading = 0, shown = ''; // 지금 화면에 그려진 답
const lists = {}, statsOf = {}; // 이번에 본 달의 답. 다시 가면 먼저 보여 준다
function apply(j) {
  shown = JSON.stringify(j);
  items = j.items.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)); cats = j.categories; info = j; renderHome(); if (!$('notes').hidden) renderNotes(); if (!$('spent').hidden) renderSpent();
}
async function load(quiet) {
  const no = ++loadNo;
  loading++;
  try {
    const j = await api('list', {month, fast: !quiet}); // 처음에는 서버가 기억한 답을 바로 받고, 시트는 15초마다 다시 읽는다
    if (no !== loadNo || (quiet && !idle())) return; // 그사이 다른 달로 넘어갔거나 적기 시작했으면 버린다
    $('error').hidden = true; lists[month] = j;
    if (quiet && JSON.stringify(j) === shown) return; // 바뀐 게 없으면 다시 그리지 않는다
    apply(j);
    if (!$('home').hidden && month <= thisMonth()) fetchStats(month).catch(() => {}); // 분석을 누르면 바로 보이게
    if (month === thisMonth()) try { localStorage.setItem('budget-list', JSON.stringify({month, j})); } catch {}
  } catch (e) { if (no === loadNo && !quiet) fail(e.message, true); } finally { loading--; }
}
const idle = () => !document.hidden && connected() && !document.querySelector('dialog[open]') && !($('home').hidden && $('notes').hidden);

/* 홈 */
function moveMonth(n) {
  month = addMonth(month, n);
  shown = ''; items = []; day = ''; more = false; info = {...info, planned: [], goal: 0};
  if (lists[month]) apply(lists[month]); else { renderHome(); $('items').innerHTML = '<div class="skeleton"></div>'.repeat(4); }
  load();
}
function dayName(date) {
  if (date === today()) return '오늘';
  if (date === shift(today(), -1)) return '어제';
  return new Date(date + 'T12:00:00Z').toLocaleDateString('ko-KR', {...(date.slice(0, 4) === today().slice(0, 4) ? {} : {year: 'numeric'}), month: 'long', day: 'numeric', weekday: 'long', timeZone: 'UTC'});
}
const monthName = month => { const [y, m] = month.split('-').map(Number); return (y === Number(today().slice(0, 4)) ? '' : y + '년 ') + m + '월'; };
const unclassified = () => items.filter(x => x.type === '지출' && x.category === NONE && x.amount);
function renderHome() {
  const m = Number(month.slice(5));
  $('month').textContent = monthName(month);
  const now = month === thisMonth(), future = month > thisMonth();
  $('next').disabled = month >= addMonth(thisMonth(), 12);
  const planned = info.planned.map(x => ({...x, planned: true})), spent = [...items.filter(x => x.type === '지출'), ...(future ? planned : [])], out = sum(spent), income = sum(items.filter(x => x.type === '수입'));
  const by = PEOPLE.map(p => sum(spent.filter(x => x.who === p)));
  const goal = info.goal, rate = goal ? Math.floor(out * 100 / goal) : 0, aim = goal && !future;
  // 목표가 있으면 남은 돈을, 없으면 쓴 돈을 가장 크게 보여 준다
  $('caption').textContent = future ? '나갈 예정인 돈' : !goal ? '둘이 쓴 돈' : out > goal ? '목표를 넘은 돈' : now ? '목표까지 남은 돈' : '목표에서 남긴 돈';
  $('total').innerHTML = big(aim ? Math.abs(goal - out) : out);
  $('trend').hidden = future; if (!future) renderTrend(spent);
  // 그래프 밑의 월말 예상과 같은 금액으로 견준다. 예상이 없는 월초와 말일, 이미 넘은 달은 목표의 몇 %인지
  const guess = now && trendEnd && out <= goal, gap = goal - trendEnd;
  $('pill').hidden = !aim;
  $('pill').textContent = !guess ? `목표의 ${rate}%` : gap ? `이대로면 ${man(gap)}만 원 ${gap > 0 ? '남아요' : '넘어요'}` : '이대로면 목표에 딱 맞아요';
  $('pill').classList.toggle('warn', guess ? gap < 0 : now ? rate >= 90 : out > goal);
  $('goal').hidden = !goal && month < thisMonth();
  $('goal').innerHTML = goal ? `<span>목표 ${won(goal)}${future ? `의 ${rate}%` : ` 중 ${won(out)} 썼어요`}</span>${svg('edit')}` : `<span>${m}월 목표 정하기</span>${svg('right')}`;
  $('people').innerHTML = PEOPLE.map((p, i) => `<button type="button" class="tile p${i}" data-who="${p}" aria-pressed="${who === p}" aria-label="${p} ${won(by[i])}, ${p} 내역만 보기"><span class="tile-top">${p}${face(p)}</span><b>${big(by[i], '')}</b></button>`).join('');
  $('flow').hidden = future || !income;
  $('flow').innerHTML = `<span>들어온 돈 <b>${won(income)}</b></span><span>남은 돈 <b>${won(income - out)}</b></span>`;
  renderDock();
  const n = unclassified().length;
  $('todo').innerHTML = [
    now && info.last > 0 && localStorage.getItem('report-seen') !== addMonth(month, -1) && todo('report', `${monthName(addMonth(month, -1))} 소비 보고서`, won(info.last)),
    ...(now ? PEOPLE.map(p => [silentDays(p), p]).filter(([d]) => d >= 3).map(([d, p]) => todo('settings', `${p} 폰 자동 기록이 ${d}일째 없어요`)) : []),
    unseen().length && todo('notes', '새 공지', unseen().length + '건'),
    toAnswer().length && todo('answer', `${subject(other())} 물어봤어요`, toAnswer().length + '건'),
    answered().length && todo('answered', '답이 온 내역', answered().length + '건'),
    n && todo('classify', '분류할 내역', n + '건'),
    now && info.upcoming && todo('next', '다음 달 나갈 돈', won(info.upcoming))
  ].filter(Boolean).join('');
  $('todo').hidden = !$('todo').innerHTML;

  const list = [...items, ...planned].filter(x => !who || x.who === who);
  $('calendarOpen').setAttribute('aria-pressed', calendar);
  $('calendar').hidden = !calendar;
  if (calendar) renderCalendar(list);
  // 처음에는 내역이 있는 최근 3일만 보여 준다. 합계와 그래프는 한 달 전체로 계산한다
  const rows = calendar && day ? list.filter(x => x.date === day) : list, third = !more && [...new Set(rows.map(x => x.date))].filter(d => d <= today()).sort().reverse()[2], near = third ? rows.filter(x => x.date >= third) : rows;
  $('items').innerHTML = (near.length ? '<h2>결제 내역</h2>' : '') + byDay(near) + (near.length < rows.length ? `<button type="button" class="more">이전 내역 ${rows.length - near.length}건 더 보기</button>` : '') || `<p class="empty"><b>${future ? '나갈 예정인 돈이 없어요' : who ? who + ' 내역이 없어요' : '아직 내역이 없어요'}</b>${future ? '할부와 고정 지출이 있으면 여기에 보여요' : '현금으로 쓴 돈부터 적어 보세요'}</p>`;
}
/* 날짜별 추이: 실선은 쌓인 금액, 점선은 목표를 날마다 똑같이 나눠 쓰는 계획. 월말 예상은 글로 보여 준다 */
let trend = [], trendY = 0, trendEnd = 0;
function renderTrend(spent) {
  const now = month === thisMonth(), days = Stats.lastDay(month), goal = info.goal;
  trend = Stats.trend(spent, month, today());
  const last = trend[trend.length - 1];
  trendEnd = now && last.day < days ? Stats.forecast(spent.map(x => ({...x, split: / \(할부 \d+\/\d+\)$/.test(x.memo)})), info.planned, today(), info.last ? '' : items.reduce((a, x) => !a || x.date < a ? x.date : a, '')) : 0;
  trendEnd = Math.round(trendEnd / 10000) * 10000;
  trendY = Math.max(goal, ...trend.map(t => t.total), 1) * 1.2;
  const x = d => (d * 100 / days).toFixed(2), y = n => (100 - Math.max(n, 0) * 100 / trendY).toFixed(2);
  const line = 'M0 100L' + trend.map(t => x(t.day) + ' ' + y(t.total)).join('L');
  $('plot').innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="${line}V100H0z"/>${goal ? `<path class="plan" d="M0 100L100 ${y(goal)}"/>` : ''}<path d="${line}"/></svg>
    <i id="dot"></i><input id="trendDay" type="range" min="1" max="${last.day}" value="${last.day}" aria-label="날짜별로 쌓인 지출">`;
  pickDay(last.day);
}
function pickDay(d) {
  const t = trend[d - 1];
  $('dot').style.left = d * 100 / Stats.lastDay(month) + '%'; $('dot').style.top = 100 - Math.max(t.total, 0) * 100 / trendY + '%';
  $('trendDay').value = d;
  $('trendText').innerHTML = d < trend.length ? `<span>${d}일까지 <b>${won(t.total)}</b></span><span>그날 <b>${won(t.spent)}</b></span>`
    : `<span>${trendEnd ? `이대로면 월말에 <b>${man(trendEnd)}만 원</b>` : month === thisMonth() ? `오늘 <b>${won(t.spent)}</b>` : `하루 평균 <b>${won(Math.round(t.total / d))}</b>`}</span>${info.goal ? '<span>점선은 계획</span>' : ''}`;
  $('trendDay').setAttribute('aria-valuetext', `${d}일까지 ${won(t.total)}, 그날 ${won(t.spent)}`);
}
function byDay(list) {
  const days = {};
  list.forEach(x => (days[x.date] ??= []).push(x));
  return Object.keys(days).sort().reverse().map(date => {
    const total = sum(days[date].filter(x => x.type === '지출'));
    return `<div class="day"><h2>${esc(dayName(date))}</h2>${total ? `<span>${won(total)}</span>` : ''}</div>` + days[date].map(row).join('');
  }).join('');
}
/* 달력: 많이 쓴 날일수록 칸이 진하다. 날짜를 누르면 그날 내역만 보인다 */
function renderCalendar(list) {
  const [y, m] = month.split('-').map(Number), blank = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const days = Array.from({length: last}, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`).map(date => { const all = list.filter(x => x.date === date); return {date, has: all.length, out: sum(all.filter(x => x.type === '지출'))}; });
  const max = Math.max(...days.map(d => d.out), 1);
  const short = n => Math.abs(n) >= 10000 ? Number((n / 10000).toFixed(Math.abs(n) >= 1000000 ? 0 : 1)).toLocaleString('ko-KR') + '만' : n.toLocaleString('ko-KR');
  $('calendar').innerHTML = [...'일월화수목금토'].map(d => `<span aria-hidden="true">${d}</span>`).join('') + '<i></i>'.repeat(blank) + days.map(d =>
    `<button type="button" data-day="${d.date}" aria-pressed="${day === d.date}" aria-label="${dayName(d.date)}, ${d.out ? won(d.out) : '지출 없음'}"${d.date === today() ? ' class="today"' : ''}${d.has ? '' : ' disabled'} style="--heat:${d.out > 0 ? (.08 + .3 * d.out / max).toFixed(2) : 0}">${Number(d.date.slice(8))}<b>${d.out ? short(d.out) : ''}</b></button>`).join('');
}
const todo = (id, text, value = '') => `<button type="button" class="tile" data-todo="${id}"><span class="tile-top">${text}${svg('right')}</span><b>${value}</b></button>`;
// 한 번이라도 알림을 보낸 폰이 며칠째 조용한지
function silentDays(p) {
  const last = (info.lastAlert[p] || '').slice(0, 10);
  return last ? Math.round((new Date(today()) - new Date(last)) / 864e5) : 0;
}
function row(x) {
  const cancelled = x.type === '지출' && x.amount < 0;
  const plus = cancelled || (x.type === '수입' && x.amount > 0);
  const plan = x.planned ? ' · 예정' : '';
  const kind = x.type !== '지출' ? (x.type === '이체' ? '이체 · 합계 제외' : '수입') : !x.amount ? '<em>금액을 확인해 주세요</em>' : x.category === NONE ? '<em>분류해 주세요</em>' : esc(x.category);
  return `<${x.planned ? 'div class="item planned"' : `button type="button" class="item" data-id="${esc(x.id)}"`}>
    <span class="mark">${badge(x.type === '지출' ? x.category : x.type)}${PEOPLE.includes(x.who) ? face(x.who) : ''}</span>
    <span><strong>${esc(x.memo || x.category)}</strong><small>${esc(x.who)} · ${kind}${cancelled ? ' · 취소' : ''}${plan}</small>${x.note ? `<small class="memo">${esc(x.note)}</small>` : ''}${x.answer ? `<small>답: ${esc(x.answer)}</small>` : x.asked ? `<small><em>${esc(x.asked)} · 이거 뭐예요?</em></small>` : ''}</span>
    <span class="money ${plus ? 'plus' : x.type === '이체' ? 'mute' : ''}">${plus ? '+' : ''}${number(Math.abs(x.amount))}</span></${x.planned ? 'div' : 'button'}>`;
}

/* 입력 */
const TITLES = {'지출': ['얼마를 썼나요?', '어디에 썼나요?'], '수입': ['얼마가 들어왔나요?', '어떤 돈인가요?'], '이체': ['얼마를 옮겼나요?', '어떤 이체인가요?']};
const segment = (list, on) => list.map(v => `<button type="button" aria-pressed="${v === on}">${FACES[v] ? face(v) : ''}${v}</button>`).join('');
const categoryButtons = on => cats.map(c => `<button type="button" data-category="${esc(c)}" aria-pressed="${c === on}">${badge(c)}${esc(c)}</button>`).join('');
function renderAmount() {
  $('types').innerHTML = segment(TYPES, draft.type);
  $('amountTitle').textContent = TITLES[draft.type][0];
  $('amountView').innerHTML = big(draft.amount);
  $('amountView').classList.toggle('zero', !draft.amount);
  $('toDetail').disabled = !draft.amount;
}
function renderDetail() {
  $('remove').hidden = !draft.id;
  $('amountEdit').innerHTML = `<span class="tile-top">${esc(draft.type)}${draft.cancelled ? ' 취소' : ''}${svg('edit')}</span><b>${big(draft.amount)}</b>`;
  $('detailTitle').textContent = TITLES[draft.type][1];
  $(draft.type === '지출' ? 'category' : 'memoBox').before($('detailTitle')); // 수입과 이체는 분류가 없어서 제목 바로 밑이 내용이다
  $('category').hidden = draft.type !== '지출';
  $('category').innerHTML = categoryButtons(draft.category);
  $('rememberRow').hidden = draft.type !== '지출' || !draft.canRemember;
  $('remember').checked = !!draft.remember;
  $('cardBox').hidden = draft.type !== '지출'; renderCards();
  $('memo').value = draft.memo; $('noteText').value = draft.note || '';
  $('memo').placeholder = {'지출': '예: 시장 과일가게', '수입': '예: 월급', '이체': '예: 생활비 통장으로'}[draft.type];
  $('date').value = draft.date;
  $('who').innerHTML = segment(PEOPLE, draft.who);
  const mine = draft.asked === me();
  $('askRow').hidden = !draft.id;
  $('askNote').textContent = draft.answer ? '답: ' + draft.answer : draft.asked ? (mine ? other() + '의 답을 기다리고 있어요' : draft.asked + '의 질문: 이거 뭐예요?') : '';
  $('askNote').hidden = !$('askNote').textContent;
  $('ask').hidden = !!draft.asked && !mine && !!draft.answer; // 물어본 사람이 확인할 차례
  $('ask').textContent = !draft.asked ? `${other()}에게 이거 뭐예요? 물어보기` : !mine ? '답하기' : draft.answer ? '확인했어요' : '질문 거두기';
}
/* 기본 카드 뒤에 실제로 쓴 적 있는 카드를 이어서 보여 준다 */
function renderCards() {
  const list = [...new Set([...CARDS, ...(info.cards || []), draft.typing ? '' : draft.card])].filter(Boolean);
  $('card').innerHTML = list.map(c => `<button type="button" data-card="${esc(c)}" aria-pressed="${!draft.typing && c === draft.card}">${esc(c)}</button>`).join('') + `<button type="button" aria-pressed="${!!draft.typing}">직접 입력</button>`;
  $('cardInput').hidden = !draft.typing;
  if (draft.typing) $('cardInput').value = draft.card;
}
const payload = x => ({date: x.date, time: x.time || '', type: x.type, amount: x.amount, category: cats.includes(x.category) ? x.category : NONE, memo: x.memo, who: x.who, card: x.card || '', note: x.note});

/* 분류 정리 */
function nextUnclassified() {
  if (!queue.length) { $('classify').close(); renderHome(); return; }
  const x = queue[0];
  $('classifyItem').textContent = `${dayName(x.date)} · ${x.who} · ${x.memo || '내용 없음'} ${won(x.amount)}`;
  $('classifyGrid').innerHTML = categoryButtons();
  $('classifyRememberRow').hidden = !x.canRemember; $('classifyRemember').checked = x.canRemember;
}

/* 이거 뭐예요?: 상대 폰에는 답할 일로, 답이 오면 물어본 폰에 확인할 일로 보인다 */
const me = () => PEOPLE.includes(cfg.owner) ? cfg.owner : PEOPLE[0], other = () => PEOPLE.find(p => p !== me());
const toAnswer = () => (info.asks || []).filter(x => x.asked !== me() && !x.answer), answered = () => (info.asks || []).filter(x => x.asked === me() && x.answer);
function openAsks(list) { askQueue = list; nextAsk(); $('askBox').showModal(); if (!list[0].answer) $('askInput').focus(); }
function nextAsk() {
  if (!askQueue.length) return $('askBox').close();
  const x = askQueue[0];
  $('askItem').textContent = `${dayName(x.date)} · ${x.who} · ${x.memo || '내용 없음'} ${won(x.amount)}`;
  $('askTitle').textContent = x.answer ? '답이 왔어요' : '무슨 돈인지 알려 주세요';
  $('askAnswer').hidden = !x.answer; $('askAnswer').textContent = x.answer;
  $('askInput').hidden = !!x.answer; $('askInput').value = '';
  $('askSend').textContent = x.answer ? '확인했어요' : '답하기';
}

/* 공지: 상대가 새로 적거나 고친 글은 공지 화면을 열 때까지 홈에 알린다 */
const unseen = () => (info.notes || []).filter(n => n.who !== me() && n.at > (localStorage.getItem('notes-seen') || ''));
function renderNotes() {
  const list = info.notes || [], fresh = list.filter(n => n.who !== me() && n.at > seenAt);
  const about = n => `<small>${esc(n.who)} · ${esc(dayName(n.at.slice(0, 10)))} ${esc(n.at.slice(11, 16))}${fresh.includes(n) ? ' <em>새 글</em>' : ''}</small>`;
  const line = n => `<button type="button" class="item note" data-id="${esc(n.id)}"><span>${PEOPLE.includes(n.who) ? face(n.who) : ''}</span><span><strong>${esc(n.text)}</strong>${about(n)}</span></button>`;
  const panel = (title, notes) => `<div class="panel"><h2>${title}${notes.length ? `<span>${notes.length}개</span>` : ''}</h2>${notes.map(line).join('') || '<p class="hint">아직 적은 글이 없어요</p>'}</div>`;
  const of = to => list.filter(n => (n.to || '공통') === to), [top, ...rest] = of('공통');
  // 가장 새 공통 글은 파란 카드에 크게 보여 준다
  $('noteList').innerHTML = (top ? `<button type="button" class="tile hero note" data-id="${esc(top.id)}"><span class="caption">공통</span><strong>${esc(top.text)}</strong>${about(top)}</button>` : '<div class="tile hero note"><span class="caption">공통</span><strong>아직 적은 글이 없어요</strong></div>')
    + (rest.length ? panel('지난 공통 글', rest) : '') + PEOPLE.map(p => panel(p, of(p))).join('');
  if (list.length) localStorage.setItem('notes-seen', list[0].at);
}
function openNote(n) {
  note = n; $('noteTitle').textContent = n ? '공지 고치기' : '무엇을 같이 볼까요?';
  $('noteTo').innerHTML = segment(NOTE_TO, n?.to || '공통');
  $('noteInput').value = n ? n.text : ''; $('noteRemove').hidden = !n;
  $('noteBox').showModal(); $('noteInput').focus();
}
const sendNote = (button, action, data, done) => busy(button, action === 'note' ? '저장하고 있어요' : '지우고 있어요', async () => {
  try { info.notes = (await api(action, data)).notes; } catch (e) { $('noteBox').close(); throw e; }
  $('noteBox').close(); renderNotes(); toast(done);
});

/* 내역 찾기 */
async function search() {
  const q = $('searchInput').value.trim(), no = ++searchNo;
  if (!q) return $('searchInput').focus();
  $('searchInput').blur(); $('error').hidden = true; $('searchBody').innerHTML = '<div class="skeleton"></div>'.repeat(4);
  try {
    const j = await api('search', {q});
    if (no !== searchNo) return;
    found = j.items;
    $('searchBody').innerHTML = j.count ? `<div class="tile main"><p class="caption">‘${esc(q)}’에 쓴 돈 · ${j.count}건</p><p class="total">${big(j.total)}</p></div>${j.months.length > 1 ? `<h2>달별</h2>${bars(j.months.map(x => ({name: monthName(x.month), amount: x.amount})))}` : ''}${j.count > found.length ? `<p class="hint">아래에는 최근 ${found.length}건만 보여요.</p>` : ''}${byDay(found)}` : `<p class="empty"><b>‘${esc(q)}’ 내역이 없어요</b>더 짧은 말로 찾아 보세요</p>`;
  } catch (e) { if (no === searchNo) { $('searchBody').innerHTML = ''; fail(e.message); } }
}

/* 소비 분석. 서버가 답하는 데 2초쯤 걸려서 홈을 보는 동안 미리 받아 두고, 받아 둔 답을 먼저 보여 준다 */
let asked = 0;
const got = {};
async function fetchStats(m) {
  const no = ++asked, j = await api('stats', {month: m});
  if (no < got[m]) return; // 늦게 온 예전 답
  got[m] = no;
  if (JSON.stringify(j) === JSON.stringify(statsOf[m])) return;
  statsOf[m] = j;
  try { localStorage.setItem('budget-stats', JSON.stringify(Object.fromEntries([thisMonth(), addMonth(thisMonth(), -1)].map(x => [x, statsOf[x]])))); } catch {}
  if (!$('stats').hidden && m === month) renderStats();
  if (!$('report').hidden && m === reportMonth) renderReport();
}
async function loadStats() {
  const m = month, before = addMonth(m, -1);
  $('statsTitle').textContent = `${Number(m.slice(5))}월 분석`; $('statsNext').disabled = m >= thisMonth(); renderStats();
  if (!statsOf[before]) fetchStats(before).catch(() => {}); // 지난달로 넘기거나 지난달 보고서를 열 때 바로 보이게
  try { await fetchStats(m); } catch (e) { if (m !== month) return; fail(e.message); if (!statsOf[m]) $('statsBody').innerHTML = ''; }
}
/* 앞의 n개만 보여 주고 나머지는 눌러서 펼친다 */
const fold = (rows, n, box) => box(rows.slice(0, n)) + (rows.length > n ? `<details><summary>${rows.length - n}개 더 보기</summary>${box(rows.slice(n))}</details>` : '');
const change = diff => Math.abs(diff || 0) >= 1000 ? `<span class="diff">${diff > 0 ? '▲' : '▼'}${man(diff)}만<span class="sr-only"> 원 ${diff > 0 ? '더' : '덜'} 씀</span></span>` : '';
/* 카드사 로고. cards.png에 이 순서로 들어 있다. 로고가 없는 카드는 이름 앞 두 글자로 보여 준다 */
const LOGOS = [[/^신한/, '#0046ff'], [/^(국민|KB)/, '#e8a200'], [/^카카오페이/, '#cdb600'], [/^우리/, '#0083cb']];
const cardMark = name => {
  if (name === '현금') return [look('cash')[0], look('cash')[2], svg('cash')];
  const icon = {'직접 적은 돈': 'edit', '통장 자동이체': 'card', '카드 확인 안 됨': 'card'}[name], n = LOGOS.findIndex(x => x[0].test(name));
  if (icon || n < 0) return ['#e8ecf3', '#566074', icon ? svg(icon) : `<span class="short">${esc(name.slice(0, 2))}</span>`];
  return ['none', LOGOS[n][1], `<span class="logo" style="--n:${n}">${name.includes('체크') ? '<small>체크</small>' : ''}</span>`];
};
/* 분류별, 카드별 줄. 막대는 전체 지출에서 차지하는 비중만큼 차고, 누르면 그 내역이 나온다 */
const shareRows = (key, list, changes = {}) => fold(list.map(x => { const [back, ink, mark] = key === 'card' ? cardMark(x.name) : [look(x.name)[0], look(x.name)[2], svg(x.name)]; return `<button type="button" class="share" data-key="${key}" data-name="${esc(x.name)}" style="--k:${back};--c:${ink}"><span class="mark">${mark}</span><span><span class="line"><b>${esc(x.name)}</b><b>${x.rate}%</b>${change(changes[x.name])}<b>${number(x.amount)}</b></span><span class="bar" aria-hidden="true"><i style="width:${Math.min(Math.max(x.rate, 0), 100)}%"></i></span></span></button>`; }), 5, rows => rows.join(''));
/* 찾기의 달별 금액. 가장 많이 쓴 달을 꽉 찬 막대로 견준다 */
const bars = list => fold(list.map(x => `<li><div><span>${esc(x.name)}</span><b>${won(x.amount)}</b></div><div class="bar" aria-hidden="true"><i style="width:${Math.max(x.amount, 0) * 100 / Math.max(...list.map(o => o.amount), 1)}%"></i></div></li>`), 4, rows => `<ul class="bars tile">${rows.join('')}</ul>`);
function renderStats() {
  $('statsWho').innerHTML = segment(['함께', ...PEOPLE], statsWho || '함께');
  const stats = statsOf[month];
  if (!stats) { $('statsBody').innerHTML = '<div class="skeleton"></div>'.repeat(5); return; }
  const r = Stats.analyze(stats, month, statsWho, today()), top = Math.max(...r.months.map(x => x.amount), 1);
  const short = n => n >= 10000 ? Math.round(n / 10000).toLocaleString('ko-KR') + '만' : n > 0 ? '1만↓' : '0';
  const done = month < thisMonth() ? month : addMonth(month, -1), has = r.months.find(x => x.month === done)?.amount > 0; // 끝난 달만 보고서가 있다
  $('statsBody').innerHTML = `<div class="tile hero"><p class="caption">${statsWho ? subject(statsWho) : '둘이'} 쓴 돈</p><p class="total">${big(r.total)}</p>
      <ol class="months" aria-label="최근 6개월">${r.months.map(x => `<li${x.month === month ? ' class="on"' : ''}><b>${short(x.amount)}</b><i style="height:${Math.max(x.amount, 0) * 64 / top}px" aria-hidden="true"></i><span>${Number(x.month.slice(5))}월</span></li>`).join('')}</ol></div>
    ${has ? `<button type="button" class="tile open" data-report="${done}"><span class="tile-top">${monthName(done)} 소비 보고서${svg('right')}</span></button>` : ''}
    <div class="panel"><h2>살펴볼 점</h2>${fold(r.tips.map(t => `<div class="tip${t.good ? ' good' : ''}"><b>${esc(t.title)}</b><p>${esc(t.text)}</p></div>`), 2, rows => rows.join('')) || `<p class="hint">${r.compared ? '눈에 띄게 늘어난 지출이 없어요.' : '아직 비교할 내역이 부족해요. 한 달쯤 쌓이면 평소와 비교해서 알려 드려요.'}</p>`}</div>
    ${r.total > 0 ? `<div class="panel"><h2>분류별</h2><p class="hint">${r.compared ? `${month === thisMonth() ? '지난달 이맘때' : '그 전달'}와 비교했어요. ` : ''}누르면 내역이 보여요.</p>${shareRows('category', r.categories, r.changes)}</div><div class="panel"><h2>카드별</h2><p class="hint">누르면 내역이 보여요.</p>${shareRows('card', r.cards)}</div>` : ''}`;
}

/* 분석에서 고른 분류나 카드의 그달 지출 */
let picked = {key: 'category', name: ''};
function renderSpent() {
  const list = items.filter(x => x.type === '지출' && (picked.key === 'card' ? Stats.cardOf(x) : x.category) === picked.name && (!statsWho || x.who === statsWho));
  $('spentTitle').textContent = picked.name;
  $('spentBody').innerHTML = !shown ? '<div class="skeleton"></div>'.repeat(4) : `<div class="tile hero"><p class="caption">${monthName(month)} · ${statsWho || '함께'} · ${list.length}건</p><p class="total">${big(sum(list))}</p></div>${list.length ? `<div class="panel">${byDay(list)}</div>` : ''}`;
}

/* 월간 보고서: 매월 1일부터 지난달 것이 홈에 뜨고, 한 번 보면 분석 화면에서 다시 볼 수 있다 */
let reportMonth = '';
function openReport(m) { reportMonth = m; open('report'); }
/* 이번 달 결과를 날씨로 보여 준다 */
const cloud = '<path d="M28 78a17 17 0 0 1-1-34 23 23 0 0 1 44-5 20 20 0 0 1 3 39z" fill="#fff" stroke="#b9c8e6" stroke-width="3"/>', sun = (x, y, r) => `<g transform="translate(${x} ${y})"><g stroke="#ffb020" stroke-width="6" stroke-linecap="round">${Array.from({length: 8}, (_, i) => `<path d="M0 ${-r - 8}v-7" transform="rotate(${i * 45})"/>`).join('')}</g><circle r="${r}" fill="#ffc94d" stroke="none"/></g>`;
const WEATHER = {
  '맑음': sun(50, 50, 24) + '<path d="M42 47v3M58 47v3M41 57q9 8 18 0" fill="none" stroke="#8a5200" stroke-width="3.500" stroke-linecap="round"/>',
  '구름 조금': sun(66, 34, 16) + cloud,
  '비': `<g transform="translate(0 -12)">${cloud}</g><g stroke="#3f82ee" stroke-width="6" stroke-linecap="round"><path d="M32 78l-4 10M51 78l-4 10M70 78l-4 10"/></g>`
};
const man = n => (Math.round(Math.abs(n) / 1000) / 10).toLocaleString('ko-KR'); // 만 원 단위
const arrow = diff => Math.abs(diff) < 1000 ? '<span class="same">비슷</span>' : `<span class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲' : '▼'} ${man(diff)}<span class="sr-only">만 원 ${diff > 0 ? '늘었어요' : '줄었어요'}</span></span>`;
const compareTable = (r, m) => {
  const two = r.before !== null, top = r.rows.slice(0, 7), rest = r.rows.slice(7), add = key => rest.reduce((s, c) => s + c[key], 0);
  const list = rest.length ? [...top, {name: `그 외 ${rest.length}개`, icon: '기타', amount: add('amount'), before: two && add('before'), diff: two && add('diff')}] : top;
  const row = (head, c) => `<th scope="row">${head}</th>${two ? `<td>${c.before < 0 ? '−' : ''}${man(c.before)}</td>` : ''}<td><b>${c.amount < 0 ? '−' : ''}${man(c.amount)}</b></td><td>${two ? arrow(c.diff) : `${r.total > 0 ? Math.round(c.amount * 100 / r.total) : 0}%`}</td>`;
  const month = m => `${Number(m.slice(5))}월`;
  return `<div class="tile"><table><caption class="sr-only">분류별 지출, 만 원 단위</caption><thead><tr><th scope="col">만 원</th>${two ? `<th scope="col">${month(addMonth(m, -1))}</th>` : ''}<th scope="col">${month(m)}</th><th scope="col">${two ? '차이' : '비중'}</th></tr></thead>
    <tbody>${list.map(c => `<tr>${row(badge(c.icon || c.name) + esc(c.name), c)}</tr>`).join('')}</tbody><tfoot><tr>${row('합계', {amount: r.total, before: r.before, diff: r.diff})}</tr></tfoot></table></div>`;
};
async function loadReport() {
  const m = reportMonth;
  $('reportTitle').textContent = `${monthName(m)} 소비 보고서`;
  if (statsOf[m]) renderReport(); else $('reportBody').innerHTML = '<div class="skeleton"></div>'.repeat(5);
  try { await fetchStats(m); } catch (e) { if (m !== reportMonth) return; fail(e.message); if (!statsOf[m]) $('reportBody').innerHTML = ''; }
}
function renderReport() {
  const m = reportMonth, body = $('reportBody'), r = Stats.report(statsOf[m], m, today());
  const two = r.before !== null, rate = r.goal ? Math.round(r.total * 100 / r.goal) : 0, over = r.goal > 0 && r.total > r.goal;
  const sky = r.goal ? (over ? '비' : '맑음') : !two || Math.abs(r.diff) < r.before * .03 ? '구름 조금' : r.diff < 0 ? '맑음' : '비';
  const share = r.total > 0 ? Math.min(100, Math.max(0, Math.round(r.people[0].amount * 100 / r.total))) : 50;
  const meter = (percent, bad) => `<div class="bar${bad ? ' over' : ''}" aria-hidden="true"><i style="width:${Math.min(100, Math.max(0, percent))}%"></i></div>`;
  const change = (c, label) => c ? `<div class="tile ${c.diff > 0 ? 'more-spent' : 'less-spent'}"><span class="tile-top">${label}${badge(c.name)}</span><div><b>${esc(c.name)}</b><small>${c.diff > 0 ? '▲' : '▼'} ${won(Math.abs(c.diff))}</small></div></div>` : '';
  body.innerHTML = `<div class="tile main sky"><svg viewBox="0 0 100 100" role="img" aria-label="${sky}">${WEATHER[sky]}</svg><p class="caption">둘이 쓴 돈</p><p class="total">${big(r.total)}</p>
      ${two ? `<p class="chip ${r.diff > 0 ? 'up' : 'down'}">${Math.abs(r.diff) < 1000 ? '그 전달과 비슷' : `${r.diff > 0 ? '▲' : '▼'} ${won(Math.abs(r.diff))} ${r.diff > 0 ? '더' : '덜'} 씀`}</p>` : ''}
      ${r.goal ? `${meter(rate, over)}<p class="ends"><span>목표 ${won(r.goal)}</span><b>${over ? `${won(r.total - r.goal)} 초과` : '성공'} · ${rate}%</b></p>` : ''}</div>
    <div class="tile duo"><div class="ends">${r.people.map(p => `<div>${face(p.name)}<div><span>${p.name}</span><b>${number(p.amount)}</b>${two ? `<small class="${Math.abs(p.diff) < 1000 ? 'same' : p.diff > 0 ? 'up' : 'down'}">${Math.abs(p.diff) < 1000 ? '비슷' : `${p.diff > 0 ? '▲' : '▼'} ${number(Math.abs(p.diff))}`}</small>` : ''}</div></div>`).join('')}</div><div class="split" aria-hidden="true"><i style="width:${share}%">${share}%</i><i>${100 - share}%</i></div></div>
    ${r.up || r.down ? `<div class="bento">${change(r.up, '가장 늘어난 곳')}${change(r.down, '가장 줄어든 곳')}</div>` : ''}
    ${r.rows.length ? `<h2>한눈에 보기</h2>${compareTable(r, m)}` : ''}${two ? '' : `<p class="hint">${r.since ? `${Number(r.since.slice(5, 7))}월 ${Number(r.since.slice(8))}일부터 적어서` : '그 전달 내역이 적어서'} 비교는 아직 없어요.</p>`}
    ${r.kept.length ? `<h2>지난 미션 결과</h2><div class="bento">${r.kept.map(k => { const ok = k.amount <= k.cap; return `<div class="tile ${ok ? 'less-spent' : 'more-spent'}"><span class="tile-top">${esc(k.name || '전체 지출')}${badge(k.name || 'target')}</span><div><b class="verdict">${svg(ok ? 'check' : 'cross')}${ok ? '성공' : '초과'}</b>${meter(k.cap > 0 ? k.amount * 100 / k.cap : 100, !ok)}<small>${man(k.amount)} / ${man(k.cap)}만 원</small></div></div>`; }).join('')}</div>` : ''}
    ${r.shops.length ? `<h2>많이 쓴 곳</h2><ol class="bars tile ranks">${r.shops.map(x => `<li><div><span>${esc(x.name)}</span><b>${won(x.amount)}</b></div>${meter(x.amount * 100 / r.shops[0].amount)}</li>`).join('')}</ol>` : ''}
    ${r.save.length ? `<h2>${Number(addMonth(m, 1).slice(5))}월 절약 미션</h2><div class="bento missions">${r.save.map(t => `<div class="tile" style="background:${look(t.icon)[0]};--k:#fff;--c:${look(t.icon)[2]}"><span class="badge">${shape(look(t.icon)[1])}${svg(t.icon)}</span><div><span>${esc(t.title)}</span><b>${big(t.value, t.unit)}</b><small>${esc(t.note)}</small></div></div>`).join('')}</div>` : ''}
    ${r.save.some(t => t.name) || r.kept.some(k => k.name) ? '<p class="hint">미션은 10만 원 이상 결제, 할부, 고정 지출을 빼고 계산해요.</p>' : ''}
    ${r.unsorted > 0 ? `<p class="hint">아직 분류 안 한 지출 ${won(r.unsorted)}</p>` : ''}`;
  if (m === addMonth(thisMonth(), -1)) { localStorage.setItem('report-seen', m); renderHome(); }
}

/* 설정 */
const connected = () => !!(cfg.url && cfg.token);
function renderSettings() {
  $('settingsTitle').innerHTML = connected() ? '설정' : '우리 집 시트와<br>연결할게요';
  $('url').value = cfg.url || ''; $('token').value = cfg.token || '';
  $('owner').innerHTML = segment(PEOPLE, me());
  $('lastAlerts').hidden = !connected(); $('settingsHint').hidden = connected();
  $('saveSettings').textContent = connected() ? '저장하기' : '연결하기';
  $('lastAlerts').innerHTML = '<b>마지막 자동 기록</b>' + PEOPLE.map(p => `<span><span>${face(p)}${p}</span><em>${info.lastAlert[p] ? esc(info.lastAlert[p].slice(5, 16).replace('-', '/')) : '아직 없음'}</em></span>`).join('') + '<small>카드를 썼는데 기록이 없다면 그 폰의 자동화가 꺼졌는지 확인해 주세요.</small>';
}

/* 아래쪽 메뉴: 어느 메뉴에서든 뒤로 가기를 누르면 홈으로 온다 */
const TABS = [['home', '홈', '주거·관리비'], ['stats', '분석', 'chart'], ['notes', '공지', 'notes'], ['settings', '설정', 'gear']];
function goTab(page) {
  if (!$(page).hidden) return scrollTo(0, 0);
  if (page === 'home') return goHome();
  if (page === 'stats' && month > thisMonth()) { month = thisMonth(); moveMonth(0); }
  if (!depth()) return open(page);
  history.replaceState({...history.state, page}, ''); show(page);
}

/* 고정된 버튼 그림과 동작 연결 */
$('prev').innerHTML = svg('left'); $('next').innerHTML = svg('right'); $('statsPrev').innerHTML = svg('left'); $('statsNext').innerHTML = svg('right');
$('nav').innerHTML = TABS.map(([page, name, icon]) => `<button type="button" data-page="${page}" aria-label="${name}">${svg(icon)}<span>${name}</span></button>`).join('');
$('add').innerHTML = $('noteAdd').innerHTML = svg('plus');
document.querySelectorAll('.back').forEach(b => { b.innerHTML = svg('left'); b.onclick = () => history.back(); });
$('quick').innerHTML = [[10000, '+1만'], [50000, '+5만'], [100000, '+10만']].map(([n, t]) => `<button type="button" data-add="${n}">${t}</button>`).join('');
$('keypad').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, '00', 0].map(k => `<button type="button" data-key="${k}">${k}</button>`).join('') + `<button type="button" data-key="back" aria-label="한 글자 지우기">${svg('erase')}</button>`;

const on = (id, selector, run) => { $(id).onclick = e => { const b = e.target.closest(selector); if (b) run(b); }; };
$('prev').onclick = () => moveMonth(-1);
$('noteAdd').onclick = () => openNote(null);
on('noteList', 'button.note', b => openNote(info.notes.find(n => n.id === b.dataset.id)));
on('noteTo', 'button', b => { $('noteTo').innerHTML = segment(NOTE_TO, b.textContent); });
$('noteCancel').onclick = () => $('noteBox').close();
$('noteSave').onclick = () => $('noteInput').value.trim() ? sendNote($('noteSave'), 'note', {id: note?.id, who: me(), to: $('noteTo').querySelector('[aria-pressed=true]').textContent, text: $('noteInput').value}, '공지를 저장했어요') : $('noteInput').focus();
$('noteRemove').onclick = () => sendNote($('noteRemove'), 'noteDelete', {id: note.id}, '공지를 지웠어요');
// 앱을 다시 꺼내 볼 때, 그리고 보고 있는 동안 15초마다 새 결제와 상대가 적은 내용을 불러온다
document.addEventListener('visibilitychange', () => { if (idle()) load(); });
setInterval(() => { if (idle() && !loading) load(true); }, 15000);
$('calendarOpen').innerHTML = svg('calendar'); $('searchOpen').innerHTML = svg('search');
$('calendarOpen').onclick = () => { calendar = !calendar; day = ''; renderHome(); if (calendar) $('calendar').scrollIntoView({block: 'center'}); };
on('calendar', 'button', b => { day = day === b.dataset.day ? '' : b.dataset.day; renderHome(); });
$('searchOpen').onclick = () => { searchNo++; found = []; $('searchInput').value = ''; $('searchBody').innerHTML = ''; open('search'); $('searchInput').focus(); };
$('searchForm').onsubmit = e => { e.preventDefault(); search(); };
$('askLater').onclick = () => $('askBox').close();
$('askBox').onclose = () => $('detail').hidden ? renderHome() : renderDetail();
$('askSend').onclick = () => busy($('askSend'), '저장하고 있어요', async () => {
  const x = askQueue[0], text = $('askInput').value.trim();
  if (!x.answer && !text) return $('askInput').focus();
  try { await (x.answer ? api('ask', {id: x.id, who: me(), on: false}) : api('answer', {id: x.id, text})); } catch (e) { $('askBox').close(); throw e; }
  if (x.answer) x.asked = ''; else x.answer = text;
  await load(); askQueue = askQueue.slice(1); nextAsk(); toast(x.asked ? '답을 보냈어요' : '확인했어요');
});
$('ask').onclick = () => {
  if (draft.asked && draft.asked !== me()) return openAsks([draft]);
  const asking = !draft.asked;
  busy($('ask'), '저장하고 있어요', async () => {
    await api('ask', {id: draft.id, who: me(), on: asking});
    if (asking) draft.answer = '';
    draft.asked = asking ? me() : '';
    toast(asking ? `${other()} 폰의 앱에 보여요` : draft.answer ? '확인했어요' : '질문을 거뒀어요'); await load();
  }).then(renderDetail);
};
$('next').onclick = () => moveMonth(1);
$('statsPrev').onclick = () => { moveMonth(-1); loadStats(); };
$('statsNext').onclick = () => { moveMonth(1); loadStats(); };
on('nav', 'button', b => goTab(b.dataset.page));
on('todo', 'button', b => ({
  report: () => openReport(addMonth(thisMonth(), -1)),
  settings: () => goTab('settings'),
  notes: () => goTab('notes'),
  answer: () => openAsks(toAnswer()),
  answered: () => openAsks(answered()),
  next: () => { moveMonth(1); scrollTo(0, 0); },
  classify: () => { queue = unclassified(); nextUnclassified(); $('classify').showModal(); }
}[b.dataset.todo]()));
on('statsWho', 'button', b => { statsWho = b.textContent === '함께' ? '' : b.textContent; renderStats(); });
const goalNumber = () => Number($('goalInput').value.replace(/\D/g, ''));
$('goalInput').oninput = () => { const n = Math.min(goalNumber(), MAX); $('goalInput').value = n ? n.toLocaleString('ko-KR') : ''; $('goalSave').disabled = !n; };
$('goal').onclick = () => {
  $('goalTitle').textContent = `${Number(month.slice(5))}월에는 얼마까지 쓸까요?`;
  $('goalInput').value = info.goal || ''; $('goalInput').oninput();
  $('goalClear').textContent = info.goal ? '목표 없애기' : '닫기';
  $('goalBox').showModal();
};
const saveGoal = (button, amount) => busy(button, '저장하고 있어요', async () => {
  try { await api('goal', {month, amount}); } finally { $('goalBox').close(); }
  toast(amount ? '목표를 정했어요' : '목표를 없앴어요'); await load();
});
$('goalSave').onclick = () => saveGoal($('goalSave'), goalNumber());
$('goalClear').onclick = () => info.goal ? saveGoal($('goalClear'), 0) : $('goalBox').close();
$('retry').onclick = () => load();
// 그래프를 누르거나 옆으로 밀면 그날까지 쓴 돈이 보인다
$('plot').onpointerdown = $('plot').onpointermove = e => { if (e.type === 'pointermove' && e.pointerType === 'mouse' && !e.buttons) return; const box = $('plot').getBoundingClientRect(); pickDay(Math.min(Math.max(Math.ceil((e.clientX - box.left) / box.width * Stats.lastDay(month)), 1), trend.length)); };
$('plot').oninput = e => pickDay(Number(e.target.value));
on('people', 'button', b => { who = who === b.dataset.who ? '' : b.dataset.who; renderHome(); });
const openItem = b => { const id = b.dataset.id, x = {...[...items, ...found].find(i => i.id === id), ...(info.asks || []).find(i => i.id === id)}; draft = {...x, amount: Math.abs(x.amount), cancelled: x.amount < 0, remember: x.canRemember && x.category === NONE}; open('detail'); };
on('items', 'button.item, button.more', b => { if (b.matches('.more')) { more = true; renderHome(); } else openItem(b); }); on('searchBody', 'button.item', openItem); on('spentBody', 'button.item', openItem);
on('statsBody', 'button', b => { if (b.dataset.report) return openReport(b.dataset.report); picked = {key: b.dataset.key, name: b.dataset.name}; open('spent'); });
$('add').onclick = () => { draft = {type: '지출', amount: 0, category: NONE, card: '', memo: '', date: today(), who: me()}; open('amount'); };

const setAmount = n => { if (n <= MAX) { draft.amount = n; renderAmount(); } };
on('types', 'button', b => { if (draft.type !== b.textContent) draft.cancelled = false; draft.type = b.textContent; renderAmount(); });
on('quick', 'button', b => setAmount(draft.amount + Number(b.dataset.add)));
on('keypad', 'button', b => setAmount(b.dataset.key === 'back' ? Math.floor(draft.amount / 10) : Number(draft.amount + b.dataset.key)));
$('toDetail').onclick = () => { history.state?.from === 'detail' ? history.back() : open('detail'); };
$('amountEdit').onclick = () => { history.state?.from === 'amount' ? history.back() : open('amount'); };

on('category', 'button', b => { draft.category = draft.category === b.dataset.category ? NONE : b.dataset.category; $('category').innerHTML = categoryButtons(draft.category); });
on('card', 'button', b => {
  draft.typing = !b.dataset.card && !draft.typing;
  draft.card = b.dataset.card && b.dataset.card !== draft.card ? b.dataset.card : '';
  renderCards(); if (draft.typing) $('cardInput').focus();
});
$('cardInput').oninput = e => { draft.card = e.target.value; };
on('who', 'button', b => { draft.who = b.textContent; $('who').innerHTML = segment(PEOPLE, draft.who); });
$('remember').onchange = e => { draft.remember = e.target.checked; };
$('memo').oninput = e => { draft.memo = e.target.value; };
$('noteText').oninput = e => { draft.note = e.target.value; };
$('date').oninput = e => { draft.date = e.target.value; };
$('save').onclick = () => busy($('save'), '저장하고 있어요', async () => {
  const item = payload({...draft, amount: draft.cancelled ? -draft.amount : draft.amount});
  const j = await api(draft.id ? 'update' : 'add', draft.id ? {id: draft.id, item, remember: !!draft.remember} : {item});
  goHome(); toast(saved(j, item)); await load();
});
const saved = (j, item) => j.remembered ? `다음부터 ${j.remembered.slice(0, 12)}은(는) ${item.category}로 적어요` : '저장했어요';
$('remove').onclick = () => $('confirm').showModal();
$('no').onclick = () => $('confirm').close();
$('yes').onclick = () => busy($('yes'), '삭제하고 있어요', async () => {
  try { await api('delete', {id: draft.id}); } finally { $('confirm').close(); }
  goHome(); toast('삭제했어요'); await load();
});

on('classifyGrid', 'button', async b => {
  const x = queue[0], all = [...$('classifyGrid').children];
  all.forEach(o => { o.disabled = o !== b; }); b.setAttribute('aria-pressed', 'true'); b.style.pointerEvents = 'none';
  try {
    const j = await api('update', {id: x.id, item: payload({...x, category: b.dataset.category}), remember: x.canRemember && $('classifyRemember').checked});
    x.category = b.dataset.category;
    if (j.remembered) await load(); // 같은 가게의 다른 내역도 함께 분류됐다
    if (queue[0] === x) { queue = j.remembered ? unclassified() : queue.slice(1); if (!queue.length) toast('모두 분류했어요'); nextUnclassified(); }
  }
  catch (e) { $('classify').close(); fail(e.message); }
});
$('skip').onclick = () => $('classify').close();
$('classify').onclose = () => renderHome();
document.querySelectorAll('dialog').forEach(d => { d.onclick = e => { if (e.target === d) d.close(); }; });

on('owner', 'button', b => { $('owner').innerHTML = segment(PEOPLE, b.textContent); });
$('saveSettings').onclick = () => busy($('saveSettings'), '연결하고 있어요', async () => {
  const next = {url: $('url').value.trim(), token: $('token').value.trim(), owner: $('owner').querySelector('[aria-pressed=true]').textContent};
  if (!next.url || !next.token) throw Error('웹 앱 주소와 토큰을 모두 넣어 주세요');
  await api('list', {month}, next); // 연결되는 값만 저장한다
  cfg = next; localStorage.setItem('budget-config', JSON.stringify(cfg));
  goHome(); toast('연결했어요'); await load();
});

try { cfg = JSON.parse(localStorage.getItem('budget-config')) || {}; } catch {}
history.replaceState({page: 'home', depth: 0}, '');
renderHome();
if (connected()) { show('home'); $('items').innerHTML = '<div class="skeleton"></div>'.repeat(4);
  // 지난번에 본 내역을 먼저 보여 주고, 그동안 새 내역을 불러온다
  try { const last = JSON.parse(localStorage.getItem('budget-list')); if (last?.month === month) apply(last.j); } catch {}
  try { Object.assign(statsOf, JSON.parse(localStorage.getItem('budget-stats'))); } catch {}
  load();
}
else show('settings');
// 화면 파일을 폰에 저장한다. 새 버전을 받으면 홈을 보고 있을 때만 바로 바꾸고, 적는 중이면 다음에 열 때 바뀐다
navigator.serviceWorker?.register('sw.js').catch(() => {});
if (navigator.serviceWorker?.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (idle()) location.reload(); });
})();
