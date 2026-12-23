use diesel::dsl::count;
use diesel::prelude::*;

use crate::model::Tag;
use crate::schema::{post_tags, tags};

const TAG_COLORS: &[&str] = &[
    "red", "orange", "amber", "yellow", "lime", "green", "emerald", "teal", "cyan", "sky", "blue",
    "indigo", "violet", "purple", "fuchsia", "pink", "rose", "slate", "gray", "zinc", "neutral",
    "stone", "mauve", "olive", "mist", "taupe",
];

fn pick_tag_color(conn: &mut PgConnection) -> QueryResult<String> {
    use crate::schema::tags::dsl::*;

    let usage: Vec<(String, i64)> = tags
        .group_by(color)
        .select((color, count(name)))
        .load(conn)?;

    let mut counts = std::collections::HashMap::new();
    for c in TAG_COLORS {
        counts.insert(*c, 0);
    }

    for (c, cnt) in usage {
        counts.insert(Box::leak(c.into_boxed_str()), cnt);
    }

    let min = counts.values().min().unwrap();

    let candidates: Vec<_> = counts
        .iter()
        .filter(|(_, v)| *v == min)
        .map(|(k, _)| k)
        .collect();

    Ok(candidates[rand::random::<u32>() as usize % candidates.len()].to_string())
}

pub fn load_tags(conn: &mut PgConnection, post_slug_val: &str) -> Vec<Tag> {
    tags::table
        .inner_join(post_tags::table.on(post_tags::tag_name.eq(tags::name)))
        .filter(post_tags::post_slug.eq(post_slug_val))
        .select((tags::name, tags::color))
        .load::<Tag>(conn)
        .unwrap_or_default()
}

pub fn ensure_tag(conn: &mut PgConnection, tag_name_val: &str) {
    let exists = tags::table
        .find(tag_name_val)
        .first::<(String, String)>(conn)
        .optional()
        .unwrap();

    if exists.is_none() {
        let color = pick_tag_color(conn).unwrap();

        diesel::insert_into(tags::table)
            .values((tags::name.eq(tag_name_val), tags::color.eq(color)))
            .execute(conn)
            .unwrap();
    }
}

pub fn attach_tag(conn: &mut PgConnection, slug: &str, tag: &str) {
    diesel::insert_into(post_tags::table)
        .values((post_tags::post_slug.eq(slug), post_tags::tag_name.eq(tag)))
        .on_conflict_do_nothing()
        .execute(conn)
        .unwrap();
}
