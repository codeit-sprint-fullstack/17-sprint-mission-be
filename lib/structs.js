import * as s from "superstruct";
import { HttpError } from "./errors.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

//경로 파라미터 id(UUID) 검사
export function parseId(id, label) {
  if (typeof id !== "string" || !UUID_REGEX.test(id)) {
    throw new HttpError(400, `올바르지 않은 ${label} ID입니다.`);
  }
  return id;
}

//앞뒤 공백을 제거한 뒤 비어 있지 않은 문자열
const NonBlankString = s.size(s.trimmed(s.string()), 1, Infinity);

//쿼리스트링 "10" → 10 (0 이상의 정수 문자열만 변환)
const IntFromQuery = (min, max) =>
  s.coerce(s.size(s.integer(), min, max), s.pattern(s.string(), /^\d+$/), Number);

/* 상품 */
export const CreateProduct = s.object({
  name: NonBlankString,
  description: NonBlankString,
  price: s.min(s.integer(), 0),
  tags: s.array(s.string()),
});
export const PatchProduct = s.partial(CreateProduct);

/* 게시글 */
export const CreateArticle = s.object({
  title: NonBlankString,
  content: NonBlankString,
});
export const PatchArticle = s.partial(CreateArticle);

/* 댓글 */
export const CreateComment = s.object({
  content: NonBlankString,
});
export const PatchComment = CreateComment;

/* 목록 조회 쿼리 */
//offset 방식: ?offset=0&limit=10&orderBy=recent&keyword=
export const OffsetListQuery = s.type({
  offset: s.defaulted(IntFromQuery(0, Number.MAX_SAFE_INTEGER), 0),
  limit: s.defaulted(IntFromQuery(1, 100), 10),
  orderBy: s.defaulted(s.literal("recent"), "recent"),
  keyword: s.defaulted(s.size(s.trimmed(s.string()), 0, 100), ""),
});

//cursor 방식: ?cursor=<마지막 댓글 id>&limit=10
export const CursorListQuery = s.type({
  cursor: s.optional(s.pattern(s.string(), UUID_REGEX)),
  limit: s.defaulted(IntFromQuery(1, 100), 10),
});

//요청 데이터 검증 + 변환 (정의되지 않은 필드는 제거)
//실패하면 StructError → errorHandler에서 400 응답
export function validate(value, struct) {
  return s.mask(value ?? {}, struct);
}

//수정 요청: 바꿀 필드가 하나도 없으면 400
export function validatePatch(value, struct, message) {
  const data = validate(value, struct);
  if (Object.keys(data).length === 0) {
    throw new HttpError(400, message);
  }
  return data;
}
