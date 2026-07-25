import React, { useState, useEffect, useCallback, useRef } from "react";
import { UploadCloud, FileType, Loader2, FileImage, ShieldCheck, Download, Printer, Copy, Check, Users, History, Settings, LayoutDashboard, LogOut, Info, ShieldAlert, Heart, Activity, FileSpreadsheet, Stethoscope } from "lucide-react";
import { extractPrescriptionRoutine, PrescriptionAnalysisResult, MedicationRoutine } from "./lib/gemini";
import { useAuth, useUser, UserButton } from "@clerk/clerk-react";
import CustomAuthView from "./components/CustomAuthView";
import HistoryView from "./components/HistoryView";
import PatientsView from "./components/PatientsView";
import SettingsView from "./components/SettingsView";
import LegalModals from "./components/LegalModals";
import { HistoryItem, PatientUser, SystemSettings } from "./types";

// User explicit history requirement matching mock templates
const INITIAL_HISTORY: HistoryItem[] = [];

const DEFAULT_SETTINGS: SystemSettings = {
  defaultExportFormat: "print",
  language: "en",
  allowLocalCaching: true,
};

export default function App() {
  const { user: clerkUser, isLoaded: isUserLoaded } = useUser();
  const { getToken, userId, signOut } = useAuth();

  // Navigation
  const [activeTab, setActiveTab] = useState<"dashboard" | "history" | "patients" | "settings">("dashboard");

  // Patient User session
  const [user, setUser] = useState<PatientUser>({
    name: "",
    email: "",
    age: 0,
    gender: "Not Specified",
    bloodGroup: "Not Specified",
    allergies: "None reported",
    isLoggedIn: false
  });

  // Domain states
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);

  // Active OCR / Dashboard States
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Selected or Active Analysis Result
  const [activeDoctor, setActiveDoctor] = useState<string>("");
  const [activeRoutine, setActiveRoutine] = useState<MedicationRoutine[]>([]);
  const [activeBloodTests, setActiveBloodTests] = useState<string[]>([]);
  const [activeBP, setActiveBP] = useState<string>("");
  const [activeInstructions, setActiveInstructions] = useState<string>("");

  // Legal Modal Toggles
  const [legalModalType, setLegalModalType] = useState<"privacy" | "terms" | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync data with backend on load or auth change
  useEffect(() => {
    const syncData = async () => {
      if (!clerkUser || !userId) return;
      const token = await getToken();
      if (!token) return;

      // 1. Fetch Profile
      try {
        const profileRes = await fetch("/api/patient-profile", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          setUser({
            name: profileData.profile.name,
            email: profileData.profile.email,
            age: profileData.profile.age,
            gender: profileData.profile.gender,
            bloodGroup: profileData.profile.bloodGroup,
            allergies: profileData.profile.allergies,
            isLoggedIn: true
          });
        } else if (profileRes.status === 404) {
          // Check if there is a pending registration profile details in sessionStorage
          const pendingStr = sessionStorage.getItem("pending_profile");
          let pendingProfile = null;
          if (pendingStr) {
            try {
              pendingProfile = JSON.parse(pendingStr);
              sessionStorage.removeItem("pending_profile");
            } catch (e) {}
          }

          // Initialize first-time profile inside Neon DB
          const initialUser = {
            name: pendingProfile?.name || clerkUser.fullName || clerkUser.username || "Patient",
            email: clerkUser.primaryEmailAddress?.emailAddress || "",
            age: pendingProfile ? Number(pendingProfile.age) : 0,
            gender: pendingProfile?.gender || "Not Specified",
            bloodGroup: pendingProfile?.bloodGroup || "Not Specified",
            allergies: "None reported",
            isLoggedIn: true
          };
          setUser(initialUser);

          await fetch("/api/patient-profile", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              name: initialUser.name,
              email: initialUser.email,
              age: initialUser.age,
              gender: initialUser.gender,
              bloodGroup: initialUser.bloodGroup,
              allergies: initialUser.allergies
            })
          });
        }
      } catch (e) {
        console.warn("Failed to synchronize user profile details from backend:", e);
      }

      // 2. Fetch Prescription History
      try {
        const historyRes = await fetch("/api/prescriptions", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (historyRes.ok) {
          const historyData = await historyRes.json();
          setHistory(historyData.history || []);
        }
      } catch (e) {
        console.warn("Failed to synchronize prescription archives from backend:", e);
      }
    };

    syncData();
  }, [clerkUser, userId, getToken]);

  const saveSettings = (newSettings: SystemSettings) => {
    setSettings(newSettings);
    localStorage.setItem("cura_settings", JSON.stringify(newSettings));
  };

  const handleUpdateUser = async (updatedUser: PatientUser) => {
    setUser(updatedUser);
    const token = await getToken();
    if (!token) return;

    try {
      await fetch("/api/patient-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: updatedUser.name,
          email: updatedUser.email,
          age: updatedUser.age,
          gender: updatedUser.gender,
          bloodGroup: updatedUser.bloodGroup,
          allergies: updatedUser.allergies
        })
      });
    } catch (e) {
      console.error("Failed to sync updated profile to server:", e);
    }
  };

  const handleLogout = () => {
    signOut();
  };

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG).");
      return;
    }
    setError(null);
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    
    // Reset output states for a clean load
    setActiveDoctor("");
    setActiveRoutine([]);
    setActiveBloodTests([]);
    setActiveBP("");
    setActiveInstructions("");
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  }, []);

  const handleProcessImage = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    try {
      const token = await getToken();
      if (!token) {
        throw new Error("Authentication session is expired. Please sign in again.");
      }

      // Convert file to base64
      const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64Data = (reader.result as string).split(",")[1];
            resolve(base64Data);
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      };

      const base64Image = await fileToBase64(file);

      const response = await fetch("/api/analyze-prescription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          imageBase64: base64Image,
          mimeType: file.type,
          fileName: file.name,
          userName: user.name,
          userEmail: user.email
        })
      });

      if (!response.ok) {
        let errorMsg = `Server error (${response.status})`;
        try {
          const text = await response.text();
          try {
            const errorData = JSON.parse(text);
            errorMsg = errorData.error || errorData.message || errorMsg;
          } catch {
            if (text) errorMsg = text.slice(0, 200);
          }
        } catch {}
        throw new Error(errorMsg);
      }

      const resData = await response.json();
      const result: PrescriptionAnalysisResult = resData.result;
      const prescriptionId = resData.prescriptionId;

      const medications = Array.isArray(result?.medications) ? result.medications : [];
      const bloodTests = Array.isArray(result?.blood_tests) ? result.blood_tests : [];

      setActiveDoctor(result?.doctor_name || "Unknown Doctor");
      setActiveRoutine(medications);
      setActiveBloodTests(bloodTests);
      setActiveBP(result?.blood_pressure || "Not specified");
      setActiveInstructions(result?.medical_instructions || "");

      // Save as history archive with doctor's name
      const newHistoryItem: HistoryItem = {
        id: prescriptionId,
        date: new Date().toISOString(),
        doctorName: result?.doctor_name || "Unknown Doctor",
        previewUrl: previewUrl,
        fileName: file.name,
        medications: medications,
        bloodTests: bloodTests,
        bloodPressure: result?.blood_pressure || "Not specified",
        medicalInstructions: result?.medical_instructions || ""
      };

      setHistory([newHistoryItem, ...history]);

    } catch (err: any) {
      setError(err.message || "An error occurred while processing the prescription.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Actions for history view
  const handleDeleteHistoryItem = async (id: string) => {
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);

    const token = await getToken();
    if (!token) return;

    try {
      await fetch(`/api/prescriptions/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) {
      console.error("Failed to delete prescription from database:", e);
    }
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    // Show details in dashboard tab safely
    setActiveDoctor(item.doctorName || (item as any).patientName || "Unknown Doctor");
    setActiveRoutine(item.medications || (item as any).routine || []);
    setActiveBloodTests(item.bloodTests || []);
    setActiveBP(item.bloodPressure || "Not specified");
    setActiveInstructions(item.medicalInstructions || "");
    setPreviewUrl(item.previewUrl);
    setFile(null); // Clear file pick since it is historical
    setActiveTab("dashboard");
  };

  const handleClearAllData = () => {
    setHistory(INITIAL_HISTORY);
    setSettings(DEFAULT_SETTINGS);
    
    // Clear active states
    setActiveDoctor("");
    setActiveRoutine([]);
    setActiveBloodTests([]);
    setActiveBP("");
    setActiveInstructions("");
    setFile(null);
    setPreviewUrl(null);
    setActiveTab("dashboard");
  };

  // EXPORT TOOLS
  const exportAsCSV = () => {
    if (activeRoutine.length === 0) return;
    const headers = ["Medicine Name", "Morning", "Afternoon", "Night", "Instructions"];
    const rows = activeRoutine.map(m => [
      `"${m.medicine_name.replace(/"/g, '""')}"`,
      `"${m.morning}"`,
      `"${m.afternoon}"`,
      `"${m.night}"`,
      `"${m.instructions.replace(/"/g, '""')}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `medication_schedule_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowExportMenu(false);
  };

  const exportAsJSON = () => {
    if (activeRoutine.length === 0) return;
    const fullJson = {
      doctorName: activeDoctor,
      bloodPressure: activeBP,
      bloodTests: activeBloodTests,
      medicalInstructions: activeInstructions,
      medications: activeRoutine
    };
    const jsonStr = JSON.stringify(fullJson, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = `prescription_schedule_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowExportMenu(false);
  };

  const triggerDirectPrint = () => {
    window.print();
    setShowExportMenu(false);
  };

  // Load Indicator
  if (!isUserLoaded) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] text-[#EAEAEA] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center space-y-3">
          <Loader2 className="w-8 h-8 text-[#888888] animate-spin" />
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Loading Patient Portal...</p>
        </div>
      </div>
    );
  }

  // Guard routing - Patient must login first via custom Auth view
  if (!clerkUser) {
    return <CustomAuthView />;
  }

  return (
    <div className="h-[100dvh] bg-[#0F0F0F] text-[#EAEAEA] flex flex-col font-sans overflow-hidden selection:bg-[#333]">
      {/* Header Section */}
      <header className="h-20 shrink-0 border-b border-[#2A2A2A] px-6 md:px-10 flex items-center justify-between bg-[#0F0F0F] z-20 no-print">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-white flex items-center justify-center rounded-sm">
            <span className="text-black font-black text-xl">C</span>
          </div>
          <span className="text-lg font-medium tracking-tight">CURA <span className="text-[#666666]">PATIENT</span></span>
        </div>
        
        <nav className="flex space-x-4 md:space-x-8 text-xs md:text-sm font-medium tracking-wide">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`cursor-pointer transition-colors pb-1 flex items-center gap-1.5 ${
              activeTab === "dashboard" ? "text-white border-b border-white" : "text-[#888888] hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> <span className="hidden sm:inline">DASHBOARD</span>
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`cursor-pointer transition-colors pb-1 flex items-center gap-1.5 ${
              activeTab === "history" ? "text-white border-b border-white" : "text-[#888888] hover:text-white"
            }`}
          >
            <History className="w-4 h-4" /> <span className="hidden sm:inline">HISTORY</span>
          </button>
          <button
            onClick={() => setActiveTab("patients")}
            className={`cursor-pointer transition-colors pb-1 flex items-center gap-1.5 ${
              activeTab === "patients" ? "text-white border-b border-white" : "text-[#888888] hover:text-white"
            }`}
          >
            <Users className="w-4 h-4" /> <span className="hidden sm:inline">MY PROFILE & VITALS</span>
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`cursor-pointer transition-colors pb-1 flex items-center gap-1.5 ${
              activeTab === "settings" ? "text-white border-b border-white" : "text-[#888888] hover:text-white"
            }`}
          >
            <Settings className="w-4 h-4" /> <span className="hidden sm:inline">SETTINGS</span>
          </button>
        </nav>

        {/* User profile actions */}
        <div className="flex items-center gap-3.5">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-xs font-semibold text-white">{user.name}</span>
            <span className="text-[10px] text-zinc-500">{user.email}</span>
          </div>
          <UserButton 
            appearance={{
              elements: {
                userButtonAvatarBox: "w-8 h-8 rounded-lg border border-[#333] hover:border-white transition-all",
              }
            }}
          />
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 min-h-0 container mx-auto px-4 md:px-10 py-6 overflow-hidden flex flex-col">
        {activeTab === "dashboard" && (
          <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-8 overflow-y-auto lg:overflow-hidden pb-6">
            {/* Left Sidebar: Upload and Extraction Gate */}
            <section className="w-full lg:w-[325px] shrink-0 flex flex-col space-y-6 lg:overflow-y-auto max-h-full pr-1.5 pb-2 no-print">
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#555] bg-[#1a1a1a] px-2 py-0.5 rounded border border-[#222]">
                  Patient Portal
                </span>
                <h1 className="text-2xl md:text-3xl font-light leading-tight">Prescription<br/><span className="font-semibold text-white">Parser Engine</span></h1>
                <p className="text-[#666666] text-sm leading-relaxed">
                  Upload any physical doctor prescription to extract structured timings, blood tests, and vital indicators.
                </p>
              </div>

              {/* Patient Quick Vitals Bar */}
              <div className="bg-[#151515] border border-[#222222] p-4 rounded-xl space-y-2 text-xs">
                <span className="text-[9px] uppercase tracking-widest text-[#555555] font-bold block">Current Active Portal User</span>
                <div className="flex justify-between items-center text-zinc-300">
                  <span className="font-semibold">{user.name}</span>
                  <span className="text-zinc-500">{user.age} Yrs &bull; {user.bloodGroup}</span>
                </div>
                {user.allergies && (
                  <div className="text-[10px] text-red-400 bg-red-950/20 border border-red-900/20 px-2 py-1.5 rounded mt-1">
                    Allergies: {user.allergies}
                  </div>
                )}
              </div>

              {/* Drag & Drop Zone */}
              <div
                className={`min-h-[180px] border-2 border-dashed rounded-xl transition-colors flex flex-col items-center justify-center p-6 text-center cursor-pointer 
                  ${isDragging ? 'border-white bg-[#222222]' : 'border-[#333333] bg-[#151515] hover:border-[#555555]'}
                `}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => !isProcessing && fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                />
                {isProcessing ? (
                  <div className="flex flex-col items-center space-y-3">
                    <Loader2 className="w-8 h-8 text-[#888888] animate-spin" />
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Reviewing Document...</p>
                  </div>
                ) : file ? (
                  <div className="flex flex-col items-center space-y-3">
                    <div className="w-10 h-10 bg-[#222222] rounded-full flex items-center justify-center">
                      <FileType className="w-5 h-5 text-white" />
                    </div>
                    <p className="text-xs font-medium truncate max-w-[200px] text-zinc-300">{file.name}</p>
                    <p className="text-[10px] uppercase font-bold text-zinc-500">Change Document</p>
                  </div>
                ) : (
                  <>
                    <div className="w-10 h-10 bg-[#222222] rounded-full flex items-center justify-center mb-2">
                      <UploadCloud className="w-5 h-5 text-[#888888]" />
                    </div>
                    <p className="text-sm font-semibold text-zinc-300">Choose Prescription slip</p>
                    <p className="text-[10px] text-[#555555] mt-0.5">PNG, JPG up to 10MB</p>
                  </>
                )}
              </div>

              {error && (
                <div className="p-4 bg-red-950/40 text-red-400 rounded-lg text-xs leading-relaxed border border-red-900/30">
                  {error}
                </div>
              )}

              {file && !isProcessing && activeRoutine.length === 0 && (
                <button
                  onClick={handleProcessImage}
                  className="w-full bg-white text-black py-3 rounded-lg text-xs font-bold tracking-widest hover:bg-[#E2E2E2] transition-colors uppercase cursor-pointer"
                >
                  EXTRACT ROUTINE & TESTS
                </button>
              )}

              <div className="bg-[#151515] p-3.5 rounded-lg border border-[#222222] mt-auto shrink-0 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-green-500" />
                  <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Device Secured Pipeline</span>
                </div>
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]"></span>
              </div>
            </section>

            {/* Right Section: Results Display */}
            <section className="flex-1 bg-[#121212] rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-[#2A2A2A]">
              {/* Result Header */}
              <div className="bg-[#181818] border-b border-[#222222] px-6 py-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 shrink-0">
                <div>
                  <h2 className="text-white text-lg font-medium tracking-tight">Prescription Diagnostics</h2>
                  <p className="text-[#888888] text-[10px] uppercase tracking-wider font-bold">
                    {activeDoctor ? `Extracted Signed By: ${activeDoctor}` : "No Active Prescription Loaded"}
                  </p>
                </div>
                {(activeRoutine.length > 0 || activeBloodTests.length > 0) && (
                  <button 
                    onClick={() => {
                      setFile(null);
                      setPreviewUrl(null);
                      setActiveDoctor("");
                      setActiveRoutine([]);
                      setActiveBloodTests([]);
                      setActiveBP("");
                      setActiveInstructions("");
                    }}
                    className="bg-white hover:bg-[#EAEAEA] text-black px-4 py-2 rounded-lg text-xs font-semibold tracking-wider transition-colors uppercase self-start sm:self-auto cursor-pointer no-print"
                  >
                    CLOSE & CLEAR FILE
                  </button>
                )}
              </div>

              {/* Content Area */}
              <div className="flex-1 overflow-auto flex flex-col relative w-full text-[#EAEAEA]">
                {isProcessing ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-8 bg-[#121212] select-none animate-in fade-in duration-300">
                    {/* Pulsing Visual Scanner Simulation */}
                    <div className="relative w-64 h-80 rounded-2xl border border-[#2E2E2E] bg-black/60 shadow-2xl overflow-hidden flex items-center justify-center">
                      {previewUrl ? (
                        <img src={previewUrl} alt="Scanning source" className="w-full h-full object-cover opacity-20 filter blur-[0.5px]" />
                      ) : (
                        <FileImage className="w-16 h-16 text-zinc-800" />
                      )}
                      
                      {/* Scanning vertical slider block with absolute positions */}
                      <div className="animate-scan-sweep"></div>
                      
                      {/* Medical targeting reticle overlay */}
                      <div className="absolute inset-4 border-2 border-dashed border-zinc-900/40 rounded-lg pointer-events-none flex items-center justify-center">
                        <div className="w-8 h-8 border-t-2 border-l-2 border-rose-500/60 absolute top-0 left-0"></div>
                        <div className="w-8 h-8 border-t-2 border-r-2 border-rose-500/60 absolute top-0 right-0"></div>
                        <div className="w-8 h-8 border-b-2 border-l-2 border-rose-500/60 absolute bottom-0 left-0"></div>
                        <div className="w-8 h-8 border-b-2 border-r-2 border-rose-500/60 absolute bottom-0 right-0"></div>
                        <span className="text-[10px] font-mono font-bold text-rose-500/70 tracking-widest animate-pulse">OCR SCANNING</span>
                      </div>
                    </div>

                    {/* Progress details */}
                    <div className="max-w-md w-full text-center space-y-4">
                      <div className="space-y-1">
                        <h4 className="text-sm font-semibold text-white tracking-wide">AI Prescription Parsing Active</h4>
                        <p className="text-zinc-500 text-xs">Gemini is declarative-indexing the medical document</p>
                      </div>

                      {/* Moving progress bar */}
                      <div className="w-full bg-[#1C1C1C] h-1.5 rounded-full overflow-hidden border border-[#222222]">
                        <div className="bg-rose-500 h-full rounded-full animate-progress-fill-custom"></div>
                      </div>

                      {/* Terminal-like clinical log sequence */}
                      <div className="text-left font-mono text-[10px] space-y-1.5 text-zinc-400 bg-black/40 border border-[#222] p-4 rounded-xl leading-relaxed">
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                          <span className="text-zinc-500">[SYSTEM]</span> Initializing secure document parser...
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                          <span className="text-rose-400">[OCR]</span> Extracting doctor credentials & signature...
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                          <span className="text-blue-400">[COMPILE]</span> Building medication frequency matrices...
                        </div>
                      </div>
                    </div>
                  </div>
                ) : activeRoutine.length > 0 || activeBloodTests.length > 0 ? (
                  <div className="p-6 space-y-6 animate-in fade-in duration-300">
                    {/* Header Indicators: Vitals / Doctor Metadata */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Doctor Signature info */}
                      <div className="p-4 bg-[#181818] border border-[#222222] rounded-xl space-y-1">
                        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block font-sans">Attending Practitioner</span>
                        <p className="font-semibold text-white flex items-center gap-1.5 text-base">
                          <Stethoscope className="w-4 h-4 text-rose-400" />
                          {activeDoctor || "Unknown Doctor"}
                        </p>
                      </div>

                      {/* Vital Indicator Board (BP) */}
                      <div className="p-4 bg-[#181818] border border-[#222222] rounded-xl space-y-1">
                        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block flex items-center gap-1 font-sans">
                          <Activity className="w-3 h-3 text-rose-500 inline animate-pulse" /> Registered Blood Pressure
                        </span>
                        <p className={`font-semibold text-white text-base`}>
                          {activeBP || "Not specified"}
                        </p>
                      </div>
                    </div>

                    {/* Table of Medications */}
                    <div className="border border-[#222222] rounded-xl overflow-hidden bg-[#121212]">
                      <div className="bg-[#181818] px-4 py-3 border-b border-[#222222] font-semibold text-xs text-zinc-400 uppercase tracking-wider font-sans">
                        Prescribed Medications
                      </div>
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#151515] border-b border-[#222222]">
                            <th className="px-4 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-sans">Medicine Name</th>
                            <th className="px-3 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest text-center font-sans">Morning</th>
                            <th className="px-3 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest text-center font-sans">Noon</th>
                            <th className="px-3 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest text-center font-sans font-sans">Night</th>
                            <th className="px-4 py-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-sans">Instructions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#222222] text-sm">
                          {activeRoutine.map((med, idx) => (
                            <tr key={idx} className={idx % 2 !== 0 ? "bg-[#181818]" : "bg-[#121212]"}>
                              <td className="px-4 py-3.5 font-bold text-white">{med.medicine_name || '-'}</td>
                              <td className="px-3 py-3.5 text-center">
                                {med.morning !== "0" && med.morning.toLowerCase() !== "none" ? (
                                  <span className="bg-[#242424] text-white border border-[#333333] font-mono px-2 py-0.5 rounded text-xs inline-block font-semibold">{med.morning}</span>
                                ) : <span className="text-zinc-700 font-normal">-</span>}
                              </td>
                              <td className="px-3 py-3.5 text-center">
                                {med.afternoon !== "0" && med.afternoon.toLowerCase() !== "none" ? (
                                  <span className="bg-[#242424] text-white border border-[#333333] font-mono px-2 py-0.5 rounded text-xs inline-block font-semibold">{med.afternoon}</span>
                                ) : <span className="text-zinc-700 font-normal">-</span>}
                              </td>
                              <td className="px-3 py-3.5 text-center">
                                {med.night !== "0" && med.night.toLowerCase() !== "none" ? (
                                  <span className="bg-[#242424] text-white border border-[#333333] font-mono px-2 py-0.5 rounded text-xs inline-block font-semibold">{med.night}</span>
                                ) : <span className="text-zinc-700 font-normal">-</span>}
                              </td>
                              <td className="px-4 py-3.5 text-zinc-400 text-xs leading-relaxed">{med.instructions || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Prescribed Blood Tests list */}
                      <div className="p-4 border border-[#222222] rounded-xl space-y-2 bg-[#181818]">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block flex items-center gap-1 font-sans">
                          <FileSpreadsheet className="w-3.5 h-3.5 text-blue-400" /> Prescribed Blood & Lab Tests
                        </span>
                        {activeBloodTests.length === 0 ? (
                          <p className="text-xs text-zinc-500 font-medium font-sans">No blood tests or diagnostics extracted.</p>
                        ) : (
                          <ul className="space-y-1.5 pt-1">
                            {activeBloodTests.map((test, index) => (
                              <li key={index} className="text-xs font-semibold text-zinc-300 flex items-center gap-2 bg-[#1F1F1F] hover:bg-[#252525] transition-colors border border-[#2E2E2E] px-3 py-1.5 rounded-lg">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                {test}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {/* General Doctor Advisory notes */}
                      <div className="p-4 border border-[#222222] rounded-xl space-y-2 bg-[#181818]">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block flex items-center gap-1 font-sans">
                          <Info className="w-3.5 h-3.5 text-zinc-500" /> General Advisory Instructions
                        </span>
                        <p className="text-xs text-zinc-400 leading-relaxed font-semibold">
                          {activeInstructions || "No additional general advisory instructions provided on prescription slip."}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4 bg-[#121212]">
                    {previewUrl ? (
                      <div className="relative overflow-hidden rounded-xl border border-[#2E2E2E] shadow-sm max-w-full inline-block bg-black">
                        <img src={previewUrl} alt="Prescription Ready Preview" className="max-h-[220px] md:max-h-[320px] object-contain opacity-55" />
                        <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px] flex items-center justify-center">
                          <span className="bg-black text-white px-5 py-2.5 rounded-lg text-xs font-semibold tracking-widest shadow-xl uppercase border border-[#333] font-sans">READY TO PARSE</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <FileImage className="w-12 h-12 text-zinc-700" />
                        <div className="space-y-1">
                          <p className="text-zinc-400 text-sm font-semibold font-sans">No active prescription loaded</p>
                          <p className="text-zinc-600 text-xs max-w-sm leading-relaxed font-sans">
                            Drag your JPEG/PNG prescription slip into the upload pane on the left, and trigger extract routine.
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Footer of Table Section: Rich Export Suite */}
              {activeRoutine.length > 0 && (
                <div className="p-4 border-t border-[#222222] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#A1A1A1] shrink-0 bg-[#181818] z-10 gap-4 no-print">
                  <div className="flex items-center text-zinc-400 font-semibold gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 mr-2 animate-pulse"></span>
                    <span className="font-sans">Verified by Patient Portal Diagnostics</span>
                  </div>
                  
                  <div>
                    <button 
                      onClick={triggerDirectPrint}
                      className="bg-white text-black px-5 py-2.5 rounded-lg text-xs font-bold tracking-wider hover:bg-[#EAEAEA] transition-colors flex items-center gap-1.5 uppercase w-full sm:w-auto text-center cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> PRINT SCHEDULE
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === "history" && (
          <div className="flex-1 min-h-0 pb-6">
            <HistoryView
              history={history}
              onDelete={handleDeleteHistoryItem}
              onSelect={handleSelectHistoryItem}
              onRestore={handleSelectHistoryItem}
            />
          </div>
        )}

        {activeTab === "patients" && (
          <div className="flex-1 min-h-0 pb-6">
            <PatientsView
              user={user}
              history={history}
              onUpdateUser={handleUpdateUser}
            />
          </div>
        )}

        {activeTab === "settings" && (
          <div className="flex-1 min-h-0 pb-6">
            <SettingsView
              settings={settings}
              onUpdateSettings={saveSettings}
              onClearAllData={handleClearAllData}
            />
          </div>
        )}
      </div>

      {/* Footer Suite with modular Privacy / Terms bindings */}
      <footer className="h-14 shrink-0 bg-[#0A0A0A] border-t border-[#1A1A1A] px-6 md:px-10 flex flex-col md:flex-row items-center justify-between text-[10px] text-[#555] tracking-[0.1em] font-bold uppercase gap-2 py-2 overflow-hidden no-print">
        <div className="flex items-center gap-2 text-zinc-500">
          <span>&copy; 2026 CURA HEALTHCARE SYSTEMS</span>
          <span className="hidden md:inline">&bull;</span>
          <span className="hidden md:inline">SYSTEM SECURED</span>
        </div>
        <div className="flex space-x-6 text-[9px]">
          <button 
            onClick={() => setLegalModalType("privacy")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            PRIVACY POLICY
          </button>
          <button 
            onClick={() => setLegalModalType("terms")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            TERMS & CONDITIONS
          </button>
          <span className="text-zinc-600">VERSION 4.0.2</span>
        </div>
      </footer>

      {/* Modal Overlay for Privacy Laws and Legal Statements */}
      <LegalModals
        type={legalModalType}
        onClose={() => setLegalModalType(null)}
      />
    </div>
  );
}
