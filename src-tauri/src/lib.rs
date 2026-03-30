mod search;
mod ai;
mod scraper;

use search::SearchResult;

#[tauri::command]
fn search_web(query: String, max_results: u32, searxng_url: String) -> Result<Vec<SearchResult>, String> {
    search::search(&query, max_results, &searxng_url)
}

#[tauri::command]
async fn ask_ai(question: String, context: String, api_url: String, api_key: String, model: String, temperature: f32) -> Result<String, String> {
    ai::ask(&question, &context, &api_url, &api_key, &model, temperature).await
}

#[tauri::command]
async fn fetch_content(url: String) -> Result<String, String> {
    scraper::fetch_content(&url).await
}

#[tauri::command]
async fn create_browser_window(app: tauri::AppHandle, url: String) -> Result<(), String> {
    use tauri::WebviewWindowBuilder;
    WebviewWindowBuilder::new(
        &app,
        format!("browser_{}", url.len()),
        tauri::WebviewUrl::External(url.parse().map_err(|e: url::ParseError| e.to_string())?),
    )
    .title("MindBrowse")
    .inner_size(1200.0, 800.0)
    .build()
    .map_err(|e| e.to_string())?;
    Ok(())
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![search_web, ask_ai, fetch_content, create_browser_window])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
