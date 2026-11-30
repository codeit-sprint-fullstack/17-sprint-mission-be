import prisma from "../config/prisma.js";

// 댓글 DB 조회·저장 (Prisma 호출은 이 파일에서만)

// 응답에 담을 필드
const COMMENT_SELECT = { id: true, content: true, createdAt: true };

// 커서 페이지네이션 목록 (최신순)
// - parent : { productId } 또는 { articleId }
// - cursor : 마지막으로 받은 댓글 id → 그보다 작은 id(더 예전 댓글)부터 조회
// - id는 저장 순서대로 커지므로 id 내림차순 = 최신순 (인덱스 (product_id, id)와 같은 순서)
export function findList({ parent, cursor, take }) {
  return prisma.comment.findMany({
    where: { ...parent, id: cursor ? { lt: cursor } : undefined },
    orderBy: { id: "desc" },
    take,
    select: COMMENT_SELECT,
  });
}

export function findById(id) {
  return prisma.comment.findUnique({ where: { id }, select: COMMENT_SELECT });
}

export function create(data) {
  return prisma.comment.create({ data, select: COMMENT_SELECT });
}

export function update(id, data) {
  return prisma.comment.update({ where: { id }, data, select: COMMENT_SELECT });
}

export function remove(id) {
  return prisma.comment.delete({ where: { id } });
}
