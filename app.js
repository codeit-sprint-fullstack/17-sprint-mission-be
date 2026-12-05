import express from "express";
import "dotenv/config";
import cors from "cors";
import { prisma } from "./lib/prisma.js";
import { productsRouter } from "./routes/products.js";
import { articlesRouter } from "./routes/articles.js";
import { commentsRouter } from "./routes/comments.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

const app = express();
const frontendOrigin = process.env.FRONTEND_ORIGIN;
const port = process.env.PORT || 3000;

app.use(
  cors({
    origin: frontendOrigin,
  }),
);
app.use(express.json());

//테스트용 health API
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

//중고마켓
app.use("/api/products", productsRouter);
//자유게시판
app.use("/api/articles", articlesRouter);
//댓글 수정/삭제
app.use("/api/comments", commentsRouter);

//없는 경로 + 에러 처리
app.use(notFoundHandler);
app.use(errorHandler);

//PostgreSQL 연결 후 Express 서버 실행
async function startServer() {
  try {
    await prisma.$connect();
    console.log("PostgreSQL connected");

    app.listen(port, () => {
      console.log(`Listening on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
