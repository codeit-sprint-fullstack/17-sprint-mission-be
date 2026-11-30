import NotFoundError from "../exceptions/NotFoundError.js";
import * as articleRepository from "../repositories/articleRepository.js";

// 게시글 비즈니스 로직 (페이지 계산, 없는 게시글 확인)

// 게시글이 없을 때 응답 메시지 (상세·수정·삭제·댓글 공통)
const ARTICLE_NOT_FOUND_MESSAGE = "게시글을 찾을 수 없습니다.";

export async function getArticleList({ page, pageSize, orderBy, keyword }) {
  // 목록과 전체 개수를 동시에 조회
  const [list, totalCount] = await Promise.all([
    articleRepository.findList({
      keyword,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    articleRepository.count(keyword),
  ]);
  return { list, totalCount };
}

export async function getArticle(id) {
  const article = await articleRepository.findById(id);
  if (!article) {
    throw new NotFoundError(ARTICLE_NOT_FOUND_MESSAGE);
  }
  return article;
}

export function createArticle(data) {
  return articleRepository.create(data);
}

export async function updateArticle(id, data) {
  await getArticle(id); // 없으면 404
  return articleRepository.update(id, data);
}

export async function deleteArticle(id) {
  await getArticle(id); // 없으면 404 (달린 댓글은 DB가 함께 삭제 : ON DELETE CASCADE)
  await articleRepository.remove(id);
}
