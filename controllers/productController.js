import { create } from "superstruct";
import * as productService from "../services/productService.js";
import { Id, OffsetQuery } from "../structs/common.js";
import { CreateProduct, PatchProduct } from "../structs/product.js";

// 상품 요청·응답 처리 (값 검사 → service 호출 → 상태 코드와 함께 응답)
// - create : 형식이 틀리면 StructError → 400, 맞으면 숫자로 바뀐 값 반환

// 1. 상품 목록 조회 (GET /products)
export async function getProductList(req, res) {
  const query = create(req.query, OffsetQuery);
  const result = await productService.getProductList(query);
  res.json(result);
}

// 2. 상품 상세 조회 (GET /products/{productId})
export async function getProduct(req, res) {
  const productId = create(req.params.productId, Id);
  const product = await productService.getProduct(productId);
  res.json(product);
}

// 3. 상품 생성 (POST /products)
export async function createProduct(req, res) {
  const data = create(req.body, CreateProduct);
  const product = await productService.createProduct(data);
  res.status(201).json(product);
}

// 4. 상품 수정 (PATCH /products/{productId})
export async function updateProduct(req, res) {
  const productId = create(req.params.productId, Id);
  const data = create(req.body, PatchProduct);
  const product = await productService.updateProduct(productId, data);
  res.json(product);
}

// 5. 상품 삭제 (DELETE /products/{productId})
export async function deleteProduct(req, res) {
  const productId = create(req.params.productId, Id);
  await productService.deleteProduct(productId);
  res.sendStatus(204);
}
