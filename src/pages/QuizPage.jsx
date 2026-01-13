import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchQuestions } from "../api/opentdb";
import { useQuizReducer } from "../state/useQuizReducer";
import { clearAuth, clearQuizState, getAuth } from "../state/storage";
import { decodeHtml } from "../utils/decodeHtml";
import {
  Clock,
  Target,
  Zap,
  Award,
  LogOut,
  RotateCcw,
  Settings,
  Hash,
  HelpCircle,
  Play,
  Layers,
  Loader2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

export default function QuizPage() {
  const navigate = useNavigate();
  const auth = getAuth();

  const { state, dispatch, computed } = useQuizReducer();

  const [localAmount, setLocalAmount] = useState(state.amount);
  const [localDuration, setLocalDuration] = useState(state.durationSec);
  const [localType, setLocalType] = useState("multiple");

  // Timer tick 
  const [nowMs, setNowMs] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 200);
    return () => clearInterval(id);
  }, []);

  const remainingSec = useMemo(() => {
    if (!computed.endTimeMs || state.status !== "in_progress") return null;
    const diff = Math.ceil((computed.endTimeMs - nowMs) / 1000);
    return Math.max(0, diff);
  }, [computed.endTimeMs, nowMs, state.status]);

  useEffect(() => {
    if (state.status === "in_progress" && remainingSec === 0) {
      dispatch({ type: "TIMEOUT" });
    }
  }, [remainingSec, state.status, dispatch]);

  useEffect(() => {
    if (state.status === "finished") {
      const timer = setTimeout(() => {
        navigate("/result", { replace: true });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [state.status, navigate]);

  async function startNewQuiz() {
    try {
      dispatch({
        type: "SET_SETTINGS",
        payload: { amount: localAmount, durationSec: localDuration },
      });
      dispatch({ type: "SET_LOADING" });

      const questions = await fetchQuestions({
        amount: localAmount,
        type: localType,
      });

      dispatch({
        type: "START",
        payload: {
          questions,
          currentIndex: 0,
          answers: [],
          startTimeMs: Date.now(),
        },
      });
    } catch (err) {
      dispatch({ type: "SET_ERROR", payload: err?.message ?? "Terjadi error" });
    }
  }

  function resumeQuiz() {
    if (state.status === "in_progress") return;
    if (state.questions?.length > 0 && state.startTimeMs) {
      dispatch({
        type: "START",
        payload: {
          questions: state.questions,
          currentIndex: state.currentIndex ?? 0,
          answers: state.answers ?? [],
          startTimeMs: state.startTimeMs,
        },
      });
    }
  }

  function onLogout() {
    clearAuth();
    navigate("/login", { replace: true });
  }

  function onResetQuiz() {
    clearQuizState();
    dispatch({ type: "RESET" });
  }

  const total = computed.totalQuestions;
  const done = computed.answeredCount;

  const currentQ = state.questions[state.currentIndex];

  const selectedForCurrent = useMemo(() => {
    const found = state.answers.find(
      (a) => a.questionIndex === state.currentIndex
    );
    return found?.selectedAnswer ?? null;
  }, [state.answers, state.currentIndex]);

  const options = useMemo(() => {
    if (!currentQ) return [];
    const all = [currentQ.correct_answer, ...currentQ.incorrect_answers];
    const seeded = [...all];
    const seed = state.currentIndex + 1;
    for (let i = seeded.length - 1; i > 0; i--) {
      const j = (seed * (i + 3) + i) % (i + 1);
      [seeded[i], seeded[j]] = [seeded[j], seeded[i]];
    }
    return seeded;
  }, [currentQ, state.currentIndex]);

  function onChoose(answer) {
    dispatch({ type: "ANSWER", payload: { selectedAnswer: answer } });
  }

  const isFirst = state.currentIndex === 0;
  const isLast =
    state.questions.length > 0 &&
    state.currentIndex === state.questions.length - 1;

  function goPrev() {
    dispatch({ type: "GO_PREV" });
  }

  function goNext() {
    dispatch({ type: "GO_NEXT" });
  }

  function finishQuiz() {
    dispatch({ type: "FINISH" });
  }

  const canResume =
    state.startTimeMs &&
    state.questions?.length > 0 &&
    (state.status === "in_progress" || state.status === "idle");

  const isExpired = computed.endTimeMs ? computed.endTimeMs <= nowMs : false;

  return (
    <div className="relative min-h-screen w-full bg-[#050505] font-sans text-slate-200 selection:bg-indigo-500/30 overflow-x-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.1]"
          style={{
            backgroundImage: `linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)`,
            backgroundSize: "50px 50px",
          }}
        ></div>
        <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse-slow mix-blend-screen"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/15 rounded-full blur-[100px] animate-pulse-slow delay-1000 mix-blend-screen"></div>
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        ></div>
      </div>

      {/* Navbar */}
      <nav className="relative z-50 border-b border-white/5 bg-[#050505]/50 backdrop-blur-md sticky top-0">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white leading-none">
                Random Quiz Generator
              </h1>
              <p className="text-[10px] text-indigo-400 font-medium tracking-widest uppercase mt-1">
                User: {auth?.username}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onResetQuiz}
              className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
              title="Reset"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={onLogout}
              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        {(state.status === "idle" ||
          state.status === "loading" ||
          state.status === "finished") && (
          <div className="relative">
            {(state.status === "finished" || state.status === "loading") && (
              <div className="absolute inset-0 z-50 bg-[#050505]/60 backdrop-blur-sm rounded-3xl flex flex-col items-center justify-center transition-all duration-300">
                <div className="bg-black/40 p-6 rounded-2xl border border-white/10 flex flex-col items-center gap-3 shadow-2xl">
                  <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                  <span className="text-white font-medium tracking-wide">
                    {state.status === "loading"
                      ? "Menyiapkan Pertanyaan..."
                      : "Menghitung Nilai..."}
                  </span>
                </div>
              </div>
            )}

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl ring-1 ring-white/5">
              <div className="absolute top-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-indigo-500/20 rounded-2xl border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                  <Settings className="w-6 h-6 text-indigo-300" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">
                    Atur Pengaturan Kuis
                  </h2>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="group space-y-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                    <Hash className="w-3 h-3" /> Jumlah Soal
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={localAmount || ""}
                    onChange={(e) => setLocalAmount(Number(e.target.value))}
                    disabled={
                      state.status === "loading" || state.status === "finished"
                    }
                    className="w-full px-4 py-3 bg-black/20 border border-white/10 text-white rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 focus:bg-black/40 transition-all outline-none placeholder:text-slate-600 disabled:opacity-50"
                    placeholder="10"
                  />
                </div>

                <div className="group space-y-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-3 h-3" /> Durasi (Detik)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={3600}
                    value={localDuration || ""}
                    onChange={(e) => setLocalDuration(Number(e.target.value))}
                    disabled={
                      state.status === "loading" || state.status === "finished"
                    }
                    className="w-full px-4 py-3 bg-black/20 border border-white/10 text-white rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 focus:bg-black/40 transition-all outline-none placeholder:text-slate-600 disabled:opacity-50"
                    placeholder="90"
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <button
                  onClick={startNewQuiz}
                  disabled={
                    state.status === "loading" || state.status === "finished"
                  }
                  className="flex-1 group relative overflow-hidden bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-[0_0_20px_-5px_rgba(79,70,229,0.5)] hover:shadow-[0_0_25px_-5px_rgba(79,70,229,0.7)] hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>
                  <span className="flex items-center justify-center gap-2 relative z-20">
                    <Play className="w-5 h-5 fill-current" /> Mulai Quiz
                  </span>
                </button>
              </div>

              {state.error && (
                <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-300">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                  {state.error}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quiz Progress */}
        {state.status === "in_progress" && currentQ && (
          <div className="space-y-6">
            {/* Progress & Timer Card */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>

              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="w-full md:w-auto flex-1">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                      <Target className="w-3 h-3" /> Progress Soal
                    </span>
                    <span className="text-sm font-medium text-slate-400">
                      <span className="text-white text-lg font-bold">
                        {Math.min(state.currentIndex + 1, total)}
                      </span>
                      <span className="opacity-50"> / {total}</span>
                    </span>
                  </div>
                  <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
                    <div
                      className="h-full bg-indigo-600 via-purple-500 rounded-full transition-all duration-700 ease-out shadow-[0_0_15px_rgba(99,102,241,0.6)]"
                      style={{ width: `${(done / total) * 100}%` }}
                    ></div>
                  </div>
                </div>

                <div
                  className={`flex items-center gap-3 px-5 py-3 rounded-xl border transition-all duration-500 ${
                    remainingSec <= 10
                      ? "bg-red-500/10 border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.2)] animate-pulse"
                      : "bg-black/20 border-white/10"
                  }`}
                >
                  <Clock
                    className={`w-5 h-5 ${
                      remainingSec <= 10 ? "text-red-400" : "text-indigo-400"
                    }`}
                  />
                  <div className="flex flex-col items-start leading-none">
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                      Sisa Waktu
                    </span>
                    <span
                      className={`text-xl font-mono font-bold ${
                        remainingSec <= 10 ? "text-red-300" : "text-white"
                      }`}
                    >
                      {remainingSec}
                      <span className="text-sm text-slate-500 font-sans ml-1">
                        s
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Question Card */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl relative">
              <div className="flex flex-wrap gap-3 mb-8">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                  <Award className="w-3 h-3" /> {decodeHtml(currentQ.category)}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border capitalize flex items-center gap-1.5 ${
                    currentQ.difficulty === "hard"
                      ? "bg-red-500/10 text-red-300 border-red-500/30"
                      : currentQ.difficulty === "medium"
                      ? "bg-orange-500/10 text-orange-300 border-orange-500/30"
                      : "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                  }`}
                >
                  <Zap className="w-3 h-3" /> {decodeHtml(currentQ.difficulty)}
                </span>
              </div>

              <h2 className="text-2xl md:text-3xl font-bold text-white mb-10 leading-relaxed tracking-tight drop-shadow-lg">
                {decodeHtml(currentQ.question)}
              </h2>

              <div className="grid gap-4">
                {options.map((opt, idx) => {
                  const isSelected = selectedForCurrent === opt;

                  return (
                    <button
                      key={opt}
                      onClick={() => onChoose(opt)}
                      className={`group relative w-full text-left p-5 rounded-2xl transition-all duration-200 overflow-hidden
                        ${
                          isSelected
                            ? "bg-indigo-600/25 border border-indigo-400/70 ring-2 ring-indigo-500/40"
                            : "bg-black/20 hover:bg-indigo-600/20 border border-white/10 hover:border-indigo-500/50"
                        }`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-indigo-600/0 to-indigo-600/0 group-hover:via-indigo-600/10 transition-all duration-500"></div>

                      <div className="relative z-10 flex items-center gap-5">
                        <div
                          className={`w-12 h-12 rounded-xl border flex items-center justify-center font-bold text-lg transition-all duration-300
                            ${
                              isSelected
                                ? "bg-indigo-500 border-indigo-300 text-white shadow-[0_0_15px_rgba(99,102,241,0.6)]"
                                : "bg-white/5 border-white/10 text-slate-400 group-hover:bg-indigo-500 group-hover:border-indigo-400 group-hover:text-white"
                            }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </div>

                        <span
                          className={`flex-1 text-lg font-medium transition-colors
                            ${
                              isSelected
                                ? "text-white"
                                : "text-slate-300 group-hover:text-white"
                            }`}
                        >
                          {decodeHtml(opt)}
                        </span>

                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all
                            ${
                              isSelected
                                ? "border-indigo-300 bg-indigo-400/20 opacity-100"
                                : "border-white/20 opacity-50 group-hover:opacity-100 group-hover:border-indigo-400 group-hover:bg-indigo-400/20"
                            }`}
                        >
                          <div
                            className={`w-2.5 h-2.5 rounded-full bg-indigo-400 transition-transform
                              ${
                                isSelected
                                  ? "scale-100"
                                  : "scale-0 group-hover:scale-100"
                              }`}
                          ></div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Navigations Buttons */}
              <div className="mt-8 pt-6 border-t border-white/5 flex flex-col md:flex-row gap-3 justify-between">
                <button
                  onClick={() => dispatch({ type: "GO_PREV" })}
                  disabled={isFirst}
                  className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Previous
                </button>

                <div className="flex gap-3">
                  {!isLast && (
                    <button
                      onClick={() => dispatch({ type: "GO_NEXT" })}
                      className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all flex items-center justify-center gap-2"
                    >
                      Next
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  )}

                  {isLast && (
                    <button
                      onClick={() => dispatch({ type: "FINISH" })}
                      className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-all flex items-center justify-center gap-2"
                    >
                      Finish
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs text-slate-500 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-slate-600" />
                  <span>
                    Jawaban tersimpan. Anda bisa Previous/Next untuk review
                    sebelum Finish.
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Animations */}
      <style>{`
        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type=number] {
          -moz-appearance: textfield;
        }
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 0.3; transform: scale(1.1); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 8s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
