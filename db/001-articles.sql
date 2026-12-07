CREATE TABLE IF NOT EXISTS blog_articles (
  id text PRIMARY KEY NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  category text NOT NULL,
  tags text NOT NULL DEFAULT '[]' CHECK (json_valid(tags) AND json_type(tags) = 'array'),
  cover text NOT NULL DEFAULT '',
  published_at text NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  views integer NOT NULL DEFAULT 0,
  likes integer NOT NULL DEFAULT 0,
  comments integer NOT NULL DEFAULT 0,
  read_time integer NOT NULL
);
