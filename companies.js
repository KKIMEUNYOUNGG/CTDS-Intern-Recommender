// 기업명/ID 목록
const COMPANIES = [
 {
  "company_name": "㈜휴비츠",
  "company_id": "company/1450465"
 },
 {
  "company_name": "㈜엘지씨엔에스",
  "company_id": "company/1984401"
 },
 {
  "company_name": "㈜미디어로그",
  "company_id": "company/1399059"
 },
 {
  "company_name": "㈜ SIMPAC",
  "company_id": "company/1522899"
 },
 {
  "company_name": "㈜포스코",
  "company_id": "company/48818973"
 },
 {
  "company_name": "뷰웍스",
  "company_id": "company/1589099"
 },
 {
  "company_name": "HL Klemove",
  "company_id": "company/1691137"
 },
 {
  "company_name": "㈜모나미",
  "company_id": "company/1423432"
 },
 {
  "company_name": "㈜윈스테크넷",
  "company_id": "company/1890347"
 },
 {
  "company_name": "대원제약(주)",
  "company_id": "company/1479003"
 },
 {
  "company_name": "포스코플로우㈜",
  "company_id": "company/1958656"
 },
 {
  "company_name": "현대해상화재보험㈜",
  "company_id": "company/1909000"
 },
 {
  "company_name": "㈜원익QnC",
  "company_id": "company/1375826"
 },
 {
  "company_name": "TKG태광(주)",
  "company_id": "company/1427476"
 },
 {
  "company_name": "㈜경보제약",
  "company_id": "company/1942890"
 },
 {
  "company_name": "케이투코리아㈜",
  "company_id": "company/1907496"
 },
 {
  "company_name": "능원금속공업㈜",
  "company_id": "company/1919579"
 },
 {
  "company_name": "한국렌탈㈜",
  "company_id": "company/1598343"
 },
 {
  "company_name": "삼성디스플레이",
  "company_id": "company/1890951"
 },
 {
  "company_name": "삼성증권",
  "company_id": "company/1636977"
 },
 {
  "company_name": "삼성전자㈜",
  "company_id": "company/1696583"
 },
 {
  "company_name": "삼성전기",
  "company_id": "company/1560793"
 },
 {
  "company_name": "㈜에스원",
  "company_id": "company/1892636"
 },
 {
  "company_name": "삼성에스디에스",
  "company_id": "company/1496537"
 },
 {
  "company_name": "㈜제일기획",
  "company_id": "company/1564772"
 },
 {
  "company_name": "한국산업은행",
  "company_id": "company/1496362"
 },
 {
  "company_name": "삼성바이오에피스",
  "company_id": "company/1834305"
 },
 {
  "company_name": "삼성카드",
  "company_id": "company/1979858"
 },
 {
  "company_name": "지이헬스케어코리아㈜",
  "company_id": "company/1459131"
 },
 {
  "company_name": "(주)에이치제이중공업",
  "company_id": "company/1469804"
 },
 {
  "company_name": "㈜아이디스",
  "company_id": "company/1810241"
 },
 {
  "company_name": "엔아이티서비스㈜",
  "company_id": "company/1737097"
 },
 {
  "company_name": "로젠",
  "company_id": "company/49772181"
 },
 {
  "company_name": "㈜유영제약",
  "company_id": "company/1683359"
 },
 {
  "company_name": "메가스터디교육㈜",
  "company_id": "company/16154114"
 },
 {
  "company_name": "현대위아㈜",
  "company_id": "company/1791771"
 },
 {
  "company_name": "한국타이어앤테크놀로지(주)",
  "company_id": "company/1747282"
 },
 {
  "company_name": "㈜케이아이엔엑스",
  "company_id": "company/1467678"
 },
 {
  "company_name": "슈어소프트테크㈜",
  "company_id": "company/1793161"
 },
 {
  "company_name": "서강대학교",
  "company_id": "company/16153875"
 },
 {
  "company_name": "희성촉매㈜",
  "company_id": "company/1342982"
 },
 {
  "company_name": "제이비㈜",
  "company_id": "company/1988732"
 },
 {
  "company_name": "솔탑",
  "company_id": "company/45212325"
 },
 {
  "company_name": "㈜웹젠",
  "company_id": "company/1798146"
 },
 {
  "company_name": "㈜안랩",
  "company_id": "company/1649290"
 },
 {
  "company_name": "동광제약",
  "company_id": "company/42946037"
 },
 {
  "company_name": "LT메탈",
  "company_id": "company/1956726"
 },
 {
  "company_name": "㈜KT DS",
  "company_id": "company/1399505"
 },
 {
  "company_name": "이지케어텍㈜",
  "company_id": "company/1805052"
 },
 {
  "company_name": "㈜아이센스",
  "company_id": "company/1766917"
 },
 {
  "company_name": "㈜와치텍",
  "company_id": "company/16154619"
 },
 {
  "company_name": "대한유화㈜",
  "company_id": "company/1735751"
 },
 {
  "company_name": "애경케미칼㈜",
  "company_id": "company/1392913"
 },
 {
  "company_name": "명인제약㈜",
  "company_id": "company/1712420"
 },
 {
  "company_name": "교원그룹",
  "company_id": "company/1329474"
 },
 {
  "company_name": "대한제분㈜",
  "company_id": "company/1658756"
 },
 {
  "company_name": "펜타시스템테크놀러지㈜",
  "company_id": "company/1398657"
 },
 {
  "company_name": "KB캐피탈㈜",
  "company_id": "company/1783853"
 },
 {
  "company_name": "한국콜마㈜",
  "company_id": "company/1888945"
 },
 {
  "company_name": "레몬헬스케어",
  "company_id": "company/42418177"
 },
 {
  "company_name": "한국전자기술연구원",
  "company_id": "company/1453423"
 },
 {
  "company_name": "㈜한국카본",
  "company_id": "company/1893427"
 },
 {
  "company_name": "교촌에프앤비㈜",
  "company_id": "company/1572368"
 },
 {
  "company_name": "㈜셀트리온제약",
  "company_id": "company/16154202"
 },
 {
  "company_name": "㈜비즈테크아이",
  "company_id": "company/1979146"
 },
 {
  "company_name": "캐논쎄미콘덕터엔지니어링코리아㈜",
  "company_id": "company/1595036"
 },
 {
  "company_name": "SFA반도체㈜",
  "company_id": "company/1920423"
 },
 {
  "company_name": "쿠도커뮤니케이션㈜",
  "company_id": "company/16153929"
 },
 {
  "company_name": "제주신화월드㈜",
  "company_id": "company/42960697"
 },
 {
  "company_name": "㈜고영테크놀러지",
  "company_id": "company/1774734"
 },
 {
  "company_name": "비테스코테크놀로지스코리아(유)",
  "company_id": "company/1925784"
 },
 {
  "company_name": "㈜한국무역정보통신",
  "company_id": "company/1693287"
 },
 {
  "company_name": "세방그룹",
  "company_id": "company/1930804"
 },
 {
  "company_name": "아이크래프트㈜",
  "company_id": "company/1953162"
 },
 {
  "company_name": "삼성메디슨㈜",
  "company_id": "company/1976230"
 },
 {
  "company_name": "㈜와이즈버즈",
  "company_id": "company/46165662"
 },
 {
  "company_name": "앰코테크놀로지코리아㈜",
  "company_id": "company/16154198"
 },
 {
  "company_name": "이스타항공㈜",
  "company_id": "company/1756391"
 },
 {
  "company_name": "㈜네오플",
  "company_id": "company/1713050"
 },
 {
  "company_name": "㈜웨이버스",
  "company_id": "company/44839377"
 },
 {
  "company_name": "KCC정보통신",
  "company_id": "company/1833639"
 },
 {
  "company_name": "동화일렉트로라이트",
  "company_id": "company/1944712"
 },
 {
  "company_name": "현대파텍스(주)",
  "company_id": "company/1428115"
 },
 {
  "company_name": "노아에이티에스㈜",
  "company_id": "company/16151762"
 },
 {
  "company_name": "한덕화학㈜",
  "company_id": "company/1511500"
 }
];
