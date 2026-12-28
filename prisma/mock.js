// 시딩용 예시 데이터 (superstruct·DDL 규칙에 맞춘 값)
// - 상품 : 이름 1~10자, 설명 10~100자, 가격 0 이상 정수, 태그 1~5자
// - 댓글 : productId, articleId는 댓글이 달린 상품·게시글 (시딩 순서대로 id가 1부터 매겨짐)

export const PRODUCTS = [
  {
    name: "아이패드 미니",
    description: "아이패드 미니 6세대 64GB 팝니다. 생활 기스 조금 있어요.",
    price: 450000,
    tags: ["전자제품", "태블릿"],
  },
  {
    name: "무선 키보드",
    description: "블루투스 무선 키보드입니다. 배터리 넉넉하게 갑니다.",
    price: 35000,
    tags: ["전자제품"],
  },
  {
    name: "원목 책상",
    description: "1200 사이즈 원목 책상입니다. 직접 가져가셔야 해요.",
    price: 80000,
    tags: ["가구"],
  },
  {
    name: "캠핑 의자",
    description: "접이식 캠핑 의자 2개 세트입니다. 한 번 사용했어요.",
    price: 40000,
    tags: ["캠핑", "의자"],
  },
  {
    name: "전기 포트",
    description: "1.7L 전기 포트입니다. 이사하면서 정리해요.",
    price: 15000,
    tags: ["주방"],
  },
  {
    name: "러닝화",
    description: "270 사이즈 러닝화입니다. 실내에서만 몇 번 신었어요.",
    price: 60000,
    tags: ["신발", "운동"],
  },
  {
    name: "자바스크립트 책",
    description: "모던 자바스크립트 입문서입니다. 필기 조금 있어요.",
    price: 18000,
    tags: ["도서"],
  },
  {
    name: "모니터암",
    description: "싱글 모니터암입니다. 27인치까지 사용 가능해요.",
    price: 25000,
    tags: ["전자제품"],
  },
  {
    name: "화분",
    description: "몬스테라 화분 나눔합니다. 직거래만 가능해요.",
    price: 0,
    tags: ["식물", "나눔"],
  },
  {
    name: "에어팟 프로",
    description: "에어팟 프로 2세대입니다. 케이스 포함 구성품 모두 있어요.",
    price: 180000,
    tags: ["전자제품"],
  },
];

export const ARTICLES = [
  {
    title: "판다마켓 처음 써봐요",
    content: "중고거래 처음인데 직거래할 때 주의할 점 있을까요?",
  },
  {
    title: "택배 거래 팁 공유합니다",
    content: "포장할 때 영상을 찍어 두면 문제가 생겨도 확인하기 쉬워요.",
  },
  {
    title: "가격 협상 어떻게 하세요?",
    content: "시세보다 많이 깎아 달라는 분들께 어떻게 답하시나요?",
  },
  {
    title: "나눔 후기",
    content: "화분 나눔했는데 받아 가신 분이 사진을 보내 주셨어요. 뿌듯하네요.",
  },
  {
    title: "사기 조심하세요",
    content:
      "선입금을 요구하고 연락이 끊기는 경우가 있대요. 안전거래를 이용하세요.",
  },
  {
    title: "동네 직거래 장소 추천",
    content: "역 앞 편의점이나 지구대 앞이 밝고 안전해서 좋아요.",
  },
  {
    title: "전자제품 살 때 확인할 것",
    content: "배터리 상태, 시리얼 번호, 구매 영수증을 꼭 확인하세요.",
  },
  {
    title: "이사 정리 중이에요",
    content: "가구랑 주방용품 정리하고 있어요. 곧 상품으로 올릴게요.",
  },
];

export const PRODUCT_COMMENTS = [
  { content: "아직 판매 중인가요?", productId: 1 },
  { content: "네고 가능할까요?", productId: 1 },
  { content: "직거래 장소가 어디인가요?", productId: 1 },
  { content: "배터리 상태 궁금해요.", productId: 2 },
  { content: "내일 가지러 가도 될까요?", productId: 3 },
  { content: "나눔 감사합니다!", productId: 9 },
];

export const ARTICLE_COMMENTS = [
  { content: "저도 처음엔 걱정했는데 금방 익숙해져요.", articleId: 1 },
  { content: "밝은 장소에서 만나는 게 제일 중요해요.", articleId: 1 },
  { content: "좋은 팁 감사합니다.", articleId: 2 },
  { content: "저도 당한 적 있어요. 조심하세요.", articleId: 5 },
];
