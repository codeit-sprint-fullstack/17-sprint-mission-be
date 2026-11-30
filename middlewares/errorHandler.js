import { StructError } from "superstruct";
import { Prisma } from "../generated/prisma/client.ts";
import NotFoundError from "../exceptions/NotFoundError.js";

// Prisma 에러 중 400으로 응답할 코드 (검사를 통과했지만 DB가 받지 못하는 값)
// - P2000 : 칸 길이 초과, P2020 : 숫자 범위 초과, P2039 : 글자에 NUL(\0) 문자 포함
const PRISMA_BAD_REQUEST_CODES = ["P2000", "P2020", "P2039"];

// Prisma 에러 중 404로 응답할 코드
// - P2025 : 수정·삭제할 대상이 없음 (확인 직후 다른 요청이 먼저 삭제한 경우)
// - P2003 : 참조할 상품·게시글이 없음 (댓글 등록 직전에 삭제된 경우)
const PRISMA_NOT_FOUND_CODES = ["P2025", "P2003"];

// 에러 종류 → 상태 코드 + JSON 응답 (인자 4개여야 에러 처리용으로 인식)
function errorHandler(error, req, res, next) {
  // 400: 형식 검사 실패
  if (error instanceof StructError) {
    return res.status(400).json({ message: error.message });
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    PRISMA_BAD_REQUEST_CODES.includes(error.code)
  ) {
    return res.status(400).json({ message: "처리할 수 없는 값이 있습니다." });
  }

  // 4xx: 요청 body 읽기 실패 (express.json이 정한 상태 코드 그대로)
  // - 깨진 JSON 400, 너무 큰 body 413, 지원하지 않는 charset 415
  if (error.expose && error.status) {
    return res.status(error.status).json({ message: error.message });
  }

  // 404: 없는 상품 · 게시글 · 댓글 · 주소
  if (error instanceof NotFoundError) {
    return res.status(404).json({ message: error.message });
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    PRISMA_NOT_FOUND_CODES.includes(error.code)
  ) {
    return res
      .status(404)
      .json({ message: "요청한 데이터를 찾을 수 없습니다." });
  }

  // 500: 그 밖의 서버 오류 (원인은 서버 로그로 확인)
  console.error(error);
  return res.status(500).json({ message: "서버 오류가 발생했습니다." });
}

export default errorHandler;
