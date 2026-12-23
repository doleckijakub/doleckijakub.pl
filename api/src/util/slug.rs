use crate::schema::posts;
use diesel::prelude::*;

const FALLBACK_SLUG: &str = "post";

fn slugify(title: &str) -> String {
    let ascii = deunicode::deunicode(title).to_lowercase();

    let slug = ascii
        .split(|c: char| !c.is_ascii_alphanumeric())
        .filter(|part| !part.is_empty())
        .collect::<Vec<_>>()
        .join("-");

    if slug.is_empty() {
        FALLBACK_SLUG.to_string()
    } else {
        slug
    }
}

pub fn generate_slug(conn: &mut PgConnection, title: &str) -> QueryResult<String> {
    let base = slugify(title);

    for n in 1.. {
        let slug = if n == 1 {
            base.clone()
        } else {
            format!("{base}-{n}")
        };

        let taken: bool =
            diesel::select(diesel::dsl::exists(posts::table.find(&slug))).get_result(conn)?;

        if !taken {
            return Ok(slug);
        }
    }

    unreachable!()
}

#[cfg(test)]
mod tests {
    use super::slugify;

    #[test]
    fn basic() {
        assert_eq!(slugify("Hello, World!"), "hello-world");
        assert_eq!(slugify("  --Rust & C++ 2026--  "), "rust-c-2026");
    }

    #[test]
    fn transliterates() {
        assert_eq!(slugify("Zażółć gęślą jaźń"), "zazolc-gesla-jazn");
    }

    #[test]
    fn never_empty() {
        assert_eq!(slugify(""), "post");
        assert_eq!(slugify("!!!"), "post");
    }
}
