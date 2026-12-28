import { nonempty, object, size, string, trimmed } from "superstruct";
import { createPatchStruct } from "./common.js";

// 게시글 생성 값 검사 (앞뒤 공백은 지우고 검사 → 공백만 있는 값은 400)
export const CreateArticle = object({
  title: size(trimmed(string()), 1, 200), // DDL title VARCHAR(200)과 같은 기준
  content: nonempty(trimmed(string())),
});

// 게시글 수정 값 검사 (보낸 필드만 같은 규칙으로, 빈 요청은 400)
export const PatchArticle = createPatchStruct("PatchArticle", CreateArticle);
