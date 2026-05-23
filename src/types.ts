import { MedicationRoutine } from "./lib/gemini";

export interface HistoryItem {
  id: string;
  date: string;
  doctorName: string;
  previewUrl: string | null;
  fileName: string;
  medications: MedicationRoutine[];
  bloodTests: string[];
  bloodPressure: string;
  medicalInstructions: string;
}

export interface PatientUser {
  name: string;
  email: string;
  age: number;
  gender: string;
  bloodGroup: string;
  allergies: string;
  isLoggedIn: boolean;
  password?: string;
}

export interface SystemSettings {
  defaultExportFormat: "csv" | "print" | "json";
  language: string;
  allowLocalCaching: boolean;
}
