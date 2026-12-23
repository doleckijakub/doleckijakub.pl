use axum::{
    Router,
    extract::Request,
    middleware::{self, Next},
    response::Response,
    routing,
};
use diesel::{Connection, pg::Pg};
use diesel_migrations::{EmbeddedMigrations, MigrationHarness, embed_migrations};
use tower_cookies::CookieManagerLayer;

pub mod db;
pub mod model;
pub mod schema;

pub mod services {
    pub mod blog;
    pub mod github;
}

pub mod handlers {
    pub mod admin;
    pub mod blog;
    pub mod github;
}

pub mod util {
    pub mod reading_time;
    pub mod slug;
    pub mod tags;
}

pub const MIGRATIONS: EmbeddedMigrations = embed_migrations!("migrations");

fn run_migrations(
    connection: &mut impl MigrationHarness<Pg>,
) -> Result<(), Box<dyn std::error::Error + Send + Sync + 'static>> {
    connection.run_pending_migrations(MIGRATIONS)?;

    Ok(())
}

async fn log(req: Request, next: Next) -> Response {
    let uri = req.uri().clone();
    let res = next.run(req).await;

    println!("{} {}", uri, res.status().as_u16());

    res
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let database_url = std::env::var("DATABASE_URL")?;

    {
        let mut conn = diesel::PgConnection::establish(&database_url)?;
        run_migrations(&mut conn).expect("Migrations failed");
    }

    let pool = db::establish_pool(&database_url);

    let allowed_origins = [
        "http://localhost",
        "http://localhost:4080",
        "https://doleckijakub.pl",
        "http://blog.localhost",
        "http://blog.localhost:4080",
        "https://blog.doleckijakub.pl",
        "http://admin.localhost",
        "http://admin.localhost:4080",
        "https://admin.doleckijakub.pl",
    ];

    let app = Router::new()
        // admin API
        .route(
            "/admin/session",
            routing::get(handlers::admin::session_check),
        )
        .route("/admin/login", routing::post(handlers::admin::login_submit))
        .route("/admin/logout", routing::post(handlers::admin::logout))
        .route(
            "/admin/blog",
            routing::post(handlers::admin::create_blog_post)
                .route_layer(middleware::from_fn(handlers::admin::require_admin)),
        )
        .route(
            "/admin/blog/preview",
            routing::post(handlers::admin::preview_blog_post)
                .route_layer(middleware::from_fn(handlers::admin::require_admin)),
        )
        .route(
            "/admin/blog/{slug}",
            routing::delete(handlers::admin::delete_blog_post)
                .route_layer(middleware::from_fn(handlers::admin::require_admin)),
        )
        // github API
        .route("/github", routing::get(handlers::github::get_stats))
        // blog API
        .route("/blog", routing::get(handlers::blog::list_posts))
        .route("/blog/{slug}", routing::get(handlers::blog::get_post))
        //
        .with_state(pool)
        .layer(CookieManagerLayer::new())
        .layer(middleware::from_fn(log))
        // healthcheck
        .route(
            "/",
            routing::get(|| async { axum::Json(serde_json::json!({ "ok": true })) }),
        )
        .layer(
            tower_http::cors::CorsLayer::new()
                .allow_origin(
                    allowed_origins
                        .iter()
                        .map(|o| o.parse::<http::HeaderValue>().unwrap())
                        .collect::<Vec<_>>(),
                )
                .allow_methods([
                    http::Method::GET,
                    http::Method::POST,
                    http::Method::PUT,
                    http::Method::DELETE,
                    http::Method::OPTIONS,
                ])
                .allow_headers([
                    http::header::AUTHORIZATION,
                    http::header::CONTENT_TYPE,
                    http::header::ACCEPT,
                ])
                .allow_credentials(true),
        );

    handlers::github::refresh_cache().await;
    tokio::spawn(handlers::github::start_refresh_loop());

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3001").await?;

    axum::serve(listener, app.into_make_service()).await?;

    Ok(())
}
