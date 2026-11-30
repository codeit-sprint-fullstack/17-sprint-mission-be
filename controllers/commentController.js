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

// 3. 게시글 댓글 목록 조회 (GET /articles/{articleId}/comments)
export async function getArticleCommentList(req, res) {
  const articleId = create(req.params.articleId, Id);
  const query = create(req.query, CursorQuery);
  const result = await commentService.getArticleCommentList(articleId, query);
  res.json(result);
}

// 4. 게시글 댓글 등록 (POST /articles/{articleId}/comments)
export async function createArticleComment(req, res) {
  const articleId = create(req.params.articleId, Id);
  const data = create(req.body, CreateComment);
  const comment = await commentService.createArticleComment(articleId, data);
  res.status(201).json(comment);
}

// 5. 댓글 수정 (PATCH /comments/{commentId})
export async function updateComment(req, res) {
  const commentId = create(req.params.commentId, Id);
  const data = create(req.body, PatchComment);
  const comment = await commentService.updateComment(commentId, data);
  res.json(comment);
}

// 6. 댓글 삭제 (DELETE /comments/{commentId})
export async function deleteComment(req, res) {
  const commentId = create(req.params.commentId, Id);
  await commentService.deleteComment(commentId);
  res.sendStatus(204);
}
