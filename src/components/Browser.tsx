import { useState, useCallback } from "react";
import { WebviewWindow } from "@tauri-apps/api/webviewWindow";

interface Props {
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
}

export default function Browser({ onToggleSidebar, onOpenSettings }: Props) {
  const [url, setUrl] = useState("https://www.google.com");
  const [inputValue, setInputValue] = useState("");

  const openInNewWindow = useCallback(async (targetUrl: string) => {
    try {
      // Use unique label based on URL hash to allow multiple windows
      const label = `browser_${Date.now()}`;
      const webview = new WebviewWindow(label, {
        url: targetUrl,
        title: "MindBrowse",
        width: 1200,
        height: 800,
        center: true,
      });
      webview.once("tauri://error", (e) => {
        console.error("Failed to open window:", e);
      });
    } catch (err) {
      console.error("Failed to create window:", err);
    }
  }, []);

  const navigate = useCallback(() => {
    const val = inputValue.trim();
    if (!val) return;
    let targetUrl: string;
    if (/^https?:\/\//.test(val)) {
      targetUrl = val;
    } else if (/^[\w-]+\.[\w]{2,}/.test(val)) {
      targetUrl = "https://" + val;
    } else {
      targetUrl = `https://www.google.com/search?q=${encodeURIComponent(val)}`;
    }
    setUrl(targetUrl);
    openInNewWindow(targetUrl);
  }, [inputValue, openInNewWindow]);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-gray-900 border-b border-gray-800">
        {/* Nav buttons */}
        <button
          onClick={() => openInNewWindow(url)}
          className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition"
          title="Open in new window"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          onClick={() => openInNewWindow(url)}
          className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition"
          title="Open in new window"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <button
          onClick={() => openInNewWindow(url)}
          className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition"
          title="Refresh / Open in new window"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>

        {/* Address bar */}
        <div className="flex-1 flex items-center bg-gray-800 rounded-lg px-3 py-1.5">
          <svg className="w-4 h-4 mr-2 text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={inputValue || url}
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={(e) => e.target.select()}
            onKeyDown={(e) => e.key === "Enter" && navigate()}
            className="flex-1 bg-transparent text-sm text-gray-200 outline-none placeholder-gray-500"
            placeholder="Search or enter URL..."
          />
        </div>

        {/* Sidebar toggle */}
        <button
          onClick={onToggleSidebar}
          className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition"
          title="Toggle AI sidebar"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </button>

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          className="p-1.5 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition"
          title="Settings"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>

      {/* Placeholder - web pages open in new WebviewWindows */}
      <div className="flex-1 bg-gray-950 flex flex-col items-center justify-center gap-3 text-gray-500">
        <svg className="w-16 h-16 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
        <p className="text-sm">Enter a URL or search query above to open in a new window</p>
        <p className="text-xs text-gray-600">Current URL: {url}</p>
      </div>
    </div>
  );
}
