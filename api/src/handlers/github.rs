use once_cell::sync::Lazy;
use tokio::sync::RwLock;

use crate::{
    model::GitHubStats,
    services::github::{build_stats, fetch_github_raw},
};

static CACHE: Lazy<RwLock<Option<GitHubStats>>> = Lazy::new(|| RwLock::new(None));

pub async fn refresh_cache() {
    let token = std::env::var("GITHUB_TOKEN").unwrap();
    let raw = fetch_github_raw(&token).await;
    let stats = build_stats(raw);
    *CACHE.write().await = Some(stats);
}

pub async fn start_refresh_loop() {
    loop {
        tokio::time::sleep(tokio::time::Duration::from_secs(20 * 60)).await;
        refresh_cache().await;
    }
}

pub async fn get_stats() -> axum::response::Response {
    use axum::response::IntoResponse;
    let cache = CACHE.read().await;
    match &*cache {
        Some(stats) => axum::Json(stats.clone()).into_response(),
        None => axum::http::StatusCode::SERVICE_UNAVAILABLE.into_response(),
    }
}
