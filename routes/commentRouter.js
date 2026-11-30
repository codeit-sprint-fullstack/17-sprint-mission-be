import express from "express";
import * as commentController from "../controllers/commentController.js";

const commentRouter = express.Router();

// 댓글 수정·삭제 주소 → controller 연결 (/comments)
// - 등록·목록 조회는 부모 아래 주소 (/products/{productId}/comments, /articles/{articleId}/comments)
commentRouter
  .route("/:commentId")
  .patch(commentController.updateComment) // 5. 댓글 수정
  .delete(commentController.deleteComment); // 6. 댓글 삭제

export default commentRouter;
