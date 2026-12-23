use axum::{
    Json,
    extract::{Path, State},
};
use diesel::{ExpressionMethods, QueryDsl, RunQueryDsl};

use crate::{
    db::PgPool,
    model::{BlogPost, Post, blog_post_content_path},
    schema::posts,
    util::tags::load_tags,
};

// GET /blog
pub async fn list_posts(State(pool): State<PgPool>) -> Json<Vec<BlogPost>> {
    let mut conn = pool.get().unwrap();

    let posts_data = posts::table
        .order(posts::posted_at.desc())
        .load::<Post>(&mut conn)
        .unwrap();

    let result = posts_data
        .into_iter()
        .map(|p| {
            let tags = load_tags(&mut conn, &p.slug);
            BlogPost {
                slug: p.slug,
                title: p.title,
                reading_time_min: p.reading_time_min,
                posted_at: p.posted_at,
                tags,
            }
        })
        .collect();

    Json(result)
}

// GET /blog/{slug}
pub async fn get_post(
    Path(slug): Path<String>,
    State(pool): State<PgPool>,
) -> Json<serde_json::Value> {
    let mut conn = pool.get().unwrap();

    let post = posts::table.find(&slug).first::<Post>(&mut conn).unwrap();

    let tags = load_tags(&mut conn, &slug);

    let content = std::fs::read_to_string(blog_post_content_path(post.posted_at, &slug)).unwrap();

    Json(serde_json::json!({
        "meta": {
            "slug": post.slug,
            "title": post.title,
            "reading_time_min": post.reading_time_min,
            "posted_at": post.posted_at,
            "tags": tags
        },
        "content": content
    }))
}
