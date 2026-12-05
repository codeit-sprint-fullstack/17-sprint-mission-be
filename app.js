import express from "express";
import "dotenv/config";
import cors from "cors";
import { prisma } from "./lib/prisma.js";

const app = express();
const frontendOrigin = process.env.FRONTEND_ORIGIN;
const port = process.env.PORT || 3000;

app.use(
  cors({
    origin: frontendOrigin,
  }),
);
app.use(express.json());

//UUID 형식 검사
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (id) => UUID_REGEX.test(id);

//응답에 포함할 상품 필드
const productSelect = {
  id: true,
  name: true,
  description: true,
  price: true,
  tags: true,
  createdAt: true,
};

//테스트용 health API
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

//POST
app.post("/api/products", async (req, res) => {
  const { name, description, price, tags } = req.body ?? {};

  //요청 데이터 검증
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    !Number.isInteger(price) ||
    price < 0 ||
    !Array.isArray(tags) ||
    !tags.every((tag) => typeof tag === "string")
  ) {
    return res.status(400).json({
      message: "올바른 상품 정보를 입력해 주세요.",
    });
  }

  try {
    //PostgreSQL에 상품 저장
    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        description: description.trim(),
        price,
        tags,
      },
      select: productSelect,
    });
    return res.status(201).json(product);
  } catch (error) {
    console.error("상품 등록 실패:", error);
    return res.status(500).json({
      message: "상품 등록 중 서버 오류가 발생했습니다.",
    });
  }
});

//GET 상세조회
app.get("/api/products/:id", async (req, res) => {
  //URL에서 ID가져오기
  const { id } = req.params;
  //UUID 형식검사
  if (!isUuid(id)) {
    return res.status(400).json({
      message: "올바르지 않은 상품 ID입니다.",
    });
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id },
      select: productSelect,
    });
    //해당 상품이 없는 경우
    if (!product) {
      return res.status(404).json({
        message: "상품을 찾을 수 없습니다.",
      });
    }
    return res.status(200).json(product);
  } catch (error) {
    console.error("상품 상세 조회 실패", error);
    return res.status(500).json({
      message: "상품 상세 조회 중 서버 오류가 발생했습니다.",
    });
  }
});

//GET 목록조회
app.get("/api/products", async (req, res) => {
  //요청 데이터 가져오기
  const {
    offset = "0",
    limit = "10",
    orderBy = "recent",
    keyword = "",
  } = req.query;
  //offset,limit 숫자 형식 검사
  if (
    typeof offset !== "string" ||
    !/^\d+$/.test(offset) ||
    typeof limit !== "string" ||
    !/^\d+$/.test(limit)
  ) {
    return res.status(400).json({
      message: "offset과 limit은 0 이상의 정수여야 합니다.",
    });
  }
  //문자열을 숫자로 변환
  const skip = Number(offset);
  const pageSize = Number(limit);
  //쿼리 파라미터 유효성 검사
  if (
    !Number.isSafeInteger(skip) ||
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > 100 ||
    orderBy !== "recent" ||
    typeof keyword !== "string" ||
    keyword.length > 100
  ) {
    return res.status(400).json({
      message: "조회 조건이 올바르지 않습니다.",
    });
  }
  //검색조건 만들기
  const where = {};
  const trimmedKeyword = keyword.trim();
  if (trimmedKeyword) {
    where.OR = [
      { name: { contains: trimmedKeyword, mode: "insensitive" } },
      { description: { contains: trimmedKeyword, mode: "insensitive" } },
    ];
  }
  //DB 작업 및 오류 처리
  try {
    //검색, 최신순 정렬, 페이지네이션 + 검색 결과 전체 상품 개수
    const [list, totalCount] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take: pageSize,
        //목록 조회에 필요한 필드만 선택
        select: { id: true, name: true, price: true, createdAt: true },
      }),
      prisma.product.count({ where }),
    ]);
    return res.status(200).json({
      list,
      totalCount,
    });
  } catch (error) {
    console.error("상품 목록 조회 실패", error);
    return res.status(500).json({
      message: "상품 목록 조회 중 서버 오류가 발생했습니다.",
    });
  }
});

//PATCH
app.patch("/api/products/:id", async (req, res) => {
  //URL에서 상품 ID 가져오기
  const { id } = req.params;

  //UUID 형식검사
  if (!isUuid(id)) {
    return res.status(400).json({
      message: "올바르지 않은 상품 ID입니다.",
    });
  }
  const { name, description, price, tags } = req.body ?? {};

  //수정할 필드만 모으기
  const updateData = {};

  if (name !== undefined) {
    updateData.name = typeof name === "string" ? name.trim() : name;
  }
  if (description !== undefined) {
    updateData.description =
      typeof description === "string" ? description.trim() : description;
  }
  if (price !== undefined) {
    updateData.price = price;
  }
  if (tags !== undefined) {
    updateData.tags = tags;
  }
  //수정할 데이터가 없는 경우
  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({
      message: "수정할 상품 정보를 입력해 주세요.",
    });
  }
  //입력 데이터 유효성 검사
  if (
    (name !== undefined && (typeof name !== "string" || !name.trim())) ||
    (description !== undefined &&
      (typeof description !== "string" || !description.trim())) ||
    (price !== undefined &&
      (!Number.isInteger(price) || price < 0)) ||
    (tags !== undefined &&
      (!Array.isArray(tags) || !tags.every((tag) => typeof tag === "string")))
  ) {
    return res.status(400).json({
      message: "올바른 상품 정보를 입력해 주세요.",
    });
  }
  //상품 수정하기
  try {
    const updatedProduct = await prisma.product.update({
      where: { id },
      data: updateData,
      select: productSelect,
    });
    //수정 성공
    return res.status(200).json(updatedProduct);
  } catch (error) {
    //상품을 찾을 수 없는 경우
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "상품을 찾을 수 없습니다.",
      });
    }
    console.error("상품 수정 실패:", error);

    return res.status(500).json({
      message: "상품 수정 중 서버 오류가 발생했습니다.",
    });
  }
});

//DELETE
app.delete("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  //UUID 형식검사
  if (!isUuid(id)) {
    return res.status(400).json({
      message: "올바르지 않은 상품 ID입니다.",
    });
  }
  try {
    //상품 삭제
    await prisma.product.delete({ where: { id } });
    //삭제성공
    return res.status(204).send();
  } catch (error) {
    //상품이 없는 경우
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "상품을 찾을 수 없습니다.",
      });
    }
    console.error("상품 삭제 실패", error);

    return res.status(500).json({
      message: "상품 삭제 중 오류가 발생했습니다.",
    });
  }
});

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
