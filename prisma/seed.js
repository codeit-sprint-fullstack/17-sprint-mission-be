import "dotenv/config";
import prisma from "../config/prisma.js";
import {
  ARTICLE_COMMENTS,
  ARTICLES,
  PRODUCT_COMMENTS,
  PRODUCTS,
} from "./mock.js";

// 데이터베이스 시딩 (npm run seed 또는 node prisma/seed.js)
// - 서버 실행(npm run dev)과 분리 : 개발 중 넣은 데이터가 서버를 켤 때마다 지워지지 않도록
// - 여러 번 실행해도 결과가 같도록, 기존 데이터를 비우고 id를 1부터 다시 시작

async function main() {
  // 댓글 테이블이 상품·게시글을 참조하므로 한 번에 비움 (RESTART IDENTITY : id 초기화)
  await prisma.$executeRaw`TRUNCATE TABLE product_comments, article_comments, products, articles RESTART IDENTITY`;

  // 댓글은 상품·게시글이 먼저 있어야 함 (외래키)
  await prisma.product.createMany({ data: PRODUCTS });
  await prisma.article.createMany({ data: ARTICLES });
  await prisma.productComment.createMany({ data: PRODUCT_COMMENTS });
  await prisma.articleComment.createMany({ data: ARTICLE_COMMENTS });

  console.log(
    `시딩 완료 : 상품 ${PRODUCTS.length}개, 게시글 ${ARTICLES.length}개, 상품 댓글 ${PRODUCT_COMMENTS.length}개, 게시글 댓글 ${ARTICLE_COMMENTS.length}개`,
  );
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
