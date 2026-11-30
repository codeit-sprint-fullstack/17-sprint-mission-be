import prisma from "../config/prisma.js";
import { containsKeyword, ORDER_BY } from "../utils/prismaQuery.js";

// 게시글 DB 조회·저장 (Prisma 호출은 이 파일에서만)

// 응답에 담을 필드 (목록·상세·생성·수정 공통)
const ARTICLE_SELECT = {
  id: true,
  title: true,
  content: true,
  createdAt: true,
};

// 제목 또는 내용에 검색어 포함
const searchWhere = (keyword) => containsKeyword(["title", "content"], keyword);

export function findList({ keyword, orderBy, skip, take }) {
  return prisma.article.findMany({
    where: searchWhere(keyword),
    orderBy: ORDER_BY[orderBy],
    skip,
    take,
    select: ARTICLE_SELECT,
  });
}

export function count(keyword) {
  return prisma.article.count({ where: searchWhere(keyword) });
}

export function findById(id) {
  return prisma.article.findUnique({ where: { id }, select: ARTICLE_SELECT });
}

export function create(data) {
  return prisma.article.create({ data, select: ARTICLE_SELECT });
}

export function update(id, data) {
  return prisma.article.update({
    where: { id },
    data,
    select: ARTICLE_SELECT,
  });
}

export function remove(id) {
  return prisma.article.delete({ where: { id } });
}
