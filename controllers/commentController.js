import { create } from "superstruct";
import * as commentService from "../services/commentService.js";
import { CreateComment, PatchComment } from "../structs/comment.js";
import { CursorQuery, Id } from "../structs/common.js";

// 댓글 요청·응답 처리 (값 검사 → service 호출 → 상태 코드와 함께 응답)
// - create : 형식이 틀리면 StructError → 400, 맞으면 숫자로 바뀐 값 반환

// 1. 상품 댓글 목록 조회 (GET /products/{productId}/comments)
export async function getProductCommentList(req, res) {
  const productId = create(req.params.productId, Id);
  const query = create(req.query, CursorQuery);
  const result = await commentService.getProductCommentList(productId, query);
  res.json(result);
}

// 2. 상품 댓글 등록 (POST /products/{productId}/comments)
export async function createProductComment(req, res) {
  const productId = create(req.params.productId, Id);
  const data = create(req.body, CreateComment);
  const comment = await commentService.createProductComment(productId, data);
  res.status(201).json(comment);
}

// 3. 상품 댓글 수정 (PATCH /products/{productId}/comments/{commentId})
export async function updateProductComment(req, res) {
  const productId = create(req.params.productId, Id);
  const commentId = create(req.params.commentId, Id);
  const data = create(req.body, PatchComment);
  const comment = await commentService.updateProductComment(
    productId,
    commentId,
    data,
  );
  res.json(comment);
}

// 4. 상품 댓글 삭제 (DELETE /products/{productId}/comments/{commentId})
export async function deleteProductComment(req, res) {
  const productId = create(req.params.productId, Id);
  const commentId = create(req.params.commentId, Id);
  await commentService.deleteProductComment(productId, commentId);
  res.sendStatus(204);
}

// 5. 게시글 댓글 목록 조회 (GET /articles/{articleId}/comments)
export async function getArticleCommentList(req, res) {
  const articleId = create(req.params.articleId, Id);
  const query = create(req.query, CursorQuery);
  const result = await commentService.getArticleCommentList(articleId, query);
  res.json(result);
}

// 6. 게시글 댓글 등록 (POST /articles/{articleId}/comments)
export async function createArticleComment(req, res) {
  const articleId = create(req.params.articleId, Id);
  const data = create(req.body, CreateComment);
  const comment = await commentService.createArticleComment(articleId, data);
  res.status(201).json(comment);
}

// 7. 게시글 댓글 수정 (PATCH /articles/{articleId}/comments/{commentId})
export async function updateArticleComment(req, res) {
  const articleId = create(req.params.articleId, Id);
  const commentId = create(req.params.commentId, Id);
  const data = create(req.body, PatchComment);
  const comment = await commentService.updateArticleComment(
    articleId,
    commentId,
    data,
  );
  res.json(comment);
}

// 8. 게시글 댓글 삭제 (DELETE /articles/{articleId}/comments/{commentId})
export async function deleteArticleComment(req, res) {
  const articleId = create(req.params.articleId, Id);
  const commentId = create(req.params.commentId, Id);
  await commentService.deleteArticleComment(articleId, commentId);
  res.sendStatus(204);
}
