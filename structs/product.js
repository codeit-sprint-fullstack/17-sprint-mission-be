import {
  array,
  integer,
  object,
  optional,
  size,
  string,
  trimmed,
} from "superstruct";
import { createPatchStruct, MAX_INTEGER } from "./common.js";

// 상품 생성 값 검사 (프론트 유효성 검사 규칙과 동일, 앞뒤 공백은 지우고 검사)
export const CreateProduct = object({
  name: size(trimmed(string()), 1, 10),
  description: size(trimmed(string()), 10, 100),
  price: size(integer(), 0, MAX_INTEGER), // 0 이상의 정수 (DB INTEGER 범위 안)
  tags: optional(array(size(trimmed(string()), 1, 5))),
});

// 상품 수정 값 검사 (보낸 필드만 같은 규칙으로, 빈 요청은 400)
export const PatchProduct = createPatchStruct("PatchProduct", CreateProduct);
