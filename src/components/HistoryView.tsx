import React, { useState } from "react";
import { HistoryItem } from "../types";
import { Trash2, Calendar, Search, Eye, ExternalLink, Activity, ClipboardList, Stethoscope, X, Info, FileSpreadsheet } from "lucide-react";

interface HistoryViewProps {
  history: HistoryItem[];
  onDelete: (id: string) => void;
  onSelect: (item: HistoryItem) => void;
  onRestore: (item: HistoryItem) => void;
}

export default function HistoryView({ history, onDelete, onSelect, onRestore }: HistoryViewProps) {
  const [search, setSearch] = useState("");
  const [viewingItem, setViewingItem] = useState<HistoryItem | null>(null);

  const filteredHistory = history.filter((item) => {
    if (!item) return false;
    const term = search.toLowerCase();
    const doctorName = (item.doctorName || (item as any).patientName || "Unknown Doctor").toLowerCase();
    const fileName = (item.fileName || "").toLowerCase();
    const bloodPressure = (item.bloodPressure || "").toLowerCase();
    const medications = item.medications || (item as any).routine || [];
    const bloodTests = item.bloodTests || [];

    return (
      doctorName.includes(term) ||
      fileName.includes(term) ||
      bloodPressure.includes(term) ||
      medications.some((med: any) => (med?.medicine_name || "").toLowerCase().includes(term)) ||
      bloodTests.some((test: string) => (test || "").toLowerCase().includes(term))
    );
  });

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#121212] rounded-2xl border border-[#2A2A2A] p-6 text-[#EAEAEA]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-light tracking-tight">Prescription <span className="font-semibold text-white">Archive</span></h2>
          <p className="text-[#666666] text-sm leading-relaxed">View previously uploaded doctor consultations and schedules.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#666666]" />
          <input
            type="text"
            placeholder="Search by doctor, test, medicine..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-[#222222] pl-10 pr-4 py-2 text-sm rounded-lg text-white placeholder-[#555555] focus:outline-none focus:border-[#555555] transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-4">
        {filteredHistory.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center p-8 bg-[#151515] border border-[#222222] rounded-xl">
            <ClipboardList className="w-12 h-12 text-[#333333] mb-3" />
            <p className="text-[#888888] font-medium text-sm">No prescriptions found</p>
            <p className="text-[#555555] text-xs mt-1">Upload and analyze prescriptions in the Dashboard to instantly start mapping your timeline.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredHistory.map((item, index) => {
              const doctorName = item.doctorName || (item as any).patientName || "Unknown Doctor";
              const medications = item.medications || (item as any).routine || [];
              const bloodTests = item.bloodTests || [];
              const bloodPressure = item.bloodPressure || "";

              return (
                <div
                  key={item.id}
                  className="bg-[#151515] border border-[#222222] hover:border-[#444] transition-all duration-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-white shrink-0 mt-1">
                      <span className="font-mono text-base font-bold text-zinc-400">{(index + 1).toString().padStart(2, '0')}</span>
                    </div>

                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-semibold text-lg text-white flex items-center gap-1.5 truncate">
                          <Stethoscope className="w-4 h-4 text-zinc-400" />
                          {doctorName}
                        </h4>
                        <span className="text-[10px] uppercase tracking-widest bg-zinc-800 text-zinc-400 font-bold px-2 py-0.5 rounded">
                          Prescription Overview
                        </span>
                      </div>

                      <p className="text-xs text-[#666666] flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(item.date).toLocaleDateString("en-US", {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                        {item.fileName && (
                          <span className="text-zinc-600 truncate max-w-xs">&bull; {item.fileName}</span>
                        )}
                      </p>

                      <div className="flex flex-wrap gap-4 pt-1">
                        {medications.length > 0 && (
                          <div className="text-xs">
                            <span className="text-zinc-500 font-medium">Medicines: </span>
                            <span className="text-zinc-300 font-medium bg-[#1F1F1F] px-1.5 py-0.5 rounded">{medications.length} Prescribed</span>
                          </div>
                        )}
                        
                        {bloodTests.length > 0 && (
                          <div className="text-xs">
                            <span className="text-zinc-500 font-medium">Lab / Blood Tests: </span>
                            <span className="text-zinc-300 font-medium bg-[#1F1F1F] px-1.5 py-0.5 rounded">{bloodTests.join(", ")}</span>
                          </div>
                        )}

                        {bloodPressure && bloodPressure.toLowerCase() !== "not specified" && (
                          <div className="text-xs">
                            <span className="text-zinc-500 font-medium">Record BP: </span>
                            <span className="text-green-400 font-bold bg-[#1F1F1F] px-1.5 py-0.5 rounded flex-inline items-center gap-1">
                              <Activity className="w-3 h-3 inline mr-0.5" />
                              {bloodPressure}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2.5 self-end md:self-center shrink-0 w-full md:w-auto">
                    <button
                      onClick={() => setViewingItem(item)}
                      className="flex-1 md:flex-none bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Eye className="w-4 h-4" /> VIEW ROUTINE
                    </button>
                    <button
                      onClick={() => onRestore(item)}
                      className="flex-1 md:flex-none bg-white text-black hover:bg-zinc-200 px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4" /> LOAD TO DASHBOARD
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="border border-[#2D2D2D] hover:bg-[#202020] text-zinc-500 hover:text-red-400 p-2 rounded-lg transition-colors cursor-pointer"
                      title="Remove Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Viewing Routine Overlay Modal */}
      {viewingItem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-[#141414] border border-[#2A2A2A] w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#222] flex justify-between items-center bg-[#0D0D0D]">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#666666] bg-[#1a1a1a] px-2 py-0.5 rounded border border-[#222]">Prescription Details</span>
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mt-1.5">
                  <Stethoscope className="w-5 h-5 text-zinc-400" />
                  {viewingItem.doctorName || "Unknown Doctor"}
                </h3>
              </div>
              <button
                onClick={() => setViewingItem(null)}
                className="text-zinc-500 hover:text-white p-2 rounded-lg hover:bg-zinc-800/50 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-zinc-300">
              {/* Date & Blood Pressure block */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#181818] border border-[#252525] rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Prescription Date</span>
                  <p className="text-sm font-medium text-white flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-zinc-500" />
                    {new Date(viewingItem.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>

                <div className="p-4 bg-[#181818] border border-[#252525] rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-green-500 animate-pulse" /> Recorded Blood Pressure
                  </span>
                  <p className="text-sm font-bold text-white">
                    {viewingItem.bloodPressure || "Not specified"}
                  </p>
                </div>
              </div>

              {/* Medications list */}
              <div className="border border-[#252525] rounded-xl overflow-hidden bg-[#181818]">
                <div className="bg-[#1F1F1F] px-4 py-3 border-b border-[#252525] text-xs font-semibold text-white uppercase tracking-wider">
                  Prescribed Medications
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-full">
                    <thead>
                      <tr className="bg-[#1C1C1C] border-b border-[#252525]">
                        <th className="px-4 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Medicine Name</th>
                        <th className="px-3 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest text-center">Morning</th>
                        <th className="px-3 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest text-center">Noon</th>
                        <th className="px-3 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest text-center">Night</th>
                        <th className="px-4 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Instructions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#252525] text-sm">
                      {(viewingItem.medications || []).length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-zinc-500 text-xs">
                            No medications specified in this prescription.
                          </td>
                        </tr>
                      ) : (
                        (viewingItem.medications || []).map((med, idx) => (
                          <tr key={idx} className={idx % 2 !== 0 ? "bg-[#1B1B1B]" : "bg-[#181818]"}>
                            <td className="px-4 py-3.5 font-bold text-white">{med.medicine_name || "-"}</td>
                            <td className="px-3 py-3.5 text-center">
                              {med.morning !== "0" && med.morning.toLowerCase() !== "none" ? (
                                <span className="bg-white text-black font-mono px-2 py-0.5 rounded text-xs inline-block font-semibold">{med.morning}</span>
                              ) : <span className="text-zinc-600">-</span>}
                            </td>
                            <td className="px-3 py-3.5 text-center">
                              {med.afternoon !== "0" && med.afternoon.toLowerCase() !== "none" ? (
                                <span className="bg-white text-black font-mono px-2 py-0.5 rounded text-xs inline-block font-semibold">{med.afternoon}</span>
                              ) : <span className="text-zinc-600">-</span>}
                            </td>
                            <td className="px-3 py-3.5 text-center">
                              {med.night !== "0" && med.night.toLowerCase() !== "none" ? (
                                <span className="bg-white text-black font-mono px-2 py-0.5 rounded text-xs inline-block font-semibold">{med.night}</span>
                              ) : <span className="text-zinc-600">-</span>}
                            </td>
                            <td className="px-4 py-3.5 text-zinc-400 text-xs leading-relaxed">{med.instructions || "-"}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Lab tests and Advisory instructions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border border-[#252525] rounded-xl bg-[#181818] space-y-2">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-blue-400" /> Prescribed Labs & Tests
                  </span>
                  {(viewingItem.bloodTests || []).length === 0 ? (
                    <p className="text-xs text-zinc-500">No blood tests or labs identified.</p>
                  ) : (
                    <ul className="space-y-1.5 pt-1">
                      {(viewingItem.bloodTests || []).map((test, index) => (
                        <li key={index} className="text-xs font-semibold text-zinc-200 flex items-center gap-2 bg-[#1C1C1C] px-3 py-1.5 rounded-lg border border-[#252525]">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                          {test}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="p-4 border border-[#252525] rounded-xl bg-[#181818] space-y-2">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-zinc-400" /> General Instructions
                  </span>
                  <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                    {viewingItem.medicalInstructions || "No general instructions provided."}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-[#252525] bg-[#0D0D0D] flex flex-col sm:flex-row justify-between items-center gap-4">
              <span className="text-[10px] text-zinc-500 font-semibold tracking-wider">
                FILE: {viewingItem.fileName || "scanned_prescription.jpg"}
              </span>
              <div className="flex gap-3 w-full sm:w-auto">
                <button
                  onClick={() => {
                    onRestore(viewingItem);
                    setViewingItem(null);
                  }}
                  className="flex-1 sm:flex-none bg-white text-black hover:bg-zinc-200 px-5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" /> LOAD TO DASHBOARD
                </button>
                <button
                  onClick={() => setViewingItem(null)}
                  className="flex-1 sm:flex-none border border-[#252525] hover:bg-zinc-800 text-white px-5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors flex items-center justify-center whitespace-nowrap cursor-pointer"
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
