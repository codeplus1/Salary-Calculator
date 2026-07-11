/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from "react";
import { usePayroll } from "../context/PayrollContext";
import { PayrollService } from "../services/payrollService";
import { 
  Calendar, 
  Trash2, 
  Edit3, 
  Plus, 
  Clock, 
  Check, 
  AlertTriangle,
  User,
  Coffee,
  X
} from "lucide-react";

export default function AttendanceScreen() {
  const { 
    selectedEmployee, 
    attendances, 
    settings, 
    saveAttendanceLog, 
    deleteAttendanceLog 
  } = usePayroll();

  const [searchQuery, setSearchQuery] = useState("");
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Form Fields
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [timeIn, setTimeIn] = useState("08:30");
  const [timeOut, setTimeOut] = useState("17:30");
  const [breakTime, setBreakTime] = useState(1.0);

  // Fetch only logs pertaining to the selected employee
  const employeeLogs = attendances.filter(a => a.employeeId === selectedEmployee?.id);

  // Filter based on search query (Month name, Date, or Day)
  const filteredLogs = employeeLogs.filter(log => {
    const term = searchQuery.toLowerCase();
    return log.date.includes(term) || log.dayOfWeek.toLowerCase().includes(term);
  });

  const handleCreateNewClick = () => {
    setEditingLogId(null);
    setDate(new Date().toISOString().split("T")[0]);
    setTimeIn("08:30");
    setTimeOut("17:30");
    setBreakTime(settings.breakTime);
    setShowForm(true);
  };

  const handleEditClick = (log: any) => {
    setEditingLogId(log.id);
    setDate(log.date);
    setTimeIn(log.timeIn);
    setTimeOut(log.timeOut);
    setBreakTime(log.breakTime);
    setShowForm(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    saveAttendanceLog({
      id: editingLogId || undefined,
      employeeId: selectedEmployee.id,
      date,
      timeIn,
      timeOut,
      breakTime,
    });

    setShowForm(false);
    setEditingLogId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this attendance log?")) {
      deleteAttendanceLog(id);
    }
  };

  const getDayRowStyle = (day: string) => {
    if (day === "Sunday") return "bg-indigo-50/20 text-indigo-900 border-l-4 border-indigo-600";
    if (day === "Saturday") return "bg-amber-50/20 text-amber-900 border-l-4 border-amber-500";
    return "border-l-4 border-slate-200";
  };

  return (
    <div id="attendance-screen" className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0 shadow-sm">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Calendar className="text-indigo-600" />
            Timesheet Ledger Logs
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            Manage daily records for <span className="font-bold text-indigo-600">{selectedEmployee?.name}</span>
          </p>
        </div>

        <div className="flex gap-2.5 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search by date or day..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 border border-slate-200 rounded-xl text-xs w-full md:w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
          />
          <button
            onClick={handleCreateNewClick}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl flex items-center gap-1.5 shrink-0 shadow-sm shadow-indigo-600/10"
          >
            <Plus size={16} />
            Log Log
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Hand: Attendance History Table */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <table className="w-full text-left">
              <thead className="text-[10px] text-slate-400 uppercase tracking-widest bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-extrabold">Day & Date</th>
                  <th className="px-4 py-4 font-extrabold">Check In/Out</th>
                  <th className="px-4 py-4 font-extrabold text-center">Break</th>
                  <th className="px-4 py-4 font-extrabold text-right">Worked Hrs</th>
                  <th className="px-4 py-4 font-extrabold text-right">Regular</th>
                  <th className="px-4 py-4 font-extrabold text-right">Overtime</th>
                  <th className="px-4 py-4 font-extrabold text-right">Sunday</th>
                  <th className="px-4 py-4 font-extrabold text-right">Salary</th>
                  <th className="px-6 py-4 font-extrabold text-center">Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-16 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <Clock size={36} className="text-slate-300 mb-3" />
                        <h3 className="font-bold text-slate-700 text-sm">No records found</h3>
                        <p className="text-xs text-slate-400 mt-1">
                          Create logs using the button on the top right.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className={`hover:bg-slate-50/50 transition-colors ${getDayRowStyle(log.dayOfWeek)}`}>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-900">{log.date}</span>
                          <span className="text-[10px] text-emerald-600 font-bold tracking-tight">{PayrollService.convertADtoBS(log.date)}</span>
                          <span className="text-[9px] text-slate-400 uppercase tracking-wide font-extrabold">{log.dayOfWeek}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-mono text-slate-600">
                        {PayrollService.formatTo12Hour(log.timeIn)} - {PayrollService.formatTo12Hour(log.timeOut)}
                      </td>
                      <td className="px-4 py-4 text-xs text-center text-slate-400 font-mono">
                        {log.breakTime > 0 ? `${log.breakTime.toFixed(1)}h` : "-"}
                      </td>
                      <td className="px-4 py-4 text-xs text-right font-semibold text-slate-800 font-mono">
                        {log.workedHours.toFixed(1)}h
                      </td>
                      <td className="px-4 py-4 text-xs text-right text-slate-600 font-mono">
                        {log.regularHours > 0 ? `${log.regularHours.toFixed(1)}h` : "-"}
                      </td>
                      <td className="px-4 py-4 text-xs text-right text-amber-600 font-mono">
                        {log.overtimeHours > 0 ? `${log.overtimeHours.toFixed(1)}h` : "-"}
                      </td>
                      <td className="px-4 py-4 text-xs text-right text-indigo-600 font-mono">
                        {log.sundayHours > 0 ? `${log.sundayHours.toFixed(1)}h` : "-"}
                      </td>
                      <td className="px-4 py-4 text-xs text-right font-black text-slate-900 font-mono">
                        {settings.currency}{log.dailySalary.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => handleEditClick(log)}
                            className="p-1 text-slate-400 hover:text-indigo-600 rounded hover:bg-indigo-50 transition-colors"
                            title="Edit entry"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(log.id)}
                            className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 transition-colors"
                            title="Delete entry"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Hand: Interactive Log Form Panel */}
        {showForm && (
          <div className="w-full lg:w-96 p-6 border-t lg:border-t-0 lg:border-l border-slate-200 bg-white shadow-xl lg:shadow-none flex flex-col shrink-0 animate-in slide-in-from-right duration-200">
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">
                  {editingLogId ? "Modify Existing Log" : "New Daily Attendance"}
                </h3>
                <p className="text-[10px] text-slate-400">Payroll math applies automatically.</p>
              </div>
              <button 
                onClick={() => setShowForm(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1.5 rounded-full"
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 flex-1">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                  Work Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                    Checked In (24h)
                  </label>
                  <input
                    type="time"
                    required
                    value={timeIn}
                    onChange={(e) => setTimeIn(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                    Checked Out (24h)
                  </label>
                  <input
                    type="time"
                    required
                    value={timeOut}
                    onChange={(e) => setTimeOut(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                  Break Deduction (Hours)
                </label>
                <select
                  value={breakTime}
                  onChange={(e) => setBreakTime(parseFloat(e.target.value))}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-medium bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value={0}>No Break</option>
                  <option value={0.5}>30 Mins (0.5h)</option>
                  <option value={1.0}>1.0 Hour (1.0h)</option>
                  <option value={1.5}>1.5 Hours (1.5h)</option>
                  <option value={2.0}>2.0 Hours (2.0h)</option>
                </select>
              </div>

              {/* Dynamic Live Simulation Panel */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1">
                  <Coffee size={12} />
                  Live Calculation Estimate
                </h4>
                
                {(() => {
                  const hours = PayrollService.calculateWorkedHours(date, timeIn, timeOut, breakTime);
                  const reg = PayrollService.calculateRegularHours(date, hours);
                  const ot = PayrollService.calculateOvertimeHours(date, hours);
                  const sun = PayrollService.calculateSundayHours(date, hours);
                  const hRate = PayrollService.calculateHourlyRate(selectedEmployee?.basicSalary || 0, selectedEmployee?.monthlyHours || 160);
                  const estSalary = PayrollService.calculateDailySalary(reg, ot, sun, hRate, settings);
                  
                  return (
                    <div className="grid grid-cols-2 gap-y-2 text-xs">
                      <span className="text-slate-500">Day Rule:</span>
                      <span className="text-right font-bold text-indigo-600">{PayrollService.getDayOfWeek(date)}</span>
                      
                      <span className="text-slate-500">BS Date:</span>
                      <span className="text-right font-bold text-emerald-600">{PayrollService.convertADtoBS(date)}</span>
                      
                      <span className="text-slate-500">Worked Hours:</span>
                      <span className="text-right font-extrabold font-mono">{hours.toFixed(2)}h</span>

                      <span className="text-slate-500">Regular hours:</span>
                      <span className="text-right font-mono">{reg.toFixed(1)}h</span>

                      {ot > 0 && (
                        <>
                          <span className="text-amber-600 font-semibold">Overtime (1.5x):</span>
                          <span className="text-right text-amber-600 font-extrabold font-mono">{ot.toFixed(1)}h</span>
                        </>
                      )}

                      {sun > 0 && (
                        <>
                          <span className="text-indigo-600 font-semibold">Sunday Pay (2.0x):</span>
                          <span className="text-right text-indigo-600 font-extrabold font-mono">{sun.toFixed(1)}h</span>
                        </>
                      )}

                      <div className="col-span-2 border-t border-slate-200/60 pt-2.5 mt-1 flex justify-between items-center">
                        <span className="font-extrabold text-slate-800 text-[11px] uppercase tracking-wide">Est. Day wage:</span>
                        <span className="font-black text-sm text-slate-900 font-mono">
                          {settings.currency}{estSalary.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="flex gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-500 font-bold text-xs rounded-xl tracking-wide uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl tracking-wide uppercase shadow-sm"
                >
                  Confirm Log
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
