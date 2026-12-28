import {
  coerce,
  defaulted,
  enums,
  integer,
  optional,
  partial,
  pattern,
  refine,
  size,
  string,
  type,
} from "superstruct";

// 여러 API에서 같이 쓰는 요청 값 검사 규칙
// - 주소의 id, 쿼리 값은 항상 문자열로 오므로 숫자로 바꾼 뒤 검사 (coerce)
// - 값이 없으면 기본값 사용 (defaulted)
// - type : 정해진 키 외의 쿼리가 와도 400으로 막지 않음

export const MAX_INTEGER = 2147483647; // PostgreSQL INTEGER 최대값 (넘으면 DB 오류 → 500)
const MAX_PAGE_SIZE = 50; // 한 번에 너무 많이 조회하지 않도록 제한

// 숫자로만 된 문자열 → 정수 ("abc", "1.5", "0x2", "1e1"은 바꾸지 않아서 400)
const IntegerString = coerce(integer(), pattern(string(), /^\d+$/), Number);

// 주소의 id (1 이상의 정수)
export const Id = size(IntegerString, 1, MAX_INTEGER);

// 오프셋 페이지네이션 목록 쿼리 (?page=1&pageSize=10&orderBy=recent&keyword=검색어)
export const OffsetQuery = type({
  page: defaulted(size(IntegerString, 1, MAX_INTEGER), 1),
  pageSize: defaulted(size(IntegerString, 1, MAX_PAGE_SIZE), 10),
  orderBy: defaulted(enums(["recent"]), "recent"),
  keyword: defaulted(string(), ""),
});

// 커서 페이지네이션 목록 쿼리 (?cursor=마지막으로 받은 id&limit=10)
export const CursorQuery = type({
  cursor: optional(Id),
  limit: defaulted(size(IntegerString, 1, MAX_PAGE_SIZE), 10),
});

// 수정(PATCH) 값 검사 만들기 (보낸 필드만 생성과 같은 규칙으로, 하나도 없으면 400)
export function createPatchStruct(name, struct) {
  return refine(
    partial(struct),
    name,
    (value) => Object.keys(value).length > 0 || "수정할 내용이 없습니다.",
  );
}
