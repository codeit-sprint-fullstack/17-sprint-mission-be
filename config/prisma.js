import { PrismaClient } from "../generated/prisma/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";

// Prisma Client 생성 (앱 전체에서 이 객체 하나만 사용)
// - generated/prisma : npm run generate로 만든 Client (git에는 올리지 않음)
// - adapter : Prisma 7부터 DB 드라이버(pg)를 어댑터로 연결
// - timezone=UTC : DB 시간대가 Asia/Seoul이어도 시간이 어긋나지 않도록 UTC로 고정
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  options: "-c timezone=UTC",
});

const prisma = new PrismaClient({ adapter });

export default prisma;
