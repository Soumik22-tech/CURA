401
16994
<line_number>: <original_line>. Please note that any changes targeting the original code should remove the line number, colon, and leading space.
import React, { useState, useEffect } from "react";
import { PatientUser } from "../types";
import { ShieldCheck, ArrowRight, User, Mail, HeartPulse, Sparkles, KeyRound } from "lucide-react";

interface LoginViewProps {
  onLogin: (user: PatientUser) => void;
}

export default function LoginView({ onLogin }: LoginViewProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Registration Fields
  const [name, setName] = useState("Ruma Majumder");
  const [email, setEmail] = useState("suhash.majumder1234@gmail.com");
  const [age, setAge] = useState<number>(43);
  const [gender, setGender] = useState("Female");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Login Fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const getRegistry = (): PatientUser[] => {
    try {
      const stored = localStorage.getItem("cura_patient_registry");
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error(e);
    }
    // Default demo profile in registry
    return [
      {
        name: "Ruma Majumder",
        email: "suhash.majumder1234@gmail.com",
        age: 43,
        gender: "Female",
       
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-[#1F1F1F] border border-[#2E2E2E] rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#555] transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-white text-black font-semibold py-3 px-4 rounded-lg text-xs tracking-wider uppercase hover:bg-[#EAEAEA] transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                Access Account <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(true);
                    setErrorMessage(null);
                  }}
                  className="text-xs text-zinc-400 hover:text-white underline underline-offset-4 decoration-zinc-600 transition-colors cursor-pointer"
                >
                  Don't have an account? Register Profile
                </button>
              </div>
            </form>
          )}

        </div>

        {/* Legal Disclaimer */}
        <p className="text-center text-[10px] text-[#444] leading-relaxed max-w-xs mx-auto">
          By signing in, you request automated parsing diagnostics. Content runs under high encryption and local caching laws.
        </p>
      </div>
    </div>
  );
}
