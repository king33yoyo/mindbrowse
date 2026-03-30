import { useState, useRef, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { Message, SearchResult } from "../types";

export default function Sidebar() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const q = input.trim();
    if (!q || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: q }]);
    setLoading(true);

    try {
      // Read configs from localStorage
      const aiStr = localStorage.getItem("mindbrowse-ai");
      const searchStr = localStorage.getItem("mindbrowse-search");

      const ai = aiStr
        ? JSON.parse(aiStr)
        : { apiUrl: "", apiKey: "", model: "", temperature: 0.7 };
      const search = searchStr
        ? JSON.parse(searchStr)
        : { searxngUrl: "https://searx.be", maxResults: 5 };

      if (!ai.apiKey) {
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            content:
              "⚠️ API Key 未配置。\n\n请点击右上角 ⚙️ Settings，配置 AI 模型的 API Key 后再试。",
          },
        ]);
        setLoading(false);
        return;
      }

      // 1. Search web
      const searchResults: SearchResult[] = await invoke("search_web", {
        query: q,
        maxResults: search.maxResults,
        searxngUrl: search.searxngUrl,
      });

      if (!searchResults.length) {
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            content: "未找到相关搜索结果，请尝试其他关键词。",
          },
        ]);
        setLoading(false);
        return;
      }

      // 2. Fetch content for top 3 results
      const topResults = searchResults.slice(0, 3);
      const contentPromises = topResults.map(async (r, i) => {
        try {
          const text: string = await invoke("fetch_content", { url: r.url });
          return `[Source ${i + 1}] ${r.title}\nURL: ${r.url}\n${text.slice(0, 3000)}`;
        } catch {
          return `[Source ${i + 1}] ${r.title}\nURL: ${r.url}\n${r.snippet}`;
        }
      });
      const contents = await Promise.all(contentPromises);

      const context = contents.join("\n\n---\n\n");

      // 3. Ask AI
      const answer: string = await invoke("ask_ai", {
        question: q,
        context,
        apiUrl: ai.apiUrl,
        apiKey: ai.apiKey,
        model: ai.model,
        temperature: ai.temperature,
      });

      setMessages((m) => [
        ...m,
        { role: "assistant", content: answer, sources: searchResults },
      ]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: `❌ 出错了：${err}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-950">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-800">
        <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <span className="text-lg">🧠</span> AI Search
        </h2>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-600 text-sm mt-20">
            Ask me anything...
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-200"
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.content}</div>
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 pt-2 border-t border-gray-700 space-y-1">
                  {msg.sources.map((s, j) => (
                    <a
                      key={j}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-xs text-blue-400 hover:text-blue-300 truncate"
                    >
                      📎 {s.title}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-800 rounded-2xl px-4 py-3 text-sm text-gray-400 animate-pulse">
              Thinking...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-gray-800">
        <div className="flex items-center gap-2 bg-gray-800 rounded-xl px-3 py-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask AI..."
            className="flex-1 bg-transparent text-sm text-gray-200 outline-none placeholder-gray-500"
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="p-1 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:hover:bg-blue-600 transition"
          >
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19V5m0 0l-7 7m7-7l7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
