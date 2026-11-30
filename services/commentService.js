import NotFoundError from "../exceptions/NotFoundError.js";
import * as commentRepository from "../repositories/commentRepository.js";
import * as articleService from "./articleService.js";
import * as productService from "./productService.js";

// 댓글 비즈니스 로직 (커서 계산, 없는 상품·게시글·댓글 확인)

// 댓글이 없을 때 응답 메시지 (수정·삭제 공통)
const COMMENT_NOT_FOUND_MESSAGE = "댓글을 찾을 수 없습니다.";

// 커서 페이지네이션 공통 (상품 댓글·게시글 댓글)
// - limit보다 1개 더 조회해서, 남는 1개가 있으면 다음 페이지가 있다는 뜻
// - nextCursor : 이번 목록의 마지막 id (다음 요청의 cursor), 마지막 페이지면 null
async function getCommentList(parent, { cursor, limit }) {
  const comments = await commentRepository.findList({
    parent,
    cursor,
    take: limit + 1,
  });
  const hasNext = comments.length > limit;
  const list = hasNext ? comments.slice(0, limit) : comments;
  return { list, nextCursor: hasNext ? list.at(-1).id : null };
}

// 상품 댓글
export async function getProductCommentList(productId, query) {
  await productService.getProduct(productId); // 없는 상품이면 404
  return getCommentList({ productId }, query);
}

export async function createProductComment(productId, data) {
  await productService.getProduct(productId); // 없는 상품이면 404
  return commentRepository.create({ ...data, productId });
}

// 게시글 댓글
export async function getArticleCommentList(articleId, query) {
  await articleService.getArticle(articleId); // 없는 게시글이면 404
  return getCommentList({ articleId }, query);
}

export async function createArticleComment(articleId, data) {
  await articleService.getArticle(articleId); // 없는 게시글이면 404
  return commentRepository.create({ ...data, articleId });
}

// 댓글 수정·삭제 (상품·게시글 댓글 공통)
async function getComment(id) {
  const comment = await commentRepository.findById(id);
  if (!comment) {
    throw new NotFoundError(COMMENT_NOT_FOUND_MESSAGE);
  }
  return comment;
}

export async function updateComment(id, data) {
  await getComment(id); // 없으면 404
  return commentRepository.update(id, data);
}

export async function deleteComment(id) {
  await getComment(id); // 없으면 404
  await commentRepository.remove(id);
}
