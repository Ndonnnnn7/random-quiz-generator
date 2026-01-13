import { useEffect, useMemo, useReducer } from "react";
import { loadQuizState, saveQuizState } from "./storage";

const DEFAULT_DURATION_SEC = 90;
const DEFAULT_AMOUNT = 10;

const initialState = {
  status: "idle",
  amount: DEFAULT_AMOUNT,
  durationSec: DEFAULT_DURATION_SEC,
  questions: [],
  currentIndex: 0,
  answers: [],
  startTimeMs: null,
  finishedAtMs: null,
  finishReason: null,
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, status: "loading", error: null };

    case "SET_ERROR":
      return { ...state, status: "idle", error: action.payload };

    case "START":
      return {
        ...state,
        status: "in_progress",
        questions: action.payload.questions,
        currentIndex: action.payload.currentIndex ?? 0,
        answers: action.payload.answers ?? [],
        startTimeMs: action.payload.startTimeMs,
        finishedAtMs: null,
        finishReason: null,
        error: null,
      };

    // Simpan jawaban saja (tidak pindah soal)
    case "ANSWER": {
      const { selectedAnswer } = action.payload;
      const q = state.questions[state.currentIndex];
      if (!q) return state;

      const correctAnswer = q.correct_answer;
      const isCorrect = selectedAnswer === correctAnswer;

      const newAnswers = [
        ...state.answers.filter((a) => a.questionIndex !== state.currentIndex),
        {
          questionIndex: state.currentIndex,
          correctAnswer,
          selectedAnswer,
          isCorrect,
        },
      ].sort((a, b) => a.questionIndex - b.questionIndex);

      return { ...state, answers: newAnswers };
    }

    case "GO_PREV":
      return { ...state, currentIndex: Math.max(0, state.currentIndex - 1) };

    case "GO_NEXT": {
      const last = Math.max(0, state.questions.length - 1);
      return { ...state, currentIndex: Math.min(last, state.currentIndex + 1) };
    }

    case "FINISH":
      return {
        ...state,
        status: "finished",
        finishedAtMs: Date.now(),
        finishReason: "completed",
      };

    case "TIMEOUT":
      return {
        ...state,
        status: "finished",
        finishedAtMs: Date.now(),
        finishReason: "timeout",
      };

    case "RESET":
      return { ...initialState };

    case "SET_SETTINGS":
      return {
        ...state,
        amount: action.payload.amount,
        durationSec: action.payload.durationSec,
      };

    default:
      return state;
  }
}

function initFromStorage() {
  const saved = loadQuizState();
  if (saved && typeof saved === "object") {
    return { ...initialState, ...saved };
  }
  return initialState;
}

export function useQuizReducer() {
  const [state, dispatch] = useReducer(reducer, undefined, initFromStorage);

  useEffect(() => {
    saveQuizState(state);
  }, [state]);

  const endTimeMs = useMemo(() => {
    if (!state.startTimeMs) return null;
    return state.startTimeMs + state.durationSec * 1000;
  }, [state.startTimeMs, state.durationSec]);

  const totalQuestions = state.questions.length || state.amount;
  const answeredCount = state.answers.length;

  return {
    state,
    dispatch,
    computed: { endTimeMs, totalQuestions, answeredCount },
  };
}
