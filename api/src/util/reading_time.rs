pub fn estimate_reading_time(content: &str) -> i32 {
    let words = content.split_whitespace().count();
    let wpm = 200.0;

    ((words as f64 / wpm).ceil() as i32).max(1)
}
