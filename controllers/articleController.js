import { create } from "superstruct";
import * as articleService from "../services/articleService.js";
import { CreateArticle, PatchArticle } from "../structs/article.js";
import { Id, OffsetQuery } from "../structs/common.js";

// 게시글 요청·응답 처리 (값 검사 → service 호출 → 상태 코드와 함께 응답)
// - create : 형식이 틀리면 StructError → 400, 맞으면 숫자로 바뀐 값 반환

// 1. 게시글 목록 조회 (GET /articles)
export async function getArticleList(req, res) {
  const query = create(req.query, OffsetQuery);
  const result = await articleService.getArticleList(query);
  res.json(result);
}

// 2. 게시글 상세 조회 (GET /articles/{articleId})
export async function getArticle(req, res) {
  const articleId = create(req.params.articleId, Id);
  const article = await articleService.getArticle(articleId);
  res.json(article);
}

// 3. 게시글 생성 (POST /articles)
export async function createArticle(req, res) {
  const data = create(req.body, CreateArticle);
  const article = await articleService.createArticle(data);
  res.status(201).json(article);
}

// 4. 게시글 수정 (PATCH /articles/{articleId})
export async function updateArticle(req, res) {
  const articleId = create(req.params.articleId, Id);
  const data = create(req.body, PatchArticle);
  const article = await articleService.updateArticle(articleId, data);
  res.json(article);
}

// 5. 게시글 삭제 (DELETE /articles/{articleId})
export async function deleteArticle(req, res) {
  const articleId = create(req.params.articleId, Id);
  await articleService.deleteArticle(articleId);
  res.sendStatus(204);
}
