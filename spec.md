# Blogs Reel - Shorts Video Platform

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- A vertical scrollable "reel" UI where each card is a short video blog post
- Each blog post has: title, author name, short description/caption, video URL (embedded), tags, like count, view count, and timestamp
- Full-screen swipeable vertical scroll (TikTok/Reels-style layout)
- Admin can create/edit/delete blog video posts
- Users can browse the reel and like posts
- Sample seed data with a few demo video blog entries

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend (Motoko):
   - Data type: BlogPost { id, title, author, description, videoUrl, tags, likes, views, createdAt }
   - CRUD: createPost, getPost, getPosts (paginated), likePost, deletePost, updatePost
   - Like deduplication via caller principal
   - View count increment on fetch

2. Frontend:
   - Full-height vertical scroll reel layout (snap scrolling, one video per screen)
   - Each reel card: embedded video player (iframe/video tag), title, author, description, tag pills, like/view counts
   - Like button with optimistic update
   - Top navigation with app branding
   - Admin panel (modal or separate route) for creating/editing/deleting posts
   - Seed data loaded on first visit
   - Smooth scroll snap between cards
