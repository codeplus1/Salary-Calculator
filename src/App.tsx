/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { PayrollProvider, usePayroll } from "./context/PayrollContext";
import Splash from "./screens/Splash";
import Dashboard from "./screens/Dashboard";
import AttendanceScreen from "./screens/AttendanceScreen";
import ReportScreen from "./screens/ReportScreen";
import SettingsScreen from "./screens/SettingsScreen";
import { 
  LayoutDashboard, 
  CalendarCheck, 
  FileSpreadsheet, 
  Settings, 
  Coins 
} from "lucide-react";

function MainAppContent() {
  const { activeTab, setActiveTab, selectedEmployee, settings } = usePayroll();

  // Get first characters as initials for the avatar
  const getInitials = (name: string) => {
    if (!name) return "EE";
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const renderActiveScreen = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "attendance":
        return <AttendanceScreen />;
      case "reports":
        return <ReportScreen />;
      case "settings":
        return <SettingsScreen />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 select-none">
        <div>
          {/* Sidebar App Logo */}
          <div className="p-8 flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Coins size={20} className="stroke-[2.5]" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-white tracking-tight text-lg leading-tight">PayrollPro</span>
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Offline Panel</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-4 py-2 space-y-1.5">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all ${
                activeTab === "dashboard"
                  ? "text-white bg-indigo-600 shadow-lg shadow-indigo-600/15"
                  : "hover:bg-slate-800/60 hover:text-white"
              }`}
            >
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab("attendance")}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all ${
                activeTab === "attendance"
                  ? "text-white bg-indigo-600 shadow-lg shadow-indigo-600/15"
                  : "hover:bg-slate-800/60 hover:text-white"
              }`}
            >
              <CalendarCheck size={16} />
              <span>Attendance</span>
            </button>

            <button
              onClick={() => setActiveTab("reports")}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all ${
                activeTab === "reports"
                  ? "text-white bg-indigo-600 shadow-lg shadow-indigo-600/15"
                  : "hover:bg-slate-800/60 hover:text-white"
              }`}
            >
              <FileSpreadsheet size={16} />
              <span>Reports & PDF</span>
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all ${
                activeTab === "settings"
                  ? "text-white bg-indigo-600 shadow-lg shadow-indigo-600/15"
                  : "hover:bg-slate-800/60 hover:text-white"
              }`}
            >
              <Settings size={16} />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* Selected Employee card on Sidebar bottom */}
        <div className="p-6 border-t border-slate-800/80 bg-slate-950/25">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center text-xs font-black tracking-wider border border-slate-700/50 uppercase">
              {getInitials(selectedEmployee?.name || "EE")}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-black text-white truncate">
                {selectedEmployee?.name || "No Active Selected"}
              </p>
              <p className="text-[10px] text-indigo-400 font-extrabold tracking-widest uppercase truncate">
                {settings.currency}{selectedEmployee?.basicSalary.toLocaleString()} Base Rate
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {renderActiveScreen()}
      </main>
    </div>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <Splash onFinish={() => setShowSplash(false)} />;
  }

  return (
    <PayrollProvider>
      <MainAppContent />
    </PayrollProvider>
  );
}
