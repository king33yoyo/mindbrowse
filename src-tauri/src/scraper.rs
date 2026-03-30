/// Fetch a URL and extract plain text from HTML
pub async fn fetch_content(url: &str) -> Result<String, String> {
    let client = reqwest::Client::builder()
        .build()
        .map_err(|e| e.to_string())?;

    let resp = client
        .get(url)
        .header("User-Agent", "MindBrowse/0.1")
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if !resp.status().is_success() {
        return Err(format!("HTTP {}", resp.status()));
    }

    let html = resp.text().await.map_err(|e| e.to_string())?;

    // Simple HTML tag stripping
    let text = strip_html_tags(&html);
    // Collapse whitespace
    let cleaned: String = text.split_whitespace().collect::<Vec<_>>().join(" ");

    Ok(cleaned)
}

/// Remove HTML tags and decode basic entities
fn strip_html_tags(html: &str) -> String {
    let mut result = String::with_capacity(html.len());
    let mut in_tag = false;
    let mut in_script = false;
    let chars: Vec<char> = html.chars().collect();
    let mut i = 0;

    while i < chars.len() {
        if in_tag {
            if chars[i] == '>' {
                in_tag = false;
                // Check if we just closed a script/style tag
                let tag_start = result.len().saturating_sub(20);
                let recent: String = result.chars().rev().take(20).collect::<Vec<_>>().into_iter().rev().collect();
                if recent.contains("script") || recent.contains("style") {
                    // Mark for skipping content
                }
            }
            i += 1;
            continue;
        }

        if chars[i] == '<' {
            // Check for script/style
            let remaining: String = chars[i..].iter().collect();
            if remaining.starts_with("<script") || remaining.starts_with("<style") {
                in_script = true;
            }
            if remaining.starts_with("</script>") || remaining.starts_with("</style>") {
                in_script = false;
                i += 9; // skip </script>
                continue;
            }
            in_tag = true;
            i += 1;
            continue;
        }

        if !in_script {
            result.push(chars[i]);
        }
        i += 1;
    }

    // Decode common HTML entities
    result = result.replace("&amp;", "&");
    result = result.replace("&lt;", "<");
    result = result.replace("&gt;", ">");
    result = result.replace("&quot;", "\"");
    result = result.replace("&#39;", "'");
    result = result.replace("&nbsp;", " ");

    result
}
