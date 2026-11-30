import { nonempty, object, string, trimmed } from "superstruct";

// 댓글 생성 값 검사 (앞뒤 공백은 지우고 검사 → 공백만 있는 댓글은 400)
export const CreateComment = object({
  content: nonempty(trimmed(string())),
});

// 댓글 수정 값 검사 (수정할 수 있는 값이 content뿐이라 생성과 같은 규칙)
export const PatchComment = CreateComment;
