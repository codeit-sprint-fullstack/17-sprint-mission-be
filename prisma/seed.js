import "dotenv/config";
import { prisma } from "../lib/prisma.js";

const PRODUCTS = [
  {
    name: "아이패드 미니 6세대",
    description: "생활 기스 조금 있고 배터리 상태 좋습니다. 케이스 같이 드려요.",
    price: 450000,
    tags: ["전자기기", "태블릿"],
  },
  {
    name: "로지텍 MX Keys 키보드",
    description: "사무실에서 3개월 사용했습니다. 박스 포함.",
    price: 90000,
    tags: ["전자기기", "키보드"],
  },
  {
    name: "원목 책상",
    description: "120cm 원목 책상입니다. 직접 가져가셔야 해요.",
    price: 60000,
    tags: ["가구"],
  },
  {
    name: "캠핑 의자 2개",
    description: "두 번 사용한 접이식 캠핑 의자 세트입니다.",
    price: 35000,
    tags: ["캠핑", "아웃도어"],
  },
  {
    name: "자바스크립트 딥다이브",
    description: "필기 없이 깨끗한 상태의 개발 서적입니다.",
    price: 25000,
    tags: ["도서", "개발"],
  },
];

const ARTICLES = [
  {
    title: "중고거래 처음인데 팁 있을까요?",
    content: "직거래할 때 주의할 점이 궁금합니다. 경험 공유 부탁드려요!",
  },
  {
    title: "판다마켓 이용 후기",
    content: "생각보다 거래가 빨리 돼서 좋았어요. 다음에도 이용할게요.",
  },
  {
    title: "맥북 에어 M2 vs M3 고민",
    content: "개발용으로 쓰려는데 어떤 모델이 좋을까요?",
  },
  {
    title: "동네 플리마켓 정보 공유",
    content: "이번 주말 공원에서 플리마켓이 열린다고 하네요.",
  },
  {
    title: "택배 거래 시 포장 방법",
    content: "전자기기 택배 보낼 때 뽁뽁이 몇 겹 정도 감싸시나요?",
  },
];

const COMMENTS = [
  "구매 가능할까요?",
  "가격 조정 가능한가요?",
  "좋은 정보 감사합니다!",
  "저도 궁금했어요.",
  "직거래 장소는 어디인가요?",
  "아직 판매 중인가요?",
];

//목록 정렬 확인을 위해 생성 시간을 1분씩 다르게 설정
const BASE_TIME = Date.now();
const minutesAgo = (minutes) => new Date(BASE_TIME - minutes * 60 * 1000);

//index번째 부모의 댓글 (부모마다 개수를 다르게)
function buildComments(index, parentMinutesAgo) {
  const count = (index % COMMENTS.length) + 1;
  return Array.from({ length: count }, (_, i) => ({
    content: COMMENTS[(index + i) % COMMENTS.length],
    createdAt: minutesAgo(parentMinutesAgo - (i + 1) * 0.1),
  }));
}

async function main() {
  //기존 데이터 삭제 (댓글은 ON DELETE CASCADE로 함께 삭제됨)
  await prisma.$transaction([
    prisma.comment.deleteMany(),
    prisma.product.deleteMany(),
    prisma.article.deleteMany(),
  ]);

  await prisma.$transaction([
    ...PRODUCTS.map((product, index) => {
      const ago = (PRODUCTS.length - index) * 10;
      return prisma.product.create({
        data: {
          ...product,
          createdAt: minutesAgo(ago),
          comments: { create: buildComments(index, ago) },
        },
      });
    }),
    ...ARTICLES.map((article, index) => {
      const ago = (ARTICLES.length - index) * 10;
      return prisma.article.create({
        data: {
          ...article,
          createdAt: minutesAgo(ago),
          comments: { create: buildComments(index + 2, ago) },
        },
      });
    }),
  ]);

  const [products, articles, comments] = await Promise.all([
    prisma.product.count(),
    prisma.article.count(),
    prisma.comment.count(),
  ]);
  console.log(
    `시딩 완료: 상품 ${products}개, 게시글 ${articles}개, 댓글 ${comments}개`,
  );
}

main()
  .catch((error) => {
    console.error("시딩 실패:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
