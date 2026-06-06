import React, { useState } from "react";
import { ArrowLeftRight, Terminal, Milestone, Database, Users, Server, Shield, ToggleRight, HelpCircle, ChevronRight, Laptop, CircleDot } from "lucide-react";
import { motion } from "motion/react";

export default function TutorialFlow() {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      index: "01",
      title: "The Handshake",
      role: "Client-to-Server Authentication",
      shortDesc: "User sends user/pass over HTTPS. Server validates, then signs a brand new JWT token using a secret key.",
      detailedExplanation: "In standard auth, a user presents credentials. Instead of opening a session file, the server creates a custom JSON chunk containing the user's basic claims (like userID and role) and uses a custom cryptographic key to mathematically sign it. The resulting string is sent back to the browser.",
      codeSnippet: `// 1. User submits credentials
app.post('/api/auth/login', async (req, res) => {
  const { mail, passcode } = req.body;
  const user = await Database.verify(mail, passcode);

  if (!user) return res.status(401).send("Invalid email or password");

  // 2. Wrap user state in a tamper-proof JWT
  const tokenPayload = { id: user.id, name: user.name, isAdmin: user.isAdmin };
  
  // 3. Sign it with our server secret!
  const token = jwt.sign(tokenPayload, 'MY_SERVER_PRIVATE_SECRET', {
    expiresIn: '24h' // Automatically expires in 24 hours
  });

  // 4. Return the token as JSON
  res.json({ accessToken: token });
});`,
      highlights: ["jwt.sign()", "MY_SERVER_PRIVATE_SECRET"]
    },
    {
      index: "02",
      title: "The Storage",
      role: "Client-side Persistence",
      shortDesc: "The browser receives the signed token and stores it. Common storage options are LocalStorage or HttpOnly Cookies.",
      detailedExplanation: "Once the browser gets the token, it saves it. On any subsequent requests to the server, the browser attaches the token inside the 'Authorization' HTTP header as a 'Bearer' token. The server relies on this header to recognize who is asking.",
      codeSnippet: `// Standard Frontend JavaScript storage and request trigger
// 1. Keep token in memory or Client-side storage
const login = async (email, password) => {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  
  // Save to LocalStorage (or handle secure cookies)
  localStorage.setItem('my_jwt_token', data.accessToken);
};

// 2. Send token inside Authorization headers for safe routes!
const getVIPData = async () => {
  const token = localStorage.getItem('my_jwt_token');
  
  const res = await fetch('/api/vip-data', {
    headers: {
      'Authorization': \`Bearer \${token}\` // Attached as standard Bearer header
    }
  });
  return res.json();
};`,
      highlights: ["Authorization: Bearer", "localStorage.setItem"]
    },
    {
      index: "03",
      title: "The Verification",
      role: "Cryptographic Authentication Validation",
      shortDesc: "Server gets the token from headers, checks the signature. If valid, the user is immediately logged in. Zero DB requests!",
      detailedExplanation: "This is the true superpower of JWTs. The server does not check any active session directories. It simply runs the token's header and payload through the cryptographic hash function using its private secret. If the computed hash matches the token signature exactly, access is granted. The server trusts the claims absolutely of its own signature.",
      codeSnippet: `// The standard authentication custom middleware
const jwt = require('jsonwebtoken');

function authorizeToken(req, res, next) {
  // 1. Read Bearer token from headers
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).send("Unauthorized (Missing token)");

  // 2. Decrypt signature & verify
  jwt.verify(token, 'MY_SERVER_PRIVATE_SECRET', (err, decodedUser) => {
    if (err) {
      return res.status(403).send("Forbidden (Expired or tampered token)");
    }
    
    // 3. Attach trusted user metadata to request object & carry on!
    req.user = decodedUser;
    next();
  });
}`,
      highlights: ["jwt.verify()", "req.user = decodedUser", "next()"]
    }
  ];

  return (
    <div className="w-full max-w-7xl mx-auto" id="tutorial-flow-root">
      
      {/* Network Architecture Simulator Banner */}
      <div className="bg-[#121214] border border-white/5 p-6 mb-8 relative rounded-sm">
        <div className="absolute top-0 right-0 w-32 h-[1px] bg-emerald-500"></div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold flex items-center gap-1.5">
              <Milestone className="w-4 h-4 text-emerald-400" />
              <span>Network Flow Simulator</span>
            </div>
            <h3 className="text-xl font-bold uppercase tracking-tight text-white font-display">
              JWT Transport Visualizer
            </h3>
            <p className="text-xs text-gray-400 max-w-xl leading-relaxed">
              Click the step buttons below to visualize how the token is created, stored, and sent across the web.
            </p>
          </div>

          {/* Visual Network Diagram */}
          <div className="flex items-center space-x-4 bg-black/40 px-6 py-4 border border-white/10 shrink-0 font-mono text-[10px] rounded-sm">
            <div className="flex flex-col items-center">
              <Laptop className="w-6 h-6 text-emerald-400 mb-1" />
              <span className="text-gray-400 font-bold uppercase">Client</span>
              <span className="text-gray-600">(Browser)</span>
            </div>

            {/* Simulated Line */}
            <div className="flex flex-col items-center justify-center w-28 text-center relative px-2">
              <div className="w-full h-[1px] bg-emerald-500/30 relative">
                {/* Flow Indicators */}
                <motion.div
                  className="absolute w-2 h-2 bg-emerald-400 rounded-full top-[-3px]"
                  animate={
                    activeStep === 0
                      ? { left: ["0%", "100%"] }
                      : activeStep === 2
                      ? { left: ["100%", "0%"] }
                      : { left: "50%" }
                  }
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                />
              </div>
              <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wide mt-1 animate-pulse">
                {activeStep === 0 ? "POST: Creds →" : activeStep === 1 ? "← Token Saved" : "Bearer Header →"}
              </span>
            </div>

            <div className="flex flex-col items-center">
              <Server className="w-6 h-6 text-emerald-400 mb-1" />
              <span className="text-gray-400 font-bold uppercase">Server</span>
              <span className="text-gray-600">(NodeJS)</span>
            </div>

            {/* Stateless separator */}
            <div className="border-l border-white/10 pl-4 ml-4 flex flex-col items-center">
              <Database className="w-6 h-6 text-red-500/40 mb-1" />
              <span className="text-red-500/40 font-bold uppercase select-none">DB lookup</span>
              <span className="text-gray-600 italic select-none">
                {activeStep === 2 ? "Skipped! ⚡" : "Only once 🔑"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Core Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Interactive Step Cards (col-span-5) */}
        <div className="lg:col-span-5 flex flex-col space-y-4 justify-between">
          <div className="space-y-4">
            {steps.map((step, idx) => {
              const isSelected = activeStep === idx;
              return (
                <button
                  key={step.index}
                  onClick={() => setActiveStep(idx)}
                  className={`w-full text-left p-6 transition-all duration-150 border relative group cursor-pointer ${
                    isSelected
                      ? "bg-emerald-500 text-black border-emerald-500"
                      : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                  }`}
                  id={`step-card-trigger-${step.index}`}
                >
                  {/* Glowing background hint */}
                  {isSelected && (
                    <div className="absolute top-0 right-0 p-3 text-[50px] font-black pointer-events-none opacity-20 font-mono select-none">
                      {step.index}
                    </div>
                  )}

                  <div className="flex items-start space-x-4">
                    <div className={`text-2xl font-black font-mono tracking-tight shrink-0 ${
                      isSelected ? "text-black" : "text-emerald-400 opacity-60"
                    }`}>
                      {step.index}
                    </div>
                    <div>
                      <div className={`text-xs uppercase font-mono tracking-widest font-black ${
                        isSelected ? "text-black/70" : "text-emerald-400"
                      }`}>
                        {step.role}
                      </div>
                      <h3 className="text-lg font-bold font-display uppercase mt-0.5 tracking-tight">
                        {step.title}
                      </h3>
                      <p className={`text-xs mt-2 leading-relaxed ${
                        isSelected ? "text-black/80 font-medium" : "text-gray-400"
                      }`}>
                        {step.shortDesc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Theoretical Metaphor Snippet corresponding to step */}
          <div className="bg-white/5 border border-white/10 p-5 rounded-sm relative mt-4">
            <h4 className="text-xs uppercase font-mono text-emerald-400 font-bold mb-1 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              Developer Security Advice
            </h4>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              {activeStep === 0 && (
                "Ensure your Server private key is hidden in environmental variables (.env). Never commit actual secret keys to git repositories like Github!"
              )}
              {activeStep === 1 && (
                "For absolute protection, keep tokens in cookies with HttpOnly flags enabled. This stops hackers from reading the token using Cross-Site Scripting (XSS) Javascript."
              )}
              {activeStep === 2 && (
                "Always set an appropriate expiration time (e.g. 15 minutes). If a token does get leaked, it becomes useless after expiration passes."
              )}
            </p>
          </div>
        </div>

        {/* Right Code/Detail Block (col-span-7) */}
        <div className="lg:col-span-7 bg-[#0E0F11] border border-white/10 flex flex-col justify-between overflow-hidden rounded-sm" id="step-code-visualizer">
          {/* Header Bar */}
          <div className="flex justify-between items-center px-6 py-4 bg-black/60 border-b border-white/10">
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/65"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/65"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/65"></span>
              </div>
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest pl-2">
                NodeJS Implementation Code / Step {steps[activeStep].index}
              </span>
            </div>
            <div className="flex items-center space-x-1 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] text-emerald-400 font-mono font-bold">
              <Terminal className="w-3 h-3 text-emerald-400" />
              <span>express-jwt.js</span>
            </div>
          </div>

          {/* Explanatory Body */}
          <div className="px-6 py-5 bg-white/[0.01]">
            <h4 className="text-sm font-bold uppercase tracking-tight text-white mb-2">
              How it works technically:
            </h4>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              {steps[activeStep].detailedExplanation}
            </p>
          </div>

          {/* Actual Code editor */}
          <div className="p-6 bg-black/60 flex-1 font-mono text-xs overflow-x-auto leading-relaxed border-t border-white/5 relative">
            <pre className="text-emerald-400/90 whitespace-pre scrollbar">
              <code>{steps[activeStep].codeSnippet}</code>
            </pre>
            
            {/* Overlay hint */}
            <div className="absolute bottom-3 right-3 text-[10px] font-mono text-gray-600 bg-black/80 px-2 py-1">
              Read-Only Reference
            </div>
          </div>

          {/* Code Footer Highlight indicator */}
          <div className="px-6 py-3 bg-black/95 border-t border-white/10 flex items-center justify-between text-[11px] text-gray-400 font-mono">
            <div className="flex items-center space-x-2">
              <span className="text-emerald-400 font-black">Highlighted functions:</span>
              <div className="flex space-x-1.5">
                {steps[activeStep].highlights.map((h, i) => (
                  <span key={i} className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-1.5 py-0.5 text-[10px] font-bold">
                    {h}
                  </span>
                ))}
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              <span>Status:</span>
              <span className="text-emerald-400 font-bold uppercase">Ready to learn</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
