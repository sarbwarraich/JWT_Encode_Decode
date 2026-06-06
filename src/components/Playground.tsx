import React, { useState, useEffect } from "react";
import { Key, Play, ShieldCheck, RefreshCw, Layers, Cpu, CornerDownRight, AlertCircle, CheckCircle, FileCode, Edit3, Unlock, Search, Clock, Copy } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// ==========================================
// COLOR-CODED INTERACTIVE JSON CLAIMS FORMATTER
// ==========================================
interface JsonClaimsFormatterProps {
  claims: any;
}

function JsonClaimsFormatter({ claims }: JsonClaimsFormatterProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!claims || typeof claims !== "object") {
    return <span className="text-gray-500 italic">No valid claims found</span>;
  }

  // Dictionary of known standard claims with definitions to educate users
  const claimExplanations: Record<string, { title: string; desc: string }> = {
    sub: { title: "Subject", desc: "Unique user identifier (User ID)" },
    iss: { title: "Issuer", desc: "The authentication authority that signed this token" },
    aud: { title: "Audience", desc: "Intended recipients of this token (API domain)" },
    exp: { title: "Expiration Time", desc: "Timestamp after which the token is invalid" },
    nbf: { title: "Not Before Time", desc: "Timestamp before which the token must not be accepted" },
    iat: { title: "Issued At", desc: "Timestamp when this token was minted by server" },
    jti: { title: "JWT ID", desc: "Unique token identifier to prevent replay attacks" },
    role: { title: "Authorization Role", desc: "Granted system permissions clearance" },
    roles: { title: "Access Groups", desc: "Granted system clearance roles list" },
    name: { title: "Full Name", desc: "Standard displayName identity claim" },
    email: { title: "Email Address", desc: "Standard email identity claim" },
    vip: { title: "VIP Access Indicator", desc: "Grants access to premium beta modules" },
    admin: { title: "Administrator Flag", desc: "Grants full root server control" },
    typ: { title: "Token Type", desc: "Context assertion (e.g. access, refresh, id)" }
  };

  const handleCopyValue = (key: string, value: any) => {
    try {
      const copyText = typeof value === "object" ? JSON.stringify(value) : String(value);
      navigator.clipboard.writeText(copyText);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch (_) {}
  };

  const renderFormattedNode = (value: any, pathKey = "root", depth = 0): React.ReactNode => {
    if (value === null) {
      return <span className="text-gray-500 italic">null</span>;
    }

    if (typeof value === "string") {
      return <span className="text-emerald-400 select-all">"{value}"</span>;
    }

    if (typeof value === "number") {
      // Check if value is likely a UNIX timestamp (seconds since epoch)
      const isTimestamp = value > 1000000000 && value < 2100000000;
      let dateString = "";
      if (isTimestamp) {
        try {
          dateString = new Date(value * 1000).toLocaleString();
        } catch (_) {}
      }

      return (
        <span className="text-amber-400 font-bold select-all flex flex-wrap items-center gap-1.5" title={isTimestamp ? `Unix epoch timestamp: ${dateString}` : undefined}>
          <span>{value}</span>
          {isTimestamp && (
            <span className="inline-flex items-center gap-1 text-[10px] text-gray-400 font-sans tracking-tight bg-white/5 border border-white/5 px-1.5 py-0.5 rounded select-none">
              <Clock className="w-3 h-3 text-cyan-400" />
              <span>{dateString}</span>
            </span>
          )}
        </span>
      );
    }

    if (typeof value === "boolean") {
      return (
        <span className={`font-mono text-xs font-bold uppercase select-all ${value ? "text-purple-400" : "text-gray-500"}`}>
          {value ? "true" : "false"}
        </span>
      );
    }

    if (Array.isArray(value)) {
      if (value.length === 0) {
        return <span className="text-gray-500 font-mono">[]</span>;
      }
      return (
        <span className="text-gray-300">
          <span className="font-mono text-gray-500">[</span>
          <div className="pl-4 border-l border-white/5 space-y-1 mt-1">
            {value.map((item, idx) => (
              <div key={idx} className="flex font-mono">
                {renderFormattedNode(item, `${pathKey}[${idx}]`, depth + 1)}
                {idx < value.length - 1 && <span className="text-gray-500 font-mono mr-1">,</span>}
              </div>
            ))}
          </div>
          <span className="block mt-1 font-mono text-gray-500">]</span>
        </span>
      );
    }

    if (typeof value === "object") {
      const keys = Object.keys(value);
      if (keys.length === 0) {
        return <span className="text-gray-500 font-mono">{"{}"}</span>;
      }
      return (
        <span className="text-gray-300">
          <span className="font-mono text-gray-500">{"{"}</span>
          <div className="pl-4 border-l border-white/10 space-y-2 mt-1">
            {keys.map((key, idx) => {
              const itemVal = value[key];
              const matchedClaim = depth === 0 ? claimExplanations[key.toLowerCase()] : null;
              const isCurrentCopied = copiedKey === key;

              return (
                <div 
                  key={key} 
                  className="group/item relative py-1 px-2.5 rounded-sm hover:bg-white/[0.03] border border-transparent hover:border-white/5 transition-all text-left"
                >
                  {/* Top line of key-value */}
                  <div className="flex flex-wrap items-start gap-1 justify-between">
                    <div className="flex items-start flex-wrap">
                      {/* Key */}
                      <span className="text-cyan-400 font-bold select-all cursor-help" title={matchedClaim?.title || "Custom Claims Key"}>
                        "{key}"
                      </span>
                      <span className="text-gray-500 font-mono mx-1">:</span>
                      {/* Formatted Value */}
                      <div className="inline-block">
                        {renderFormattedNode(itemVal, key, depth + 1)}
                        {idx < keys.length - 1 && <span className="text-gray-500 font-mono font-bold select-none">,</span>}
                      </div>
                    </div>

                    {/* Compact action panel for hover */}
                    <div className="flex items-center space-x-1.5 opacity-0 group-hover/item:opacity-100 transition-opacity pl-2 select-none">
                      <button
                        onClick={() => handleCopyValue(key, itemVal)}
                        className={`p-1 bg-black/60 border rounded-sm transition-all focus:outline-none ${
                          isCurrentCopied ? "border-emerald-500 text-emerald-400 bg-emerald-950/20" : "border-white/10 text-gray-400 hover:text-white"
                        }`}
                        title="Copy claim value"
                      >
                        {isCurrentCopied ? (
                          <span className="text-[9px] font-sans px-1 font-bold">Copied</span>
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Claims visual tooltip indicator */}
                  {matchedClaim && (
                    <div className="text-[10px] text-gray-500 font-sans mt-1.5 flex items-center gap-1.5 tracking-normal select-none">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/60 shrink-0"></span>
                      <span className="font-bold text-gray-400 uppercase tracking-tight text-[9px]">{matchedClaim.title}:</span>
                      <span className="leading-normal">{matchedClaim.desc}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <span className="block mt-1 font-mono text-gray-500">{"}"}</span>
        </span>
      );
    }

    return <span className="text-gray-300 select-all">{String(value)}</span>;
  };

  return (
    <div className="font-mono text-xs text-left" id="claims-json-formatter">
      {renderFormattedNode(claims)}
    </div>
  );
}

export default function Playground() {
  // Playground State
  const [payloadText, setPayloadText] = useState(
    JSON.stringify({ id: "user_94819", name: "Sarb Warraich", role: "moderator", vip: true }, null, 2)
  );
  const [secretKey, setSecretKey] = useState("node_mastery_secret_2026");
  const [expiresIn, setExpiresIn] = useState("1h");
  
  const [loading, setLoading] = useState(false);
  const [signError, setSignError] = useState("");
  

  
  // Hovered segment state
  const [hoveredPart, setHoveredPart] = useState<"header" | "payload" | "signature" | null>(null);
  
  // Signed JWT Response State
  const [tokenResult, setTokenResult] = useState("");
  const [tokenParts, setTokenParts] = useState({
    header: "",
    payload: "",
    signature: ""
  });
  const [decodedHeader, setDecodedHeader] = useState<Record<string, any>>({});
  
  // Verification Testing State
  const [testSecret, setTestSecret] = useState("node_mastery_secret_2026");
  const [testToken, setTestToken] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{
    success: boolean;
    valid?: boolean;
    decoded?: any;
    error?: string;
  } | null>(null);

  // Initialize with an automatically signed token on mount
  useEffect(() => {
    handleSign();
  }, []);



  const handleSign = async () => {
    setLoading(true);
    setSignError("");
    try {
      // Validate JSON first
      let parsedPayload;
      try {
        parsedPayload = JSON.parse(payloadText);
      } catch (e) {
        throw new Error("Payload is not valid JSON! Please fix formatting.");
      }

      const response = await fetch("/api/jwt/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: parsedPayload,
          secret: secretKey,
          expiresIn: expiresIn
        })
      });
      const data = await response.json();
      if (data.success) {
        setTokenResult(data.token);
        setTokenParts(data.parts);
        setDecodedHeader(data.decodedHeader);
        // Automatically prefill test token
        setTestToken(data.token);
        setVerifyResult(null); // Reset verification result
      } else {
        setSignError(data.error || "Failed to sign token");
      }
    } catch (err: any) {
      setSignError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setIsVerifying(true);
    setVerifyResult(null);
    try {
      const response = await fetch("/api/jwt/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: testToken,
          secret: testSecret
        })
      });
      const data = await response.json();
      setVerifyResult({
        success: data.success,
        valid: data.valid,
        decoded: data.decoded,
        error: data.error
      });
    } catch (err: any) {
      setVerifyResult({
        success: false,
        valid: false,
        error: "Network error during authentication test."
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 text-left" id="jwt-playground-container">
      
      {/* Sandbox Header Block */}
      <div className="border border-white/10 bg-[#111113] p-6 rounded-sm relative text-left" id="sandbox-header-hero">
        <div className="absolute top-0 left-0 w-24 h-[2px] bg-emerald-500"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              Interactive Lab & Code Workspace
            </span>
            <h2 className="text-3xl font-black uppercase tracking-tight text-white font-display">
              Token <span className="text-emerald-400 font-bold">Code</span> Lab
            </h2>
            <p className="text-xs text-gray-400 max-w-3xl leading-relaxed">
              Generate real cryptographically-signed JWT signatures on our live NodeJS / Express backend server. Tamper with standard claims, secure key lengths, change payload parameters, or test middleware rules to witness authentic defensive behavior.
            </p>
          </div>
          
          {/* Micro-interactive status display panel */}
          <div className="border border-white/5 bg-black/40 p-4 rounded-sm min-w-[240px] shrink-0 font-mono text-[10px] space-y-1 text-gray-400">
            <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-500 mb-1.5">
              ● API CONNECTION ACTIVE
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>Host Socket:</span>
              <span className="text-white">Live Node Run</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1 pt-1">
              <span>Auth Lib:</span>
              <span className="text-white">jsonwebtoken v9</span>
            </div>
            <div className="flex justify-between pt-1">
              <span>Strategy:</span>
              <span className="text-emerald-400 font-bold">HMAC-SHA256</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Interactive Sign & Verification Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      
      {/* LEFT COLUMN: Input Cockpit */}
      <div className="lg:col-span-5 flex flex-col space-y-6">
        <div className="bg-white/5 border border-white/10 p-6 relative rounded-sm" id="playground-sidebar-card">
          <div className="absolute top-0 left-0 w-16 h-[2px] bg-emerald-500"></div>
          <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 uppercase tracking-widest mb-4">
            <Cpu className="w-4 h-4 animate-pulse" />
            <span>NodeJS Sign Parameters</span>
          </div>

          <h2 className="text-2xl font-bold uppercase tracking-tight text-white mb-2 font-display">
            Formulate Token
          </h2>
          <p className="text-xs text-gray-400 mb-6 leading-relaxed">
            Modify the token payload and password config below. The Express backend will use <code className="text-emerald-400 font-mono">jwt.sign()</code> in NodeJS to construct a real token.
          </p>

          {/* Payload Code Editor */}
          <div className="space-y-2 mb-4">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase font-mono font-bold tracking-wider text-gray-400 flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5 text-emerald-500" />
                Step 1: Payload (Claims / Data)
              </label>
              <span className="text-[10px] font-mono bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1.5 py-0.5 uppercase">
                JSON Object
              </span>
            </div>
            <div className="relative font-mono text-xs">
              <textarea
                className="w-full h-44 bg-black/50 border border-white/10 p-4 text-emerald-400 focus:outline-none focus:border-emerald-500 font-mono resize-none rounded-none leading-relaxed"
                value={payloadText}
                onChange={(e) => setPayloadText(e.target.value)}
                spellCheck="false"
                id="payload-input"
              />
            </div>
          </div>

          {/* Secret Key Input & Expiration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="space-y-1.5">
              <label className="text-xs uppercase font-mono font-bold text-gray-400 flex items-center gap-1">
                <Key className="w-3.5 h-3.5 text-emerald-500" />
                Step 2: Sign Secret
              </label>
              <input
                type="text"
                className="w-full bg-black/40 border border-white/10 px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 rounded-none"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                placeholder="YOUR_SECRET"
                id="secret-key-input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase font-mono font-bold text-gray-400">
                Step 3: Expiry Time
              </label>
              <select
                className="w-full bg-black/40 border border-white/10 px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 rounded-none cursor-pointer"
                value={expiresIn}
                onChange={(e) => setExpiresIn(e.target.value)}
                id="expiry-input"
              >
                <option value="1h">1 Hour (1h)</option>
                <option value="15m">15 Minutes (15m)</option>
                <option value="7d">7 Days (7d)</option>
                <option value="none">No Expiration</option>
              </select>
            </div>
          </div>

          {/* Trigger signing button */}
          <button
            onClick={handleSign}
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-black py-3 font-bold font-display uppercase tracking-wider text-sm transition-all duration-150 flex items-center justify-center space-x-2 border border-emerald-500"
            id="sign-token-btn"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-black" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Play className="fill-black w-4 h-4 text-black" />
                <span>Sign Token on Server</span>
              </>
            )}
          </button>

          {/* Error message */}
          {signError && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{signError}</span>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Visual Token Analyzer */}
      <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
        
        {/* Real-time Token Layout */}
        <div className="bg-white/5 border border-white/10 p-6 flex-1 flex flex-col justify-between rounded-sm" id="token-analyzer-card">
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                <Layers className="w-4 h-4" />
                <span>The Generated JWT Signature</span>
              </span>
              <span className="text-[10px] font-mono bg-white/5 border border-white/10 text-gray-400 px-2 py-0.5">
                Base64 URL Format
              </span>
            </div>

            <h3 className="text-xl font-bold uppercase tracking-tight text-white mb-2 font-display">
              Inspecting the Raw Output
            </h3>
            
            {/* The 3 Colors Token String */}
            <div className="bg-black/50 border border-white/10 p-4 font-mono text-sm break-all font-semibold leading-relaxed mb-4 select-all cursor-pointer relative group rounded-sm">
              {tokenResult ? (
                <div>
                  <span 
                    onMouseEnter={() => setHoveredPart("header")}
                    onMouseLeave={() => setHoveredPart(null)}
                    className={`text-red-400 transition-all duration-150 px-0.5 rounded ${hoveredPart === "header" ? "bg-red-400/30 font-bold" : "hover:bg-red-400/20"}`}
                    title="Base64 Header"
                  >
                    {tokenParts.header}
                  </span>
                  <span className="text-gray-400 select-none">.</span>
                  <span 
                    onMouseEnter={() => setHoveredPart("payload")}
                    onMouseLeave={() => setHoveredPart(null)}
                    className={`text-cyan-400 transition-all duration-150 px-0.5 rounded ${hoveredPart === "payload" ? "bg-cyan-400/30 font-bold" : "hover:bg-cyan-400/20"}`}
                    title="Base64 Payload"
                  >
                    {tokenParts.payload}
                  </span>
                  <span className="text-gray-400 select-none">.</span>
                  <span 
                    onMouseEnter={() => setHoveredPart("signature")}
                    onMouseLeave={() => setHoveredPart(null)}
                    className={`text-emerald-400 transition-all duration-150 px-0.5 rounded ${hoveredPart === "signature" ? "bg-emerald-400/30 font-bold" : "hover:bg-emerald-400/20"}`}
                    title="Cryptographic Signature"
                  >
                    {tokenParts.signature}
                  </span>
                </div>
              ) : (
                <span className="text-gray-600 font-mono">Token string will generate dynamically ...</span>
              )}
              
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 text-[10px] text-gray-400 px-2 py-1 select-none pointer-events-none">
                Double-click to select all
              </div>
            </div>

            {/* 3-Segment Interactive Visual Layout Bar */}
            <div className="mb-4 grid grid-cols-12 gap-1 bg-black/60 p-2 border border-white/5 rounded-sm">
              <button
                onMouseEnter={() => setHoveredPart("header")}
                onMouseLeave={() => setHoveredPart(null)}
                className={`col-span-3 py-1.5 px-2 transition-all duration-150 text-left border relative group cursor-pointer ${
                  hoveredPart === "header"
                    ? "bg-red-500/20 border-red-500 text-red-300"
                    : "bg-red-500/5 border-red-500/10 text-red-400/70"
                }`}
              >
                <div className="text-[8px] font-mono uppercase tracking-wider opacity-60">Part 1</div>
                <div className="text-[11px] font-black font-display uppercase">Header</div>
              </button>
              
              <button
                onMouseEnter={() => setHoveredPart("payload")}
                onMouseLeave={() => setHoveredPart(null)}
                className={`col-span-5 py-1.5 px-2 transition-all duration-150 text-left border relative group cursor-pointer ${
                  hoveredPart === "payload"
                    ? "bg-cyan-500/20 border-cyan-500 text-cyan-300"
                    : "bg-cyan-500/5 border-cyan-500/10 text-cyan-400/70"
                }`}
              >
                <div className="text-[8px] font-mono uppercase tracking-wider opacity-60">Part 2</div>
                <div className="text-[11px] font-black font-display uppercase">Payload</div>
              </button>

              <button
                onMouseEnter={() => setHoveredPart("signature")}
                onMouseLeave={() => setHoveredPart(null)}
                className={`col-span-4 py-1.5 px-2 transition-all duration-150 text-left border relative group cursor-pointer ${
                  hoveredPart === "signature"
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                    : "bg-emerald-500/5 border-emerald-500/10 text-emerald-400/70"
                }`}
              >
                <div className="text-[8px] font-mono uppercase tracking-wider opacity-60">Part 3</div>
                <div className="text-[11px] font-black font-display uppercase">Signature</div>
              </button>
            </div>

            {/* Visual Breakdown Explanation Banner */}
            <div className="mb-6 p-4 border rounded-sm transition-all duration-150 bg-black/40 border-white/10" id="segment-explainer-banner">
              <div className="text-[10px] uppercase font-mono tracking-wider mb-2 text-gray-400">
                Segment Breakdown Guide {hoveredPart ? `(Inspecting Component: ${hoveredPart.toUpperCase()})` : "(Hover over any part above)"}
              </div>
              <AnimatePresence mode="wait">
                {hoveredPart ? (
                  <motion.div
                    key={hoveredPart}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.1 }}
                    className="min-h-[90px] flex flex-col justify-center"
                  >
                    {hoveredPart === "header" && (
                      <div className="space-y-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-red-400 shrink-0"></span>
                          <span className="text-xs font-bold text-red-300 font-display uppercase tracking-tight">1. HEADER (METADATA)</span>
                        </div>
                        <p className="text-[11px] text-gray-300 leading-normal">
                          The red section encodes standard parameters that tell the receiver how to verify the token. It specifies the token type (always <strong className="text-white font-mono">"JWT"</strong>) and the hashing algorithm used (such as <strong className="text-white font-mono">"HS256"</strong>).
                        </p>
                        <div className="text-[9px] text-gray-400 font-mono mt-1 pt-1 border-t border-red-500/10">
                          JSON Representation: <code className="text-red-300 bg-red-950/20 px-1 py-0.2">{"{ alg: \"HS256\", typ: \"JWT\" }"}</code>
                        </div>
                      </div>
                    )}
                    {hoveredPart === "payload" && (
                      <div className="space-y-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shrink-0"></span>
                          <span className="text-xs font-bold text-cyan-300 font-display uppercase tracking-tight">2. PAYLOAD (USER DATA / CLAIMS)</span>
                        </div>
                        <p className="text-[11px] text-gray-300 leading-normal">
                          The cyan section holds user claims (user identity, emails, roles, or authorization levels). This is public, so any third party can decode and read it using online tools! <span className="text-red-400 font-bold">Never put private secrets like passwords in the payload.</span>
                        </p>
                        <div className="text-[9px] text-gray-400 font-mono mt-1 pt-1 border-t border-cyan-500/10">
                          Standard parameters: <code className="text-cyan-300 bg-cyan-950/20 px-1 py-0.2">"sub" (ID), "name", "role", "exp" (Expiry Timestamp)</code>
                        </div>
                      </div>
                    )}
                    {hoveredPart === "signature" && (
                      <div className="space-y-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0"></span>
                          <span className="text-xs font-bold text-emerald-300 font-display uppercase tracking-tight">3. CRYPTOGRAPHIC SIGNATURE (PROOF)</span>
                        </div>
                        <p className="text-[11px] text-gray-300 leading-normal">
                          The signature is created by hashing the Base64 Header + Base64 Payload + your ultra-secret key. If anyone alters even one letter in the payload, verification fails completely, denying access. This guarantees authenticity.
                        </p>
                        <div className="text-[9px] text-gray-400 font-mono mt-1 pt-1 border-t border-emerald-500/10">
                          HMAC Calculation: <code className="text-emerald-300 bg-emerald-950/20 px-1 py-0.2">{"HMACSHA256(Base64(Header) + \".\" + Base64(Payload), SecretKey)"}</code>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <div className="text-xs text-gray-400 italic leading-relaxed py-4 min-h-[90px] flex items-center justify-center">
                    👋 Hover over the colored parts of the Token String, or corresponding bar cards above to decode and explain each part.
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Split Details Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Header Box */}
              <div className={`bg-white/5 border p-4 rounded-sm relative transition-all duration-150 ${
                hoveredPart === "header" ? "border-red-500 bg-red-500/[0.03] shadow-[0_0_15px_rgba(239,68,68,0.1)]" : "border-red-500/10"
              }`}>
                <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-red-400 animate-pulse"></div>
                <div className="text-[10px] font-mono text-red-400 uppercase tracking-widest font-black mb-1">
                  1. Header (Algorithm & Type)
                </div>
                <div className="text-xs text-gray-400 leading-relaxed font-mono mt-2 bg-black/30 p-2 border border-red-500/5 overflow-x-auto">
                  <pre className="text-red-300">
                    {JSON.stringify(decodedHeader, null, 2)}
                  </pre>
                </div>
                <p className="text-[11px] text-gray-400 mt-2 italic leading-snug">
                  Tells the server what crypto-algorithm was used to sign it (HS256 is default HMAC).
                </p>
              </div>

              {/* Payload Box */}
              <div className={`bg-white/5 border p-4 rounded-sm relative transition-all duration-150 ${
                hoveredPart === "payload" ? "border-cyan-500 bg-cyan-500/[0.03] shadow-[0_0_15px_rgba(6,182,212,0.1)]" : "border-cyan-500/10"
              }`}>
                <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
                <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-black mb-1">
                  2. Payload (Claims / User Data)
                </div>
                <div className="text-xs text-gray-400 leading-relaxed font-mono mt-2 bg-black/30 p-2 border border-cyan-500/5 max-h-48 overflow-y-auto">
                  <pre className="text-cyan-300">
                    {payloadText}
                  </pre>
                </div>
                <p className="text-[11px] text-gray-400 mt-2 italic leading-snug">
                  Contains user claims. This part is public! Anyone could convert the Base64 cyan string to read it, so it's not encrypted.
                </p>
              </div>

            </div>

          </div>

          {/* Signature Verification Sandbox Row */}
          <div className="mt-6 pt-6 border-t border-white/10">
            <div className="bg-emerald-500/5 border border-emerald-500/10 p-5 text-white" id="authtest-card">
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div>
                  <h4 className="text-sm font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    TEST AUTHENTICATION MIDDLEWARE
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5 leading-snug">
                    Send the generated token back with a password to see if Express permits the access.
                  </p>
                </div>
                
                <div className="flex items-center space-x-2">
                  <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider shrink-0">Secret Check:</label>
                  <input
                    type="text"
                    className="bg-black border border-white/20 text-xs px-2.5 py-1 text-emerald-400 rounded-none font-mono focus:outline-none focus:border-emerald-500"
                    value={testSecret}
                    onChange={(e) => setTestSecret(e.target.value)}
                    placeholder="Verify key"
                    id="verify-secret-input"
                  />
                </div>
              </div>

              {/* Edit Token Input - representing raw HTTP Bearer header */}
              <div className="space-y-1.5 mb-4">
                <label className="text-[10px] uppercase font-mono font-bold text-gray-400 block">
                  Simulated bearer token (Try changing any letter to simulate tampering!):
                </label>
                <input
                  type="text"
                  className="w-full bg-black/50 border border-white/15 px-3 py-2 text-xs font-mono text-gray-300 focus:outline-none focus:border-emerald-500 rounded-none"
                  value={testToken}
                  onChange={(e) => setTestToken(e.target.value)}
                  id="test-token-input"
                />
              </div>

              {/* Actions Grid */}
              <div className="flex items-center gap-4">
                <button
                  onClick={handleVerify}
                  disabled={isVerifying}
                  className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold uppercase font-display tracking-widest text-xs transition-colors rounded-none flex items-center space-x-2 shrink-0 cursor-pointer"
                  id="test-verify-btn"
                >
                  {isVerifying ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  )}
                  <span>Run Verification</span>
                </button>

                <div className="flex-1">
                  <AnimatePresence mode="wait">
                    {verifyResult && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className={`flex items-center space-x-2 font-mono text-xs p-2 rounded-none border ${
                          verifyResult.valid
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                            : "bg-red-500/10 border-red-500/20 text-red-400"
                        }`}
                        id="verify-result-alert"
                      >
                        {verifyResult.valid ? (
                          <>
                            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-500 animate-bounce" />
                            <span className="font-semibold uppercase">
                              Status 200 OK — Decoded: {JSON.stringify(verifyResult.decoded)}
                            </span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4 shrink-0 text-red-500 animate-shake" />
                            <span className="font-semibold uppercase">
                              Access Denied (403 Forbidden): {verifyResult.error}
                            </span>
                          </>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>

  </div>
  );
}
