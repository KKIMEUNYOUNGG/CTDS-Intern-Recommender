/* ===== 설정: 여기만  수정하면 됨 ===== */
const DIFY_URL = '/api/company-passers';   // 기존에 Dify를 호출하는 백엔드 주소로 변경
const OUTPUT_KEY = 'markdown';             // Dify 종료 노드의 출력 변수명 (스크린샷: markdown / result)
/* ============================================== */

const input    = document.getElementById('companyInput');
const list     = document.getElementById('companyList');
const resultEl = document.getElementById('result');
let activeIdx = -1;
let requestSeq = 0;
const cache = {};

// 검색용 정규화: ㈜ / (주) / (유) / 공백 / 대소문자 무시
function norm(s) {
  return s.normalize('NFKC').replace(/\((주|유|사)\)/g, '').replace(/\s+/g, '').toLowerCase();
}
COMPANIES.forEach(c => c._k = norm(c.company_name));

function search(q) {
  const k = norm(q);
  if (!k) return [];
  const hits = COMPANIES.filter(c => c._k.includes(k));
  hits.sort((a, b) => b._k.startsWith(k) - a._k.startsWith(k));
  return hits.slice(0, 10);
}

function render(results) {
  list.innerHTML = '';
  activeIdx = -1;
  if (!results.length) {
    list.innerHTML = '<li class="empty">검색 결과 없음</li>';
    list.hidden = false;
    return;
  }
  results.forEach(c => {
    const li = document.createElement('li');
    li.textContent = c.company_name;
    li.onclick = () => select(c);
    list.appendChild(li);
  });
  list.hidden = false;
}

function select(c) {
  input.value = c.company_name;
  list.hidden = true;
  loadPassers(c.company_name, c.company_id);
}

function show(text) {
  if (window.marked && window.DOMPurify) {
    resultEl.innerHTML = DOMPurify.sanitize(marked.parse(text));
  } else {
    resultEl.textContent = text;
  }
}

// 기업 클릭 → Dify 호출 → 결과 표시
async function loadPassers(name, id) {
  if (cache[id]) { show(cache[id]); return; }
  const seq = ++requestSeq;                 // 연속 클릭 시 이전 응답 무시
  resultEl.textContent = `${name} 합격자 정보를 불러오는 중...`;
  try {
    const res = await fetch(DIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inputs: { company_id: id, company_name: name },
        response_mode: 'blocking',
        user: 'web'
      })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const out = data.data && data.data.outputs ? data.data.outputs[OUTPUT_KEY] : '';
    if (seq !== requestSeq) return;
    if (!out) { resultEl.textContent = '등록된 합격자 정보가 없습니다.'; return; }
    cache[id] = out;
    show(out);
  } catch (e) {
    if (seq !== requestSeq) return;
    resultEl.textContent = '정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.';
    console.error(e);
  }
}

input.addEventListener('input', () => {
  if (!input.value.trim()) { list.hidden = true; return; }
  render(search(input.value));
});