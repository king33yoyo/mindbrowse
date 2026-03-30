use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct SearchResult {
    pub title: String,
    pub url: String,
    pub snippet: String,
}

/// Search via SearXNG JSON API
pub fn search(query: &str, max_results: u32, searxng_url: &str) -> Result<Vec<SearchResult>, String> {
    let base = searxng_url.trim_end_matches('/');
    let encoded: String = query
        .chars()
        .map(|c| {
            if c.is_alphanumeric() || c == '-' || c == '_' || c == '.' || c == '~' {
                c.to_string()
            } else {
                format!("%{:02X}", c as u8)
            }
        })
        .collect();

    let url = format!("{}/search?q={}&format=json&categories=general", base, encoded);

    let results = tokio::task::block_in_place(|| {
        let rt = tokio::runtime::Handle::current();
        rt.block_on(async {
            let client = reqwest::Client::builder()
                .build()
                .map_err(|e| e.to_string())?;

            let resp = client
                .get(&url)
                .header("User-Agent", "MindBrowse/0.1")
                .send()
                .await
                .map_err(|e| e.to_string())?;

            if !resp.status().is_success() {
                return Err(format!("SearXNG returned status {}", resp.status()));
            }

            let body: serde_json::Value = resp.json().await.map_err(|e| e.to_string())?;

            let mut results = Vec::new();
            if let Some(arr) = body.get("results").and_then(|v| v.as_array()) {
                for item in arr.iter().take(max_results as usize) {
                    results.push(SearchResult {
                        title: item.get("title").and_then(|v| v.as_str()).unwrap_or("").to_string(),
                        url: item.get("url").and_then(|v| v.as_str()).unwrap_or("").to_string(),
                        snippet: item.get("content").and_then(|v| v.as_str()).unwrap_or("").to_string(),
                    });
                }
            }
            Ok(results)
        })
    })?;

    Ok(results)
}
