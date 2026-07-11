/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from "react";
import { usePayroll } from "../context/PayrollContext";
import { 
  Sliders, 
  Users, 
  Plus, 
  Trash2, 
  Edit3, 
  Coins, 
  Save, 
  UserPlus, 
  ShieldCheck, 
  Settings,
  DollarSign
} from "lucide-react";

export default function SettingsScreen() {
  const { 
    settings, 
    employees, 
    updateSettings, 
    saveEmployee, 
    deleteEmployee,
    selectedEmployee,
    selectEmployee
  } = usePayroll();

  // Settings Fields
  const [basicSalary, setBasicSalary] = useState(settings.basicSalary);
  const [monthlyHours, setMonthlyHours] = useState(settings.monthlyHours);
  const [breakTime, setBreakTime] = useState(settings.breakTime);
  const [overtimeRate, setOvertimeRate] = useState(settings.overtimeRate);
  const [sundayRate, setSundayRate] = useState(settings.sundayRate);
  const [currency, setCurrency] = useState(settings.currency);

  // Employee CRUD Fields
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [editingEmpId, setEditingEmpId] = useState<string | null>(null);
  const [empName, setEmpName] = useState("");
  const [empSalary, setEmpSalary] = useState(4500);
  const [empHours, setEmpHours] = useState(176);

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    updateSettings({
      basicSalary,
      monthlyHours,
      breakTime,
      overtimeRate,
      sundayRate,
      currency,
    });
    alert("System-wide computation variables updated successfully!");
  };

  const handleAddEmployeeClick = () => {
    setEditingEmpId(null);
    setEmpName("");
    setEmpSalary(settings.basicSalary);
    setEmpHours(settings.monthlyHours);
    setShowEmployeeForm(true);
  };

  const handleEditEmployeeClick = (emp: any) => {
    setEditingEmpId(emp.id);
    setEmpName(emp.name);
    setEmpSalary(emp.basicSalary);
    setEmpHours(emp.monthlyHours);
    setShowEmployeeForm(true);
  };

  const handleEmployeeSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!empName.trim()) return;

    saveEmployee({
      id: editingEmpId || `emp-${Date.now()}`,
      name: empName.trim(),
      basicSalary: empSalary,
      monthlyHours: empHours,
    });

    setShowEmployeeForm(false);
    setEditingEmpId(null);
    setEmpName("");
  };

  const handleDeleteEmployee = (id: string) => {
    if (employees.length <= 1) {
      alert("You must keep at least one active employee in the offline ledger.");
      return;
    }
    if (confirm("Are you sure you want to delete this employee? All logs remain intact but references will change.")) {
      deleteEmployee(id);
    }
  };

  return (
    <div id="settings-screen" className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200 p-6 flex flex-col md:flex-row justify-between items-start md:items-center shrink-0 shadow-sm">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Settings className="text-indigo-600 animate-spin-slow" />
            Administration & Config
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            Manage system multiplier coefficients and employee payroll profiles.
          </p>
        </div>
      </div>

      {/* Settings Grid Content */}
      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Section 1: Global Multiplier Settings */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-5 flex items-center gap-1.5">
              <Sliders size={14} className="text-indigo-500" />
              Calculation Constants
            </h2>

            <form onSubmit={handleSaveSettings} className="space-y-4 flex-1 flex flex-col">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                    Currency Symbol
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="$">USD ($)</option>
                    <option value="₹">INR (₹)</option>
                    <option value="रू">NPR (रू)</option>
                    <option value="₨">MUR (₨)</option>
                    <option value="€">EUR (€)</option>
                    <option value="£">GBP (£)</option>
                    <option value="¥">JPY (¥)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                    Default Break Time (hrs)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={breakTime}
                    onChange={(e) => setBreakTime(parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                    OT Rate Coefficient
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={overtimeRate}
                    onChange={(e) => setOvertimeRate(parseFloat(e.target.value) || 1.5)}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                    Sunday Rate Coefficient
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={sundayRate}
                    onChange={(e) => setSundayRate(parseFloat(e.target.value) || 2.0)}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-[11px] text-slate-500 font-medium">
                <span className="font-bold text-slate-700 block mb-1">Standard Calculation Schema:</span>
                • Weekdays: Overtime starts after 8.0 worked hours.<br />
                • Saturdays: Regular cap is 6.0 hours, then overtime rates apply.<br />
                • Sundays: Strictly Sunday premium double pay, no break subtraction.
              </div>

              <button
                type="submit"
                className="w-full mt-auto py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <Save size={14} />
                Commit Constants
              </button>
            </form>
          </div>

          {/* Section 2: Employee Ledger CRUD */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-5 shrink-0">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Users size={14} className="text-indigo-500" />
                Employee Roster DB
              </h2>
              <button
                onClick={handleAddEmployeeClick}
                className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold text-[10px] uppercase tracking-wider rounded-lg hover:bg-emerald-100 transition-all flex items-center gap-1"
              >
                <UserPlus size={12} />
                Add Profile
              </button>
            </div>

            {/* List of active employees */}
            <div className="flex-1 overflow-y-auto max-h-[300px] divide-y divide-slate-100 border border-slate-100 rounded-2xl mb-4">
              {employees.map((emp) => {
                const isActive = emp.id === selectedEmployee?.id;
                const hRate = emp.basicSalary / emp.monthlyHours;
                return (
                  <div 
                    key={emp.id} 
                    className={`p-4 flex justify-between items-center transition-colors hover:bg-slate-50/50 ${isActive ? "bg-indigo-50/20" : ""}`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">{emp.name}</span>
                        {isActive && (
                          <span className="bg-indigo-100 text-indigo-700 text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-full">
                            Active Select
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono">
                        Base: {currency}{emp.basicSalary.toLocaleString()} • Hours: {empHours} • Rate: {currency}{hRate.toFixed(2)}/hr
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => selectEmployee(emp.id)}
                        className="text-[9px] font-extrabold uppercase bg-slate-100 hover:bg-indigo-600 text-slate-600 hover:text-white px-2 py-1 rounded transition-all border border-slate-200"
                      >
                        Select
                      </button>
                      <button
                        onClick={() => handleEditEmployeeClick(emp)}
                        className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                        title="Edit base salary"
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        onClick={() => handleDeleteEmployee(emp.id)}
                        className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                        title="Delete profile"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Inline Employee Editor Form */}
            {showEmployeeForm && (
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 animate-in fade-in slide-in-from-bottom duration-150">
                <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-3">
                  {editingEmpId ? "Edit Profile Salary" : "Add New Employee Profile"}
                </h3>
                <form onSubmit={handleEmployeeSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wide mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sarah Smith"
                      value={empName}
                      onChange={(e) => setEmpName(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wide mb-1">
                        Basic Monthly Salary
                      </label>
                      <input
                        type="number"
                        required
                        value={empSalary}
                        onChange={(e) => setEmpSalary(parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wide mb-1">
                        Standard Monthly Hours
                      </label>
                      <input
                        type="number"
                        required
                        value={empHours}
                        onChange={(e) => setEmpHours(parseInt(e.target.value) || 160)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowEmployeeForm(false)}
                      className="px-3 py-1.5 border border-slate-200 hover:bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold uppercase"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold uppercase"
                    >
                      Save Profile
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
