/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { usePayroll } from "../context/PayrollContext";
import { PayrollService } from "../services/payrollService";
import { 
  FileSpreadsheet, 
  Printer, 
  Calendar, 
  Coins, 
  Clock, 
  FileCheck,
  Building,
  User,
  ShieldCheck,
  CheckCircle2,
  CalendarDays
} from "lucide-react";

export default function ReportScreen() {
  const { selectedEmployee, settings, getMonthlySummary, attendances } = usePayroll();
  
  // Choose the month selection (Default to July 2026 since local date in sandbox metadata is July 2026)
  const [selectedMonth, setSelectedMonth] = useState("2026-07");

  const summary = getMonthlySummary(selectedMonth);
  const employeeLogs = attendances.filter(a => a.employeeId === selectedEmployee?.id && a.date.startsWith(selectedMonth));

  const hourlyRate = selectedEmployee 
    ? PayrollService.calculateHourlyRate(selectedEmployee.basicSalary, selectedEmployee.monthlyHours) 
    : 0;

  // Format month label to human readable format (e.g. 2026-07 -> "July 2026")
  const formatMonthLabel = (monthStr: string) => {
    const [year, month] = monthStr.split("-");
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  };

  // Convert Gregorian selected month to Nepalese Bikram Sambat (B.S.) Cycle representation
  const getBSCycleLabel = (monthStr: string) => {
    if (!monthStr) return "";
    const startBS = PayrollService.convertADtoBS(monthStr + "-01");
    const endDay = monthStr.endsWith("-02") ? "28" : ["04", "06", "09", "11"].some(m => monthStr.endsWith(m)) ? "30" : "31";
    const endBS = PayrollService.convertADtoBS(monthStr + "-" + endDay);
    
    const startParts = startBS.match(/(\d+)-\d+-\d+ B.S. \(([^)]+)\)/);
    const endParts = endBS.match(/(\d+)-\d+-\d+ B.S. \(([^)]+)\)/);
    
    if (startParts && endParts) {
      const startYear = startParts[1];
      const startMonth = startParts[2];
      const endYear = endParts[1];
      const endMonth = endParts[2];
      
      if (startYear === endYear) {
        if (startMonth === endMonth) {
          return `${startYear} B.S. (${startMonth})`;
        }
        return `${startYear} B.S. (${startMonth} - ${endMonth})`;
      }
      return `${startYear} B.S. (${startMonth}) - ${endYear} B.S. (${endMonth})`;
    }
    return "";
  };

  const handlePrint = () => {
    // Elegant standard Web pattern: opens window print dialog targeting the payslip-document
    window.print();
  };

  return (
    <div id="report-screen" className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Printable CSS style definitions to guarantee pristine styling during print */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-payslip, #printable-payslip * {
            visibility: visible;
          }
          #printable-payslip {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
            color: black !important;
          }
        }
      `}</style>

      {/* Screen Header */}
      <div className="bg-white border-b border-slate-200 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0 shadow-sm">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="text-indigo-600" />
            Payslip & Report Hub
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            Generate and export payroll statements for <span className="font-bold text-slate-700">{selectedEmployee?.name}</span>
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Month picker */}
          <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-slate-50">
            <Calendar size={15} className="text-slate-400" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-xs font-bold text-slate-700 bg-transparent outline-none focus:ring-0 cursor-pointer"
            />
          </div>

          <button
            onClick={handlePrint}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold uppercase tracking-wider px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md shadow-indigo-600/10 transition-all cursor-pointer"
          >
            <Printer size={15} />
            Print / Export PDF
          </button>
        </div>
      </div>

      {/* Main Content splits left: Statistics Summary, right: Printable Live PDF Preview */}
      <div className="flex-1 p-6 gap-6 flex flex-col lg:flex-row overflow-y-auto">
        {/* Left Section: Consolidated Monthly Summaries */}
        <div className="flex-1 space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-4">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Coins size={14} className="text-indigo-500" />
                Monthly Earnings Summary
              </h2>
              {(() => {
                const bsLabel = getBSCycleLabel(selectedMonth);
                return bsLabel ? (
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 self-start">
                    Nepal Cycle: {bsLabel}
                  </span>
                ) : null;
              })()}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Regular Base Salary</span>
                <p className="text-lg font-black text-slate-800 mt-1 font-mono">
                  {settings.currency}{summary.basicSalary.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Overtime Compensation</span>
                <p className="text-lg font-black text-amber-600 mt-1 font-mono">
                  {settings.currency}{summary.overtimePay.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sunday Pay (2.0x Double)</span>
                <p className="text-lg font-black text-indigo-600 mt-1 font-mono">
                  {settings.currency}{summary.sundayPay.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-4 rounded-2xl text-white shadow-md">
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Total Gross Salary</span>
                <p className="text-xl font-extrabold mt-1 font-mono text-indigo-300">
                  {settings.currency}{summary.grossSalary.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-1.5">
              <Clock size={14} className="text-slate-400" />
              Hours Logged Breakdown ({formatMonthLabel(selectedMonth)})
            </h2>
            <div className="space-y-3.5">
              <div className="flex justify-between text-xs font-medium text-slate-600">
                <span>Regular Work Hours (Cap)</span>
                <span className="font-bold font-mono">{summary.regularHours.toFixed(1)} hrs</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-slate-700 h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (summary.regularHours / (selectedEmployee?.monthlyHours || 176)) * 100)}%` }}
                />
              </div>

              <div className="flex justify-between text-xs font-medium text-amber-600 pt-1.5">
                <span>Overtime hours ({settings.overtimeRate}x multiplier)</span>
                <span className="font-bold font-mono">{summary.overtimeHours.toFixed(1)} hrs</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-amber-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (summary.overtimeHours / 40) * 100)}%` }}
                />
              </div>

              <div className="flex justify-between text-xs font-medium text-indigo-600 pt-1.5">
                <span>Sunday Double hours (2.0x Rate)</span>
                <span className="font-bold font-mono">{summary.sundayHours.toFixed(1)} hrs</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (summary.sundayHours / 24) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Section: Professional Payslip Mockup Document (Printable) */}
        <div className="flex-1">
          <div 
            id="printable-payslip" 
            className="bg-white border-2 border-slate-200 rounded-3xl p-8 shadow-xl max-w-2xl mx-auto flex flex-col font-sans text-slate-800"
          >
            {/* Payslip Header */}
            <div className="flex justify-between items-start border-b-2 border-slate-100 pb-5 mb-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-indigo-600">
                  <Building size={20} className="stroke-[2.5]" />
                  <span className="text-md font-black tracking-tight text-slate-900">PayrollPro Ltd.</span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium">Corporate Headquarters • Offline Ledger</p>
                <p className="text-[9px] text-slate-400 font-mono">Reference: PP-2026-{selectedMonth.replace("-", "")}</p>
              </div>
              <div className="text-right space-y-1">
                <span className="bg-indigo-50 text-indigo-800 text-[9px] font-extrabold tracking-widest uppercase px-3 py-1 rounded-full border border-indigo-100 shadow-sm">
                  Official Payslip
                </span>
                <p className="text-xs font-extrabold text-slate-800 mt-2">Cycle: {formatMonthLabel(selectedMonth)}</p>
                {(() => {
                  const bsLabel = getBSCycleLabel(selectedMonth);
                  return bsLabel ? (
                    <p className="text-[10px] font-bold text-emerald-600">B.S. Cycle: {bsLabel}</p>
                  ) : null;
                })()}
                <p className="text-[9px] text-slate-400">Salary calculated completely offline</p>
              </div>
            </div>

            {/* Employee Details Grid */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50/70 rounded-2xl p-4 border border-slate-100 mb-6 text-xs">
              <div className="space-y-1.5">
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <User size={11} />
                  Employee Information
                </span>
                <p className="font-bold text-slate-800">{selectedEmployee?.name || "N/A"}</p>
                <p className="text-[10px] text-slate-500 font-mono">Employee ID: {selectedEmployee?.id}</p>
              </div>
              <div className="space-y-1.5 text-right">
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">Base Wage Parameters</span>
                <p className="font-bold text-slate-800 font-mono">
                  Base: {settings.currency}{selectedEmployee?.basicSalary.toLocaleString()}/mo
                </p>
                <p className="text-[10px] text-slate-500 font-mono">
                  Rate: {settings.currency}{hourlyRate.toFixed(2)}/hr • {selectedEmployee?.monthlyHours}hrs
                </p>
              </div>
            </div>

            {/* Compensation Details Table */}
            <div className="flex-1 space-y-3">
              <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                Earnings Breakdown
              </span>
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b-2 border-slate-100 text-[10px] text-slate-400 uppercase tracking-wider">
                    <th className="py-2.5 font-bold">Category</th>
                    <th className="py-2.5 text-center font-bold">Qty / Hours</th>
                    <th className="py-2.5 text-right font-bold">Rate Multiplier</th>
                    <th className="py-2.5 text-right font-bold">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-medium">
                  <tr>
                    <td className="py-3 font-semibold text-slate-800">Basic Monthly salary</td>
                    <td className="py-3 text-center text-slate-500 font-mono">-</td>
                    <td className="py-3 text-right text-slate-500 font-mono">1.0x (Fixed)</td>
                    <td className="py-3 text-right font-bold text-slate-900 font-mono">
                      {settings.currency}{summary.basicSalary.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                  
                  {summary.overtimeHours > 0 && (
                    <tr>
                      <td className="py-3 font-semibold text-slate-800">Additional Overtime (OT)</td>
                      <td className="py-3 text-center text-slate-500 font-mono">{summary.overtimeHours.toFixed(1)} hrs</td>
                      <td className="py-3 text-right text-slate-500 font-mono">{settings.overtimeRate}x</td>
                      <td className="py-3 text-right font-bold text-slate-900 font-mono">
                        {settings.currency}{summary.overtimePay.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  )}

                  {summary.sundayHours > 0 && (
                    <tr>
                      <td className="py-3 font-semibold text-indigo-700">Sunday Work Pay (Double)</td>
                      <td className="py-3 text-center text-indigo-500 font-mono">{summary.sundayHours.toFixed(1)} hrs</td>
                      <td className="py-3 text-right text-indigo-500 font-mono">{settings.sundayRate}x (Double)</td>
                      <td className="py-3 text-right font-bold text-indigo-700 font-mono">
                        {settings.currency}{summary.sundayPay.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer / Total Gross Summary */}
            <div className="border-t-2 border-slate-100 pt-5 mt-6 space-y-4">
              <div className="flex justify-between items-center bg-slate-900 text-white p-4 rounded-2xl">
                <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Total Compensation Gross</span>
                <span className="text-lg font-black font-mono text-indigo-300">
                  {settings.currency}{summary.grossSalary.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              {/* Verified Badge / Signature Area */}
              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-2 font-medium">
                <div className="flex items-center gap-1 text-emerald-600 font-bold">
                  <ShieldCheck size={14} />
                  <span>Calculated & Verified Secure Offline</span>
                </div>
                <div className="text-right">
                  <p className="text-[8px] text-slate-400 font-mono">GENERATED ON: 2026-07-11</p>
                  <p className="font-extrabold text-slate-500 mt-1 uppercase">Payroll Officer Signature</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
