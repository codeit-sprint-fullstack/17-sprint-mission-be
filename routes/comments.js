import express from "express";
import { prisma } from "../lib/prisma.js";
import { HttpError, NotFoundError } from "../lib/errors.js";
import {
  parseId,
  validate,
  CreateComment,
  PatchComment,
  CursorListQuery,
} from "../lib/structs.js";

//응답에 포함할 댓글 필드
const commentSelect = { id: true, content: true, createdAt: true };

/**
 * 상품/게시글 하위 댓글 라우터: 등록, 목록 조회
 * - POST /:parentId/comments
 * - GET  /:parentId/comments?cursor=&limit=
 */
export function createParentCommentRouter({ parentModel, foreignKey, label }) {
  const router = express.Router({ mergeParams: true });

  //부모(상품/게시글)가 존재하는지 확인
  async function assertParentExists(parentId) {
    const parent = await prisma[parentModel].findUnique({
      where: { id: parentId },
      select: { id: true },
    });
    if (!parent) {
      throw new NotFoundError(label);
    }
  }

  //댓글 등록
  router.post("/", async (req, res) => {
    const parentId = parseId(req.params.parentId, label);
    const { content } = validate(req.body, CreateComment);
    await assertParentExists(parentId);

    const comment = await prisma.comment.create({
      data: { content, [foreignKey]: parentId },
      select: commentSelect,
    });
    return res.status(201).json(comment);
  });

  //댓글 목록 조회 (cursor 방식, 최신순)
  router.get("/", async (req, res) => {
    const parentId = parseId(req.params.parentId, label);
    const { cursor, limit } = validate(req.query, CursorListQuery);
    await assertParentExists(parentId);

    //cursor는 같은 상품/게시글의 댓글이어야 함
    if (cursor) {
      const cursorComment = await prisma.comment.findFirst({
        where: { id: cursor, [foreignKey]: parentId },
        select: { id: true },
      });
      if (!cursorComment) {
        throw new HttpError(400, "올바르지 않은 cursor입니다.");
      }
    }

    //다음 페이지가 있는지 알기 위해 limit보다 1개 더 조회
    const comments = await prisma.comment.findMany({
      where: { [foreignKey]: parentId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
      select: commentSelect,
    });

    const hasNext = comments.length > limit;
    const list = hasNext ? comments.slice(0, limit) : comments;
    return res.status(200).json({
      list,
      nextCursor: hasNext ? list[list.length - 1].id : null,
    });
  });

  return router;
}

/**
 * 댓글 수정/삭제 라우터 (/api/comments)
 * - PATCH  /:id
 * - DELETE /:id
 */
export const commentsRouter = express.Router();

//댓글 수정
commentsRouter.patch("/:id", async (req, res) => {
  const id = parseId(req.params.id, "댓글");
  const { content } = validate(req.body, PatchComment);

  const comment = await prisma.comment.update({
    where: { id },
    data: { content },
    select: commentSelect,
  });
  return res.status(200).json(comment);
});

//댓글 삭제
commentsRouter.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id, "댓글");
  await prisma.comment.delete({ where: { id } });
  return res.status(204).send();
});
