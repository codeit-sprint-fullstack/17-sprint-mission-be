import "dotenv/config";
import express from "express";
import cors from "cors";
import NotFoundError from "./exceptions/NotFoundError.js";
import errorHandler from "./middlewares/errorHandler.js";
import articleRouter from "./routes/articleRouter.js";
import commentRouter from "./routes/commentRouter.js";
import productRouter from "./routes/productRouter.js";

// 꼭 필요한 환경 변수가 없으면 서버를 켜지 않음 (설정을 빠뜨린 채 실행·배포되는 것을 막기 위해)
const REQUIRED_ENV = ["CORS_ORIGIN", "DATABASE_URL"];
const missingEnv = REQUIRED_ENV.filter((name) => !process.env[name]);
if (missingEnv.length > 0) {
  throw new Error(
    `환경 변수가 없습니다: ${missingEnv.join(", ")} (.env.example 참고)`,
  );
}

const app = express();
const PORT = process.env.PORT || 3000;

// 프론트엔드 주소에서 오는 요청만 허용 (주소 목록은 .env의 CORS_ORIGIN)
app.use(cors({ origin: process.env.CORS_ORIGIN.split(",") }));

// 요청 body의 JSON을 req.body 객체로 변환
app.use(express.json());

// 서버 동작 확인 (GET /)
app.get("/", (req, res) => {
  res.send("판다마켓 API 서버");
});

// 상품 API (/products)
app.use("/products", productRouter);

// 게시글 API (/articles)
app.use("/articles", articleRouter);

// 댓글 수정·삭제 API (/comments)
app.use("/comments", commentRouter);

// 없는 주소 → 404
app.use((req, res) => {
  throw new NotFoundError("요청한 주소를 찾을 수 없습니다.");
});

// 에러 응답 처리 (항상 맨 마지막)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`서버 실행 중: http://localhost:${PORT}`);
});
