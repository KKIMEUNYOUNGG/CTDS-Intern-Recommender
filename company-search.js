// 사이트의 다른 스크립트와 변수·함수 이름이 겹치지 않도록 함수 안에 둔다.
(() => {
  const API_URL = '/api/company-passers';
  // ?mock=1 이면 서버를 부르지 않고 sample/passers.json 으로 화면을 확인한다. (추천 카드와 같은 방식)
  const MOCK = new URLSearchParams(location.search).has('mock');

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

  // 안내 문구나 로딩 문구처럼 글자만 보여 줄 때
  function showText(text) {
    resultEl.classList.remove('has-passers');
    resultEl.textContent = text;
  }

  // 구조화된 응답이 없을 때만 쓰는 예전 방식(마크다운 표시)
  function showMarkdown(text) {
    resultEl.classList.remove('has-passers');
    if (window.marked && window.DOMPurify) {
      // '**문장**①'처럼 번호가 바로 붙으면 마크다운이 굵게 처리하지 못해서 미리 <strong>으로 바꾼다.
      const bold = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      resultEl.innerHTML = '<div class="md-body">' + DOMPurify.sanitize(marked.parse(bold)) + '</div>';
    } else {
      resultEl.textContent = text;
    }
  }


  // ---- 마크다운 → 합격자 데이터 변환 ----------------------------------------------
  // 서버가 화면용 마크다운만 줄 때, Dify 코드 노드가 만든 마크다운을 읽어서
  // passers.js가 그릴 수 있는 { data: { passers, counts, notice } } 모양으로 되돌린다.
  // (형식이 달라 읽지 못하면 null을 돌려주고, 아래 show()가 예전 마크다운 화면으로 보여 준다.)
  const MARK1 = '[①-⑳]|\\(\\d+\\)';
  const MARKS = '(?:' + MARK1 + ')+';
  const NONE = '정보 없음';
  const unesc = (s) => String(s == null ? '' : s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\\\|/g, '|');
  const val = (s) => { const t = unesc(s).trim(); return !t || t === NONE ? null : t; };
  const pair = (s) => unesc(s).split(' / ').map((x) => { const t = x.trim(); return !t || t === NONE ? null : t; });
  const num = (v) => (v == null ? null : isNaN(Number(v)) ? v : Number(v));

  function parseSpec(lines) {
    const spec = {};
    for (const line of lines) {
      if (!line.startsWith('|')) continue;
      const cells = line.replace(/\\\|/g, '\u0000').split('|').slice(1, -1).map((c) => c.replace(/\u0000/g, '|').trim());
      if (cells.length < 2 || cells[0] === '항목' || /^-+$/.test(cells[0])) continue;
      spec[cells[0]] = cells[1];
    }
    return spec;
  }

  function parseReview(text) {
    const lines = text.split('\n');
    const sections = {};
    for (const line of lines) {
      const m = /^- \*\*(.+?)\*\* ?(.*)$/.exec(line);
      if (m) sections[unesc(m[1])] = unesc(m[2]);
    }
    if (!Object.keys(sections).length) return null;
    const stars = (lines.find((l) => l.includes('⭐')) || '').match(/⭐/g);
    return { star: stars ? stars.length : 0, sections };
  }

  // 인용 블록(> ① 👍 **좋은점** — 코멘트 / ✏️ *라벨*: 수정문 / 필요한 정보: ...)을 번호별 첨삭으로 만든다.
  function parseNotes(lines) {
    const map = {};
    let last = null;
    const noteRe = new RegExp('^(' + MARK1 + ') \\S+ \\*\\*(.+?)\\*\\* — ([\\s\\S]*)$');
    for (const raw of lines) {
      const line = raw.replace(/^>\s?/, '').trim();
      if (!line) continue;
      let m = noteRe.exec(line);
      if (m) { last = { type: unesc(m[2]), comment: unesc(m[3]) }; map[m[1]] = last; continue; }
      m = /^✏️ \*(.*?)\*: ([\s\S]*)$/.exec(line);
      if (m && last) { last.ai_revision = { label: unesc(m[1]), text: unesc(m[2]), needs_input: [] }; continue; }
      m = /^필요한 정보: (.*)$/.exec(line);
      if (m && last && last.ai_revision) last.ai_revision.needs_input = unesc(m[1]).split(', ').filter(Boolean);
    }
    return map;
  }

  // 본문에서 **문장**① 은 짧은 첨삭 문장, ▶① 문단 ◀① 은 긴 문단의 첨삭 범위다.
  function parseSegments(body, noteMap) {
    const re = new RegExp('\\*\\*([^*]+?)\\*\\*(' + MARKS + ')|▶(' + MARKS + ') ([\\s\\S]*?) ◀\\3', 'g');
    const segments = [];
    const plain = (t) => { if (t) segments.push({ text: t }); };
    let last = 0, m;
    while ((m = re.exec(body))) {
      plain(body.slice(last, m.index));
      const keys = (m[2] || m[3]).match(new RegExp(MARK1, 'g')) || [];
      segments.push({ text: m[1] != null ? m[1] : m[4], notes: keys.map((k) => noteMap[k]).filter(Boolean) });
      last = re.lastIndex;
    }
    plain(body.slice(last));
    return segments;
  }

  function parseQa(block) {
    const lines = block.split('\n');
    const head = /^\*\*문항 (.+?)\. (.*)\*\*\s*$/.exec(lines[0]);
    if (!head) return null;
    let i = 1, subtitle = null;
    const sub = /^\*소제목: (.*)\*\s*$/.exec(lines[1] || '');
    if (sub) { subtitle = unesc(sub[1]); i = 2; }
    let end = lines.findIndex((l, idx) => idx >= i && (/^>/.test(l) || /^출처: /.test(l)));
    if (end < 0) end = lines.length;
    const body = unesc(lines.slice(i, end).join('\n')).replace(/ {2}\n/g, '\n').trim();
    const noteLines = [];
    for (let k = end; k < lines.length && /^>/.test(lines[k]); k += 1) noteLines.push(lines[k]);
    return { no: num(head[1]), question: unesc(head[2]), subtitle, segments: parseSegments(body, parseNotes(noteLines)) };
  }

  function parsePasser(chunk) {
    const head = /^## (\d+)\. (.+) · ([^·\n]+)$/m.exec(chunk);
    if (!head) return null;
    const spec = parseSpec(chunk.split('\n'));
    const [hire, stage] = pair(spec['합격 시기 / 구분'] || '');
    const [university, major] = pair(spec['학교 구분 / 전공'] || '');
    const [gpa, gpaScale] = pair(spec['학점'] || '');
    const [certs, awards, activities] = pair(spec['자격증 / 수상 / 활동 개수'] || '');
    const rec = /^(.*) \(([^()]*)\)$/.exec(unesc(spec['지원 공고'] || '').trim());
    const lang = val(spec['어학'] || '');
    const langMatch = lang && /^(\S+)\s+(.+)$/.exec(lang);
    const reviewAt = chunk.indexOf('### 전문가 총평');
    const qaAt = chunk.indexOf('### 합격 자소서');
    const reviewText = reviewAt >= 0 ? chunk.slice(reviewAt, qaAt > reviewAt ? qaAt : undefined) : '';
    const qaText = qaAt >= 0 ? chunk.slice(qaAt) : '';
    return {
      order: Number(head[1]),
      candidate_id: head[2].trim(),
      is_ai: head[3].includes('가상'),
      hire, stage,
      recruitment_title: rec ? rec[1] : val(spec['지원 공고'] || ''),
      recruitment_id: rec ? rec[2] : null,
      job_title: val(spec['직무'] || ''),
      university, major,
      gpa, gpa_scale: gpaScale,
      language: lang ? (langMatch ? { type: langMatch[1], score: langMatch[2] } : { type: lang, score: null }) : null,
      cert_count: num(certs), award_count: num(awards), activity_count: num(activities),
      expert_review: parseReview(reviewText),
      qas: qaText.split(/^(?=\*\*문항 )/m).filter((b) => b.startsWith('**문항 ')).map(parseQa).filter(Boolean)
    };
  }

  function markdownToPayload(markdown) {
    const chunks = String(markdown).replace(/\r\n/g, '\n').split(/^---\s*$/m);
    const passers = chunks.slice(1).map(parsePasser).filter(Boolean);
    if (!passers.length) return null;
    const top = chunks[0];
    const counts = /실제 수집 데이터 (\d+)명, 가상 데이터 (\d+)명/.exec(top);
    const notice = top.split('\n').filter((l) => /^>\s*\S/.test(l)).map((l) => unesc(l.replace(/^>\s*/, '')))
      .concat(top.split('\n').filter((l) => l.startsWith('일부 자료를 불러오지 못했을 수 있습니다')).map(unesc));
    return {
      data: { passers, counts: counts ? { real: Number(counts[1]), synthetic: Number(counts[2]) } : {}, notice: notice.join(' ') },
      markdown
    };
  }
  window.companyMarkdownToPayload = markdownToPayload;


  // ---- 같은 합격자 묶기 -------------------------------------------------------------
  // 같은 기업의 공고마다 같은 합격자를 넣어 두면 응답에 같은 사람이 여러 번 나온다.
  // 합격자 ID가 같거나, 자소서·스펙 내용이 똑같으면 한 명으로 보고 지원 공고를 모아 둔다.
  function fingerprint(p) {
    if (!(p.qas || []).length) return null; // 자소서가 없으면 내용만으로는 같은 사람이라고 단정하지 않는다.
    const lang = p.language || {};
    return JSON.stringify([p.hire, p.stage, p.university, p.major, p.gpa, p.gpa_scale, lang.type, lang.score,
      p.cert_count, p.award_count, p.activity_count,
      p.qas.map((q) => [q.no, q.question, (q.segments || []).map((s) => s.text)])]);
  }

  function dedupePassers(passers) {
    const byId = new Map(), byPrint = new Map(), out = [];
    for (const p of passers) {
      const rec = p.recruitment_title || p.recruitment_id ? { title: p.recruitment_title || '', id: p.recruitment_id || '' } : null;
      const print = fingerprint(p);
      const hit = (p.candidate_id && byId.get(p.candidate_id)) || (print && byPrint.get(print));
      if (hit) {
        if (rec && !hit.recruitments.some((r) => r.id === rec.id && r.title === rec.title)) hit.recruitments.push(rec);
        if ((p.qas || []).length > (hit.qas || []).length) { hit.qas = p.qas; hit.expert_review = hit.expert_review || p.expert_review; }
        continue;
      }
      const copy = Object.assign({}, p, { recruitments: rec ? [rec] : [] });
      out.push(copy);
      if (p.candidate_id) byId.set(p.candidate_id, copy);
      if (print) byPrint.set(print, copy);
    }
    return out;
  }

  // 합격자 데이터(또는 읽을 수 있는 마크다운)가 있으면 추천 카드와 같은 화면(passers.js)으로 그린다.
  const hasPassers = (p) => !!(p && p.data && p.data.passers && p.data.passers.length);
  function show(payload) {
    let view = payload;
    if (!hasPassers(view) && view && view.markdown) {
      try { view = markdownToPayload(view.markdown) || view; } catch (e) { console.error(e); }
    }
    if (hasPassers(view) && window.renderPassers) {
      const passers = dedupePassers(view.data.passers);
      const counts = { real: passers.filter((x) => !x.is_ai).length, synthetic: passers.filter((x) => x.is_ai).length };
      view = Object.assign({}, view, { data: Object.assign({}, view.data, { passers, counts }) });
      resultEl.classList.add('has-passers');
      window.renderPassers(resultEl, view);
    } else if (view && view.markdown) {
      showMarkdown(view.markdown);
    } else {
      showText('등록된 합격자 정보가 없습니다.');
    }
  }

  // 기업 클릭 → 서버 함수(/api/company-passers) → Dify → 결과 표시
  async function loadPassers(name, id) {
    if (cache[id]) { show(cache[id]); return; }
    const seq = ++requestSeq;                 // 연속 클릭 시 이전 응답 무시
    showText(`${name} 합격자 정보를 불러오는 중... (20~40초 정도 걸려요)`);
    try {
      let data;
      if (MOCK) {
        await new Promise(resolve => setTimeout(resolve, 500));
        data = await (await fetch('sample/passers.json')).json();
      } else {
        const res = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ company_id: id, company_name: name })
        });
        data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
      }
      if (seq !== requestSeq) return;
      cache[id] = data;
      show(data);
    } catch (e) {
      if (seq !== requestSeq) return;
      showText('정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
      console.error(e);
    }
  }

  input.addEventListener('input', () => {
    if (!input.value.trim()) { list.hidden = true; return; }
    render(search(input.value));
  });
})();
