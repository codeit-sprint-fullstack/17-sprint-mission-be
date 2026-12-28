import prisma from "../config/prisma.js";

// 댓글 DB 조회·저장 (Prisma 호출은 이 파일에서만)
// - parent : 댓글이 달린 곳 ({ productId } 또는 { articleId })

// 댓글이 달린 곳에 맞는 테이블 선택 (product_comments 또는 article_comments)
const commentTable = (parent) =>
  parent.productId ? prisma.productComment : prisma.articleComment;

// 응답에 담을 필드
const COMMENT_SELECT = { id: true, content: true, createdAt: true };

// 커서 페이지네이션 목록 (최신순)
// - cursor : 마지막으로 받은 댓글 id → 그보다 작은 id(더 예전 댓글)부터 조회
// - id는 저장 순서대로 커지므로 id 내림차순 = 최신순 (인덱스 (product_id, id)와 같은 순서)
export function findList(parent, { cursor, take }) {
  return commentTable(parent).findMany({
    where: { ...parent, id: cursor ? { lt: cursor } : undefined },
    orderBy: { id: "desc" },
    take,
    select: COMMENT_SELECT,
  });
}

export function findById(parent, id) {
  return commentTable(parent).findUnique({
    where: { id, ...parent },
    select: COMMENT_SELECT,
  });
}

export function create(parent, data) {
  return commentTable(parent).create({
    data: { ...data, ...parent },
    select: COMMENT_SELECT,
  });
}

export function update(parent, id, data) {
  return commentTable(parent).update({
    where: { id, ...parent },
    data,
    select: COMMENT_SELECT,
  });
}

export function remove(parent, id) {
  return commentTable(parent).delete({ where: { id, ...parent } });
}
