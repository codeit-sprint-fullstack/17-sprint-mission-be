import express from "express";
import * as commentController from "../controllers/commentController.js";
import * as productController from "../controllers/productController.js";

const productRouter = express.Router();

// 상품 API 주소 → controller 연결 (/products)
productRouter
  .route("/")
  .get(productController.getProductList) // 1. 상품 목록 조회
  .post(productController.createProduct); // 3. 상품 생성

productRouter
  .route("/:productId")
  .get(productController.getProduct) // 2. 상품 상세 조회
  .patch(productController.updateProduct) // 4. 상품 수정
  .delete(productController.deleteProduct); // 5. 상품 삭제

// 상품 댓글 (/products/{productId}/comments)
productRouter
  .route("/:productId/comments")
  .get(commentController.getProductCommentList) // 상품 댓글 목록 조회
  .post(commentController.createProductComment); // 상품 댓글 등록

productRouter
  .route("/:productId/comments/:commentId")
  .patch(commentController.updateProductComment) // 상품 댓글 수정
  .delete(commentController.deleteProductComment); // 상품 댓글 삭제

export default productRouter;
