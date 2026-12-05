import { StructError } from "superstruct";
import { HttpError } from "../lib/errors.js";

const MODEL_LABELS = {
  Product: "상품",
  Article: "게시글",
  Comment: "댓글",
};

//존재하지 않는 경로
export function notFoundHandler(req, res) {
  res.status(404).json({ message: "요청한 API를 찾을 수 없습니다." });
}

//모든 라우트의 에러를 한곳에서 처리 (Express 5는 async 에러도 자동 전달)
export function errorHandler(err, req, res, next) {
  //직접 던진 에러 (400, 404 등)
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }

  //요청 데이터 검증 실패
  if (err instanceof StructError) {
    const field = err.path.join(".");
    return res.status(400).json({
      message: field
        ? `요청 값이 올바르지 않습니다. (${field})`
        : "요청 값이 올바르지 않습니다.",
    });
  }

  //잘못된 JSON 본문
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON 형식이 올바르지 않습니다." });
  }

  //Prisma: 수정/삭제 대상이 없음
  if (err.code === "P2025") {
    const label = MODEL_LABELS[err.meta?.modelName];
    return res.status(404).json({
      message: label ? `${label}을 찾을 수 없습니다.` : "데이터를 찾을 수 없습니다.",
    });
  }

  console.error(err);
  return res.status(500).json({ message: "서버 오류가 발생했습니다." });
}
