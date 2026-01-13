import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuth, setAuth } from "../state/storage";
import {
  ArrowRight,
  Sparkles,
  Lock,
  User,
  Terminal,
  Eye,
  EyeOff,
} from "lucide-react";

export default function LoginPage() {
  const navigate = useNavigate();
  const existing = getAuth();
  const [username, setUsername] = useState(existing?.username ?? "");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function onSubmit(e) {
    e.preventDefault();
    if (!username.trim()) {
      alert("Identitas diperlukan untuk akses.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setAuth({ username: username.trim() });
      navigate("/quiz");
    }, 1500);
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#050505] font-sans selection:bg-indigo-500/30 text-slate-200 flex items-center justify-center">
      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage: `linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)`,
          backgroundSize: "50px 50px",
        }}
      ></div>

      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-indigo-600/30 rounded-full blur-[120px] animate-pulse-slow mix-blend-screen"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[100px] animate-pulse-slow delay-1000 mix-blend-screen"></div>

      {/* Login Form Container */}
      <div className="relative z-10 w-full max-w-[400px] mx-4">
        <div className="group relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl overflow-hidden ring-1 ring-white/5 transition-all duration-300 hover:shadow-indigo-500/10 hover:border-white/20">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-[0_0_20px_2px_rgba(99,102,241,0.5)]"></div>

          <div className="mb-10 text-center relative">
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/60 tracking-tight">
              Random Quiz Generator
            </h1>
          </div>

          {/* User Input */}
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="space-y-1 group/input">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-widest ml-1 group-focus-within/input:text-indigo-400 transition-colors">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-500 group-focus-within/input:text-indigo-400 transition-colors" />
                </div>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full pl-12 pr-4 py-4 bg-black/20 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 focus:bg-black/40 transition-all duration-300 outline-none placeholder:text-slate-600"
                />
              </div>
            </div>

            <div className="space-y-1 group/input">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-widest ml-1 group-focus-within/input:text-indigo-400 transition-colors">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-500 group-focus-within/input:text-indigo-400 transition-colors" />
                </div>
                <input
                  value={password}
                  type="password"
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full pl-12 pr-4 py-4 bg-black/20 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 focus:bg-black/40 transition-all duration-300 outline-none placeholder:text-slate-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex items-center justify-center py-4 px-4 border border-transparent text-sm font-bold rounded-2xl text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-[#0b1220] transition-all duration-300 overflow-hidden shadow-[0_0_20px_-5px_rgba(79,70,229,0.5)] hover:shadow-[0_0_25px_-5px_rgba(79,70,229,0.7)] hover:-translate-y-0.5"
            >
              <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>

              <span className="relative z-20 flex items-center gap-2">
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Memproses...
                  </>
                ) : (
                  <>
                    Masuk Sekarang{" "}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
            </button>
          </form>

          {/* Footer Note */}
          <div className="mt-8 flex items-start gap-3 p-4 bg-indigo-950/20 border border-indigo-500/10 rounded-xl">
            <Terminal className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-slate-400 leading-relaxed">
              Sistem login dummy. Password tidak dienkripsi atau disimpan ke
              database.
            </div>
          </div>
        </div>
      </div>

      {/* Annimations */}
      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}