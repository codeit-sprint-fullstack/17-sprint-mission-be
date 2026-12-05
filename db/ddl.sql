-- 기존 테이블 삭제 (참조하는 테이블부터)
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS articles;
DROP TABLE IF EXISTS products;

-- 중고마켓 상품
CREATE TABLE products (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  price       INTEGER NOT NULL CHECK (price >= 0),
  tags        TEXT[] NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ(3) NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ(3) NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_created_at_id ON products (created_at DESC, id DESC);

-- 자유게시판 게시글
CREATE TABLE articles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  content     TEXT NOT NULL,
  created_at  TIMESTAMPTZ(3) NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ(3) NOT NULL DEFAULT now()
);

CREATE INDEX idx_articles_created_at_id ON articles (created_at DESC, id DESC);

-- 댓글 (상품 또는 게시글 중 정확히 하나에 속함)
-- 상품/게시글이 삭제되면 해당 댓글도 함께 삭제 (ON DELETE CASCADE)
CREATE TABLE comments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content     TEXT NOT NULL,
  product_id  UUID,
  article_id  UUID,
  created_at  TIMESTAMPTZ(3) NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ(3) NOT NULL DEFAULT now(),
  CONSTRAINT comments_product_id_fkey
    FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
  CONSTRAINT comments_article_id_fkey
    FOREIGN KEY (article_id) REFERENCES articles (id) ON DELETE CASCADE,
  CONSTRAINT comments_target_check
    CHECK (num_nonnulls(product_id, article_id) = 1)
);

-- 댓글 목록 cursor 페이지네이션용 인덱스
CREATE INDEX idx_comments_product_id_created_at_id
  ON comments (product_id, created_at DESC, id DESC);
CREATE INDEX idx_comments_article_id_created_at_id
  ON comments (article_id, created_at DESC, id DESC);
