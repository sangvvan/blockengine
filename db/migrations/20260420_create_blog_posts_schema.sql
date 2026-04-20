-- Create posts table for multi-lingual blog posts
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('en', 'vi')),
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  meta_description TEXT,
  tags TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  UNIQUE (locale, slug),
  UNIQUE (author_id, locale, slug)
);

-- Create post_locales table for storing translations
CREATE TABLE post_locales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('en', 'vi')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  translated_by TEXT,
  translated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  UNIQUE (post_id, locale)
);

-- Create indexes for efficient queries
CREATE INDEX idx_posts_author_id ON posts(author_id);
CREATE INDEX idx_posts_locale_status_published_at ON posts(locale, status, published_at DESC);
CREATE INDEX idx_post_locales_post_id ON post_locales(post_id);

-- Create full-text search index on posts
CREATE INDEX idx_posts_fts ON posts USING GIN (
  to_tsvector('english', title || ' ' || body)
);
