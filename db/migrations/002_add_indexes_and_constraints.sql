-- Optimization indexes and constraints
-- Created: 2026-04-20

-- Add partial indexes for published content
CREATE INDEX IF NOT EXISTS idx_posts_published
    ON posts(locale, published_at DESC)
    WHERE published_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_albums_published
    ON albums(locale, published_at DESC)
    WHERE published_at IS NOT NULL;

-- Add text search indexes
CREATE INDEX IF NOT EXISTS idx_posts_title_search
    ON posts USING GIN(to_tsvector('english', title));

CREATE INDEX IF NOT EXISTS idx_posts_body_search
    ON posts USING GIN(to_tsvector('english', body));

CREATE INDEX IF NOT EXISTS idx_albums_title_search
    ON albums USING GIN(to_tsvector('english', title));

-- Add composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_posts_author_locale_published
    ON posts(author_id, locale, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_albums_author_locale_published
    ON albums(author_id, locale, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_forum_posts_thread_created
    ON forum_posts(thread_id, created_at ASC);

-- Add index for comment queries
CREATE INDEX IF NOT EXISTS idx_comments_uri_created
    ON comments(uri, created_at DESC);

-- Add constraints for data integrity
ALTER TABLE posts ADD CONSTRAINT check_published_locale CHECK (
    (published_at IS NOT NULL AND locale IN ('en', 'vi')) OR published_at IS NULL
);

ALTER TABLE albums ADD CONSTRAINT check_album_published_locale CHECK (
    (published_at IS NOT NULL AND locale IN ('en', 'vi')) OR published_at IS NULL
);

-- Add check for tags array not empty
ALTER TABLE posts ADD CONSTRAINT check_tags_not_empty CHECK (
    tags IS NULL OR array_length(tags, 1) > 0
);

ALTER TABLE albums ADD CONSTRAINT check_album_tags_not_empty CHECK (
    tags IS NULL OR array_length(tags, 1) > 0
);
