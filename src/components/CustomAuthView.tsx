import React, { useState } from "react";
import { useSignIn, useSignUp } from "@clerk/clerk-react";
import { User, Mail, ShieldCheck, HeartPulse, Sparkles, KeyRound, Lock, Loader2, ArrowRight, Activity, Calendar } from "lucide-react";

export default function CustomAuthView() {
  const { isLoaded: isSignInLoaded, signIn, setActive: setSignInActive } = useSignIn();
  const { isLoaded: isSignUpLoaded, signUp, setActive: setSignUpActive } = useSignUp();

  const [mode, setMode] = useState<"signin" | "signup" | "verify">("signup");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Fields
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

  // Verification Code OTP Field
  const [verificationCode, setVerificationCode] = useState("");

  // Google OAuth Login Action
  const handleGoogleLogin = async () => {
    if (!isSignInLoaded) return;
    setError(null);
    try {
      await signIn.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: window.location.origin,
        redirectUrlComplete: window.location.origin,
      });
    } catch (err: any) {
      setError(err.errors?.[0]?.message || err.message || "OAuth redirection failed.");
    }
  };

  // Sign In Action
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignInLoaded) return;
    setLoading(true);
    setError(null);

    try {
      const result = await signIn.create({
        identifier: loginEmail,
        password: loginPassword,
      });

      if (result.status === "complete") {
        await setSignInActive({ session: result.createdSessionId });
      } else {
        setError("Sign-in process incomplete. Contact administration.");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message || err.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  // Sign Up Action
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignUpLoaded) return;

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Initiate Clerk Sign Up
      await signUp.create({
        emailAddress: email,
        password,
        firstName: name.split(" ")[0] || name,
        lastName: name.split(" ").slice(1).join(" ") || "",
      });

      // 2. Prepare email code verification (OTP)
      await signUp.prepareEmailAddressVerification({
        strategy: "email_code",
      });

      // 3. Store pending details in sessionStorage so App.tsx can save them to Neon DB post-sign-in
      sessionStorage.setItem(
        "pending_profile",
        JSON.stringify({ name, email, age, gender, bloodGroup })
      );

      // 4. Transition to Verification screen
      setMode("verify");
    } catch (err: any) {
      setError(err.errors?.[0]?.message || err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  // Verification OTP verification code submission
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignUpLoaded) return;
    setLoading(true);
    setError(null);

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code: verificationCode,
      });

      if (completeSignUp.status === "complete") {
        await setSignUpActive({ session: completeSignUp.createdSessionId });
      } else {
        setError("Email verification failed. Please try again.");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message || err.message || "Incorrect verification code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0C0C] text-[#EAEAEA] flex items-center justify-center p-6 font-sans relative overflow-hidden">
      {/* Background radial highlight */}
      <div className="absolute top-[-20%] left-[-20%] w-[600px] h-[600px] bg-white/3 blur-[140px] rounded-full pointer-events-none"></div>
      
      <div className="max-w-md w-full space-y-8 z-10 flex flex-col items-center">
        {/* Title logo blocks */}
        <div className="text-center space-y-3 mb-2 animate-in fade-in duration-500">
          <div className="inline-flex w-12 h-12 bg-white text-black items-center justify-center rounded-xl font-black text-2xl shadow-xl">
            C
          </div>
          <h1 className="text-3xl font-light tracking-tight text-white">
            CURA <span className="font-semibold">PATIENT</span>
          </h1>
          <p className="text-[#666666] text-xs font-medium tracking-wide uppercase">
            Secured Clinical Prescription Reader & Routine Index
          </p>
        </div>

        {/* Auth form container */}
        <div className="w-full bg-[#121212] border border-[#222222] rounded-2xl p-6 shadow-2xl relative overflow-hidden transition-all duration-300">
          
          {/* Card header layout */}
          <div className="flex justify-between items-center mb-6 border-b border-[#1A1A1A] pb-4">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-zinc-500" />
              {mode === "signup" && "Clinical Registration"}
              {mode === "signin" && "Clinical Access"}
              {mode === "verify" && "Email Code Verification"}
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="bg-red-950/20 border border-red-900/30 text-red-400 text-xs px-3.5 py-2.5 rounded-lg mb-5 animate-in fade-in slide-in-from-top-1 duration-200">
              {error}
            </div>
          )}

          {/* Mode 1: Registration Form */}
          {mode === "signup" && (
            <form onSubmit={handleSignUp} className="space-y-4 animate-in fade-in duration-300">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Full Patient Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-zinc-600" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#171717] border border-[#232323] rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#555] transition-colors"
                    placeholder="Enter your name"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div className="space-y-1">
                <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-zinc-600" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#171717] border border-[#232323] rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#555] transition-colors"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              {/* Age and Gender row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Age (Years)</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-3.5 w-3.5 h-3.5 text-zinc-600" />
                    <input
                      type="number"
                      required
                      min="1"
                      max="120"
                      value={age || ""}
                      onChange={(e) => setAge(parseInt(e.target.value) || 0)}
                      className="w-full bg-[#171717] border border-[#232323] rounded-lg pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#555] transition-colors"
                      placeholder="e.g. 43"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full bg-[#171717] border border-[#232323] rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#555] transition-colors cursor-pointer appearance-none"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                    <option value="Not Specified">Not Specified</option>
                  </select>
                </div>
              </div>

              {/* Blood Group */}
              <div className="space-y-1">
                <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full bg-[#171717] border border-[#232323] rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#555] transition-colors cursor-pointer"
                >
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="Not Specified">Not Specified</option>
                </select>
              </div>

              {/* Password credentials row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Set Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 w-3.5 h-3.5 text-zinc-600" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#171717] border border-[#232323] rounded-lg pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#555] transition-colors"
                      placeholder="Min 6 chars"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 w-3.5 h-3.5 text-zinc-600" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-[#171717] border border-[#232323] rounded-lg pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#555] transition-colors"
                      placeholder="Min 6 chars"
                    />
                  </div>
                </div>
              </div>

              {/* Form submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-white text-black font-bold py-3 px-4 rounded-lg text-xs tracking-wider uppercase hover:bg-[#E5E5E5] transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" /> Creating Profile...
                  </>
                ) : (
                  <>
                    Create Account & Login <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Toggle to Sign In */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setError(null);
                  }}
                  className="text-xs text-zinc-400 hover:text-white underline underline-offset-4 decoration-zinc-600 transition-colors cursor-pointer"
                >
                  Already have an account? Sign In
                </button>
              </div>
            </form>
          )}

          {/* Mode 2: Sign In (Login) */}
          {mode === "signin" && (
            <form onSubmit={handleSignIn} className="space-y-4 animate-in fade-in duration-300">
              {/* Email Address */}
              <div className="space-y-1">
                <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-zinc-600" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-[#171717] border border-[#232323] rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#555] transition-colors"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-zinc-600" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-[#171717] border border-[#232323] rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#555] transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Sign In Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-white text-black font-bold py-3 px-4 rounded-lg text-xs tracking-wider uppercase hover:bg-[#E5E5E5] transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" /> Signing In...
                  </>
                ) : (
                  <>
                    Sign In <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Continue with Line */}
              <div className="flex items-center gap-3 py-2">
                <span className="h-[1px] bg-[#222] flex-1"></span>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Or Continue With</span>
                <span className="h-[1px] bg-[#222] flex-1"></span>
              </div>

              {/* Google OAuth Login Button */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full bg-[#191919] hover:bg-[#222] border border-[#2E2E2E] text-white font-semibold py-3 px-4 rounded-lg text-xs tracking-wider uppercase transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                </svg>
                Sign In with Google
              </button>

              {/* Toggle to Sign Up */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setError(null);
                  }}
                  className="text-xs text-zinc-400 hover:text-white underline underline-offset-4 decoration-zinc-600 transition-colors cursor-pointer"
                >
                  Don't have an account? Register Profile
                </button>
              </div>
            </form>
          )}

          {/* Mode 3: OTP Verification Form */}
          {mode === "verify" && (
            <form onSubmit={handleVerifyCode} className="space-y-4 animate-in fade-in duration-300">
              <p className="text-xs text-zinc-400 leading-relaxed text-center">
                We've sent a 6-digit verification code to <span className="text-white font-semibold">{email}</span>. Please enter it below to complete registration.
              </p>

              {/* OTP Input */}
              <div className="space-y-1">
                <label className="block text-[10px] text-zinc-500 font-bold uppercase tracking-wider text-center">6-Digit Verification Code</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                  className="w-full bg-[#171717] border border-[#232323] rounded-lg py-3 text-center text-xl font-bold tracking-[0.4em] text-white focus:outline-none focus:border-[#555] transition-colors"
                  placeholder="000000"
                />
              </div>

              {/* Verify OTP Code Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-white text-black font-bold py-3 px-4 rounded-lg text-xs tracking-wider uppercase hover:bg-[#E5E5E5] transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" /> Verifying Code...
                  </>
                ) : (
                  <>
                    Verify & Complete Registration <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Back to registration */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setError(null);
                  }}
                  className="text-xs text-zinc-400 hover:text-white underline underline-offset-4 decoration-zinc-600 transition-colors cursor-pointer"
                >
                  Back to Registration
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
