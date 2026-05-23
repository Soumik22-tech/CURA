import React from "react";
import { X } from "lucide-react";

interface LegalModalProps {
  type: "privacy" | "terms" | null;
  onClose: () => void;
}

export default function LegalModals({ type, onClose }: LegalModalProps) {
  if (!type) return null;

  const content = {
    privacy: {
      title: "CURA Clinical Data Privacy Policy",
      subtitle: "Last revised: May 2026",
      paragraphs: [
        "CURA Vision is committed to securing absolute privacy and safety in medical intelligence processes. All scanned files, handwritten doctor prescriptions, and medical records uploaded into this app are processed dynamically via highly secure transit pipelines directly to the Google Gemini-Vision endpoints.",
        "Zero-Retention Engineering: Neither medical documents nor processed prescription outputs are retained on external server-side databases unless otherwise requested. All structured indexes are cached purely client-side within the local sandboxed domain profile (localStorage) on your computer.",
        "Security Architectures & Compliance: High-grade enterprise encryption ensures all clinical OCR data flows securely. User credentials and proprietary medical schemas strictly adhere to medical guidelines, standard data privacy frameworks, and regional regulatory provisions.",
        "Clinical Access Rules: Only authenticated staff with direct hardware clearance can view dashboard listings. You can instantly flash critical memory banks or cached logs via the system settings panel at any desired point in time."
      ]
    },
    terms: {
      title: "CURA Medical Terms & Service Use",
      subtitle: "Effective as of: May 2026",
      paragraphs: [
        "By accessing and deploying the CURA OCR Engine, you agree to these clinical terms of service. CURA Vision is an AI-augmented diagnostic OCR aid meant exclusively for scheduling, structuring, and tabular logging of prescription guides.",
        "Not Direct Medical Advice: The structured schedule, medication matrix, timing arrays, and instructions extracted are generated using state-of-the-art vision models. However, AI models can hallucinate or misread illegible handwriting. Always cross-verify each scanned item manually before clinical distribution.",
        "Staff Responsibility Matrix: Practitioners must cross-reference prescription images before signing off. The clinic holds absolute authority and liability regarding final medication handovers or patient routine advisories.",
        "System Service Limits: This sandbox web system is supplied on an 'as-is' and 'as-available' baseline, utilizing active Gemini APIs. The application uptime depends entirely on API server parameters and browser sandbox compliance states."
      ]
    }
  }[type];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
      <div className="bg-[#121212] border border-[#2E2E2E] rounded-2xl max-w-lg w-full p-6 text-[#EAEAEA] relative shadow-2xl space-y-4">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-[#888] hover:text-white p-1 rounded-lg hover:bg-[#222] transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <h3 className="text-xl font-medium tracking-tight text-white">{content.title}</h3>
          <p className="text-[#666666] text-xs mt-0.5">{content.subtitle}</p>
        </div>

        <div className="space-y-3.5 text-sm my-4 text-[#C1C1C1] max-h-72 overflow-y-auto pr-1 leading-relaxed">
          {content.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="pt-4 border-t border-[#222] flex justify-end">
          <button
            onClick={onClose}
            className="bg-white hover:bg-zinc-200 text-black px-5 py-2 rounded-lg text-xs font-bold tracking-wider transition-colors"
          >
            I UNDERSTAND
          </button>
        </div>
      </div>
    </div>
  );
}
