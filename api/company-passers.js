const { runWorkflow } = require("./_dify");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST만 지원합니다." });
  const key = process.env.DIFY_KEY_COMPANY;
  if (!key) return res.status(500).json({ error: "서버에 기업 검색 앱 키(DIFY_KEY_COMPANY)가 설정되지 않았습니다." });
  const body = req.body || {};
  const companyId = String(body.company_id || "").trim();
  if (!/^company\/\d{5,12}$/.test(companyId)) return res.status(400).json({ error: "기업 ID 형식이 아닙니다." });
  const companyName = String(body.company_name || "").trim().slice(0, 100);
  try {
    const out = await runWorkflow(key, { company_id: companyId, company_name: companyName });
    // 합격자 자료가 없으면 다른 종료 노드로 끝나서 markdown이 오지 않는다.
    res.status(200).json({ markdown: out.markdown || "" });
  } catch (error) {
    res.status(502).json({ error: error.message });
  }
};
