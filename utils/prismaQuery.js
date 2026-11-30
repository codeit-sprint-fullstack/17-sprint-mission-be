// 여러 repository에서 같이 쓰는 Prisma 조회 조건

// 정렬 기준 (같은 시간에 만든 데이터는 id로 순서 고정 → 페이지가 바뀌어도 중복·누락 없음)
export const ORDER_BY = {
  recent: [{ createdAt: "desc" }, { id: "desc" }],
};

// 검색어의 LIKE 특수문자(%, _, \)를 일반 글자로 취급 (예: "100%")
// - Prisma contains는 그대로 LIKE로 보내서, 바꾸지 않으면 "%"가 모든 글자와 일치
const escapeLike = (keyword) => keyword.replace(/[\\%_]/g, "\\$&");

// 여러 필드 중 하나라도 검색어를 포함하는 조건 (대소문자 구분 없음, 검색어가 없으면 전체)
export function containsKeyword(fields, keyword) {
  return keyword
    ? {
        OR: fields.map((field) => ({
          [field]: { contains: escapeLike(keyword), mode: "insensitive" },
        })),
      }
    : {};
}
