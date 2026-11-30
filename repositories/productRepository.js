import prisma from "../config/prisma.js";
import { containsKeyword, ORDER_BY } from "../utils/prismaQuery.js";

// 상품 DB 조회·저장 (Prisma 호출은 이 파일에서만)

// 응답에 담을 필드 (생성·수정 응답도 상세 조회와 같은 모양)
const LIST_SELECT = { id: true, name: true, price: true, createdAt: true };
const DETAIL_SELECT = { ...LIST_SELECT, description: true, tags: true };

// 이름 또는 설명에 검색어 포함
const searchWhere = (keyword) =>
  containsKeyword(["name", "description"], keyword);

export function findList({ keyword, orderBy, skip, take }) {
  return prisma.product.findMany({
    where: searchWhere(keyword),
    orderBy: ORDER_BY[orderBy],
    skip,
    take,
    select: LIST_SELECT,
  });
}

export function count(keyword) {
  return prisma.product.count({ where: searchWhere(keyword) });
}

export function findById(id) {
  return prisma.product.findUnique({ where: { id }, select: DETAIL_SELECT });
}

export function create(data) {
  return prisma.product.create({ data, select: DETAIL_SELECT });
}

export function update(id, data) {
  return prisma.product.update({
    where: { id },
    data,
    select: DETAIL_SELECT,
  });
}

export function remove(id) {
  return prisma.product.delete({ where: { id } });
}
