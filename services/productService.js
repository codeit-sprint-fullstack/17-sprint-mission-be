import NotFoundError from "../exceptions/NotFoundError.js";
import * as productRepository from "../repositories/productRepository.js";

// 상품 비즈니스 로직 (페이지 계산, 없는 상품 확인)

// 상품이 없을 때 응답 메시지 (상세·수정·삭제·댓글 공통)
const PRODUCT_NOT_FOUND_MESSAGE = "상품을 찾을 수 없습니다.";

export async function getProductList({ page, pageSize, orderBy, keyword }) {
  // 목록과 전체 개수를 동시에 조회
  const [list, totalCount] = await Promise.all([
    productRepository.findList({
      keyword,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    productRepository.count(keyword),
  ]);
  return { list, totalCount };
}

export async function getProduct(id) {
  const product = await productRepository.findById(id);
  if (!product) {
    throw new NotFoundError(PRODUCT_NOT_FOUND_MESSAGE);
  }
  return product;
}

export function createProduct(data) {
  return productRepository.create(data);
}

export async function updateProduct(id, data) {
  await getProduct(id); // 없으면 404
  return productRepository.update(id, data);
}

export async function deleteProduct(id) {
  await getProduct(id); // 없으면 404
  await productRepository.remove(id);
}
