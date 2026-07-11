/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from "react";
import { usePayroll } from "../context/PayrollContext";
import { PayrollService } from "../services/payrollService";
import { 
  PlusCircle, 
  TrendingUp, 
  Clock, 
  AlertCircle, 
  FileText, 
  Trash2, 
  CalendarDays,
  Coins,
  ChevronRight,
  UserCheck
} from "lucide-react";

export default function Dashboard() {
  const { 
    selectedEmployee, 
    attendances, 
    settings, 
    saveAttendanceLog, 
    deleteAttendanceLog,
    setActiveTab,
    getMonthlySummary
  } = usePayroll();

  const [showLogModal, setShowLogModal] = useState(false);
  const [logForm, setLogForm] = useState({
    date: new Date().toISOString().split("T")[0],
    timeIn: "08:30",
    timeOut: "17:30",
    breakTime: settings.breakTime.toString(),
  });

  // Calculate current month's summaries (e.g., "2026-07")
  const currentMonth = new Date().toISOString().substring(0, 7);
  const summary = getMonthlySummary(currentMonth);

  // Compute stats based on the selected employee's current logs
  const employeeLogs = attendances.filter(a => a.employeeId === selectedEmployee?.id);
  const recentLogs = employeeLogs.slice(0, 5); // Take top 5 recent

  const hourlyRate = selectedEmployee
    ? PayrollService.calculateHourlyRate(selectedEmployee.basicSalary, selectedEmployee.monthlyHours)
    : 0;

  const handleOpenLogModal = () => {
    setLogForm({
      date: new Date().toISOString().split("T")[0],
      timeIn: "08:30",
      timeOut: "17:30",
      breakTime: selectedEmployee ? settings.breakTime.toString() : "1.0",
    });
    setShowLogModal(true);
  };

  const handleLogSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    saveAttendanceLog({
      employeeId: selectedEmployee.id,
      date: logForm.date,
      timeIn: logForm.timeIn,
      timeOut: logForm.timeOut,
      breakTime: parseFloat(logForm.breakTime) || 0,
    });
    setShowLogModal(false);
  };

  return (
    <div id="dashboard-screen" className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Header with Professional Polish Blue Gradient */}
      <header className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-600 p-8 text-white relative shadow-md shrink-0">
        <div className="flex justify-between items-start">
          <div>
            <span className="bg-white/10 text-indigo-100 text-xs px-2.5 py-1 rounded-full font-mono font-medium tracking-wide uppercase">
              System Live • Offline Database
            </span>
            <h1 className="text-3xl font-black tracking-tight mt-1 mb-1">
              {selectedEmployee?.name || "No Employee Selected"}'s Payroll
            </h1>
            <p className="text-indigo-100 text-xs flex items-center gap-1.5 font-medium">
              <CalendarDays size={14} />
              Current Calculation Cycle: July 2026
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleOpenLogModal}
              className="bg-emerald-500 hover:bg-emerald-600 shadow-md text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold text-xs uppercase tracking-wider transition-all"
            >
              <PlusCircle size={16} />
              Log Attendance
            </button>
            <button 
              onClick={() => setActiveTab("reports")}
              className="bg-white/20 hover:bg-white/30 backdrop-blur-md px-5 py-2.5 rounded-xl flex items-center gap-2 font-semibold text-xs uppercase tracking-wider transition-all"
            >
              <FileText size={16} />
              Export PDF
            </button>
          </div>
        </div>
        
        {/* Floating Bento Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8 translate-y-6">
          <div className="bg-white p-5 rounded-2xl shadow-xl border border-slate-100/80 flex flex-col justify-between min-h-[105px]">
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Coins size={12} className="text-slate-400" />
                Gross Salary
              </p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">
                {settings.currency}{summary.grossSalary.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-1 mt-1">
              <TrendingUp size={12} />
              Includes overtime & sunday multipliers
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-xl border border-slate-100/80 flex flex-col justify-between min-h-[105px]">
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Clock size={12} className="text-slate-400" />
                Regular Hours
              </p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">
                {summary.regularHours.toFixed(1)}h
              </p>
            </div>
            <p className="text-[10px] text-slate-500 font-bold font-mono">
              Base: {settings.currency}{hourlyRate.toFixed(2)}/hr rate
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-xl border border-slate-100/80 flex flex-col justify-between min-h-[105px]">
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Overtime Hours</p>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">
                {summary.overtimeHours.toFixed(1)}h
              </p>
            </div>
            <p className="text-[10px] text-amber-600/90 font-bold flex items-center gap-1">
              +{settings.currency}{summary.overtimePay.toFixed(2)} ({settings.overtimeRate}x multiplier)
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-xl border border-slate-100/80 flex flex-col justify-between min-h-[105px]">
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Sunday Hours</p>
              <p className="text-2xl font-extrabold text-indigo-600 mt-1">
                {summary.sundayHours.toFixed(1)}h
              </p>
            </div>
            <p className="text-[10px] text-indigo-600 font-extrabold flex items-center gap-1">
              +{settings.currency}{summary.sundayPay.toFixed(2)} (Double 2.0x Rate)
            </p>
          </div>
        </div>
      </header>

      {/* Main Content Sections */}
      <div className="flex-1 p-8 pt-16 flex flex-col lg:flex-row gap-8 overflow-hidden bg-slate-50">
        {/* Left Section: Recent Attendance Ledger */}
        <div className="flex-[2] bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full min-h-[300px]">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
              <h2 className="font-extrabold text-slate-800 text-sm tracking-tight">Recent Activity Ledger</h2>
              <p className="text-[10px] text-slate-400 font-medium">Showing up to 5 logs of current employee</p>
            </div>
            <button 
              onClick={() => setActiveTab("attendance")}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1"
            >
              Manage Log Book <ChevronRight size={14} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {recentLogs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mb-3">
                  <CalendarDays size={24} />
                </div>
                <h3 className="font-bold text-slate-700 text-sm">No attendance recorded</h3>
                <p className="text-xs text-slate-400 max-w-xs mt-1">
                  Start logging your daily times to view calculations.
                </p>
                <button 
                  onClick={handleOpenLogModal}
                  className="mt-4 px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl hover:bg-indigo-700 transition-all shadow"
                >
                  Log First Day
                </button>
              </div>
            ) : (
              <table className="w-full text-left">
                <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-white sticky top-0 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 font-extrabold">Day & Date</th>
                    <th className="px-4 py-4 font-extrabold">Timesheet</th>
                    <th className="px-4 py-4 font-extrabold text-center">Break</th>
                    <th className="px-4 py-4 font-extrabold text-right">Work hrs</th>
                    <th className="px-4 py-4 font-extrabold text-right">Earned</th>
                    <th className="px-6 py-4 font-extrabold text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentLogs.map((log) => {
                    const isSunday = log.dayOfWeek === "Sunday";
                    const isSaturday = log.dayOfWeek === "Saturday";
                    let rowBgClass = "";
                    let labelClass = "text-slate-900";
                    
                    if (isSunday) {
                      rowBgClass = "bg-indigo-50/20";
                      labelClass = "text-indigo-700 font-semibold";
                    } else if (isSaturday) {
                      rowBgClass = "bg-amber-50/20";
                    }

                    return (
                      <tr key={log.id} className={`hover:bg-slate-50/80 transition-colors ${rowBgClass}`}>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className={`text-xs font-semibold ${labelClass}`}>{log.date}</span>
                            <span className="text-[10px] text-emerald-600 font-bold tracking-tight">{PayrollService.convertADtoBS(log.date)}</span>
                            <span className="text-[10px] text-slate-400 font-medium">{log.dayOfWeek}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-600 font-mono">
                          {PayrollService.formatTo12Hour(log.timeIn)} - {PayrollService.formatTo12Hour(log.timeOut)}
                        </td>
                        <td className="px-4 py-4 text-xs text-center text-slate-400 font-mono">
                          {log.breakTime > 0 ? `${log.breakTime.toFixed(1)}h` : "-"}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex flex-col items-end">
                            <span className="text-xs font-bold text-slate-800 font-mono">{log.workedHours.toFixed(1)}h</span>
                            {log.overtimeHours > 0 && (
                              <span className="text-[9px] text-amber-600 font-extrabold font-mono">+{log.overtimeHours.toFixed(1)} OT</span>
                            )}
                            {log.sundayHours > 0 && (
                              <span className="text-[9px] text-indigo-600 font-extrabold font-mono">+{log.sundayHours.toFixed(1)} SUN</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <span className="text-xs font-black text-slate-900 font-mono">
                            {settings.currency}{log.dailySalary.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => deleteAttendanceLog(log.id)}
                            className="p-1.5 text-slate-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                            title="Delete log"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right Section: Core Parameters & Quick PDF CTA */}
        <div className="flex-1 flex flex-col gap-6 justify-between lg:max-w-md">
          {/* Base Configuration Parameters Card */}
          <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col">
            <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-1.5">
              <UserCheck size={14} className="text-slate-500" />
              Calculation Base
            </h3>
            <div className="space-y-3.5 flex-1">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                <span className="text-xs text-slate-400 font-medium">Basic Salary</span>
                <span className="text-sm font-bold font-mono">
                  {settings.currency}{selectedEmployee?.basicSalary.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                <span className="text-xs text-slate-400 font-medium">Monthly Working Hours</span>
                <span className="text-sm font-bold font-mono">{selectedEmployee?.monthlyHours} hrs</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                <span className="text-xs text-slate-400 font-medium">Calculated Hourly Rate</span>
                <span className="text-sm font-bold text-emerald-400 font-mono">
                  {settings.currency}{hourlyRate.toFixed(2)}/hr
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                <span className="text-xs text-slate-400 font-medium">Overtime Multiplier</span>
                <span className="text-xs font-black text-amber-400 font-mono">{settings.overtimeRate}x</span>
              </div>
              <div className="flex justify-between items-center pb-1">
                <span className="text-xs text-slate-400 font-medium">Sunday Multiplier</span>
                <span className="text-xs font-black text-indigo-400 font-mono">{settings.sundayRate}x (Double)</span>
              </div>
            </div>
            
            <button 
              onClick={() => setActiveTab("settings")}
              className="w-full mt-4 py-3 bg-slate-800 hover:bg-indigo-600 rounded-xl text-[10px] font-extrabold transition-all text-center tracking-wider uppercase border border-slate-800 hover:border-indigo-600"
            >
              Adjust Base Rules
            </button>
          </div>

          {/* PDF Payslip Readiness CTA */}
          <div className="bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-3xl p-6 flex flex-col items-center justify-center text-center shadow-inner">
            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-3 shadow-sm">
              <FileText size={22} />
            </div>
            <h4 className="font-extrabold text-indigo-950 text-sm tracking-tight">Payslip Generator</h4>
            <p className="text-[11px] text-indigo-600/80 mt-1 max-w-[220px]">
              Review hours, custom multiplier rates, and export structured PDF statements instantly.
            </p>
            <button 
              onClick={() => setActiveTab("reports")}
              className="mt-4 text-[10px] font-extrabold tracking-wider bg-indigo-600 text-white px-6 py-2.5 rounded-full hover:shadow-lg hover:bg-indigo-700 transition-all uppercase"
            >
              Preview Payslip Document
            </button>
          </div>
        </div>
      </div>

      {/* Modern Material-Style Log Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden animate-in fade-in duration-200">
            <div className="bg-gradient-to-r from-indigo-700 to-indigo-600 p-6 text-white flex justify-between items-center">
              <div>
                <h3 className="text-lg font-black tracking-tight">Log Attendance</h3>
                <p className="text-xs text-indigo-100">Calculations run automatically upon submitting.</p>
              </div>
              <button 
                onClick={() => setShowLogModal(false)}
                className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleLogSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={logForm.date}
                  onChange={(e) => setLogForm({ ...logForm, date: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                <p className="text-[10px] text-emerald-600 font-extrabold tracking-tight mt-1.5 flex items-center gap-1.5">
                  <span className="inline-block px-1.5 py-0.5 bg-emerald-50 rounded border border-emerald-100">B.S. Date</span>
                  <span>{PayrollService.convertADtoBS(logForm.date)}</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                    Time In (24h)
                  </label>
                  <input
                    type="time"
                    required
                    value={logForm.timeIn}
                    onChange={(e) => setLogForm({ ...logForm, timeIn: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                    Time Out (24h)
                  </label>
                  <input
                    type="time"
                    required
                    value={logForm.timeOut}
                    onChange={(e) => setLogForm({ ...logForm, timeOut: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                  Break Duration (Hours)
                </label>
                <select
                  value={logForm.breakTime}
                  onChange={(e) => setLogForm({ ...logForm, breakTime: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-medium bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="0.0">No Break</option>
                  <option value="0.5">30 Minutes (0.5h)</option>
                  <option value="1.0">1 Hour (1.0h)</option>
                  <option value="1.5">1.5 Hours (1.5h)</option>
                  <option value="2.0">2 Hours (2.0h)</option>
                </select>
              </div>

              {/* Display Helper Warning regarding Saturday/Sunday break calculation */}
              {new Date(logForm.date).getDay() === 0 && (
                <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl flex gap-2 items-start text-[10px] text-indigo-700 font-semibold">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>Sunday Rules applied: All hours calculated at 2.0x Double Pay, no break is subtracted.</span>
                </div>
              )}

              {new Date(logForm.date).getDay() === 6 && (
                <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl flex gap-2 items-start text-[10px] text-amber-700 font-semibold">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>Saturday Rules applied: Max 6.0 Regular hours; overtime calculations start past 6.0 hours.</span>
                </div>
              )}

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-extrabold tracking-wider uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold tracking-wider uppercase shadow-md shadow-indigo-600/10"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
