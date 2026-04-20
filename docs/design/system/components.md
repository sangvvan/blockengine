# Component Library — BlockEngine

## PostCard
Blog/album card in a list view.
Fields: locale badge, title, author avatar, date, tags, read-time

## LocaleBadge
Pill showing EN or VI.
EN: bg-blue-100 text-blue-800
VI: bg-red-100 text-red-800

## CommentBox
Flat markdown comment composer with optional quote selection.
Has: textarea (markdown), quote preview, submit button.

## MarkdownRenderer
Renders blog body / comments. Sanitizes XSS. Supports GFM.
Uses: font-serif for blog, font-sans for comments.

## ChannelPermissionToggle
Admin: per-role read/create toggles for a forum channel.

## AvatarUpload
Drag/drop zone for avatar. Preview before upload. Max 2MB.

## TranslationDraftBanner
"AI translation draft — review before publishing" notice.
Yellow banner, dismiss button.
