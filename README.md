# 판다마켓 백엔드 API (Sprint Mission 6)

코드잇 풀스택 17기 스프린트 미션 6입니다.
미션 5에서 MongoDB로 만든 **상품 API**를 PostgreSQL(Prisma)로 다시 만들고, **자유게시판 게시글 API**와 **상품·게시글 댓글 API**를 추가했습니다.

## 실행 방법

Node.js 22.18 이상과 PostgreSQL이 필요합니다 (Prisma Client가 TypeScript 파일로 생성되어 Node의 타입 제거 기능을 사용).

```bash
npm install
cp .env.example .env
```

1. PostgreSQL에 `panda_market` DB를 만듭니다 (`CREATE DATABASE panda_market;`).
2. `.env`의 `DATABASE_URL`에 접속 주소를 넣습니다.
3. 아래 명령어로 테이블 생성, Prisma Client 생성, 예시 데이터 입력, 서버 실행 순서로 진행합니다. 첫 줄은 DataGrip에서 SQL 파일을 직접 실행하는 것과 같습니다.

```bash
npx prisma db execute --file sql/01_panda_market_ddl.sql
npm run generate
npm run seed
npm run dev
```

터미널에 `서버 실행 중: http://localhost:4000`이 나오면 접속합니다.

| 명령어             | 하는 일                                            |
| ------------------ | -------------------------------------------------- |
| `npm run dev`      | 개발 서버 실행 (파일을 저장하면 자동 재시작)       |
| `npm run start`    | 서버 실행 (배포용)                                 |
| `npm run seed`     | 예시 데이터 입력 (기존 데이터를 비우고 id를 1부터) |
| `npm run db:pull`  | DB 테이블 구조를 읽어서 `schema.prisma` 생성       |
| `npm run generate` | `schema.prisma` 기준으로 Prisma Client 생성        |

### 환경 변수

| 이름           | 설명                                                                     |
| -------------- | ------------------------------------------------------------------------ |
| `PORT`         | 서버 포트 (기본 3000, 배포 환경에서는 자동 지정)                         |
| `CORS_ORIGIN`  | 요청을 허용할 프론트엔드 주소 (여러 개는 쉼표로 구분, 공백 없이)         |
| `DATABASE_URL` | PostgreSQL 접속 주소 (`postgresql://사용자:비밀번호@호스트:포트/DB이름`) |

- `CORS_ORIGIN`, `DATABASE_URL`이 없으면 `환경 변수가 없습니다: …` 메시지와 함께 서버가 실행되지 않습니다. 설정을 빠뜨린 채 실행·배포되는 일이 없도록 일부러 바로 멈추게 했습니다.

## 기술 스택

- Node.js + Express 5
- PostgreSQL + Prisma 7 (`@prisma/adapter-pg`)
- superstruct (요청 값 검사)
- cors, dotenv

## 구현 기능

### 기본 요구사항

**중고마켓 (상품)**

- [x] MongoDB → PostgreSQL 변경 (기존 상품 API 5개를 새로 작성)
- [x] 외래키 제약과 `onDelete` 설정 (상품·게시글을 삭제하면 달린 댓글도 함께 삭제)
- [x] 시딩 코드 작성 (`npm run seed`)
- [x] 각 API의 에러 처리와 상태 코드 (200, 201, 204, 400, 404, 413, 415, 500)

**자유게시판 (게시글)**

- [x] Article 스키마 (`id`, `title`, `content`, `createdAt`, `updatedAt`)
- [x] 게시글 등록·상세 조회·수정(`PATCH`)·삭제 API
- [x] 게시글 목록 조회 API (`id`, `title`, `content`, `createdAt` 조회)
  - offset 방식 페이지네이션 (`page`, `pageSize`)
  - 최신순(`recent`) 정렬
  - `title`, `content`에 포함된 단어로 검색 (`keyword`)

**댓글**

- [x] 댓글 등록 API (`content` 입력, 중고마켓·자유게시판 API 따로)
- [x] 댓글 수정(`PATCH`)·삭제 API (중고마켓·자유게시판 API 따로)
- [x] 댓글 목록 조회 API (`id`, `content`, `createdAt` 조회)
  - cursor 방식 페이지네이션 (`cursor`, `limit`)
  - 중고마켓·자유게시판 API 따로

## 멘토님 피드백 반영 (미션 6)

미션 6 [백엔드 PR #23](https://github.com/codeit-sprint-fullstack/17-sprint-mission-be/pull/23)에서 멘토님께서 남겨 주신 리뷰를 반영했습니다.

| 피드백                                    | 반영 내용                                                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 수정할 값이 없는 `PATCH` 요청은 400으로   | `structs/common.js`의 `createPatchStruct`로 값이 1개 이상인지 검사 (상품·게시글 공통)                         |
| 상품 댓글과 게시글 댓글은 테이블을 나누기 | `comments` → `product_comments`, `article_comments`로 분리하고, 댓글 수정·삭제 주소도 상품·게시글 아래로 변경 |

## 멘토님 피드백 반영 (미션 5)

미션 5 [백엔드 PR #5](https://github.com/codeit-sprint-fullstack/17-sprint-mission-be/pull/5)와 [프론트엔드 PR #66](https://github.com/codeit-sprint-fullstack/17-sprint-mission-fe/pull/66)에서 멘토님께서 남겨 주신 리뷰 중 백엔드 내용을 반영했습니다.

| 피드백                                   | 반영 내용                                                                                                            |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 라우터를 controller·service·repository로 | 역할별로 나눔 (router 주소 연결 → controller 값 검사·응답 → service 비즈니스 로직 → repository DB 조회)              |
| CORS는 프론트엔드 주소만 허용            | `.env`의 `CORS_ORIGIN`에 적은 주소만 허용                                                                            |
| 핸들러 안의 함수를 밖으로                | `isPositiveInteger`는 `structs/common.js`의 쿼리 검사 규칙으로, 검색어 특수문자 처리는 `utils/prismaQuery.js`로 분리 |
| (PR #66) 가격은 프론트처럼 정수만        | `price`를 `integer()`로 검사 (DB도 `INTEGER` + `CHECK (price >= 0)`)                                                 |

## 데이터베이스 설계

테이블은 SQL로 먼저 설계했습니다 (`sql/01_panda_market_ddl.sql`). DB에 실행한 뒤 `prisma db pull`로 스키마를 만들고, 이름과 관계를 보정했습니다.

```
products (상품)                 articles (게시글)
├─ id          PK               ├─ id          PK
├─ name        VARCHAR(10)      ├─ title       VARCHAR(200)
├─ description VARCHAR(100)     ├─ content     TEXT
├─ price       INTEGER ≥ 0      ├─ created_at
├─ tags        VARCHAR(5)[]     └─ updated_at
├─ created_at                           │ 1
└─ updated_at                           │
        │ 1                             │
        │                               │
        │ N                             │ N
product_comments (상품 댓글)    article_comments (게시글 댓글)
├─ id          PK               ├─ id          PK
├─ content     TEXT             ├─ content     TEXT
├─ product_id  FK → products    ├─ article_id  FK → articles
├─ created_at                   ├─ created_at
└─ updated_at                   └─ updated_at
```

- **댓글은 테이블 둘:** 상품 댓글과 게시글 댓글을 나눠서 `product_id`, `article_id`를 필수(`NOT NULL`)로 두었습니다. 한 테이블일 때 필요했던 빈 외래키 칸과 "둘 중 하나만" `CHECK` 규칙이 없어지고, 부모가 없는 댓글은 DB가 저장하지 않습니다.
- **`ON DELETE CASCADE`:** 상품·게시글을 삭제하면 달린 댓글을 DB가 함께 삭제합니다. 서비스에서 댓글을 먼저 지우는 코드를 따로 두지 않아서, 빠뜨려서 생기는 남은 댓글이 없습니다.
- **인덱스:** 목록 정렬 순서(`created_at, id`)와 댓글 커서 조회 순서(`product_id, id`와 `article_id, id`)에 맞춰 만들었습니다.
- **스키마 이름:** DB는 `snake_case`, 코드는 `camelCase`로 쓰고 `@map`·`@@map`으로 연결했습니다. `updatedAt`은 `@updatedAt`으로 수정할 때마다 자동 입력됩니다.

## 폴더 구조

```
├─ config
│  └─ prisma.js             # Prisma Client (앱 전체에서 하나만 사용)
├─ controllers              # 요청 값 검사 → service 호출 → 상태 코드와 함께 응답
│  ├─ articleController.js
│  ├─ commentController.js
│  └─ productController.js
├─ exceptions
│  └─ NotFoundError.js      # 404 에러
├─ middlewares
│  └─ errorHandler.js       # 에러 종류별 상태 코드 + JSON 응답
├─ prisma
│  ├─ mock.js               # 시딩용 예시 데이터
│  ├─ schema.prisma         # db pull로 생성 후 보정한 스키마
│  └─ seed.js               # 시딩 (npm run seed)
├─ repositories             # Prisma 호출 (DB 조회·저장은 이곳에서만)
│  ├─ articleRepository.js
│  ├─ commentRepository.js
│  └─ productRepository.js
├─ routes                   # 주소 → controller 연결
│  ├─ articleRouter.js      # /articles, /articles/:articleId/comments/:commentId
│  └─ productRouter.js      # /products, /products/:productId/comments/:commentId
├─ services                 # 비즈니스 로직 (페이지·커서 계산, 없는 데이터 404)
│  ├─ articleService.js
│  ├─ commentService.js
│  └─ productService.js
├─ sql
│  └─ 01_panda_market_ddl.sql # 테이블 생성 SQL (스키마의 기준)
├─ structs
│  ├─ article.js            # 게시글 생성·수정 값 검사
│  ├─ comment.js            # 댓글 생성·수정 값 검사
│  ├─ common.js             # id, offset·cursor 목록 쿼리, 수정 값 검사 (공통)
│  └─ product.js            # 상품 생성·수정 값 검사
├─ utils
│  └─ prismaQuery.js        # 정렬 기준, 검색 조건 (공통)
├─ .env.example             # 환경 변수 예시
├─ app.js                   # 서버 실행, 미들웨어·라우터 연결
└─ prisma.config.ts         # Prisma 설정 (DB 주소, 시딩 명령)
```

## 구현하면서 신경 쓴 점

- **역할별 계층 분리:** 미션 5에서 라우터 한 파일에 있던 값 검사, DB 조회, 응답을 controller·service·repository로 나눴습니다. DB를 MongoDB에서 PostgreSQL로 바꾸는 일이 생겨도 repository만 바꾸면 되도록 했습니다.
- **SQL 먼저 설계:** 테이블, 외래키, `CHECK`, 인덱스를 SQL로 직접 작성하고 `db pull`로 스키마를 만들었습니다. 스키마와 실제 DB 차이가 없는지 `prisma migrate diff`로 확인했습니다.
- **커서 페이지네이션:** `id < cursor`로 조회하고 `limit + 1`개를 가져와서, 남는 1개가 있을 때만 `nextCursor`를 줍니다. 마지막 페이지에서 빈 목록을 한 번 더 요청하지 않고, 커서로 보낸 댓글이 그사이 삭제되어도 정상 동작합니다 (Prisma의 `cursor` 옵션은 커서 행이 없으면 동작하지 않아서 쓰지 않았습니다).
- **안전한 검색:** Prisma `contains`는 SQL `LIKE`로 바뀌어서 `%`, `_`가 "아무 글자"로 해석됩니다. 이 글자들을 일반 글자로 바꿔서 `%`로 검색해도 전체 목록이 나오지 않게 했습니다 (미션 5의 정규식 특수문자 처리와 같은 문제).
- **잘못된 요청은 4xx:** 사용자가 잘못 보낸 요청이 500으로 응답되지 않도록 했습니다. INTEGER 범위를 넘는 id·가격, `0x2`·`1e1` 같은 숫자 형식, 공백만 있는 글자는 값 검사에서 400으로 막고, 너무 큰 body는 413으로 응답합니다.
- **목록 순서 고정:** 시딩처럼 같은 시간에 만든 데이터가 있으면 페이지마다 순서가 바뀔 수 있어서, 최신순 정렬에 `id`를 두 번째 기준으로 넣었습니다.
- **시딩은 따로 실행:** 서버를 켤 때마다 개발 중 넣은 데이터가 지워지지 않도록 `npm run dev`와 시딩을 분리했습니다. 여러 번 실행해도 결과가 같습니다.

## API 명세

### 상품

| 메서드   | 주소                   | 하는 일        | 성공 응답                  |
| -------- | ---------------------- | -------------- | -------------------------- |
| `GET`    | `/products`            | 상품 목록 조회 | 200 `{ list, totalCount }` |
| `GET`    | `/products/:productId` | 상품 상세 조회 | 200 상품                   |
| `POST`   | `/products`            | 상품 생성      | 201 생성된 상품            |
| `PATCH`  | `/products/:productId` | 상품 수정      | 200 수정된 상품            |
| `DELETE` | `/products/:productId` | 상품 삭제      | 204 (본문 없음)            |

### 게시글

| 메서드   | 주소                   | 하는 일          | 성공 응답                  |
| -------- | ---------------------- | ---------------- | -------------------------- |
| `GET`    | `/articles`            | 게시글 목록 조회 | 200 `{ list, totalCount }` |
| `GET`    | `/articles/:articleId` | 게시글 상세 조회 | 200 게시글                 |
| `POST`   | `/articles`            | 게시글 생성      | 201 생성된 게시글          |
| `PATCH`  | `/articles/:articleId` | 게시글 수정      | 200 수정된 게시글          |
| `DELETE` | `/articles/:articleId` | 게시글 삭제      | 204 (본문 없음)            |

### 댓글

| 메서드   | 주소                                       | 하는 일               | 성공 응답                  |
| -------- | ------------------------------------------ | --------------------- | -------------------------- |
| `GET`    | `/products/:productId/comments`            | 상품 댓글 목록 조회   | 200 `{ list, nextCursor }` |
| `POST`   | `/products/:productId/comments`            | 상품 댓글 등록        | 201 등록된 댓글            |
| `PATCH`  | `/products/:productId/comments/:commentId` | 상품 댓글 수정        | 200 수정된 댓글            |
| `DELETE` | `/products/:productId/comments/:commentId` | 상품 댓글 삭제        | 204 (본문 없음)            |
| `GET`    | `/articles/:articleId/comments`            | 게시글 댓글 목록 조회 | 200 `{ list, nextCursor }` |
| `POST`   | `/articles/:articleId/comments`            | 게시글 댓글 등록      | 201 등록된 댓글            |
| `PATCH`  | `/articles/:articleId/comments/:commentId` | 게시글 댓글 수정      | 200 수정된 댓글            |
| `DELETE` | `/articles/:articleId/comments/:commentId` | 게시글 댓글 삭제      | 204 (본문 없음)            |

- 상품 댓글과 게시글 댓글은 번호가 따로 매겨져서, 수정·삭제 주소에 상품·게시글 번호도 함께 넣습니다.
- 다른 상품·게시글에 달린 댓글 번호를 보내면 404 에러를 응답합니다.

### 목록 조회 쿼리 (상품·게시글, offset 방식)

| 이름       | 기본값   | 설명                                                                    |
| ---------- | -------- | ----------------------------------------------------------------------- |
| `page`     | 1        | 페이지 번호 (1 이상의 정수)                                             |
| `pageSize` | 10       | 한 페이지에 보여 줄 개수 (1~50)                                         |
| `orderBy`  | `recent` | 정렬 기준 (최신순만 지원)                                               |
| `keyword`  | (없음)   | 상품은 이름·설명, 게시글은 제목·내용에 포함된 단어 (대소문자 구분 없음) |

요청 예시

```
GET /articles?page=1&pageSize=10&orderBy=recent&keyword=장소
```

응답 예시

```json
{
  "list": [
    {
      "id": 6,
      "title": "동네 직거래 장소 추천",
      "content": "역 앞 편의점이나 지구대 앞이 밝고 안전해서 좋아요.",
      "createdAt": "2026-11-29T12:06:32.406Z"
    }
  ],
  "totalCount": 1
}
```

### 댓글 목록 조회 쿼리 (cursor 방식)

| 이름     | 기본값 | 설명                                                 |
| -------- | ------ | ---------------------------------------------------- |
| `cursor` | (없음) | 이전 응답의 `nextCursor` (없으면 가장 최신 댓글부터) |
| `limit`  | 10     | 한 번에 가져올 개수 (1~50)                           |

요청 예시 (첫 요청 → 다음 요청)

```
GET /products/1/comments?limit=2
GET /products/1/comments?limit=2&cursor=2
```

응답 예시

```json
{
  "list": [
    {
      "id": 3,
      "content": "직거래 장소가 어디인가요?",
      "createdAt": "2026-11-29T12:06:32.410Z"
    },
    {
      "id": 2,
      "content": "네고 가능할까요?",
      "createdAt": "2026-11-29T12:06:32.410Z"
    }
  ],
  "nextCursor": 2
}
```

- `nextCursor`가 `null`이면 마지막 페이지입니다.

### 생성·수정 요청 값

| 대상   | 이름          | 규칙                       | 생성                  | 수정 |
| ------ | ------------- | -------------------------- | --------------------- | ---- |
| 상품   | `name`        | 1~10자 문자열              | 필수                  | 선택 |
| 상품   | `description` | 10~100자 문자열            | 필수                  | 선택 |
| 상품   | `price`       | 0 이상 정수                | 필수                  | 선택 |
| 상품   | `tags`        | 문자열 배열 (태그당 1~5자) | 선택 (없으면 빈 배열) | 선택 |
| 게시글 | `title`       | 1~200자 문자열             | 필수                  | 선택 |
| 게시글 | `content`     | 1자 이상 문자열            | 필수                  | 선택 |
| 댓글   | `content`     | 1자 이상 문자열            | 필수                  | 필수 |

- 글자 수는 앞뒤 공백을 지운 뒤 셉니다 (공백만 보내면 400).
- 수정은 보낸 필드만 바뀝니다. 바꿀 필드를 하나도 보내지 않으면 400 에러를 응답합니다.
- 위 표에 없는 필드를 보내면 400 에러를 응답합니다.

### 에러 응답

에러는 모두 `{ "message": "에러 내용" }` 형태의 JSON으로 응답합니다.

| 상태 코드 | 언제                                                                                            |
| --------- | ----------------------------------------------------------------------------------------------- |
| 400       | 요청 값 형식이 틀림, 수정할 값이 없음, 잘못된 id·쿼리 형식, 잘못된 JSON, DB에 저장할 수 없는 값 |
| 404       | 상품·게시글·댓글이 없음, 없는 주소                                                              |
| 413       | 요청 body가 너무 큼 (100kb 초과)                                                                |
| 415       | 지원하지 않는 문자 인코딩                                                                       |
| 500       | 그 밖의 서버 오류                                                                               |

## 이번 범위에 포함하지 않은 것

- 배포 (이번 미션은 로컬 PostgreSQL에서 실행)
- 회원가입·로그인, 좋아요, 이미지 업로드
- 태그 개수 제한 (프론트에도 개수 제한이 없어서 같은 기준 유지)
