import React from "react";
import { SystemSettings } from "../types";
import { RefreshCw, Layers, Shield, HelpCircle, HardDrive } from "lucide-react";

interface SettingsViewProps {
  settings: SystemSettings;
  onUpdateSettings: (settings: SystemSettings) => void;
  onClearAllData: () => void;
}

export default function SettingsView({ settings, onUpdateSettings, onClearAllData }: SettingsViewProps) {
  const handleChange = (key: keyof SystemSettings, value: any) => {
    onUpdateSettings({
      ...settings,
      [key]: value,
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#121212] rounded-2xl border border-[#2A2A2A] p-6 text-[#EAEAEA]">
      <div className="mb-6">
        <h2 className="text-2xl font-light tracking-tight">System <span className="font-semibold text-white">Settings</span></h2>
        <p className="text-[#666666] text-sm leading-relaxed">Customize diagnostic preferences, export triggers, and browser datastore cache memories.</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pr-2">
        {/* System Settings */}
        <section className="bg-[#151515] border border-[#222] rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#888] flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-zinc-400" /> Storage & Document Caching
          </h3>
          <div className="flex items-center gap-3 py-2">
            <input
              type="checkbox"
              id="allowCaching"
              checked={settings.allowLocalCaching}
              onChange={(e) => handleChange("allowLocalCaching", e.target.checked)}
              className="w-4 h-4 text-[#111] bg-[#111] border-[#2E2E2E] rounded focus:ring-0 cursor-pointer"
            />
            <label htmlFor="allowCaching" className="text-xs text-zinc-400 font-medium cursor-pointer select-none">
              Store extracted prescription routines automatically in high-safety client memory logs (localStorage).
            </label>
          </div>
        </section>

        {/* OCR & Export Matrix */}
        <section className="bg-[#151515] border border-[#222] rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#888] flex items-center gap-2">
            <Layers className="w-4 h-4 text-zinc-400" /> Export Schemas & Print Prefs
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5 font-medium">Auto-download routine on completion</label>
              <select
                value={settings.defaultExportFormat}
                onChange={(e) => handleChange("defaultExportFormat", e.target.value)}
                className="w-full bg-[#1C1C1C] border border-[#2E2E2E] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#555] transition-colors"
              >
                <option value="print">Standard Airprint (Print Prescription Sheets)</option>
                <option value="csv">Structured Tabular CSV Data Sheet</option>
                <option value="json">Raw developer JSON object array</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5 font-medium">Selected medical translation language</label>
              <select
                value={settings.language}
                onChange={(e) => handleChange("language", e.target.value)}
                className="w-full bg-[#1C1C1C] border border-[#2E2E2E] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#555] transition-colors"
              >
                <option value="en">English (Clinical Latin shorthand)</option>
                <option value="bn">Bengali / Regional Translation (Drafts)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Security / System Maintenance */}
        <section className="bg-[#151515] border border-[#222] rounded-xl p-5 space-y-4 border-red-950/20">
          <h3 className="text-xs font-bold uppercase tracking-widest text-red-400 flex items-center gap-2">
            <Shield className="w-4 h-4" /> Reset Portal Memory Banks
          </h3>
          <p className="text-xs text-zinc-500 max-w-2xl leading-relaxed">
            Instantly clean your local patient profiles, uploaded prescription lists, blood pressure logs, and diagnostic index sheets from your computer. This action cannot be undone.
          </p>
          <button
            type="button"
            onClick={() => {
              if (confirm("Are you absolutely certain you want to reset your personal profile and delete all analyzed prescription files?")) {
                onClearAllData();
              }
            }}
            className="border border-red-900 bg-red-950/25 hover:bg-red-950/40 text-red-400 px-4 py-2 text-xs font-semibold rounded tracking-wide transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> PURGE PATIENT DATA
          </button>
        </section>
      </div>

      <div className="mt-4 p-4 border-t border-[#222] flex items-center gap-2.5 text-xs text-zinc-500 justify-end">
        <HelpCircle className="w-4 h-4 text-zinc-600" />
        <span>Need assistance with your local data backups? Please contact developer diagnostics support.</span>
      </div>
    </div>
  );
}
