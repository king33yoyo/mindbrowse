import { useState, useEffect } from "react";
import type { AiConfig, SearchConfig } from "../types";

interface Props {
  onClose: () => void;
}

const DEFAULT_AI: AiConfig = {
  apiType: "openai",
  apiUrl: "https://api.openai.com/v1",
  apiKey: "",
  model: "gpt-4o-mini",
  temperature: 0.7,
};

const DEFAULT_SEARCH: SearchConfig = {
  searxngUrl: "https://searx.be",
  maxResults: 5,
};

const API_PRESETS: Record<string, { url: string; model: string }> = {
  openai: { url: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  claude: { url: "https://api.anthropic.com/v1", model: "claude-3-haiku-20240307" },
  zhipu: { url: "https://open.bigmodel.cn/api/paas/v4", model: "glm-4-flash" },
  deepseek: { url: "https://api.deepseek.com/v1", model: "deepseek-chat" },
  ollama: { url: "http://localhost:11434/v1", model: "llama3" },
};

export default function Settings({ onClose }: Props) {
  const [ai, setAi] = useState<AiConfig>(DEFAULT_AI);
  const [search, setSearch] = useState<SearchConfig>(DEFAULT_SEARCH);

  useEffect(() => {
    const savedAi = localStorage.getItem("mindbrowse-ai");
    const savedSearch = localStorage.getItem("mindbrowse-search");
    if (savedAi) setAi(JSON.parse(savedAi));
    if (savedSearch) setSearch(JSON.parse(savedSearch));
  }, []);

  const handleApiTypeChange = (type: AiConfig["apiType"]) => {
    const preset = API_PRESETS[type];
    setAi((a) => ({ ...a, apiType: type, apiUrl: preset.url, model: preset.model }));
  };

  const save = () => {
    localStorage.setItem("mindbrowse-ai", JSON.stringify(ai));
    localStorage.setItem("mindbrowse-search", JSON.stringify(search));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-900 rounded-2xl w-[520px] max-h-[80vh] overflow-y-auto shadow-2xl border border-gray-800">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold">Settings</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 text-xl">&times;</button>
        </div>

        <div className="px-6 py-4 space-y-6">
          {/* AI Config */}
          <section>
            <h3 className="text-sm font-medium text-gray-400 mb-3">AI Model</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">API Type</label>
                <select
                  value={ai.apiType}
                  onChange={(e) => handleApiTypeChange(e.target.value as AiConfig["apiType"])}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-blue-500"
                >
                  <option value="openai">OpenAI</option>
                  <option value="claude">Claude</option>
                  <option value="zhipu">智谱 (Zhipu)</option>
                  <option value="deepseek">DeepSeek</option>
                  <option value="ollama">Ollama (Local)</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">API URL</label>
                <input
                  type="text"
                  value={ai.apiUrl}
                  onChange={(e) => setAi((a) => ({ ...a, apiUrl: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">API Key</label>
                <input
                  type="password"
                  value={ai.apiKey}
                  onChange={(e) => setAi((a) => ({ ...a, apiKey: e.target.value }))}
                  placeholder="sk-..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-blue-500 placeholder-gray-600"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Model</label>
                <input
                  type="text"
                  value={ai.model}
                  onChange={(e) => setAi((a) => ({ ...a, model: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Temperature: {ai.temperature.toFixed(1)}</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={ai.temperature}
                  onChange={(e) => setAi((a) => ({ ...a, temperature: parseFloat(e.target.value) }))}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>
          </section>

          {/* Search Config */}
          <section>
            <h3 className="text-sm font-medium text-gray-400 mb-3">Search Engine</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">SearXNG URL</label>
                <input
                  type="text"
                  value={search.searxngUrl}
                  onChange={(e) => setSearch((s) => ({ ...s, searxngUrl: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Max Results: {search.maxResults}</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={search.maxResults}
                  onChange={(e) => setSearch((s) => ({ ...s, maxResults: parseInt(e.target.value) }))}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition"
          >
            Cancel
          </button>
          <button
            onClick={save}
            className="px-4 py-2 text-sm rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
