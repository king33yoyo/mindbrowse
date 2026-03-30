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

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![search_web, ask_ai, fetch_content])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
