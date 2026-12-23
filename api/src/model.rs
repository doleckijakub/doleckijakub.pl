use chrono::{DateTime, Datelike, Utc};
use diesel::deserialize::Queryable;
use serde::{Deserialize, Serialize};

#[derive(Serialize, Clone)]
pub struct GitHubStats {
    pub joined_at: String,
    pub total_contributions: i32,
    pub public_repos: i32,
    pub active_days_ratio: i32,
    pub current_streak: i32,
    pub longest_streak: i32,

    pub daily: Vec<DailyContribution>,
    pub languages: Vec<LanguageStat>,
}

#[derive(Serialize, Clone)]
pub struct LanguageStat {
    pub name: String,
    pub bytes: i64,
    pub percent: f64,
}

#[derive(Serialize, Clone)]
pub struct DailyContribution {
    pub date: String,
    pub count: i32,
}

#[derive(Queryable, Serialize)]
pub struct Post {
    pub slug: String,
    pub title: String,
    pub reading_time_min: i32,
    pub posted_at: DateTime<Utc>,
}

#[derive(Queryable, Serialize)]
pub struct Tag {
    pub name: String,
    pub color: String,
}

#[derive(Serialize)]
pub struct BlogPost {
    pub slug: String,
    pub title: String,
    pub reading_time_min: i32,
    pub posted_at: DateTime<Utc>,
    pub tags: Vec<Tag>,
}

#[derive(Deserialize)]
pub struct NewBlogPost {
    pub title: String,
    pub tags: Vec<String>,
    pub content: String,
}

pub fn blog_post_content_path(posted_at: DateTime<Utc>, slug: &str) -> String {
    format!(
        "/app/blog/posts/{}/{:02}/{:02}/{}.mdx",
        posted_at.year(),
        posted_at.month(),
        posted_at.day(),
        slug
    )
}
