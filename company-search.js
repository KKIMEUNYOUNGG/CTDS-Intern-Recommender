// 사이트의 다른 스크립트와 변수·함수 이름이 겹치지 않도록 함수 안에 둔다.
(() => {
  const API_URL = '/api/company-passers';

  const input    = document.getElementById('companyInput');
  const list     = document.getElementById('companyList');
  const resultEl = document.getElementById('companyResult');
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
      // '**문장**①'처럼 번호가 바로 붙으면 마크다운이 굵게 처리하지 못해서 미리 <strong>으로 바꾼다.
      const bold = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      resultEl.innerHTML = DOMPurify.sanitize(marked.parse(bold));
    } else {
      resultEl.textContent = text;
    }
  }

  // 기업 클릭 → 서버 함수(/api/company-passers) → Dify → 결과 표시
  async function loadPassers(name, id) {
    if (cache[id]) { show(cache[id]); return; }
    const seq = ++requestSeq;                 // 연속 클릭 시 이전 응답 무시
    resultEl.textContent = `${name} 합격자 정보를 불러오는 중... (20~40초 정도 걸려요)`;
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company_id: id, company_name: name })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
      if (seq !== requestSeq) return;
      if (!data.markdown) { resultEl.textContent = '등록된 합격자 정보가 없습니다.'; return; }
      cache[id] = data.markdown;
      show(data.markdown);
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
})();
