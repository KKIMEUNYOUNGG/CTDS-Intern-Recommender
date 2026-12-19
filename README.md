# PICK ME 사이트
https://job-recommender-ten.vercel.app/

나와 스펙이 비슷한 합격자가 있는 공고부터 추천하는 서비스의 웹 화면입니다.
직무와 스펙을 한 번 입력하면 모집 중인 공고 5건이 카드로 나오고, 카드의 **합격자 정보 보기** 버튼을 누르면 같은 스펙으로 합격자 스펙·자소서·전문가 총평·첨삭을 볼 수 있습니다.

```
브라우저(index.html) ─POST→ /api/recommend ─→ Dify 추천 앱 ─→ 공고 카드 5건(JSON)
                    └POST→ /api/passers ─→ Dify 합격자 앱 ─→ 합격자 정보(JSON) ─→ passers.js가 화면으로 그림
                    └POST→ /api/company-passers ─→ Dify 기업별 합격자 앱 ─→ 원하는 기업 검색 ─→ 합격자 정보(JSON) ─→ company-search.js가 화면으로 그림
```

API 키는 서버 함수(`api/`)에만 있고 브라우저로 내려가지 않습니다.

## 폴더 구성
| 폴더 | 설명 |
|---|---|
| `Dify` | dify 워크플로우 파일 모음 (.ifpkg) | 
| `RAG` | 지식 데이터 모음 (.md, .txt) | 
| `api` | 웹 배포시 사용하는 api 모음 | 
| `assets` | 프로젝트 파이프라인 사진 | 
| `그 외` | Vercel 구현을 위한 코드 | 

| 파일 | 역할 | 담당 |
|---|---|---|
| `Dify/PICK ME 채점.ifpkg` | 가상 지원자에 추천 공고 AI 평가 | 은영 |
| `Dify/PICK ME 추천 (사이트 API용).ifpkg` | 사용자 입력을 바탕으로 채용공고 추천 | 은영 | 
| `Dify/기업별 합격자 상세 출력.ifpkg` | 원하는 기업의 합격자 스펙, 자소서, AI 첨삭 추천, 전문가 첨삭 출력 | 서현 |
| `Dify/잡코리아 채용·기업 지식 일일 갱신.ifpkg` | 매일 오전8시 채용공고 자동 수집 및 갱신 | 은영 |
| `Dify/잡코리아 합격자 상세.ifpkg` | 추천된 공고의 합격자 스펙, 자소서, AI 첨삭 추천, 전문가 첨삭 출력 | 서현 |


| 파일 | 역할 | 담당 |
|---|---|---|
| `RAG/기업정보/daily_companies.md` | 기업 정보 데이터 | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-09-a.md` | 9월 채용 공고 데이터1 | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-09-b.md` | 9월 채용 공고 데이터2 | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-10-a.md` | 10월 채용 공고 데이터1 | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-10-b.md` | 10월 채용 공고 데이터2 | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-11-a.md` | 11월 채용 공고 데이터1 | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-11-b.md` | 11월 채용 공고 데이터2 | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-12-a.md` | 12월 채용 공고 데이터1 | 은영 |
| `RAG/채용공고_현재/daily_jobs.md` | 현재 지원 가능한 채용 공고 데이터 | 은영 |
| `RAG/합격자_문항답변/합격자_문항답변_지식__03_passed_qa.txt` | 합격자 자소서 문제와 답변 모음 데이터 | 서현 |
| `RAG/합격자_스펙/합격자_스펙_지식__01_passed_spec.txt` | 합격자 스펙 모음 데이터 | 서현 |
| `RAG/합격자_첨삭/합격자_첨삭_지식__04_passed_feedback.txt` | 전문가 합격자소서 첨삭 내용 (아쉬운 점, 좋은 점) 모음 데이터 | 서현 |
| `RAG/합격자_총평/합격자_총평_지식__02_passed_review.txt` | 전문가 총평, 별점 모음 데이터 | 서현 |

- 마감된 공고는 마감일 기준 반달 단위로 나눠 저장합니다. 1~15일은 `a`, 16일~말일은 `b`입니다.
- 채용공고와 기업정보 문서는 일일 갱신 앱이 매일 바꾸므로 이 폴더의 파일은 2026-12-19 기준입니다.
- Dify 지식에서 문서의 사용 스위치가 꺼져 있으면 검색 결과가 0건이 되어 합격자 정보가 나오지 않습니다. 문서를 올린 뒤 사용 상태인지 꼭 확인합니다.

| 파일 | 역할 | 담당 |
|---|---|---|
| `api/company-passers.js` | 기업별 합격자 검색 호출 코드 | 은영 | 
| `api/passers.js` | 합격자 앱 호출 (공고번호는 숫자만 허용) | 은영 |
| `api/recommend.js` | 추천 앱 호출 (입력 검증, 결과 JSON 반환) | 은영 |

| 파일 | 역할 | 담당 |
|---|---|---|
| `assets/pipeline.png` | 프로젝트 파이프라인 그림 | 공용 |

| 파일 | 역할 | 담당 |
|---|---|---|
| `companies.js` | 기업명, ID 목록 | 공용 |
| `company-search.css` | 기업별 합격자 정보 검색, 패널 스타일 (`.ps-*`) | 서현 |
| `company-search.js` | 기업별 합격자 정보 검색, 패널: JSON을 화면으로 그림 | 서현 |
| `index.html` | 입력 폼, 추천 카드, 설명 섹션 | 은영 |
| `passers.css` | 합격자 정보 패널 스타일 (`.ps-*`) | 서현 |
| `passers.js` | 합격자 정보 패널: JSON을 화면으로 그림 | 서현 |
| `vercel.json` | 서버 함수 실행 시간(60초) 설정 | 공용 |

저장소 맨 위에 위 파일과 폴더가 모두 있어야 합니다. `api/`가 없으면 추천 버튼이 동작하지 않고, `assets/`가 없으면 그림이 깨져 보입니다.

## 배포 (Vercel)
1. 이 폴더의 내용을 GitHub 저장소 맨 위에 올립니다. 폴더째가 아니라 안의 파일을 올립니다.
2. Vercel 프로젝트의 Settings → Environment Variables에 아래 값을 넣습니다.

| 이름 | 값 |
|---|---|
| `DIFY_KEY_RECOMMEND` | "PICK ME 추천 (사이트 API용)" 앱의 API 키 |
| `DIFY_KEY_PASSERS` | 합격자 상세 앱의 API 키 |
| `DIFY_API_BASE` | (선택) 기본값 `https://api.dify.ai/v1` |

3. 환경변수를 넣거나 바꾼 뒤에는 Redeploy 해야 반영됩니다.

## 화면만 미리 보기 (Dify 없이)
```
python3 -m http.server 8000
```
브라우저에서 `http://localhost:8000/index.html?mock=1`을 엽니다. `sample/`의 예시 데이터로 입력부터 합격자 정보까지 확인할 수 있습니다.
`sample/passers.json`의 `similar_points`는 화면 확인용으로 채운 예시입니다.

## API 형식
- `POST /api/recommend`
  - 요청: `desired_role`(필수), `employment_type`, `location`, `data_mode`, `university`, `major`, `gpa`, `gpa_scale`, `language_type`, `language_score`, `cert_count`, `award_count`, `activity_count` 등
  - 응답: `{ mode, checked_at, warnings, jobs: [ { index, job_id, title, company_name, d_day, passer_note, ... } ] }`. 후보가 없으면 `{ jobs: [], message }`
- `POST /api/passers`
  - 요청: `recruitment_id`(공고번호) + 위와 같은 스펙 항목
  - 응답: `{ data, markdown }`. `data`는 합격자 목록과 자소서 JSON, `markdown`은 합격자 자료가 없을 때의 안내 문구

----------



# PICK ME
나와 스펙이 비슷한 합격자가 있는 공고부터 추천하는 서비스입니다.
직무와 스펙을 한 번 입력하면 공고 5건이 카드로 나오고, 카드의 **합격자 정보 보기** 버튼을 누르면 합격자 스펙·자소서·전문가 총평·첨삭을 볼 수 있습니다.
가고 싶은 기업이 정해져 있다면 **기업 검색**에서 기업별 합격자 정보를 바로 볼 수 있습니다.

**사이트:** https://job-recommender-c4dohi3st-keys-projects-fa24eb97.vercel.app
```
브라우저(index.html) ─POST→ /api/recommend        ─→ Dify 추천 앱          ─→ 공고 카드 5건(JSON)
                    ├POST→ /api/passers          ─→ Dify 합격자 앱        ─→ 합격자 정보(JSON) ─→ passers.js가 화면으로 그림
                    └POST→ /api/company-passers  ─→ Dify 기업별 합격자 앱 ─→ 합격자 정보       ─→ company-search.js가 화면으로 그림
```
API 키는 서버 함수(`api/`)에만 있고 브라우저로 내려가지 않습니다.

## 폴더 구성
| 폴더 | 설명 |
|---|---|
| `Dify/` | Dify 워크플로 파일 모음 (.ifpkg) |
| `RAG/` | Dify 지식 데이터 모음 (.md, .txt). 폴더 이름이 Dify 지식 이름과 같음 |
| `api/` | Vercel 서버 함수 (Dify 호출) |
| `assets/` | 프로젝트 파이프라인 그림 |
| 맨 위 파일 | 웹 화면 코드와 Vercel 설정 |

### Dify
| 파일 | 역할 | 담당 |
|---|---|---|
| `Dify/PICK ME 채점.ifpkg` | 가상 지원자에게 추천된 공고 5건을 채점 지침(10점 만점)으로 AI 평가 | 은영 |
| `Dify/PICK ME 추천 (사이트 API용).ifpkg` | 사용자 입력을 바탕으로 채용공고 추천 | 은영 |
| `Dify/기업별 합격자 상세 출력.ifpkg` | 원하는 기업의 합격자 스펙, 자소서, 전문가 첨삭, AI 수정 예시 출력 | 서현 |
| `Dify/잡코리아 채용·기업 지식 일일 갱신.ifpkg` | 매일 오전 8시 채용공고 자동 수집 및 지식 갱신 | 은영 |
| `Dify/잡코리아 합격자 상세.ifpkg` | 추천된 공고의 합격자 스펙, 자소서, 전문가 첨삭, AI 수정 예시 출력 | 서현 |

- Dify 스튜디오의 앱 가져오기로 불러옵니다.
- 일일 갱신 앱은 가져온 뒤 Dify 환경변수 `KB_API_KEY`(지식 API 키)를 직접 입력해야 합니다. 내보낸 파일에는 키 값이 들어 있지 않습니다.
  
### RAG
| 파일 | 역할 | 담당 |
|---|---|---|
| `RAG/기업정보/daily_companies.md` | 기업 정보 데이터 | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-09-a.md` | 마감된 채용공고 데이터 (마감일 9월 1~15일) | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-09-b.md` | 마감된 채용공고 데이터 (마감일 9월 16~30일) | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-10-a.md` | 마감된 채용공고 데이터 (마감일 10월 1~15일) | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-10-b.md` | 마감된 채용공고 데이터 (마감일 10월 16~31일) | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-11-a.md` | 마감된 채용공고 데이터 (마감일 11월 1~15일) | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-11-b.md` | 마감된 채용공고 데이터 (마감일 11월 16~30일) | 은영 |
| `RAG/채용공고_보관/archive_jobs_2026-12-a.md` | 마감된 채용공고 데이터 (마감일 12월 1~15일) | 은영 |
| `RAG/채용공고_현재/daily_jobs.md` | 현재 지원 가능한(마감 전) 채용공고 데이터 | 은영 |
| `RAG/합격자_문항답변/합격자_문항답변_지식__03_passed_qa.txt` | 합격자 자소서 문항과 답변 데이터 | 서현 |
| `RAG/합격자_스펙/합격자_스펙_지식__01_passed_spec.txt` | 합격자 스펙 데이터 | 서현 |
| `RAG/합격자_첨삭/합격자_첨삭_지식__04_passed_feedback.txt` | 전문가 자소서 첨삭(좋은 점, 아쉬운 점) 데이터 | 서현 |
| `RAG/합격자_총평/합격자_총평_지식__02_passed_review.txt` | 전문가 총평, 별점 데이터 | 서현 |

- 마감된 공고는 마감일 기준 반달 단위로 나눠 저장합니다. 1~15일은 `a`, 16일~말일은 `b`입니다.
- 채용공고와 기업정보 문서는 일일 갱신 앱이 매일 바꾸므로 이 폴더의 파일은 2026-12-19 기준 스냅샷입니다.
- Dify 지식에서 문서의 사용 스위치가 꺼져 있으면 검색 결과가 0건이 되어 합격자 정보가 나오지 않습니다. 문서를 올린 뒤 사용 상태인지 꼭 확인합니다.
  
### api
| 파일 | 역할 | 담당 |
|---|---|---|
| `api/_dify.js` | 세 함수가 같이 쓰는 Dify 호출 코드 | 은영 |
| `api/company-passers.js` | 기업별 합격자 앱 호출 | 은영 |
| `api/passers.js` | 합격자 앱 호출 (공고번호는 숫자만 허용) | 은영 |
| `api/recommend.js` | 추천 앱 호출 (입력 검증, 결과 JSON 반환) | 은영 |

### assets
| 파일 | 역할 | 담당 |
|---|---|---|
| `assets/pipeline.png` | 프로젝트 파이프라인 그림 | 공용 |

### 맨 위 파일 (웹 화면, Vercel 설정)
| 파일 | 역할 | 담당 |
|---|---|---|
| `companies.js` | 기업명, ID 목록 | 공용 |
| `company-search.css` | 기업별 합격자 정보 검색, 패널 스타일 (`.ps-*`) | 서현 |
| `company-search.js` | 기업별 합격자 정보 검색, 패널: JSON을 화면으로 그림 | 서현 |
| `index.html` | 입력 폼, 추천 카드, 설명 섹션 | 은영 |
| `passers.css` | 합격자 정보 패널 스타일 (`.ps-*`) | 서현 |
| `passers.js` | 합격자 정보 패널: JSON을 화면으로 그림 | 서현 |
| `vercel.json` | 서버 함수 실행 시간(60초) 설정 | 공용 |

`api/`, `assets/`와 맨 위 파일은 저장소 맨 위에 있어야 합니다. `api/`가 없으면 추천 버튼이 동작하지 않고, `assets/`가 없으면 그림이 깨져 보입니다.

## 배포 (Vercel)
1. GitHub 저장소를 Vercel 프로젝트에 연결합니다. Root Directory는 비워 둡니다.
2. Vercel 프로젝트의 Settings → Environment Variables에 아래 값을 넣습니다. Production과 Preview에 모두 체크합니다.
   
| 이름 | 값 |
|---|---|
| `DIFY_KEY_RECOMMEND` | "PICK ME 추천 (사이트 API용)" 앱의 API 키 |
| `DIFY_KEY_PASSERS` | "잡코리아 합격자 상세" 앱의 API 키 |
| `DIFY_KEY_COMPANY` | "기업별 합격자 상세 출력" 앱의 API 키 |
| `DIFY_API_BASE` | (선택) 기본값 `https://api.dify.ai/v1` |

3. 환경변수를 넣거나 바꾼 뒤에는 Redeploy 해야 반영됩니다.
4. main 브랜치는 실제 사이트로, 그 외 브랜치(test 등)는 Preview 주소로 배포됩니다.

## API 형식
- `POST /api/recommend`
  - 요청: `desired_role`(필수), `employment_type`, `location`, `data_mode`, `university`, `major`, `gpa`, `gpa_scale`, `language_type`, `language_score`, `cert_count`, `award_count`, `activity_count` 등
  - 응답: `{ mode, checked_at, warnings, jobs: [ { index, job_id, title, company_name, d_day, passer_note, ... } ] }`. 후보가 없으면 `{ jobs: [], message }`
- `POST /api/passers`
  - 요청: `recruitment_id`(공고번호) + 위와 같은 스펙 항목
  - 응답: `{ data, markdown }`. `data`는 합격자 목록과 자소서 JSON, `markdown`은 합격자 자료가 없을 때의 안내 문구
- `POST /api/company-passers`
  - 요청: `company_id`(예: `company/1696583`), `company_name`
  - 응답: `{ markdown }`. 합격자 자료가 없으면 빈 문자열
  - 
## 한계
- 공고 상세요강이 이미지라 모집분야와 담당업무를 수집하지 못합니다. 화면에는 "미확인"으로 표시됩니다.
- 합격자 자료는 이미 채용이 끝난 공고에 주로 있어서, 현재 지원 가능한 공고는 합격자 정보가 없는 경우가 많습니다.
- 추천은 20~40초쯤 걸릴 수 있습니다. 서버 함수는 60초 안에 끝나야 합니다.
- 합격자 자료에는 가상 데이터가 포함되며, 화면에서 실제와 구분해 표시합니다.
