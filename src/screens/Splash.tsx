/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calculator, ShieldCheck } from "lucide-react";

export default function Splash({ onFinish }: { onFinish: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onFinish, 600); // Allow fade-out transition to complete
    }, 2000);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          id="splash-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-white"
        >
          {/* Main Logo Container */}
          <div className="flex flex-col items-center space-y-6">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
              className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-blue-600 shadow-2xl shadow-indigo-500/20"
            >
              <Calculator size={48} className="text-white" />
              {/* Outer Pulsing Glow */}
              <span className="absolute inset-0 rounded-3xl bg-indigo-500 animate-ping opacity-15" />
            </motion.div>

            {/* Application Branding */}
            <div className="text-center space-y-2">
              <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-4xl font-black tracking-tight text-white"
              >
                Payroll<span className="text-indigo-400">Pro</span>
              </motion.h1>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-sm font-medium text-slate-400 uppercase tracking-widest"
              >
                Offline Payroll Calculator
              </motion.p>
            </div>
          </div>

          {/* Loader bar and bottom tags */}
          <div className="absolute bottom-12 flex flex-col items-center space-y-4">
            <div className="h-1.5 w-48 overflow-hidden rounded-full bg-slate-800">
              <motion.div
                initial={{ left: "-100%" }}
                animate={{ left: "100%" }}
                transition={{
                  repeat: Infinity,
                  duration: 1.5,
                  ease: "easeInOut",
                }}
                className="relative h-full w-1/2 bg-gradient-to-r from-indigo-500 to-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
              <ShieldCheck size={14} className="text-indigo-500" />
              <span>SECURED OFFLINE SQLITE PERSISTENCE</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
