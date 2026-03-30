use serde_json::json;

/// Call an OpenAI-compatible chat completions API
pub async fn ask(
    question: &str,
    context: &str,
    api_url: &str,
    api_key: &str,
    model: &str,
    temperature: f32,
) -> Result<String, String> {
    let url = format!("{}/chat/completions", api_url.trim_end_matches('/'));

    let client = reqwest::Client::builder()
        .build()
        .map_err(|e| e.to_string())?;

    let body = json!({
        "model": model,
        "temperature": temperature,
        "messages": [
            {
                "role": "system",
                "content": "You are a helpful assistant. Answer based on the provided context."
            },
            {
                "role": "user",
                "content": format!("Context:\n{}\n\nQuestion: {}", context, question)
            }
        ]
    });

    let mut req = client
        .post(&url)
        .header("Content-Type", "application/json")
        .json(&body);

    if !api_key.is_empty() {
        req = req.header("Authorization", format!("Bearer {}", api_key));
    }

    let resp = req.send().await.map_err(|e| e.to_string())?;

    if !resp.status().is_success() {
        let status = resp.status();
        let text = resp.text().await.unwrap_or_default();
        return Err(format!("API error {}: {}", status, text));
    }

    let data: serde_json::Value = resp.json().await.map_err(|e| e.to_string())?;

    data["choices"][0]["message"]["content"]
        .as_str()
        .map(|s| s.to_string())
        .ok_or_else(|| "No response content in API reply".to_string())
}
