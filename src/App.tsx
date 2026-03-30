import { useState } from "react";
import Browser from "./components/Browser";
import Sidebar from "./components/Sidebar";
import Settings from "./components/Settings";

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-950 text-gray-100 overflow-hidden">
      {/* Settings modal */}
      {settingsOpen && <Settings onClose={() => setSettingsOpen(false)} />}

      {/* Main content */}
      <div className="flex flex-1 min-h-0">
        {/* Browser area */}
        <div className="flex-1 flex flex-col min-w-0">
          <Browser
            onToggleSidebar={() => setSidebarOpen((o) => !o)}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        </div>

        {/* AI Sidebar */}
        {sidebarOpen && (
          <div className="w-96 border-l border-gray-800 flex flex-col">
            <Sidebar />
          </div>
        )}
      </div>
    </div>
  );
}
