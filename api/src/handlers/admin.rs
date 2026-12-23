use axum::{
    Json,
    extract::{Path, Request, State},
    http::StatusCode,
    middleware::Next,
    response::{IntoResponse, Redirect, Response},
};
use diesel::{ExpressionMethods, OptionalExtension, QueryDsl, RunQueryDsl};
use hmac::{Hmac, KeyInit, Mac};
use sha2::Sha256;
use tower_cookies::{Cookie, Cookies};

use crate::{
    db::PgPool,
    model::{NewBlogPost, Post},
    schema::{post_tags, posts},
    services::blog::{delete_post_file, write_post_file},
    util::{
        reading_time::estimate_reading_time,
        slug::generate_slug,
        tags::{attach_tag, ensure_tag},
    },
};

fn sign_session(username: &str) -> String {
    let session_secret = std::env::var("SESSION_SECRET").expect("Env var session_secret missing");

    let mut mac = Hmac::<Sha256>::new_from_slice(session_secret.as_bytes()).unwrap();
    mac.update(username.as_bytes());
    let result = mac.finalize().into_bytes();
    format!("{}:{}", username, hex::encode(result))
}

fn verify_session(cookie_val: &str) -> Option<String> {
    let (username, _sig) = cookie_val.split_once(':')?;

    let expected = sign_session(username);

    if expected == cookie_val {
        Some(username.to_string())
    } else {
        None
    }
}

// GET /admin/session
pub async fn session_check(cookies: Cookies) -> StatusCode {
    let valid = cookies
        .get("admin_session")
        .and_then(|c| verify_session(c.value()).ok_or(()).ok())
        .is_some();

    if valid {
        StatusCode::OK
    } else {
        StatusCode::UNAUTHORIZED
    }
}

// POST /admin/login
pub async fn login_submit(cookies: Cookies, Json(body): Json<LoginForm>) -> impl IntoResponse {
    let admin_user = std::env::var("ADMIN_USER").expect("Env var admin_user missing");
    let admin_pass = std::env::var("ADMIN_PASS").expect("Env var ADMIN_PASS missing");
    let domain = std::env::var("NEXT_PUBLIC_DOMAIN").expect("Env var NEXT_PUBLIC_DOMAIN missing");
    let cookie_domain = std::env::var("COOKIE_DOMAIN").expect("Env var COOKIE_DOMAIN missing");

    let is_local = domain.starts_with("localhost");

    if body.username == admin_user && body.password == admin_pass {
        let session = sign_session(&body.username);

        let mut cookie = Cookie::new("admin_session", session);

        cookie.set_http_only(true);
        cookie.set_domain(cookie_domain);
        cookie.set_path("/");
        cookie.set_same_site(tower_cookies::cookie::SameSite::Lax);

        if !is_local {
            cookie.set_secure(true);
        }

        cookies.add(cookie);

        StatusCode::OK
    } else {
        StatusCode::UNAUTHORIZED
    }
}

// POST /admin/logout
pub async fn logout(cookies: Cookies) -> impl IntoResponse {
    cookies.remove(Cookie::from("admin_session"));
    Redirect::to("/admin/login")
}

#[derive(serde::Deserialize)]
pub struct LoginForm {
    username: String,
    password: String,
}

pub async fn require_admin(
    cookies: Cookies,
    request: Request,
    next: Next,
) -> Result<Response, StatusCode> {
    let valid = cookies
        .get("admin_session")
        .and_then(|c| verify_session(c.value()))
        .is_some();

    if valid {
        Ok(next.run(request).await)
    } else {
        Err(StatusCode::UNAUTHORIZED)
    }
}

#[derive(serde::Deserialize)]
pub struct PostDraft {
    title: String,
    content: String,
}

#[derive(serde::Serialize)]
pub struct PostDraftMeta {
    slug: String,
    reading_time_min: i32,
}

// POST /admin/blog/preview
pub async fn preview_blog_post(
    State(pool): State<PgPool>,
    Json(draft): Json<PostDraft>,
) -> Result<Json<PostDraftMeta>, StatusCode> {
    let mut conn = pool.get().map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let slug =
        generate_slug(&mut conn, &draft.title).map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(PostDraftMeta {
        slug,
        reading_time_min: estimate_reading_time(&draft.content),
    }))
}

// POST /admin/blog
pub async fn create_blog_post(
    State(pool): State<PgPool>,
    Json(payload): Json<NewBlogPost>,
) -> Result<Json<String>, StatusCode> {
    if payload.title.trim().is_empty() {
        return Err(StatusCode::BAD_REQUEST);
    }

    let mut conn = pool.get().unwrap();

    let slug = generate_slug(&mut conn, &payload.title).unwrap();
    let posted_at = chrono::Utc::now();

    write_post_file(posted_at, &slug, &payload.content).unwrap();

    diesel::insert_into(posts::table)
        .values((
            posts::slug.eq(&slug),
            posts::title.eq(&payload.title),
            posts::reading_time_min.eq(estimate_reading_time(&payload.content)),
            posts::posted_at.eq(posted_at.naive_utc()),
        ))
        .execute(&mut conn)
        .unwrap();

    for tag_name in payload.tags {
        ensure_tag(&mut conn, &tag_name);
        attach_tag(&mut conn, &slug, &tag_name);
    }

    Ok(Json(slug))
}

// DELETE /admin/blog/{slug}
pub async fn delete_blog_post(Path(slug): Path<String>, State(pool): State<PgPool>) -> StatusCode {
    let mut conn = pool.get().unwrap();

    let post = match posts::table
        .find(&slug)
        .first::<Post>(&mut conn)
        .optional()
        .unwrap()
    {
        Some(p) => p,
        None => return StatusCode::NOT_FOUND,
    };

    diesel::delete(post_tags::table.filter(post_tags::post_slug.eq(&slug)))
        .execute(&mut conn)
        .unwrap();

    diesel::delete(posts::table.find(&slug))
        .execute(&mut conn)
        .unwrap();

    let _ = delete_post_file(post.posted_at, &slug);

    StatusCode::NO_CONTENT
}
