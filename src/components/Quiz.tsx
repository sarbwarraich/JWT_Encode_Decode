import React, { useState, useEffect } from "react";
import { QUIZ_QUESTIONS } from "../data";
import { INTERVIEW_QUESTIONS, InterviewQuestion } from "../interviewData";
import { 
  CheckCircle2, 
  XCircle, 
  Award, 
  RefreshCw, 
  Send, 
  CheckCircle, 
  ShieldAlert, 
  FileText, 
  Lock, 
  BookOpen, 
  Cpu, 
  Bookmark, 
  UserCheck, 
  Layers, 
  Info, 
  ChevronRight, 
  HelpCircle, 
  PenTool, 
  Sparkles, 
  Clock, 
  Check, 
  ChevronDown, 
  Sliders 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Quiz() {
  const [activeTab, setActiveTab] = useState<"quiz" | "interview">("quiz");

  // ==========================================
  // STATE 1: CERTIFIED QUIZ STATE
  // ==========================================
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Quiz Timed Mode states
  const [quizTimedMode, setQuizTimedMode] = useState(false);
  const [quizTimeLimit, setQuizTimeLimit] = useState(30); // Default 30s per question
  const [quizTimeLeft, setQuizTimeLeft] = useState(30);
  const [quizTimerExpired, setQuizTimerExpired] = useState(false);
  
  // Graduation certificate states
  const [studentName, setStudentName] = useState("");
  const [gradToken, setGradToken] = useState("");
  const [tokenHeader, setTokenHeader] = useState("");
  const [tokenPayload, setTokenPayload] = useState("");
  const [signLoading, setSignLoading] = useState(false);

  const activeQuestion = QUIZ_QUESTIONS[currentIdx];

  // Quiz countdown timer effect
  useEffect(() => {
    if (!quizTimedMode || hasSubmitted || quizFinished) {
      return;
    }

    setQuizTimerExpired(false);
    const interval = setInterval(() => {
      setQuizTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setQuizTimerExpired(true);
          setHasSubmitted(true);
          
          // Evaluate if there is an option selected when timer runs out
          if (selectedOpt !== null && selectedOpt === activeQuestion.answerIndex) {
            setScore((current) => current + 1);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [quizTimedMode, currentIdx, hasSubmitted, quizFinished, selectedOpt, activeQuestion, quizTimeLimit]);

  const handleSelectOption = (index: number) => {
    if (hasSubmitted) return;
    setSelectedOpt(index);
  };

  const handleNextSubmit = () => {
    if (!hasSubmitted) {
      if (selectedOpt === null) return;
      if (selectedOpt === activeQuestion.answerIndex) {
        setScore((prev) => prev + 1);
      }
      setHasSubmitted(true);
    } else {
      if (currentIdx < QUIZ_QUESTIONS.length - 1) {
        setCurrentIdx((prev) => prev + 1);
        setSelectedOpt(null);
        setHasSubmitted(false);
        setQuizTimeLeft(quizTimeLimit);
        setQuizTimerExpired(false);
      } else {
        setQuizFinished(true);
      }
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setHasSubmitted(false);
    setScore(0);
    setQuizFinished(false);
    setGradToken("");
    setStudentName("");
    setQuizTimeLeft(quizTimeLimit);
    setQuizTimerExpired(false);
  };

  const claimGraduationToken = async () => {
    if (!studentName.trim()) return;
    setSignLoading(true);
    try {
      const payload = {
        student: studentName.trim(),
        score: `${score}/${QUIZ_QUESTIONS.length}`,
        status: "Certified JWT Wizard",
        graduatedAt: new Date().toISOString(),
        issuer: "JWT NodeJS Mastery"
      };

      const response = await fetch("/api/jwt/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload,
          secret: "graduation_secret_key_2026",
          expiresIn: "7d"
        })
      });
      const data = await response.json();
      if (data.success) {
        setGradToken(data.token);
        setTokenHeader(data.parts.header);
        setTokenPayload(data.parts.payload);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSignLoading(false);
    }
  };


  // ==========================================
  // STATE 2: INTERVIEW PRACTICE STATE
  // ==========================================
  const [filterDifficulty, setFilterDifficulty] = useState<"All" | "Easy" | "Medium" | "Hard">("All");
  const [filterCategory, setFilterCategory] = useState<"All" | "Fundamentals" | "Security" | "Architecture" | "Implementation">("All");
  const [practiceLimit, setPracticeLimit] = useState<number>(10);
  const [customLimitText, setCustomLimitText] = useState("");
  const [isShuffle, setIsShuffle] = useState(true);

  const [activePrepPool, setActivePrepPool] = useState<InterviewQuestion[]>([]);
  const [currentPrepIdx, setCurrentPrepIdx] = useState(0);
  const [userDraftAnswer, setUserDraftAnswer] = useState("");
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [prepStarted, setPrepStarted] = useState(false);
  const [prepFinished, setPrepFinished] = useState(false);

  // Interview Practice Timed Mode states
  const [interviewTimedMode, setInterviewTimedMode] = useState(false);
  const [interviewTimeLimit, setInterviewTimeLimit] = useState(45); // Default 45 seconds for response draft formulation
  const [interviewTimeLeft, setInterviewTimeLeft] = useState(45);
  const [interviewTimerExpired, setInterviewTimerExpired] = useState(false);

  // Confidence grading store: maps question.id to status
  const [grades, setGrades] = useState<Record<number, "revision" | "almost" | "mastered">>({});

  // Active duration counter (seconds)
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [timerIntervalId, setTimerIntervalId] = useState<any>(null);

  // Calculate matching items in database before starting
  const matchingCount = INTERVIEW_QUESTIONS.filter(q => {
    const diffMatch = filterDifficulty === "All" || q.difficulty === filterDifficulty;
    const catMatch = filterCategory === "All" || q.category === filterCategory;
    return diffMatch && catMatch;
  }).length;

  // Handle initialization of practice session
  const startPrepSession = () => {
    // 1. FILTER Pool
    let filtered = INTERVIEW_QUESTIONS.filter(q => {
      const diffMatch = filterDifficulty === "All" || q.difficulty === filterDifficulty;
      const catMatch = filterCategory === "All" || q.category === filterCategory;
      return diffMatch && catMatch;
    });

    // 2. SHUFFLE (if chosen)
    if (isShuffle) {
      filtered = [...filtered].sort(() => Math.random() - 0.5);
    }

    // 3. LIMIT questions
    const limit = Math.min(Math.max(1, practiceLimit), filtered.length, 50);
    const finalPool = filtered.slice(0, limit);

    setActivePrepPool(finalPool);
    setCurrentPrepIdx(0);
    setUserDraftAnswer("");
    setIsAnswerRevealed(false);
    setGrades({});
    setTimeElapsed(0);
    setPrepStarted(true);
    setPrepFinished(false);
    setInterviewTimeLeft(interviewTimeLimit);
    setInterviewTimerExpired(false);

    // Start timer watch
    if (timerIntervalId) clearInterval(timerIntervalId);
    const id = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);
    setTimerIntervalId(id);
  };

  // Stop timer on wrap-up
  useEffect(() => {
    return () => {
      if (timerIntervalId) clearInterval(timerIntervalId);
    };
  }, [timerIntervalId]);

  // Interview countdown timer effect
  useEffect(() => {
    if (!prepStarted || prepFinished || !interviewTimedMode || isAnswerRevealed) {
      return;
    }

    setInterviewTimerExpired(false);
    const interval = setInterval(() => {
      setInterviewTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setInterviewTimerExpired(true);
          setIsAnswerRevealed(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [prepStarted, prepFinished, interviewTimedMode, isAnswerRevealed, currentPrepIdx, interviewTimeLimit]);

  const handleGradeCurrent = (grade: "revision" | "almost" | "mastered") => {
    const activeQ = activePrepPool[currentPrepIdx];
    if (!activeQ) return;

    setGrades(prev => ({
      ...prev,
      [activeQ.id]: grade
    }));

    // Auto-advance or finish
    if (currentPrepIdx < activePrepPool.length - 1) {
      setCurrentPrepIdx(prev => prev + 1);
      setUserDraftAnswer("");
      setIsAnswerRevealed(false);
      setInterviewTimeLeft(interviewTimeLimit);
      setInterviewTimerExpired(false);
    } else {
      setPrepFinished(true);
      if (timerIntervalId) {
        clearInterval(timerIntervalId);
        setTimerIntervalId(null);
      }
    }
  };

  const skipCurrentPrep = () => {
    if (currentPrepIdx < activePrepPool.length - 1) {
      setCurrentPrepIdx(prev => prev + 1);
      setUserDraftAnswer("");
      setIsAnswerRevealed(false);
      setInterviewTimeLeft(interviewTimeLimit);
      setInterviewTimerExpired(false);
    } else {
      setPrepFinished(true);
      if (timerIntervalId) {
        clearInterval(timerIntervalId);
        setTimerIntervalId(null);
      }
    }
  };

  const handleCustomLimitChange = (val: string) => {
    setCustomLimitText(val);
    const num = parseInt(val, 10);
    if (!isNaN(num)) {
      setPracticeLimit(Math.min(50, Math.max(1, num)));
    }
  };

  const handleQuickLimitButton = (num: number) => {
    setPracticeLimit(num);
    setCustomLimitText("");
  };

  // Calculate statistics for session audit
  const scoreRevision = Object.values(grades).filter(g => g === "revision").length;
  const scoreAlmost = Object.values(grades).filter(g => g === "almost").length;
  const scoreMastered = Object.values(grades).filter(g => g === "mastered").length;
  const scoreUnanswered = activePrepPool.length - Object.keys(grades).length;

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="w-full space-y-8" id="quiz-overall-container">
      
      {/* Upper Navigation Toggle Mode bar */}
      <div className="flex border-b border-white/10" id="quiz-navigation-toggle">
        <button
          onClick={() => setActiveTab("quiz")}
          className={`flex-1 py-4 text-xs font-bold tracking-widest uppercase cursor-pointer border-b-2 flex items-center justify-center gap-2 transition-all ${
            activeTab === "quiz"
              ? "text-emerald-400 border-emerald-500 bg-white/[0.02]"
              : "text-gray-500 hover:text-gray-300 border-transparent hover:bg-white/[0.01]"
          }`}
          id="toggle-master-quiz"
        >
          <Award className="w-4 h-4 text-emerald-400" />
          <span>🏆 Certified Master Quiz (10 Questions)</span>
        </button>
        <button
          onClick={() => setActiveTab("interview")}
          className={`flex-1 py-4 text-xs font-bold tracking-widest uppercase cursor-pointer border-b-2 flex items-center justify-center gap-2 transition-all ${
            activeTab === "interview"
              ? "text-cyan-400 border-cyan-500 bg-white/[0.02]"
              : "text-gray-500 hover:text-gray-300 border-transparent hover:bg-white/[0.01]"
          }`}
          id="toggle-interview-practice"
        >
          <BookOpen className="w-4 h-4 text-cyan-400" />
          <span>🛡️ Interview Practice Cockpit (Up to 50 Qs)</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        
        {/* ==========================================
            VIEW 1: CERTIFIED MASTER QUIZ
            ========================================== */}
        {activeTab === "quiz" && (
          <motion.div
            key="certified-quiz"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full max-w-3xl mx-auto"
          >
            <div className="bg-white/5 border border-white/10 p-8 rounded-sm relative text-left" id="quiz-root-card">
              <div className="absolute top-0 left-0 w-20 h-[2px] bg-emerald-500"></div>

              {!quizFinished ? (
                <div className="space-y-6">
                  {/* Quiz Settings Area - Only editable before starting */}
                  {currentIdx === 0 && !hasSubmitted && (
                    <div className="bg-black/40 border border-white/10 p-4 rounded-sm space-y-3" id="quiz-settings-widget">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs font-bold text-white uppercase tracking-wider font-display">Optional Timed Mode</span>
                        </div>
                        
                        {/* Toggle Switch */}
                        <button
                          onClick={() => {
                            setQuizTimedMode(!quizTimedMode);
                          }}
                          className={`px-3 py-1.5 text-[9px] uppercase font-mono font-black tracking-widest border transition-all cursor-pointer ${
                            quizTimedMode
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold"
                              : "bg-transparent border-white/10 text-gray-500 hover:text-gray-300"
                          }`}
                          id="quiz-timed-mode-toggle"
                        >
                          {quizTimedMode ? "ACTIVE (ON)" : "INACTIVE (OFF)"}
                        </button>
                      </div>

                      {quizTimedMode && (
                        <div className="space-y-2 pt-2.5 border-t border-white/5 animate-fadeIn">
                          <label className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider flex justify-between">
                            <span>Seconds Allowed per Question:</span>
                            <span className="text-emerald-400 font-bold font-mono">{quizTimeLimit} Seconds</span>
                          </label>
                          <div className="flex gap-2">
                            {[10, 15, 30, 45, 60].map((sec) => (
                              <button
                                key={sec}
                                onClick={() => {
                                  setQuizTimeLimit(sec);
                                  setQuizTimeLeft(sec);
                                }}
                                className={`flex-1 py-1 text-[10px] font-mono transition-all border cursor-pointer ${
                                  quizTimeLimit === sec
                                    ? "bg-emerald-500/15 border-emerald-500 text-emerald-400 font-bold"
                                    : "bg-black/60 border-white/5 text-gray-500 hover:text-gray-300"
                                }`}
                              >
                                {sec}s
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Header Progress and Stats Station with SVG Circular Ring */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white/[0.02] border border-white/5 p-4 rounded-sm" id="quiz-progress-station">
                    {/* Left Part: Circular Progress SVG */}
                    <div className="flex items-center gap-4">
                      <div className="relative flex items-center justify-center shrink-0 w-16 h-16">
                        <svg className="w-16 h-16 -rotate-90">
                          {/* Background circle of progress */}
                          <circle
                            className="text-white/10"
                            strokeWidth="3.5"
                            stroke="currentColor"
                            fill="transparent"
                            r="24"
                            cx="32"
                            cy="32"
                          />
                          {/* Active filled circle with emerald glow */}
                          <motion.circle
                            className="text-emerald-500 drop-shadow-[0_0_4px_rgba(16,185,129,0.4)]"
                            strokeWidth="4"
                            strokeDasharray={2 * Math.PI * 24}
                            strokeDashoffset={2 * Math.PI * 24 * (1 - (hasSubmitted ? currentIdx + 1 : currentIdx) / QUIZ_QUESTIONS.length)}
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="transparent"
                            r="24"
                            cx="32"
                            cy="32"
                            animate={{
                              strokeDashoffset: 2 * Math.PI * 24 * (1 - (hasSubmitted ? currentIdx + 1 : currentIdx) / QUIZ_QUESTIONS.length),
                            }}
                            transition={{ duration: 0.35, ease: "easeOut" }}
                          />
                        </svg>
                        <span className="absolute text-[10px] font-mono font-black text-white">
                          {Math.round(((hasSubmitted ? currentIdx + 1 : currentIdx) / QUIZ_QUESTIONS.length) * 100)}%
                        </span>
                      </div>
                      <div>
                        <h4 className="text-[10px] uppercase tracking-widest font-mono font-black text-emerald-400">SESSION GOAL</h4>
                        <p className="text-[11px] text-gray-400 mt-0.5 leading-snug font-mono">
                          Completed <strong className="text-white font-bold">{hasSubmitted ? currentIdx + 1 : currentIdx}</strong> of <strong className="text-white font-bold">{QUIZ_QUESTIONS.length}</strong> questions
                        </p>
                      </div>
                    </div>

                    {/* Right Part: Current Accuracy, Metrics and Countdown Details */}
                    <div className="flex flex-col justify-center text-left md:text-right border-t md:border-t-0 md:border-l border-white/5 pt-3 md:pt-0 md:pl-4">
                      <div className="text-[11px] font-mono space-y-1">
                        <div className="text-gray-400">
                          Accuracy Ratio: <strong className="text-emerald-400 font-bold">{currentIdx > 0 ? Math.round((score / currentIdx) * 100) : 0}%</strong>
                        </div>
                        <div className="text-gray-400">
                          Score State: <strong className="text-white font-bold">{score}</strong> / {currentIdx} Answering Logs
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Countdown Timer Display when Timed Mode is Active */}
                  {quizTimedMode && !hasSubmitted && (
                    <div className="space-y-2" id="quiz-countdown-area">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                          <span>QUESTION COUNTDOWN TIMER:</span>
                        </span>
                        <span className={`font-black text-sm tracking-wider ${quizTimeLeft <= 5 ? "text-red-400 animate-pulse font-extrabold" : "text-emerald-400"}`}>
                          {quizTimeLeft} SECONDS LEFT
                        </span>
                      </div>
                      
                      {/* Visual gauge */}
                      <div className="w-full h-1 bg-white/5 overflow-hidden rounded-none">
                        <motion.div
                          className={`h-full ${quizTimeLeft <= 5 ? "bg-red-500 shadow-[0_0_8px_#ef4444]" : "bg-emerald-500"}`}
                          initial={{ width: "100%" }}
                          animate={{ width: `${(quizTimeLeft / quizTimeLimit) * 100}%` }}
                          transition={{ duration: 1, ease: "linear" }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Time Expired high-visibility warning */}
                  {quizTimedMode && hasSubmitted && quizTimerExpired && (
                    <div className="p-3 bg-red-500/15 border border-red-500/20 text-red-300 text-xs font-mono rounded-none flex items-center gap-2 animate-pulse" id="quiz-timer-expired-alert">
                      <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
                      <span>⏰ <strong>TIMER EXPIRED!</strong> Time limit of {quizTimeLimit}s reached. Incorrect/Empty selection submitted.</span>
                    </div>
                  )}

                  {/* Index Tracker */}
                  <div className="flex justify-between items-center text-[11px] font-mono pt-2 border-t border-white/5">
                    <span className="text-emerald-400 font-bold uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 border border-emerald-500/15">
                      QUESTION {currentIdx + 1} OF {QUIZ_QUESTIONS.length}
                    </span>
                    <span className="text-gray-400">Target Score Status: {score} / {currentIdx} Correct</span>
                  </div>

                  {/* Question Text */}
                  <h3 className="text-xl font-bold uppercase tracking-tight text-white leading-tight font-display select-text">
                    {activeQuestion.question}
                  </h3>

                  {/* Options layout */}
                  <div className="space-y-3">
                    {activeQuestion.options.map((opt, idx) => {
                      const isSelected = selectedOpt === idx;
                      let optionStyle = "border-white/10 bg-white/5 text-gray-300 text-left hover:border-white/30";
                      
                      if (isSelected) {
                        optionStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-bold";
                      }

                      // Green/Red answers styling after submit
                      if (hasSubmitted) {
                        if (idx === activeQuestion.answerIndex) {
                          optionStyle = "border-emerald-500 bg-emerald-500/20 text-emerald-400 font-bold";
                        } else if (isSelected && selectedOpt !== activeQuestion.answerIndex) {
                          optionStyle = "border-red-500 bg-red-500/10 text-red-400 font-bold";
                        } else {
                          optionStyle = "border-white/5 bg-black/20 text-gray-600 cursor-not-allowed";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          disabled={hasSubmitted}
                          onClick={() => handleSelectOption(idx)}
                          className={`w-full p-4 border text-xs font-sans transition-all duration-100 flex items-center justify-between cursor-pointer rounded-none text-left ${optionStyle}`}
                          id={`option-btn-${currentIdx}-${idx}`}
                        >
                          <span className="flex-1 leading-relaxed">{opt}</span>
                          {hasSubmitted && idx === activeQuestion.answerIndex && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 ml-2" />
                          )}
                          {hasSubmitted && isSelected && selectedOpt !== activeQuestion.answerIndex && (
                            <XCircle className="w-4 h-4 text-red-500 shrink-0 ml-2" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Answer feedback blocks */}
                  <AnimatePresence>
                    {hasSubmitted && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-5 rounded-none border text-xs leading-relaxed font-sans ${
                          selectedOpt === activeQuestion.answerIndex
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                            : "bg-red-500/10 border-red-500/20 text-red-300"
                        }`}
                        id="answer-feedback-box"
                      >
                        <div className="font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                          {selectedOpt === activeQuestion.answerIndex ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              <span>Answer is Correct!</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4 text-red-400" />
                              <span>Explanation:</span>
                            </>
                          )}
                        </div>
                        <p>{activeQuestion.explanation}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Submit Control */}
                  <div className="pt-2">
                    <button
                      disabled={!hasSubmitted && selectedOpt === null}
                      onClick={handleNextSubmit}
                      className={`w-full py-4 uppercase font-black tracking-widest text-xs font-display transition-colors rounded-none cursor-pointer ${
                        !hasSubmitted && selectedOpt === null
                          ? "bg-white/5 text-gray-500 border border-white/10 cursor-not-allowed"
                          : "bg-emerald-500 text-black hover:bg-emerald-400 font-extrabold"
                      }`}
                      id="quiz-action-btn"
                    >
                      {hasSubmitted
                        ? currentIdx < QUIZ_QUESTIONS.length - 1
                          ? "Next Question →"
                          : "Finish and Get Certified"
                        : "Submit Answer"}
                    </button>
                  </div>
                </div>
              ) : (
                /* Finished Screen with dynamic certificate signing! */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6 text-center"
                  id="quiz-graduation-box"
                >
                  <div className="flex justify-center">
                    <Award className="w-16 h-16 text-emerald-400 animate-bounce" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-3xl font-black uppercase tracking-tight text-white font-display">
                      Certified JWT Master!
                    </h3>
                    <p className="text-sm text-gray-400 font-mono">
                      Your Final Score: <strong className="text-emerald-400 text-base">{score} / {QUIZ_QUESTIONS.length}</strong>
                    </p>
                  </div>

                  {score === QUIZ_QUESTIONS.length ? (
                    <div className="text-xs text-emerald-300 bg-emerald-500/10 p-4 border border-emerald-500/20 max-w-xl mx-auto leading-relaxed">
                      🎉 <strong>Flawless 10/10 Score!</strong> You displayed precise understanding of authentication stateless parameters, local Storage hazards, cryptographic algorithms (HS256/RS256), and server defense. Claim your signature credential below.
                    </div>
                  ) : (
                    <div className="text-xs text-gray-400 bg-white/5 p-4 border border-white/10 max-w-xl mx-auto leading-relaxed">
                      You passed the master examination with <strong>{score} correct answers</strong>. To claim your <strong>Certified JWT Wizard</strong> cryptographic token signed by our local NodeJS core, try the test again to achieve a perfect 10/10 score.
                    </div>
                  )}

                  {/* Simulated interactive certificate generator */}
                  <div className="bg-black/50 border border-white/10 p-6 text-left rounded-sm relative">
                    <div className="absolute top-0 right-0 w-16 h-[1px] bg-emerald-500"></div>
                    
                    <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold mb-3 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-emerald-400" />
                      Stateless Certificate Signer
                    </h4>
                    <p className="text-[11px] text-gray-400 leading-relaxed mb-4">
                      Our Express backend requires no database to maintain your certification! Log your full name below, and the server will sign an authentic stateless HS256 token encoding your certification success parameters.
                    </p>

                    {!gradToken ? (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="Type your full certificate name"
                          className="flex-1 bg-black border border-white/15 text-xs px-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-500 rounded-none h-11"
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          disabled={score < QUIZ_QUESTIONS.length}
                          id="grad-name-input"
                        />
                        <button
                          onClick={claimGraduationToken}
                          disabled={!studentName.trim() || signLoading || score < QUIZ_QUESTIONS.length}
                          className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/5 disabled:text-gray-500 disabled:border-white/5 border border-transparent text-black text-xs font-extrabold uppercase font-display tracking-widest transition-colors h-11 cursor-pointer"
                          id="grad-claim-btn"
                        >
                          {signLoading ? (
                            <RefreshCw className="w-4 h-4 animate-spin text-black" />
                          ) : (
                            "Sign Certificate JWT"
                          )}
                        </button>
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-4"
                      >
                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 font-mono text-[11px] rounded-none text-emerald-400">
                          <div className="flex justify-between font-bold border-b border-emerald-500/20 pb-2 mb-2 uppercase text-[10px]">
                            <span>Verified Cryptographic Signature Header (HS256)</span>
                            <span className="text-[9px] bg-emerald-400 text-black px-1.5 py-0.2 rounded font-black font-sans">GENUINE</span>
                          </div>
                          <div className="break-all font-semibold select-all font-mono leading-relaxed mb-3">
                            <span className="text-red-400">{tokenHeader}</span>
                            <span className="text-gray-500">.</span>
                            <span className="text-cyan-400">{tokenPayload}</span>
                            <span className="text-gray-500">.</span>
                            <span className="text-emerald-400">{gradToken.split(".")[2]}</span>
                          </div>
                          <div className="text-[10px] text-gray-500 italic mt-1 leading-snug">
                            This token is compiled in full compliance with JWT standards and can be inspected in the Sandbox.
                          </div>
                        </div>

                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => setGradToken("")}
                            className="px-3 py-1.5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 text-[10px] uppercase font-mono tracking-widest cursor-pointer"
                            id="grad-another-btn"
                          >
                            Change Name
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Restart Trigger */}
                  <div className="pt-4 flex justify-center">
                    <button
                      onClick={handleRestart}
                      className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold uppercase text-xs font-display tracking-widest flex items-center space-x-2 cursor-pointer"
                      id="quiz-restart-btn"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Reset and Try Again</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}


        {/* ==========================================
            VIEW 2: INTERVIEW PRACTICE COCKPIT
            ========================================== */}
        {activeTab === "interview" && (
          <motion.div
            key="interview-practice"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full max-w-4xl mx-auto"
          >
            {/* 2.A: CONFIGURATION PAGE */}
            {!prepStarted && !prepFinished && (
              <div className="bg-[#111113] border border-white/10 p-8 rounded-sm relative text-left space-y-6" id="interview-config-panel">
                <div className="absolute top-0 left-0 w-24 h-[2px] bg-cyan-400"></div>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-black flex items-center gap-1.5 animate-pulse">
                    <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                    Interview Preparation Settings / up to 50 questions
                  </span>
                  <h3 className="text-2xl font-bold uppercase tracking-tight text-white font-display">
                    Prepare for JWT & Security Interviews
                  </h3>
                  <p className="text-xs text-gray-400 max-w-3xl leading-relaxed">
                    Access our secure database of <strong>50 expert-engineered questions</strong> covering full-stack authentication, cryptography vulnerabilities, performance paradigms, and architectural strategies. Configure your practice run below.
                  </p>
                </div>

                {/* Configuration form parameters */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  
                  {/* Left Column: Filter criteria */}
                  <div className="space-y-4">
                    
                    {/* Category Filter */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider">
                        Topic Focus Area:
                      </label>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {["All", "Fundamentals", "Security", "Architecture", "Implementation"].map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setFilterCategory(cat as any)}
                            className={`py-2 px-3 text-left border rounded-none transition-colors cursor-pointer text-[11px] ${
                              filterCategory === cat
                                ? "bg-cyan-500/10 border-cyan-400 text-cyan-400 font-bold"
                                : "bg-black/40 border-white/10 text-gray-400 hover:border-white/20 hover:text-white"
                            }`}
                          >
                            {cat === "All" ? "🌐 All Topics" : cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Difficulty Filter */}
                    <div className="space-y-1.5 pt-2">
                      <label className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider">
                        Target Complexity:
                      </label>
                      <div className="flex gap-2 text-xs">
                        {["All", "Easy", "Medium", "Hard"].map((diff) => (
                          <button
                            key={diff}
                            onClick={() => setFilterDifficulty(diff as any)}
                            className={`flex-1 py-1.5 border rounded-none transition-colors cursor-pointer text-center text-[10px] uppercase font-mono tracking-widest ${
                              filterDifficulty === diff
                                ? "bg-cyan-500/15 border-cyan-400 text-cyan-400 font-bold"
                                : "bg-black/30 border-white/10 text-gray-500 hover:text-gray-300"
                            }`}
                          >
                            {diff}
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Right Column: Limit & options count */}
                  <div className="space-y-4 bg-white/[0.01] border border-white/5 p-5 rounded-sm">
                    
                    {/* Question Limit Selection */}
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider flex justify-between">
                        <span>Number of Practice Questions:</span>
                        <span className="text-cyan-400 font-bold font-mono">{practiceLimit} Questions</span>
                      </label>
                      
                      {/* Selection Pills */}
                      <div className="flex flex-wrap gap-1.5">
                        {[5, 10, 20, 30, 40, 50].map((num) => (
                          <button
                            key={num}
                            onClick={() => handleQuickLimitButton(num)}
                            className={`px-3 py-1 text-[10px] font-mono transition-all rounded-none cursor-pointer ${
                              practiceLimit === num && !customLimitText
                                ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-bold"
                                : "bg-black/60 text-gray-400 border border-white/10 hover:text-white hover:border-white/25"
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>

                      {/* Custom Limits Input */}
                      <div className="pt-1 flex items-center space-x-2">
                        <span className="text-[10px] font-mono text-gray-500 uppercase tracking-tight">Custom:</span>
                        <input
                          type="number"
                          placeholder="1-50"
                          min="1"
                          max="50"
                          value={customLimitText}
                          onChange={(e) => handleCustomLimitChange(e.target.value)}
                          className="w-16 bg-black border border-white/10 text-xs text-center text-cyan-400 font-mono py-1 rounded-none focus:outline-none focus:border-cyan-500"
                        />
                        <span className="text-[10px] text-gray-500 font-mono">Max 50</span>
                      </div>
                    </div>

                    {/* Shuffle Selection */}
                    <div className="flex items-center justify-between pt-3 border-t border-white/5">
                      <div className="space-y-0.5 text-left">
                        <span className="text-xs font-bold text-white block">Shuffle Question Pool</span>
                        <span className="text-[10px] text-gray-500 leading-none">Deliver selected question categories in random order.</span>
                      </div>
                      <button
                        onClick={() => setIsShuffle(!isShuffle)}
                        className={`px-3 py-1.5 text-[9px] uppercase font-mono tracking-widest font-black transition-colors rounded-none cursor-pointer border ${
                          isShuffle 
                            ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400" 
                            : "bg-transparent border-white/10 text-gray-500 hover:text-gray-300"
                        }`}
                      >
                        {isShuffle ? "SHUFFLE ON" : "SHUFFLE OFF"}
                      </button>
                    </div>

                    {/* Timed Mode Selection */}
                    <div className="flex flex-col space-y-3 pt-3 border-t border-white/5">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5 text-left">
                          <span className="text-xs font-bold text-white block">⏳ High-Pressure Countdown</span>
                          <span className="text-[10px] text-gray-500 leading-none">Limit response formulation time per interview question.</span>
                        </div>
                        <button
                          onClick={() => setInterviewTimedMode(!interviewTimedMode)}
                          className={`px-3 py-1.5 text-[9px] uppercase font-mono tracking-widest font-black transition-colors rounded-none cursor-pointer border ${
                            interviewTimedMode 
                              ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-bold" 
                              : "bg-transparent border-white/10 text-gray-500 hover:text-gray-300"
                          }`}
                        >
                          {interviewTimedMode ? "TIMED ON" : "TIMED OFF"}
                        </button>
                      </div>

                      {interviewTimedMode && (
                        <div className="space-y-2 pt-2.5 border-t border-white/[0.02] animate-fadeIn">
                          <label className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider flex justify-between">
                            <span>Seconds Allowed per Response:</span>
                            <span className="text-cyan-400 font-bold font-mono">{interviewTimeLimit} Seconds</span>
                          </label>
                          
                          {/* Quick Limit Buttons */}
                          <div className="flex gap-2">
                            {[15, 30, 45, 60, 90].map((sec) => (
                              <button
                                key={sec}
                                onClick={() => {
                                  setInterviewTimeLimit(sec);
                                  setInterviewTimeLeft(sec);
                                }}
                                className={`flex-1 py-1 text-[10px] font-mono transition-all border cursor-pointer ${
                                  interviewTimeLimit === sec
                                    ? "bg-cyan-500/15 border-cyan-500 text-cyan-400 font-bold"
                                    : "bg-black/60 text-gray-400 border border-white/10 hover:text-white"
                                }`}
                              >
                                {sec}s
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                  </div>

                </div>

                {/* Confirm & Start block */}
                <div className="bg-black/50 p-5 rounded-none border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 text-xs text-gray-400">
                    <Info className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>
                      Selected filters yield <strong className="text-white">{matchingCount}</strong> available questions. We will load up to <strong className="text-cyan-400">{Math.min(practiceLimit, matchingCount)}</strong> questions for this session.
                    </span>
                  </div>

                  <button
                    onClick={startPrepSession}
                    disabled={matchingCount === 0}
                    className={`w-full sm:w-auto px-6 py-3 bg-cyan-500 text-black hover:bg-cyan-400 hover:shadow-lg font-black uppercase text-xs font-display tracking-widest transition-all rounded-none cursor-pointer flex items-center justify-center gap-1.5 shrink-0 ${
                      matchingCount === 0 ? "opacity-30 cursor-not-allowed" : ""
                    }`}
                    id="start-session-btn"
                  >
                    <Sparkles className="w-4 h-4" /> Start Interview Session
                  </button>
                </div>
              </div>
            )}


            {/* 2.B: ACTIVE PRACTICE SCREEN */}
            {prepStarted && !prepFinished && activePrepPool.length > 0 && (
              <div className="space-y-6 text-left" id="interview-active-session">
                
                {/* Session progress indicators */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-[#111113] border border-white/10 p-4 gap-4 rounded-none">
                  
                  <div className="flex items-center space-x-3">
                    <span className="text-[11px] font-mono uppercase font-black text-cyan-400 bg-cyan-400/10 px-2.5 py-1 border border-cyan-400/15">
                      PRACTICE RUN
                    </span>
                    <span className="font-mono text-gray-400 text-xs">
                      Question <strong className="text-white">{currentPrepIdx + 1}</strong> of <strong className="text-white">{activePrepPool.length}</strong>
                    </span>
                  </div>

                  {/* Countdown Timer (Only when Timed Mode is ON and answer isn't revealed yet) */}
                  {interviewTimedMode && !isAnswerRevealed && (
                    <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400 bg-cyan-950/20 px-3 py-1 border border-cyan-500/20 rounded-sm animate-pulse">
                      <Clock className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                      <span>COUNTDOWN: <strong className={`font-black ${interviewTimeLeft <= 10 ? "text-red-400 text-sm font-extrabold" : "text-cyan-400"}`}>{interviewTimeLeft}s</strong></span>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    {/* Stopwatch */}
                    <div className="flex items-center space-x-2 text-xs font-mono text-gray-400 bg-black px-3 py-1 border border-white/5 rounded-sm">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" />
                      <span>ELAPSED: <strong className="text-white font-bold">{formatTimer(timeElapsed)}</strong></span>
                    </div>

                    {/* Active Grades Counter */}
                    <div className="hidden sm:flex items-center space-x-2.5 font-mono text-[10px] text-gray-400">
                      <span>PROGRESS:</span>
                      <span className="text-emerald-400" title="Mastered count">🟢 {Object.values(grades).filter(v => v === "mastered").length}</span>
                      <span className="text-amber-400" title="Almost there count">🟡 {Object.values(grades).filter(v => v === "almost").length}</span>
                      <span className="text-red-400" title="Needs revision count">🔴 {Object.values(grades).filter(v => v === "revision").length}</span>
                    </div>
                  </div>

                </div>

                {/* Big Question Card */}
                <div className="bg-[#111113] border border-white/10 p-6 rounded-none relative">
                  <div className="absolute top-0 left-0 w-24 h-[2px] bg-cyan-400"></div>

                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-mono font-bold uppercase text-gray-400 bg-white/5 px-2 py-0.5 border border-white/10 rounded-sm">
                      📖 {activePrepPool[currentPrepIdx].category}
                    </span>
                    <span className={`text-[10px] font-mono uppercase tracking-widest font-black ${
                      activePrepPool[currentPrepIdx].difficulty === "Easy" ? "text-emerald-400" :
                      activePrepPool[currentPrepIdx].difficulty === "Medium" ? "text-amber-400" :
                      "text-rose-400"
                    }`}>
                      {activePrepPool[currentPrepIdx].difficulty} COMPLEXITY
                    </span>
                  </div>

                  {/* Question Prompt */}
                  <h3 className="text-xl md:text-2xl font-bold uppercase tracking-tight text-white leading-snug font-display select-text">
                    {activePrepPool[currentPrepIdx].question}
                  </h3>

                  {/* Horizontal visual countdown bar for Interview */}
                  {interviewTimedMode && !isAnswerRevealed && (
                    <div className="mt-4 w-full h-1 bg-white/5 overflow-hidden rounded-none" id="interview-visual-bar">
                      <motion.div
                        className={`h-full ${interviewTimeLeft <= 10 ? "bg-red-500 shadow-[0_0_8px_#ef4444]" : "bg-cyan-400"}`}
                        initial={{ width: "100%" }}
                        animate={{ width: `${(interviewTimeLeft / interviewTimeLimit) * 100}%` }}
                        transition={{ duration: 1, ease: "linear" }}
                      />
                    </div>
                  )}

                  {/* Timer Expired Badge in Card */}
                  {interviewTimerExpired && isAnswerRevealed && (
                    <div className="mt-4 p-3 bg-red-400/10 border border-red-500/20 text-red-300 text-xs font-mono rounded-none flex items-center gap-2" id="interview-timer-expired-warning">
                      <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
                      <span>⏰ <strong>TIMER EXPIRED!</strong> Response formulation time limit reached. Standard response has been forced open. Please assess your preparation below.</span>
                    </div>
                  )}
                </div>

                {/* User Response cockpit */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  
                  {/* Left formulation space */}
                  <div className="lg:col-span-12 space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider flex items-center gap-1.5">
                          <PenTool className="w-3.5 h-3.5 text-cyan-400" />
                          Draft Your Formulation (Optional Mock Practice Area):
                        </label>
                        <span className="text-[10px] font-mono text-gray-600">This helps align your thoughts before reading standard answers</span>
                      </div>
                      <textarea
                        className="w-full h-32 bg-black border border-white/10 p-4 text-sm text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-cyan-500 font-mono resize-none leading-relaxed"
                        placeholder="Type notes or bullet points how you would answer this in an interview..."
                        value={userDraftAnswer}
                        onChange={(e) => setUserDraftAnswer(e.target.value)}
                        disabled={isAnswerRevealed}
                      />
                    </div>

                    {/* Revealer controls */}
                    {!isAnswerRevealed ? (
                      <div className="flex justify-between items-center pt-2">
                        <button
                          onClick={skipCurrentPrep}
                          className="px-4 py-2 border border-white/10 hover:border-white/20 hover:bg-white/5 text-gray-400 hover:text-white text-[11px] font-mono uppercase tracking-widest cursor-pointer"
                        >
                          Skip / Answer Later
                        </button>

                        <button
                          onClick={() => setIsAnswerRevealed(true)}
                          className="px-6 py-3 bg-cyan-500 text-black hover:bg-cyan-400 font-black uppercase text-xs font-display tracking-widest cursor-pointer flex items-center gap-1 transition-all"
                        >
                          Reveal Ideal Answer <ChevronDown className="w-4 h-4 ml-1" />
                        </button>
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-cyan-500/5 border border-cyan-500/25 p-5 relative rounded-none text-left space-y-4"
                        id="ideal-answer-block"
                      >
                        <div className="absolute top-0 right-0 w-24 h-[1px] bg-cyan-400"></div>
                        
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400 block h-4">
                            🛡️ STANDARD CORRECT INTERVIEW RESPONSE
                          </span>
                          <p className="text-sm text-gray-200 leading-relaxed font-sans select-text">
                            {activePrepPool[currentPrepIdx].answer}
                          </p>
                        </div>

                        {/* Confidence rating and advancement control */}
                        <div className="border-t border-cyan-500/15 pt-4 space-y-3">
                          <span className="text-[10px] uppercase font-mono font-black text-gray-400 block tracking-wider">
                            Rate your drafted formulation or background knowledge:
                          </span>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <button
                              onClick={() => handleGradeCurrent("revision")}
                              className="py-2.5 px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-mono font-bold text-center transition-all cursor-pointer hover:border-rose-500/40"
                            >
                              🔴 Revision Needed 
                            </button>
                            <button
                              onClick={() => handleGradeCurrent("almost")}
                              className="py-2.5 px-3 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/10 text-xs font-mono font-bold text-center transition-all cursor-pointer hover:border-amber-500/40"
                            >
                              🟡 Getting There
                            </button>
                            <button
                              onClick={() => handleGradeCurrent("mastered")}
                              className="py-2.5 px-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-mono font-semibold text-center transition-all cursor-pointer hover:border-emerald-500/40"
                            >
                              🟢 Mastered perfectly!
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}

                  </div>

                </div>

              </div>
            )}


            {/* 2.C: PERFORMANCE SUMMARY ANALYTICS */}
            {prepFinished && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#111113] border border-white/10 p-8 rounded-sm text-left space-y-8 relative"
                id="interview-report-card"
              >
                <div className="absolute top-0 left-0 w-24 h-[2px] bg-cyan-400 animate-pulse"></div>

                {/* Header Title block */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/5">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-bold">
                      Session Completed / Progress Report
                    </span>
                    <h3 className="text-3xl font-black uppercase tracking-tight text-white font-display">
                      Practice Session <span className="text-cyan-400">Audit</span>
                    </h3>
                  </div>

                  {/* Stopwatch result */}
                  <div className="bg-black/60 border border-white/5 p-3 rounded text-center shrink-0 min-w-[140px]">
                    <span className="block text-[9px] uppercase font-mono text-gray-500">Practice Duration</span>
                    <span className="text-lg font-mono font-bold text-white">{formatTimer(timeElapsed)}</span>
                  </div>
                </div>

                {/* Score Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  
                  <div className="bg-emerald-500/5 border border-emerald-500/15 p-4 rounded-sm text-left">
                    <span className="text-[10px] font-mono text-emerald-400 block uppercase font-bold">Verified Mastered</span>
                    <span className="text-3xl font-black font-mono text-white mt-1 block">{scoreMastered}</span>
                    <span className="text-[10px] text-gray-500 block leading-tight mt-1">Excellent comprehension</span>
                  </div>

                  <div className="bg-amber-500/5 border border-amber-500/15 p-4 rounded-sm text-left font-mono">
                    <span className="text-[10px] text-amber-400 block uppercase font-bold">Almost There</span>
                    <span className="text-3xl font-black text-white mt-1 block">{scoreAlmost}</span>
                    <span className="text-[10px] text-gray-500 block leading-tight mt-1">Slight review required</span>
                  </div>

                  <div className="bg-rose-500/5 border border-rose-500/15 p-4 rounded-sm text-left">
                    <span className="text-[10px] font-mono text-rose-400 block uppercase font-bold">Needs Revision</span>
                    <span className="text-3xl font-black font-mono text-white mt-1 block">{scoreRevision}</span>
                    <span className="text-[10px] text-gray-500 block leading-tight mt-1">Flagged for revision</span>
                  </div>

                  <div className="bg-black/40 border border-white/5 p-4 rounded-sm text-left">
                    <span className="text-[10px] font-mono text-gray-400 block uppercase font-bold">Skipped Qs</span>
                    <span className="text-3xl font-black font-mono text-white mt-1 block">{scoreUnanswered}</span>
                    <span className="text-[10px] text-gray-500 block leading-tight mt-1">Skipped or ignored</span>
                  </div>

                </div>

                {/* Readiness Recommendation */}
                <div className="p-5 border border-white/10 bg-black/40 rounded-none flex items-start gap-3">
                  <Info className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-white block">AISTUDIO READINESS INSIGHT:</span>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {scoreMastered === activePrepPool.length ? (
                        "Superb performance! You mastered every single target questions. You are mathematically ready to dominate tech interviews involving stateless authentication systems."
                      ) : scoreMastered > activePrepPool.length / 2 ? (
                        "Solid foundation! You showed good security knowledge on the majority of token mechanics. Focus on revising the flagged questions below to close remaining knowledge loops."
                      ) : (
                        "Preparation stage detected. Authentication structures, cookie mitigation targets, and validation patterns can be tricky. We recommend printing or checking each question's answers below and trying another structured run with randomized values."
                      )}
                    </p>
                  </div>
                </div>

                {/* Detailed review table */}
                <div className="space-y-4 pt-2">
                  <h4 className="text-xs font-mono font-bold uppercase text-gray-400 tracking-wider flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    Complete Practice Run Question Register:
                  </h4>

                  <div className="space-y-3">
                    {activePrepPool.map((q, idx) => {
                      const grade = grades[q.id];
                      return (
                        <div 
                          key={q.id}
                          className="border border-white/5 bg-black/30 p-4 rounded-sm flex flex-col md:flex-row justify-between md:items-start gap-4 hover:border-white/10 transition-colors"
                        >
                          <div className="space-y-1 text-left">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono text-gray-500">Q{idx + 1}.</span>
                              <span className="text-xs font-bold text-white leading-snug">{q.question}</span>
                            </div>
                            
                            {/* Expandable or printed answer */}
                            <p className="text-[11px] text-gray-400 leading-relaxed pl-5 pt-1.5 border-l border-white/5">
                              <strong className="text-cyan-400/80 uppercase tracking-wide text-[9px] block mb-0.5">Ideal Response:</strong>
                              {q.answer}
                            </p>
                          </div>

                          {/* Grade Tag */}
                          <div className="shrink-0 text-right">
                            {grade === "mastered" && (
                              <span className="inline-flex items-center gap-1 text-[9px] font-mono text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 uppercase tracking-wide font-bold">
                                🟢 Mastered
                              </span>
                            )}
                            {grade === "almost" && (
                              <span className="inline-flex items-center gap-1 text-[9px] font-mono text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 uppercase tracking-wide font-bold">
                                🟡 Reviewing
                              </span>
                            )}
                            {grade === "revision" && (
                              <span className="inline-flex items-center gap-1 text-[9px] font-mono text-rose-400 bg-rose-400/10 border border-rose-500/20 px-2 py-0.5 uppercase tracking-wide font-bold">
                                🔴 Revision
                              </span>
                            )}
                            {!grade && (
                              <span className="inline-flex items-center gap-1 text-[9px] font-mono text-gray-500 bg-white/5 border border-white/15 px-2 py-0.5 uppercase tracking-wide">
                                🔘 Skipped
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Reset Buttons */}
                <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row gap-3 justify-end">
                  <button
                    onClick={() => {
                      setPrepStarted(false);
                      setPrepFinished(false);
                    }}
                    className="px-5 py-2.5 border border-white/10 hover:bg-white/5 text-gray-300 hover:text-white text-xs font-mono uppercase tracking-widest cursor-pointer"
                  >
                    Adjust Run Parameters
                  </button>

                  <button
                    onClick={startPrepSession}
                    className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black uppercase font-display tracking-widest cursor-pointer inline-flex items-center gap-1 transition-all"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Restart With Same Parameters
                  </button>
                </div>

              </motion.div>
            )}

          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
