CREATE TABLE IF NOT EXISTS blog_articles (
  id text PRIMARY KEY,
  title text NOT NULL,
  content text NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  category text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  cover text NOT NULL DEFAULT '',
  published_at timestamptz NOT NULL DEFAULT now(),
  views integer NOT NULL DEFAULT 0,
  likes integer NOT NULL DEFAULT 0,
  comments integer NOT NULL DEFAULT 0,
  read_time integer NOT NULL
);
