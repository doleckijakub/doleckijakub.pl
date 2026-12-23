CREATE TABLE tags (
    name TEXT PRIMARY KEY,
    color TEXT NOT NULL
);

CREATE TABLE posts (
    slug TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    reading_time_min INTEGER NOT NULL,
    posted_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE post_tags (
    post_slug TEXT REFERENCES posts(slug) ON DELETE CASCADE,
    tag_name TEXT REFERENCES tags(name) ON DELETE CASCADE,
    PRIMARY KEY (post_slug, tag_name)
);