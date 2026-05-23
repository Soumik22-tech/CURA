import React, { useState } from "react";
import { PatientUser, HistoryItem } from "../types";
import { User, Activity, AlertTriangle, CheckCircle2, Clipboard, ShieldAlert, Award, FileSpreadsheet, Heart } from "lucide-react";

interface PatientsViewProps {
  user: PatientUser;
  history: HistoryItem[];
  onUpdateUser: (user: PatientUser) => void;
}

export default function PatientsView({ user, history, onUpdateUser }: PatientsViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [age, setAge] = useState(user.age);
  const [gender, setGender] = useState(user.gender);
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup);
  const [allergies, setAllergies] = useState(user.allergies || "None reported");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      ...user,
      name,
      age,
      gender,
      bloodGroup: bloodGroup.trim() || "Not Specified",
      allergies: allergies.trim() || "None reported",
    });
    setIsEditing(false);
  };

  // Extract all blood tests mentioned across the history list
  const allTests = Array.from(
    new Set(history.flatMap((item) => item.bloodTests || []))
  ).filter((test) => test && test.trim() !== "");

  // Extract all tracked BP values with parsed numerical values
  const trackedBPs = history
    .map((item) => {
      const bpStr = item.bloodPressure || "";
      const match = bpStr.match(/(\d+)\s*\/\s*(\d+)/);
      return {
        id: item.id,
        date: item.date,
        bp: item.bloodPressure,
        doc: item.doctorName,
        systolic: match ? parseInt(match[1]) : null,
        diastolic: match ? parseInt(match[2]) : null,
      };
    })
    .filter((item) => item.bp && item.bp.toLowerCase() !== "not specified" && item.bp.trim() !== "")
    // Sort oldest to newest so trend matches standard time progression
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // SVG Chart Arithmetic for BP Data
  const validBPData = trackedBPs.filter(
    (d) => d.systolic !== null && d.diastolic !== null
  ) as Array<Required<typeof trackedBPs[0]>>;

  const hasChartData = validBPData.length > 0;

  // Max/Min values with safe default limits
  const allSystolicNumbers = validBPData.map((d) => d.systolic);
  const allDiastolicNumbers = validBPData.map((d) => d.diastolic);
  const minVal = hasChartData ? Math.min(60, ...allDiastolicNumbers) - 10 : 50;
  const maxVal = hasChartData ? Math.max(150, ...allSystolicNumbers) + 15 : 170;
  const valueRange = maxVal - minVal || 1;

  // SVG coordinate handlers
  const svgWidth = 600;
  const svgHeight = 220;
  const paddingLeft = 45;
  const paddingRight = 20;
  const paddingTop = 25;
  const paddingBottom = 40;

  const getX = (index: number) => {
    if (validBPData.length <= 1) return paddingLeft + (svgWidth - paddingLeft - paddingRight) / 2;
    return paddingLeft + (index / (validBPData.length - 1)) * (svgWidth - paddingLeft - paddingRight);
  };

  const getY = (val: number) => {
    return svgHeight - paddingBottom - ((val - minVal) / valueRange) * (svgHeight - paddingTop - paddingBottom);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#121212] rounded-2xl border border-[#2A2A2A] p-6 text-[#EAEAEA]">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-light tracking-tight">Patient <span className="font-semibold text-white">Record & Diagnostics</span></h2>
          <p className="text-[#666666] text-sm leading-relaxed">Manage your personal clinical profile, vitals trends, and diagnostic indices.</p>
        </div>
        <div className="flex items-center gap-2 bg-[#1A1A1A] border border-[#242424] px-4 py-2 rounded-xl">
          <Heart className="w-4 h-4 text-rose-500 animate-pulse animate-duration-1000" />
          <span className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Active Live Link</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pr-2">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Diagnostic Stats / Profile */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#151515] border border-[#222222] rounded-xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-[#888] font-bold">Encrypted Patient Profile</span>
                  <h3 className="text-xl font-bold mt-1 text-white">{user.name}</h3>
                  <p className="text-xs text-[#666666] mt-0.5">{user.email}</p>
                </div>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="bg-white/5 hover:bg-white/10 text-white border border-[#333] px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer"
                  >
                    EDIT DETAILS
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleSubmit} className="space-y-4 animate-in fade-in duration-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-zinc-500 mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-[#1F1F1F] border border-[#2C2C2C] rounded px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-500 mb-1">Age (Years)</label>
                      <input
                        type="number"
                        required
                        value={age}
                        onChange={(e) => setAge(parseInt(e.target.value) || 0)}
                        className="w-full bg-[#1F1F1F] border border-[#2C2C2C] rounded px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-500 mb-1">Gender</label>
                      <input
                        type="text"
                        required
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full bg-[#1F1F1F] border border-[#2C2C2C] rounded px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-500 mb-1">Blood Group <span className="text-zinc-600">(Optional)</span></label>
                      <input
                        type="text"
                        value={bloodGroup}
                        onChange={(e) => setBloodGroup(e.target.value)}
                        className="w-full bg-[#1F1F1F] border border-[#2C2C2C] rounded px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500 text-white"
                        placeholder="e.g. O+ (or blank)"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-zinc-500 mb-1">Known Allergies / Medical Alerts</label>
                      <input
                        type="text"
                        value={allergies}
                        onChange={(e) => setAllergies(e.target.value)}
                        className="w-full bg-[#1F1F1F] border border-[#2C2C2C] rounded px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500 text-white"
                        placeholder="e.g. Penicillin, Peanuts (or None reported)"
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="border border-[#2E2E2E] hover:bg-[#202020] px-4 py-1.5 rounded text-xs transition-colors cursor-pointer"
                    >
                      CANCEL
                    </button>
                    <button
                      type="submit"
                      className="bg-white text-black font-semibold rounded text-xs px-4 py-1.5 hover:bg-zinc-200 transition-colors cursor-pointer"
                    >
                      SAVE PROFILE
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                    <div className="p-3 bg-[#1A1A1A] rounded-lg border border-[#222]">
                      <span className="text-[10px] text-[#555] font-bold block uppercase">Age</span>
                      <span className="text-base font-semibold text-white">{user.age} Yrs</span>
                    </div>
                    <div className="p-3 bg-[#1A1A1A] rounded-lg border border-[#222]">
                      <span className="text-[10px] text-[#555] font-bold block uppercase">Gender</span>
                      <span className="text-base font-semibold text-white">{user.gender}</span>
                    </div>
                    <div className="p-3 bg-[#1A1A1A] rounded-lg border border-[#222]">
                      <span className="text-[10px] text-[#555] font-bold block uppercase">Blood Group</span>
                      <span className="text-base font-semibold text-green-400">{user.bloodGroup || "Not Specified"}</span>
                    </div>
                    <div className="p-3 bg-[#1A1A1A] rounded-lg border border-[#222]">
                      <span className="text-[10px] text-[#555] font-bold block uppercase">Records Index</span>
                      <span className="text-base font-semibold text-white">{history.length} Files</span>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-[#1E1414] rounded-lg border border-red-950/20 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] text-[#555] font-bold block uppercase">Known Allergies / Medical Alerts</span>
                      <span className="text-sm font-semibold text-rose-400">{user.allergies || "None reported"}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Blood Pressure Trend Section */}
            <div className="bg-[#151515] border border-[#222222] rounded-xl p-5 space-y-5">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-rose-500 animate-pulse" /> Blood Pressure (BP) Trend Line Chart
                </h3>
                <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider font-mono">
                  {validBPData.length} Readings plotted
                </span>
              </div>

              {/* BP SVG Graphic Chart Component */}
              {hasChartData ? (
                <div className="bg-[#0E0E0E] p-4 rounded-xl border border-[#202020]">
                  <div className="relative w-full overflow-x-auto">
                    <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto min-w-[500px]">
                      {/* Grid Horizontal Guide lines */}
                      {[85, 120, 140].map((val, i) => (
                        <g key={i} className="opacity-15">
                          <line
                            x1={paddingLeft}
                            y1={getY(val)}
                            x2={svgWidth - paddingRight}
                            y2={getY(val)}
                            stroke="#FFFFFF"
                            strokeWidth="1"
                            strokeDasharray="4 4"
                          />
                          <text
                            x={paddingLeft - 8}
                            y={getY(val) + 4}
                            fill="#FFFFFF"
                            fontSize="9"
                            fontFamily="monospace"
                            textAnchor="end"
                          >
                            {val}
                          </text>
                        </g>
                      ))}

                      {/* Default Guide lines helpers */}
                      <g className="opacity-10">
                        <line
                          x1={paddingLeft}
                          y1={getY(minVal + 10)}
                          x2={svgWidth - paddingRight}
                          y2={getY(minVal + 10)}
                          stroke="#FFFFFF"
                          strokeWidth="1"
                        />
                      </g>

                      {/* X and Y axes tracks */}
                      <line
                        x1={paddingLeft}
                        y1={svgHeight - paddingBottom}
                        x2={svgWidth - paddingRight}
                        y2={svgHeight - paddingBottom}
                        stroke="#2D2D2D"
                        strokeWidth="1.5"
                      />
                      <line
                        x1={paddingLeft}
                        y1={paddingTop}
                        x2={paddingLeft}
                        y2={svgHeight - paddingBottom}
                        stroke="#2D2D2D"
                        strokeWidth="1.5"
                      />

                      {/* Plotting points & path for Systolic BP (coral colors) */}
                      {validBPData.map((d, index) => {
                        if (index === 0) return null;
                        const prev = validBPData[index - 1];
                        return (
                          <g key={`sys-line-${index}`}>
                            <line
                              x1={getX(index - 1)}
                              y1={getY(prev.systolic)}
                              x2={getX(index)}
                              y2={getY(d.systolic)}
                              stroke="#EF4444"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            />
                          </g>
                        );
                      })}

                      {/* Plotting points & path for Diastolic BP (sky colors) */}
                      {validBPData.map((d, index) => {
                        if (index === 0) return null;
                        const prev = validBPData[index - 1];
                        return (
                          <g key={`dia-line-${index}`}>
                            <line
                              x1={getX(index - 1)}
                              y1={getY(prev.diastolic)}
                              x2={getX(index)}
                              y2={getY(d.diastolic)}
                              stroke="#3B82F6"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            />
                          </g>
                        );
                      })}

                      {/* Systolic Circles & Values text overlay */}
                      {validBPData.map((d, index) => (
                        <g key={`sys-pt-${index}`}>
                          <circle
                            cx={getX(index)}
                            cy={getY(d.systolic)}
                            r="5"
                            fill="#0E0E0E"
                            stroke="#EF4444"
                            strokeWidth="3"
                          />
                          <rect
                            x={getX(index) - 15}
                            y={getY(d.systolic) - 18}
                            width="30"
                            height="12"
                            rx="3"
                            fill="#1A0F0F"
                            stroke="#EF4444"
                            strokeWidth="0.5"
                            className="opacity-90"
                          />
                          <text
                            x={getX(index)}
                            y={getY(d.systolic) - 9}
                            fill="#EF4444"
                            fontSize="8"
                            fontWeight="bold"
                            textAnchor="middle"
                            fontFamily="monospace"
                          >
                            {d.systolic}
                          </text>
                        </g>
                      ))}

                      {/* Diastolic Circles & Values text overlay */}
                      {validBPData.map((d, index) => (
                        <g key={`dia-pt-${index}`}>
                          <circle
                            cx={getX(index)}
                            cy={getY(d.diastolic)}
                            r="5"
                            fill="#0E0E0E"
                            stroke="#3B82F6"
                            strokeWidth="3"
                          />
                          <rect
                            x={getX(index) - 15}
                            y={getY(d.diastolic) - 18}
                            width="30"
                            height="12"
                            rx="3"
                            fill="#0F131A"
                            stroke="#3B82F6"
                            strokeWidth="0.5"
                            className="opacity-90"
                          />
                          <text
                            x={getX(index)}
                            y={getY(d.diastolic) - 9}
                            fill="#3B82F6"
                            fontSize="8"
                            fontWeight="bold"
                            textAnchor="middle"
                            fontFamily="monospace"
                          >
                            {d.diastolic}
                          </text>
                        </g>
                      ))}

                      {/* Date timeline stamps below chart */}
                      {validBPData.map((d, index) => (
                        <text
                          key={`date-${index}`}
                          x={getX(index)}
                          y={svgHeight - paddingBottom + 16}
                          fill="#888888"
                          fontSize="8"
                          fontFamily="monospace"
                          textAnchor="middle"
                        >
                          {new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </text>
                      ))}
                    </svg>
                  </div>
                  
                  {/* Legend of lines */}
                  <div className="flex justify-center gap-6 mt-2 pt-1 border-t border-[#1C1C1C] text-[10px] font-bold uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-1.5 bg-[#EF4444] inline-block rounded-full"></span>
                      <span className="text-rose-400">Systolic (Top Value)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-1.5 bg-[#3B82F6] inline-block rounded-full"></span>
                      <span className="text-blue-400">Diastolic (Bottom Value)</span>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Row breakdown logs */}
              {trackedBPs.length === 0 ? (
                <p className="text-xs text-[#555] py-2">No Blood Pressure indicators found on analyzed document scans.</p>
              ) : (
                <div className="divide-y divide-[#222] border-t border-b border-[#222] py-2 space-y-2">
                  {[...trackedBPs].reverse().map((bpItem, pos) => (
                    <div key={pos} className="flex justify-between items-center text-xs py-1 hover:bg-zinc-900/50 px-2 rounded-lg transition-colors">
                      <div className="space-y-0.5">
                        <span className="font-semibold text-white block text-sm">{bpItem.bp}</span>
                        <span className="text-[10px] text-[#555]">Registered by {bpItem.doc}</span>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        {new Date(bpItem.date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Aggregated Prescribed Diagnostics Sidebar */}
          <div className="space-y-6">
            {/* Extracted Lab Tests Directory */}
            <div className="bg-[#151515] border border-[#222222] rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-white">
                <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Ordered Lab Tests</h3>
              </div>
              {allTests.length === 0 ? (
                <p className="text-[11px] text-[#555] py-2">No diagnostic blood tests extracted yet from records.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {allTests.map((test, index) => (
                    <span
                      key={index}
                      className="bg-zinc-800 text-zinc-200 border border-[#333] px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                      {test}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
