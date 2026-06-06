import React, { useState } from "react";
import Playground from "./components/Playground";
import TutorialFlow from "./components/TutorialFlow";
import Guides from "./components/Guides";
import Quiz from "./components/Quiz";
import RefreshTokenGuide from "./components/RefreshTokenGuide";
import DecoderPage from "./components/DecoderPage";
import { Key, Shield, HardDrive, RefreshCw, Cpu, Award } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"concept" | "sandbox" | "decoder" | "guide" | "quiz" | "refresh">("concept");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  // Descriptions changing based on the tab to preserve structural storytelling on left
  const getTabMetadata = () => {
    switch (activeTab) {
      case "concept":
        return {
          title: "Easy",
          highlight: "Auth",
          suffix: "Flow.",
          text: "Think of a JWT as a digital ID card. Once the server verifies your credentials, it signs and hands you this card. You show it on every subsequent visit to authenticate instantly."
        };
      case "sandbox":
        return {
          title: "Token",
          highlight: "Code",
          suffix: "lab.",
          text: "Generate real JWT signatures on a live NodeJS backend. Tamper with the claims, toggle passwords, or test the Express cryptographic authentication middleware to see security responses in action."
        };
      case "decoder":
        return {
          title: "Token",
          highlight: "Reveal",
          suffix: "Tool.",
          text: "Decipher standard JSON Web Tokens transparently. Standard token payloads are public, non-encrypted data blocks. Try pasting any JWT to inspect its claims or check validity."
        };
      case "guide":
        return {
          title: "Simple",
          highlight: "Plain",
          suffix: "Talk.",
          text: "Unwrap the complex jargon. Learn the mathematical signature patterns of web tokens with familiar real-world analogies: Holographic Wristbands, Waxed Letters, and Central Storage Vaults."
        };
      case "quiz":
        return {
          title: "Master",
          highlight: "Skill",
          suffix: "Test.",
          text: "Challenge yourself with our quick NodeJS JWT interactive master quiz. Get a flawless score to generate a custom cryptographically-signed graduation certificate from our server!"
        };
      case "refresh":
        return {
          title: "Token",
          highlight: "Rotator",
          suffix: "Flow.",
          text: "Master full-stack token security. Learn how short-lived Access Tokens guard secure routes, while long-lived Refresh Tokens silently generate newborn credentials on the fly!"
        };
    }
  };

  const meta = getTabMetadata();

  return (
    <div className={`min-h-screen w-full font-sans overflow-x-hidden flex flex-col justify-between relative transition-colors duration-300 ${
      theme === "light" 
        ? "bg-slate-50 text-slate-800 theme-light" 
        : "bg-[#0A0A0B] text-white theme-dark"
    }`} id="app-root">
      
      {/* Background Decorative Large Text matching the Bold theme */}
      <div className="absolute top-2 left-4 text-[12rem] md:text-[22rem] font-black text-white/[0.02] leading-none select-none pointer-events-none z-0 overflow-hidden uppercase font-display select-none">
        {activeTab}
      </div>

      {/* Primary Container */}
      <div className="flex-1 flex flex-col z-10 w-full max-w-7xl mx-auto px-6 md:px-12 py-6">
        
        {/* Header Navigation Tab Menu */}
        <nav className="flex flex-col sm:flex-row justify-between items-center py-6 border-b border-white/5 mb-10 z-10 gap-4" id="nav-header">
          <div className="flex items-center space-x-4">
            <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono tracking-widest font-black uppercase px-2.5 py-1 rounded-sm">
              NodeJS JWT Mastery / Vol.01
            </span>

            {/* Toggle Button */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 border font-mono text-[9px] uppercase tracking-wider font-extrabold transition-all cursor-pointer rounded-none ${
                theme === "dark"
                  ? "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                  : "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 hover:text-emerald-900 focus:outline-none"
              }`}
              id="theme-toggle-btn"
              title="Toggle Reading Mode Theme (Developer Dark vs. Clean Light)"
            >
              <span>{theme === "dark" ? "🌞 Plain Light" : "🌙 Dev Dark"}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 items-center text-xs font-bold tracking-widest uppercase" id="nav-tabs">
            <button
               onClick={() => setActiveTab("concept")}
               className={`px-4 py-2 hover:opacity-100 transition-all font-display tracking-widest cursor-pointer ${
                 activeTab === "concept" ? "text-emerald-400 border-b-2 border-emerald-500" : "opacity-50"
               }`}
               id="tab-concept-btn"
            >
              The Concept
            </button>
            <button
               onClick={() => setActiveTab("sandbox")}
               className={`px-4 py-2 hover:opacity-100 transition-all font-display tracking-widest cursor-pointer ${
                 activeTab === "sandbox" ? "text-emerald-400 border-b-2 border-emerald-500" : "opacity-50"
               }`}
               id="tab-sandbox-btn"
            >
              The Sandbox
            </button>
            <button
               onClick={() => setActiveTab("decoder")}
               className={`px-4 py-2 hover:opacity-100 transition-all font-display tracking-widest cursor-pointer ${
                 activeTab === "decoder" ? "text-emerald-400 border-b-2 border-emerald-500" : "opacity-50"
               }`}
               id="tab-decoder-btn"
            >
              JWT Decoder
            </button>
            <button
               onClick={() => setActiveTab("guide")}
               className={`px-4 py-2 hover:opacity-100 transition-all font-display tracking-widest cursor-pointer ${
                 activeTab === "guide" ? "text-emerald-400 border-b-2 border-emerald-500" : "opacity-50"
               }`}
               id="tab-guide-btn"
            >
              Master Analogies
            </button>
            <button
               onClick={() => setActiveTab("quiz")}
               className={`px-4 py-2 hover:opacity-100 transition-all font-display tracking-widest cursor-pointer ${
                 activeTab === "quiz" ? "text-emerald-400 border-b-2 border-emerald-500" : "opacity-50"
               }`}
               id="tab-quiz-btn"
            >
              The Quiz
            </button>
            <button
               onClick={() => setActiveTab("refresh")}
               className={`px-4 py-2 hover:opacity-100 transition-all font-display tracking-widest cursor-pointer ${
                 activeTab === "refresh" ? "text-emerald-400 border-b-2 border-emerald-500" : "opacity-50"
               }`}
               id="tab-refresh-btn"
            >
              Refresh Tokens
            </button>
          </div>
        </nav>

        {/* Content Splitting Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start flex-1 mb-6">
          
          {/* LEFT SUB-COLUMN: Big Statement (col-span-4 on desktop) */}
          {activeTab !== "sandbox" && activeTab !== "quiz" && activeTab !== "decoder" && (
            <div className="lg:col-span-4 flex flex-col justify-between h-full sticky top-6 space-y-6 lg:pb-12 text-left" id="statement-sidebar">
              <div className="space-y-4">
                <h1 className="text-[60px] md:text-[80px] lg:text-[85px] leading-[0.85] tracking-tighter uppercase font-black font-display text-white select-none">
                  {meta.title}
                  <br />
                  <span className="text-emerald-500">{meta.highlight}</span>
                  <br />
                  {meta.suffix}
                </h1>
                
                <p className="text-sm md:text-sm text-gray-400 max-w-sm leading-relaxed font-sans font-medium">
                  {meta.text}
                </p>
              </div>

              {/* Micro-interactive status display panel */}
              <div className="border border-white/10 bg-white/5 p-5 max-w-sm rounded-sm">
                <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 mb-2 font-black">
                  ● LIVE SERVER ENGAGED
                </div>
                <ul className="space-y-1.5 font-mono text-[10px] text-gray-400">
                  <li className="flex justify-between">
                    <span>Engine Runtime:</span>
                    <span className="text-white">NodeJS / Express v4</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Auth Module:</span>
                    <span className="text-white hover:underline cursor-pointer">jsonwebtoken</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Connection:</span>
                    <span className="text-emerald-400">Encrypted JWT-API</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* RIGHT SUB-COLUMN: Active Screen (col-span-8 or col-span-12 on desktop) */}
          <div className={activeTab === "sandbox" || activeTab === "quiz" || activeTab === "decoder" ? "lg:col-span-12 w-full" : "lg:col-span-8"} id="active-screen-panel">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                {activeTab === "concept" && <TutorialFlow />}
                {activeTab === "sandbox" && <Playground />}
                {activeTab === "decoder" && <DecoderPage />}
                {activeTab === "guide" && <Guides />}
                {activeTab === "quiz" && <Quiz />}
                {activeTab === "refresh" && <RefreshTokenGuide />}
              </motion.div>
            </AnimatePresence>
          </div>

        </div>

      </div>

      {/* FOOTER: Details & Indicators */}
      <footer className="footer z-10 px-6 md:px-12 py-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6" id="footer-details">
        <div className="flex flex-wrap gap-8 md:gap-12 text-left">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Library</span>
            <span className="text-sm font-mono text-white">jsonwebtoken (npm)</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Core Algorithm</span>
            <span className="text-sm font-mono text-white">HS256 / SHA-256</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Architecture</span>
            <span className="text-sm font-mono text-emerald-400 italic font-medium">Stateless (Strict)</span>
          </div>
        </div>

         <div className="text-center md:text-right">
          <div className="text-[10px] font-bold uppercase text-emerald-500 tracking-widest">Learn Next Chapter</div>
          <div 
            onClick={() => setActiveTab("refresh")}
            className="text-sm font-black italic text-white hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Refreshing expired tokens automatically →
          </div>
        </div>
      </footer>

      {/* Emerald Corner Highlight Design element */}
      <div className="absolute bottom-0 left-0 w-32 h-[4px] bg-emerald-500 z-10"></div>
    </div>
  );
}
