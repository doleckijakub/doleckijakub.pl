diesel::table! {
    posts (slug) {
        slug -> Text,
        title -> Text,
        reading_time_min -> Int4,
        posted_at -> Timestamptz,
    }
}

diesel::table! {
    tags (name) {
        name -> Text,
        color -> Text,
    }
}

diesel::table! {
    post_tags (post_slug, tag_name) {
        post_slug -> Text,
        tag_name -> Text,
    }
}

diesel::joinable!(post_tags -> posts (post_slug));
diesel::joinable!(post_tags -> tags (tag_name));

diesel::allow_tables_to_appear_in_same_query!(posts, tags, post_tags,);
