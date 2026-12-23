use std::{fs, path::PathBuf};

use chrono::{DateTime, Utc};

use crate::model::blog_post_content_path;

pub fn write_post_file(
    posted_at: DateTime<Utc>,
    slug: &str,
    content: &str,
) -> std::io::Result<String> {
    let file_path = blog_post_content_path(posted_at, slug);

    fs::create_dir_all(PathBuf::from(&file_path).parent().unwrap())?;
    fs::write(&file_path, content)?;

    Ok(file_path)
}

pub fn delete_post_file(posted_at: DateTime<Utc>, slug: &str) -> std::io::Result<()> {
    let file_path = PathBuf::from(blog_post_content_path(posted_at, slug));
    fs::remove_file(&file_path)?;

    let root = PathBuf::from("/app/blog/posts");
    let mut dir = file_path.parent().unwrap().to_path_buf();

    while dir != root {
        if fs::read_dir(&dir)?.next().is_none() {
            fs::remove_dir(&dir)?;
            dir = dir.parent().unwrap().to_path_buf();
        } else {
            break;
        }
    }

    Ok(())
}
