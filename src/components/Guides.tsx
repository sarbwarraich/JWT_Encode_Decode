import React, { useState } from "react";
import { METAPHORS } from "../data";
import { HelpCircle, ChevronDown, BookOpen, Key, Link2, ShieldAlert, BadgeCheck, Coffee } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Guides() {
  const [selectedMetaphorId, setSelectedMetaphorId] = useState(METAPHORS[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const selectedMetaphor = METAPHORS.find((m) => m.id === selectedMetaphorId)!;

  const faqs = [
    {
      q: "Wait, so are JWT tokens encrypted? What if someone steals it?",
      a: "NO! Standard JWTs are absolutely NOT encrypted. They are just 'Base64 encoded' (which is just a fancy way of changing text into a clickable string format so you can pass it in web headers). If you paste a JWT into a decoder, you will see its secrets immediately. Thus, NEVER store sensitive private data like user passwords, bank details, or credit card info inside the token payload!"
    },
    {
      q: "If anyone can read it, how is it secure?",
      a: "Because of the signature! Although anyone can READ the token, NO ONE can alter its contents without breaking the token. The server signs it with a secret key. If a user tries to change 'role: member' to 'role: admin', the signature computation breaks, and the server says: 'Access Denied: tampered token!'"
    },
    {
      q: "How do we sign a user out of a stateless JWT system?",
      a: "This is a great question! Since JWT is stateless, the server remembers NOTHING about individual active tokens. To sign out, the browser simply deletes the token from its LocalStorage or Cookies! The token is gone, so the next request has no authorization header. For high-security apps, you can also build a 'Blacklist database' in Redis of revoked tokens, but that adds backend state."
    },
    {
      q: "What is the difference between custom cookies and LocalStorage?",
      a: "LocalStorage is simple to read/write with JavaScript but is vulnerable to XSS attacks if an attacker injects hostile script into your page. Setting an HttpOnly Cookie is much more secure because JavaScript cannot read that cookie at all! The browser will automatically attach it to every API request without your code getting involved."
    }
  ];

  return (
    <div className="w-full max-w-7xl mx-auto" id="guides-root-container">
      
      {/* Upper Grid: Metaphors & Code side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
        
        {/* Left column: Metaphors Selector & Analogy Card (col-span-5) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="bg-white/5 border border-white/10 p-6 rounded-sm relative">
            <div className="absolute top-0 left-0 w-20 h-[2px] bg-emerald-500"></div>
            
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 uppercase tracking-widest mb-4">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>Intuitive Explanations</span>
            </div>

            <h3 className="text-2xl font-bold uppercase tracking-tight text-white mb-2 font-display">
              Explain Like I'm Five
            </h3>
            
            <p className="text-xs text-gray-400 leading-relaxed mb-6">
              Authentication sounds scary with all of its cryptographic math. Let's make it super simple with real-world, human-sized analogies.
            </p>

            {/* Tab buttons */}
            <div className="flex space-x-2 mb-6">
              {METAPHORS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMetaphorId(m.id)}
                  className={`px-4 py-2 text-xs font-bold uppercase font-display border cursor-pointer transition-colors ${
                    selectedMetaphorId === m.id
                      ? "bg-emerald-500 text-black border-emerald-500"
                      : "bg-black/30 border-white/10 text-gray-400 hover:text-white"
                  }`}
                  id={`metaphor-btn-${m.id}`}
                >
                  {m.id === "wristband" ? "Wristband 🎟️" : m.id === "seal" ? "Wax Seal ✉️" : "Scale / Vault ⚖️"}
                </button>
              ))}
            </div>

            {/* Display active metaphor */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedMetaphor.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-sm font-semibold text-sm leading-relaxed">
                  "{selectedMetaphor.analogy}"
                </div>

                <p className="text-xs text-gray-300 leading-relaxed font-sans">
                  {selectedMetaphor.description}
                </p>

                <div className="border-t border-white/15 pt-4">
                  <div className="text-[10px] font-mono text-gray-500 uppercase font-black">
                    Metaphor Formula
                  </div>
                  <p className="text-[11px] font-mono text-gray-400 mt-1">
                    {selectedMetaphor.realWorldMetaphor}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="bg-white/5 border border-white/10 p-5 rounded-sm relative">
            <h4 className="text-xs uppercase font-mono text-emerald-400 font-bold mb-1 flex items-center gap-1.5">
              <Coffee className="w-3.5 h-3.5 text-emerald-400" />
              Fun Fact
            </h4>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Did you know that JWT is pronounced exactly like the English word <strong className="text-white">"JOT"</strong>? When you hear developers talking about "jots", they are referring to JSON Web Tokens!
            </p>
          </div>
        </div>

        {/* Right column: Metaphor Code Showcase (col-span-7) */}
        <div className="lg:col-span-7 bg-[#0E0F11] border border-white/10 rounded-sm flex flex-col justify-between overflow-hidden" id="guides-code-showcase">
          <div className="flex justify-between items-center px-6 py-4 bg-black/60 border-b border-white/10">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70"></span>
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest pl-2">
                Real NodeJS Express Code corresponding to the analogy
              </span>
            </div>
            <div className="text-[10px] text-gray-500 font-mono italic">
              stateless_demo.js
            </div>
          </div>

          <div className="p-6 bg-black/60 flex-1 font-mono text-xs overflow-x-auto leading-relaxed scrollbar">
            <pre className="text-emerald-400/95 whitespace-pre">
              <code>{selectedMetaphor.expressCode}</code>
            </pre>
          </div>

          <div className="px-6 py-3.5 bg-black border-t border-white/10 flex items-center justify-between text-xs text-gray-500 font-mono">
            <span>Powered by jsonwebtoken library</span>
            <span className="text-emerald-500 font-bold">★ Easy Language Level</span>
          </div>
        </div>

      </div>

      {/* Lower Row: Q&A Accordion (Plain English FAQ) */}
      <div className="bg-white/5 border border-white/10 p-8 rounded-sm relative" id="faq-section">
        <div className="absolute top-0 right-10 w-24 h-[2px] bg-emerald-500"></div>
        <div className="flex gap-2 items-center mb-6">
          <HelpCircle className="w-5 h-5 text-emerald-400" />
          <h3 className="text-xl font-bold uppercase tracking-tight text-white font-display">
            Burning Questions & Quick Answers
          </h3>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="border border-white/10 rounded-none bg-black/30 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full text-left px-5 py-4 flex justify-between items-center hover:bg-white/5 cursor-pointer font-sans"
                  id={`faq-btn-${index}`}
                >
                  <span className="text-sm font-semibold tracking-tight text-white">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-emerald-400 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-1 text-xs text-gray-400 leading-relaxed font-sans border-t border-white/5 bg-white/[0.01]">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
