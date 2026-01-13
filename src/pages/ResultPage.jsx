import React, { useMemo, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuizReducer } from "../state/useQuizReducer";
import { clearQuizState } from "../state/storage";
import { decodeHtml } from "../utils/decodeHtml";
import {
  Loader2,
  RefreshCw,
  Home,
  Trophy,
  XCircle,
  CheckCircle,
  Clock,
  FileQuestionIcon,
  AlertTriangle,
} from "lucide-react";

export default function ResultPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useQuizReducer();
  const [isReady, setIsReady] = useState(false);
  const [animateScore, setAnimateScore] = useState(0);

  useEffect(() => {
    if (state.questions && state.questions.length > 0) {
      setIsReady(true);
    }
  }, [state.questions]);

  const summary = useMemo(() => {
    const validAnswers = state.answers?.filter((a) => a !== null) || [];

    const answered = validAnswers.length;
    const correct = validAnswers.filter((a) => a.isCorrect).length;
    const wrong = answered - correct;
    const total = state.questions?.length || state.amount || 1;

    return { total, answered, correct, wrong, validAnswers };
  }, [state]);

  const scorePercentage =
    Math.round((summary.correct / summary.total) * 100) || 0;

  useEffect(() => {
    if (isReady) {
      let start = 0;
      const end = scorePercentage;
      if (start === end) return;

      const duration = 1500;
      const incrementTime = (duration / end) * 1;

      const timer = setInterval(() => {
        start += 1;
        setAnimateScore(start);
        if (start === end) clearInterval(timer);
      }, incrementTime);

      return () => clearInterval(timer);
    }
  }, [isReady, scorePercentage]);

  function goToQuiz() {
    dispatch({ type: "RESET" });
    clearQuizState();
    navigate("/quiz", { replace: true });
  }

  function resetAll() {
    clearQuizState();
    dispatch({ type: "RESET" });
    navigate("/quiz", { replace: true });
  }

  // Text Feedback
  const getFeedbackText = () => {
    if (scorePercentage === 100) return "Nilai Sempurna!";
    if (scorePercentage >= 80) return "Nilai Sangat Bagus!";
    if (scorePercentage >= 50) return "Nilai Cukup Baik!";
    return "Nilai Perlu Ditingkatkan!";
  };

  const getScoreColor = () => {
    if (scorePercentage >= 80) return "emerald";
    if (scorePercentage >= 50) return "amber";
    return "rose";
  };
  const scoreTheme = getScoreColor();

  if (!isReady && state.questions.length === 0) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-slate-400 gap-4 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.1]"
          style={{
            backgroundImage: `linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)`,
            backgroundSize: "50px 50px",
          }}
        ></div>

        <div className="relative z-10 flex flex-col items-center p-8 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
          <p className="text-sm font-medium tracking-widest uppercase">
            Menganalisis Data...
          </p>
          <button
            onClick={goToQuiz}
            className="mt-6 text-xs text-indigo-400 hover:text-white transition-colors underline decoration-indigo-500/30 underline-offset-4"
          >
            Batalkan & Kembali
          </button>
        </div>
      </div>
    );
  }

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (scorePercentage / 100) * circumference;

  return (
    <div className="relative min-h-screen w-full bg-[#050505] font-sans text-slate-200 selection:bg-indigo-500/30 overflow-x-hidden pb-12">
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.1]"
          style={{
            backgroundImage: `linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)`,
            backgroundSize: "50px 50px",
          }}
        ></div>

        <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-indigo-600/30 rounded-full blur-[120px] animate-pulse-slow mix-blend-screen"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[100px] animate-pulse-slow delay-1000 mix-blend-screen"></div>
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        ></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-12">
        {/* Header */}
        <div className="text-center mb-12 relative">
          <div className="inline-flex items-center justify-center p-3 mb-6 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 backdrop-blur-md shadow-[0_0_15px_rgba(99,102,241,0.3)]">
            <Trophy className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
            {getFeedbackText()}
          </h1>
        </div>

        {/* Dashboard Nilai*/}
        <div className="grid lg:grid-cols-3 gap-6 mb-12">
          <div className="lg:col-span-1">
            <div className="h-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 flex flex-col items-center justify-center relative shadow-2xl overflow-hidden group">
              <div
                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 blur-[80px] rounded-full opacity-30 transition-colors duration-1000 ${
                  scoreTheme === "emerald"
                    ? "bg-emerald-500"
                    : scoreTheme === "amber"
                    ? "bg-amber-500"
                    : "bg-rose-500"
                }`}
              ></div>

              <div className="relative w-64 h-64 mb-6">
                <svg
                  className="w-full h-full -rotate-90 transform"
                  viewBox="0 0 200 200"
                >
                  <circle
                    cx="100"
                    cy="100"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    className="text-white/5"
                  />
                  <circle
                    cx="100"
                    cy="100"
                    r={radius}
                    fill="none"
                    stroke="url(#scoreGradient)"
                    strokeWidth="12"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    className="transition-all duration-[1500ms] ease-out"
                  />
                  <defs>
                    <linearGradient
                      id="scoreGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop
                        offset="0%"
                        stopColor={
                          scoreTheme === "emerald"
                            ? "#34d399"
                            : scoreTheme === "amber"
                            ? "#fbbf24"
                            : "#f43f5e"
                        }
                      />
                      <stop
                        offset="100%"
                        stopColor={
                          scoreTheme === "emerald"
                            ? "#10b981"
                            : scoreTheme === "amber"
                            ? "#d97706"
                            : "#e11d48"
                        }
                      />
                    </linearGradient>
                  </defs>
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-6xl font-extrabold text-white tracking-tighter drop-shadow-xl">
                    {animateScore}
                    <span className="text-2xl text-white/50">%</span>
                  </span>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mt-1">
                    Akurasi Total
                  </span>
                </div>
              </div>

              <div
                className={`px-4 py-2 rounded-lg text-sm font-bold border bg-black/20 ${
                  scoreTheme === "emerald"
                    ? "text-emerald-400 border-emerald-500/20"
                    : scoreTheme === "amber"
                    ? "text-amber-400 border-amber-500/20"
                    : "text-rose-400 border-rose-500/20"
                }`}
              >
                {state.finishReason === "timeout"
                  ? "Waktu Habis"
                  : "Kuis Selesai"}
              </div>
            </div>
          </div>

          {/* Stats Card */}
          <div className="lg:col-span-2 grid grid-cols-2 gap-4">
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 flex flex-col justify-between hover:bg-white/10 transition-colors group">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <div className="text-3xl font-bold text-white mb-1">
                  {summary.correct}
                </div>
                <div className="text-xs text-emerald-300/70 font-bold uppercase tracking-wider">
                  Jawaban Benar
                </div>
              </div>
            </div>


            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 flex flex-col justify-between hover:bg-white/10 transition-colors group">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center text-rose-400 mb-4 group-hover:scale-110 transition-transform">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <div className="text-3xl font-bold text-white mb-1">
                  {summary.wrong}
                </div>
                <div className="text-xs text-rose-300/70 font-bold uppercase tracking-wider">
                  Jawaban Salah
                </div>
              </div>
            </div>

            {/* Stat Card: Dijawab */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 flex flex-col justify-between hover:bg-white/10 transition-colors group">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">
                <FileQuestionIcon className="w-6 h-6" />
              </div>
              <div>
                <div className="text-3xl font-bold text-white mb-1">
                  {summary.answered}{" "}
                  <span className="text-base text-slate-500 font-normal">
                    / {summary.total}
                  </span>
                </div>
                <div className="text-xs text-blue-300/70 font-bold uppercase tracking-wider">
                  Soal Dijawab
                </div>
              </div>
            </div>

            {/* Stat Card: Status */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 flex flex-col justify-between hover:bg-white/10 transition-colors group">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ${
                  state.finishReason === "timeout"
                    ? "bg-amber-500/20 text-amber-400"
                    : "bg-indigo-500/20 text-indigo-400"
                }`}
              >
                {state.finishReason === "timeout" ? (
                  <AlertTriangle className="w-6 h-6" />
                ) : (
                  <Clock className="w-6 h-6" />
                )}
              </div>
              <div>
                <div className="text-lg font-bold text-white mb-1 leading-tight">
                  {state.finishReason === "timeout" ? "Timeout" : "Completed"}
                </div>
                <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                  Status Akhir
                </div>
              </div>
            </div>

            <div className="col-span-2 flex flex-col sm:flex-row gap-4 mt-2">
              <button
                onClick={resetAll}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-lg shadow-indigo-900/40 hover:-translate-y-1 flex items-center justify-center gap-2 group"
              >
                <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                <span>Reset Quiz</span>
              </button>

              <button
                onClick={goToQuiz}
                className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-4 px-6 rounded-2xl border border-white/10 transition-all hover:-translate-y-1 flex items-center justify-center gap-2"
              >
                <Home className="w-5 h-5" />
                <span>Kembali</span>
              </button>
            </div>
          </div>
        </div>

        {/* --- Review Kuis --- */}
        {summary.validAnswers.length > 0 && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center gap-3 mb-6 pl-2">
              <h2 className="text-2xl font-bold text-white">
                Review Kuis
              </h2>
            </div>

            <div className="space-y-4">
              {summary.validAnswers.map((a, idx) => {
                const q = state.questions[a.questionIndex];
                if (!q) return null;

                return (
                  <div
                    key={idx}
                    className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 overflow-hidden transition-all hover:bg-white/10 hover:border-white/20"
                  >
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-1 ${
                        a.isCorrect ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                    ></div>

                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-xs font-bold text-slate-500 bg-black/30 px-2 py-1 rounded border border-white/5">
                            SOAL #{a.questionIndex + 1}
                          </span>
                          {a.isCorrect ? (
                            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                              <CheckCircle className="w-3 h-3" /> BENAR
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-rose-400 flex items-center gap-1 bg-rose-500/10 px-2 py-1 rounded border border-rose-500/20">
                              <XCircle className="w-3 h-3" /> SALAH
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-medium text-white leading-relaxed">
                          {decodeHtml(q.question)}
                        </h3>
                      </div>

                      <div className="w-full md:w-1/3 flex flex-col gap-3 text-sm">
                        <div
                          className={`p-3 rounded-xl border ${
                            a.isCorrect
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-200"
                              : "bg-rose-500/10 border-rose-500/20 text-rose-200"
                          }`}
                        >
                          <span className="text-[10px] font-bold uppercase opacity-70 block mb-1">
                            Jawaban Anda
                          </span>
                          <span className="font-semibold">
                            {decodeHtml(a.selectedAnswer)}
                          </span>
                        </div>

                        {!a.isCorrect && (
                          <div className="p-3 rounded-xl border bg-emerald-500/5 border-emerald-500/20 text-emerald-200">
                            <span className="text-[10px] font-bold uppercase opacity-70 block mb-1 text-emerald-400">
                              Jawaban Benar
                            </span>
                            <span className="font-semibold">
                              {decodeHtml(a.correctAnswer)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Animasi */}
      <style>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.1); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
