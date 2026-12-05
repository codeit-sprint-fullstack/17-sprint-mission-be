import express from "express";
import { prisma } from "../lib/prisma.js";
import { NotFoundError } from "../lib/errors.js";
import {
  parseId,
  validate,
  validatePatch,
  CreateArticle,
  PatchArticle,
  OffsetListQuery,
} from "../lib/structs.js";
import { createParentCommentRouter } from "./comments.js";

export const articlesRouter = express.Router();

//응답에 포함할 게시글 필드
const articleSelect = {
  id: true,
  title: true,
  content: true,
  createdAt: true,
};

//게시글 등록
articlesRouter.post("/", async (req, res) => {
  const data = validate(req.body, CreateArticle);

  const article = await prisma.article.create({
    data,
    select: articleSelect,
  });
  return res.status(201).json(article);
});

//게시글 목록 조회 (offset 방식, 최신순, 검색)
articlesRouter.get("/", async (req, res) => {
  const { offset, limit, keyword } = validate(req.query, OffsetListQuery);

  //검색조건: 제목 또는 내용에 keyword 포함 (대소문자 무시)
  const where = keyword
    ? {
        OR: [
          { title: { contains: keyword, mode: "insensitive" } },
          { content: { contains: keyword, mode: "insensitive" } },
        ],
      }
    : {};

  const [list, totalCount] = await prisma.$transaction([
    prisma.article.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: offset,
      take: limit,
      select: articleSelect,
    }),
    prisma.article.count({ where }),
  ]);
  return res.status(200).json({ list, totalCount });
});

//게시글 상세 조회
articlesRouter.get("/:id", async (req, res) => {
  const id = parseId(req.params.id, "게시글");

  const article = await prisma.article.findUnique({
    where: { id },
    select: articleSelect,
  });
  if (!article) {
    throw new NotFoundError("게시글");
  }
  return res.status(200).json(article);
});

//게시글 수정
articlesRouter.patch("/:id", async (req, res) => {
  const id = parseId(req.params.id, "게시글");
  const data = validatePatch(
    req.body,
    PatchArticle,
    "수정할 게시글 정보를 입력해 주세요.",
  );

  const article = await prisma.article.update({
    where: { id },
    data,
    select: articleSelect,
  });
  return res.status(200).json(article);
});

//게시글 삭제 (댓글은 DB에서 함께 삭제됨: ON DELETE CASCADE)
articlesRouter.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id, "게시글");
  await prisma.article.delete({ where: { id } });
  return res.status(204).send();
});

//자유게시판 댓글 등록/목록 조회
articlesRouter.use(
  "/:parentId/comments",
  createParentCommentRouter({
    parentModel: "article",
    foreignKey: "articleId",
    label: "게시글",
  }),
);
