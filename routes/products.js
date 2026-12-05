import express from "express";
import { prisma } from "../lib/prisma.js";
import { NotFoundError } from "../lib/errors.js";
import {
  parseId,
  validate,
  validatePatch,
  CreateProduct,
  PatchProduct,
  OffsetListQuery,
} from "../lib/structs.js";
import { createParentCommentRouter } from "./comments.js";

export const productsRouter = express.Router();

//응답에 포함할 상품 필드
const productSelect = {
  id: true,
  name: true,
  description: true,
  price: true,
  tags: true,
  createdAt: true,
};

//상품 등록
productsRouter.post("/", async (req, res) => {
  const data = validate(req.body, CreateProduct);

  const product = await prisma.product.create({
    data,
    select: productSelect,
  });
  return res.status(201).json(product);
});

//상품 목록 조회 (offset 방식, 최신순, 검색)
productsRouter.get("/", async (req, res) => {
  const { offset, limit, keyword } = validate(req.query, OffsetListQuery);

  //검색조건: 상품 이름 또는 설명에 keyword 포함 (대소문자 무시)
  const where = keyword
    ? {
        OR: [
          { name: { contains: keyword, mode: "insensitive" } },
          { description: { contains: keyword, mode: "insensitive" } },
        ],
      }
    : {};

  const [list, totalCount] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: offset,
      take: limit,
      //목록 조회에 필요한 필드만 선택
      select: { id: true, name: true, price: true, createdAt: true },
    }),
    prisma.product.count({ where }),
  ]);
  return res.status(200).json({ list, totalCount });
});

//상품 상세 조회
productsRouter.get("/:id", async (req, res) => {
  const id = parseId(req.params.id, "상품");

  const product = await prisma.product.findUnique({
    where: { id },
    select: productSelect,
  });
  if (!product) {
    throw new NotFoundError("상품");
  }
  return res.status(200).json(product);
});

//상품 수정
productsRouter.patch("/:id", async (req, res) => {
  const id = parseId(req.params.id, "상품");
  const data = validatePatch(
    req.body,
    PatchProduct,
    "수정할 상품 정보를 입력해 주세요.",
  );

  const product = await prisma.product.update({
    where: { id },
    data,
    select: productSelect,
  });
  return res.status(200).json(product);
});

//상품 삭제 (댓글은 DB에서 함께 삭제됨: ON DELETE CASCADE)
productsRouter.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id, "상품");
  await prisma.product.delete({ where: { id } });
  return res.status(204).send();
});

//중고마켓 댓글 등록/목록 조회
productsRouter.use(
  "/:parentId/comments",
  createParentCommentRouter({
    parentModel: "product",
    foreignKey: "productId",
    label: "상품",
  }),
);
