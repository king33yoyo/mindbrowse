export interface AiConfig {
  apiType: "openai" | "claude" | "zhipu" | "deepseek" | "ollama";
  apiUrl: string;
  apiKey: string;
  model: string;
  temperature: number;
}

export interface SearchConfig {
  searxngUrl: string;
  maxResults: number;
}

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: SearchResult[];
}
