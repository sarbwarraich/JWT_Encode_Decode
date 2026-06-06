import React, { useState, useEffect } from "react";
import { Unlock, Search, AlertCircle, FileCode, Clock, Copy, Layers, CheckCircle } from "lucide-react";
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
    <div className="font-mono text-xs text-left" id="claims-json-formatter-decoder">
      {renderFormattedNode(claims)}
    </div>
  );
}

// Pre-packaged educational token sets for dynamic demo
const SAMPLE_TOKENS = {
  admin: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InVzcl8wMTlkaDJmIiwibmFtZSI6IkFsZXggVGVjaCIsImVtYWlsIjoiYWRtaW5AZXhhbXBsZS5jb20iLCJyb2xlIjoiYWRtaW4iLCJhZG1pbiI6dHJ1ZSwiaWF0IjoxNzE3Njg4MDAwLCJleHAiOjE3NDkyMjQwMDB9.clSignatureDemoOnly12345",
  guest: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InVzcl85OTg3MnIiLCJuYW1lIjoiSmFuZSBEb2UiLCJlbWFpbCI6Imd1ZXN0QGV4YW1wbGUuY29tIiwicm9sZSI6Imd1ZXN0IiwidmlwIjpmYWxzZSwiaWF0IjoxNzE3Njg4MDAwLCJleHAiOjE3NDkyMjQwMDB9.gSignatureDemoOnly98765",
  expired: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1NDMyMSIsIm5hbWUiOiJIb21lciBTaW1wc29uIiwiaWF0IjoxNDY1MTgyNDAwLCJleHAiOjE0NjUyNjg4MDB9.exp_signature_demo_only"
};

export default function DecoderPage() {
  const [customTokenToDecode, setCustomTokenToDecode] = useState(SAMPLE_TOKENS.admin);
  const [decodeError, setDecodeError] = useState("");
  const [decodedData, setDecodedData] = useState<{
    header: any;
    payload: any;
    signature: string;
    parts: { header: string; payload: string; signature: string };
  } | null>(null);
  const [payloadFormat, setPayloadFormat] = useState<"tree" | "raw">("tree");
  const [hoveredPart, setHoveredPart] = useState<"header" | "payload" | "signature" | null>(null);
  const [copiedClaims, setCopiedClaims] = useState(false);

  const handleCopyClaims = () => {
    if (!decodedData || !decodedData.payload) return;
    try {
      navigator.clipboard.writeText(JSON.stringify(decodedData.payload, null, 2));
      setCopiedClaims(true);
      setTimeout(() => setCopiedClaims(false), 2000);
    } catch (_) {}
  };

  // Live decoding logic
  useEffect(() => {
    if (!customTokenToDecode.trim()) {
      setDecodedData(null);
      setDecodeError("");
      return;
    }

    try {
      const parts = customTokenToDecode.trim().split(".");
      if (parts.length !== 3) {
        setDecodedData(null);
        setDecodeError("Malformed structure: A standard JWT must consist of exactly 3 dot-separated strings (Header.Payload.Signature).");
        return;
      }

      const base64UrlDecode = (str: string) => {
        try {
          let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
          while (base64.length % 4) {
            base64 += "=";
          }
          return decodeURIComponent(
            atob(base64)
              .split("")
              .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
              .join("")
          );
        } catch (e) {
          return atob(str.replace(/-/g, "+").replace(/_/g, "/"));
        }
      };

      const headerJSON = JSON.parse(base64UrlDecode(parts[0]));
      const payloadJSON = JSON.parse(base64UrlDecode(parts[1]));

      setDecodedData({
        header: headerJSON,
        payload: payloadJSON,
        signature: parts[2],
        parts: {
          header: parts[0],
          payload: parts[1],
          signature: parts[2]
        }
      });
      setDecodeError("");
    } catch (err: any) {
      setDecodedData(null);
      setDecodeError("Decoding Failed: Segment blocks are either not standard Base64URL or decode to broken JSON.");
    }
  }, [customTokenToDecode]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 text-left" id="jwt-decoder-page-container">
      
      {/* Header Panel */}
      <div className="border border-white/10 bg-[#111113] p-6 rounded-sm relative text-left" id="decoder-header-hero">
        <div className="absolute top-0 left-0 w-24 h-[2px] bg-cyan-400"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
              <Unlock className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
              Surgical Decryption & Transparency Terminal
            </span>
            <h2 className="text-3xl font-black uppercase tracking-tight text-white font-display">
              Live JWT <span className="text-cyan-400 font-bold">Decoder</span> & Transparency Previewer
            </h2>
            <p className="text-xs text-gray-400 max-w-3xl leading-relaxed">
              Standard JSON Web Tokens are <strong>completely transparent</strong>. They are merely encoded using Base64URL to enable web-transmission, NOT encrypted. Any system or malicious third party that intercepts your token can view every client claim immediately without requiring any secret password. Test it below!
            </p>
          </div>

          <div className="border border-white/5 bg-black/40 p-4 rounded-sm min-w-[220px] shrink-0 font-mono text-[10px] space-y-1.5 text-gray-400">
            <div className="text-[9px] font-bold uppercase tracking-wider text-cyan-400 mb-1">
              ● STANDALONE CLIENT ANALYSIS
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>Decoder Engine:</span>
              <span className="text-white">Base64URL / atob</span>
            </div>
            <div className="flex justify-between">
              <span>Secrecy Level:</span>
              <span className="text-red-400 font-bold uppercase">Public (0%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selector Options for Sample Templates */}
      <div className="flex flex-wrap items-center gap-3 bg-white/[0.02] border border-white/5 p-4 rounded-sm" id="sample-selector-bar">
        <span className="text-[10px] font-mono uppercase text-gray-400 font-bold tracking-wider">
          Load Sample Educational Tokens:
        </span>
        <button
          onClick={() => setCustomTokenToDecode(SAMPLE_TOKENS.admin)}
          className={`px-3 py-1.5 text-xs font-mono font-bold transition-all rounded-none cursor-pointer border ${
            customTokenToDecode === SAMPLE_TOKENS.admin
              ? "bg-cyan-500/15 border-cyan-500 text-cyan-400"
              : "bg-black/60 border-white/10 text-gray-400 hover:text-white"
          }`}
        >
          🔑 Admin Identity Token
        </button>
        <button
          onClick={() => setCustomTokenToDecode(SAMPLE_TOKENS.guest)}
          className={`px-3 py-1.5 text-xs font-mono font-bold transition-all rounded-none cursor-pointer border ${
            customTokenToDecode === SAMPLE_TOKENS.guest
              ? "bg-cyan-500/15 border-cyan-500 text-cyan-400"
              : "bg-black/60 border-white/10 text-gray-400 hover:text-white"
          }`}
        >
          👤 Guest Profile Token
        </button>
        <button
          onClick={() => setCustomTokenToDecode(SAMPLE_TOKENS.expired)}
          className={`px-3 py-1.5 text-xs font-mono font-bold transition-all rounded-none cursor-pointer border ${
            customTokenToDecode === SAMPLE_TOKENS.expired
              ? "bg-cyan-500/15 border-cyan-500 text-cyan-400"
              : "bg-black/60 border-white/10 text-gray-400 hover:text-white"
          }`}
        >
          ⏰ Historic Expired Token
        </button>
        
        <button
          onClick={() => {
            setCustomTokenToDecode("");
            setDecodeError("");
            setDecodedData(null);
          }}
          className="ml-auto px-4 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white leading-none text-xs font-mono rounded-none cursor-pointer transition-colors"
        >
          Clear Fields
        </button>
      </div>

      {/* Decoder Workspace splits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch" id="decoder-split-workspace">
        
        {/* LEFT COLUMN: Token Inputs & Paste Field */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          <div className="bg-white/5 border border-white/10 p-6 relative rounded-sm flex-1 flex flex-col justify-between" id="decoder-input-container">
            <div className="absolute top-0 left-0 w-16 h-[2px] bg-cyan-400"></div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400 uppercase tracking-widest">
                <Search className="w-4 h-4" />
                <span>Pasted Stream Analyzer</span>
              </div>

              <h3 className="text-xl font-bold uppercase tracking-tight text-white font-display">
                Paste JWT Signature
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed mb-4">
                Pasting formats instantly as you type. If you generated a JWT token string inside <strong>The Sandbox Code Lab</strong> tab, copy and input it here to inspect standard segments.
              </p>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-gray-400">
                  Encoded Token String:
                </label>
                <textarea
                  className="w-full h-64 bg-black/50 border border-white/10 p-4 text-cyan-400 font-mono text-xs focus:outline-none focus:border-cyan-500 resize-none rounded-none leading-relaxed"
                  value={customTokenToDecode}
                  onChange={(e) => setCustomTokenToDecode(e.target.value)}
                  placeholder="Paste JWT here (e.g., eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c)"
                  spellCheck="false"
                  id="custom-jwt-textarea-main"
                />
              </div>

              {decodeError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2 font-mono">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{decodeError}</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/5 mt-4">
              <div className="text-[10px] font-mono text-gray-500 space-y-1">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                  <span><strong>Header Block:</strong> Tells verification algorithm type</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                  <span><strong>Payload claims:</strong> Public user authentication claims</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span><strong>Signature block:</strong> Hash verifying integrity proof</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: Deconstructed Display */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="bg-white/5 border border-white/10 p-6 rounded-sm flex-1 flex flex-col justify-between" id="decoder-output-container">
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  <span>Deconstructed Segment Preview</span>
                </span>
                {decodedData && (
                  <span className="text-[10px] font-mono bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 font-bold uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-emerald-400" /> Decoded OK
                  </span>
                )}
              </div>

              {decodedData ? (
                <div className="space-y-6">
                  
                  {/* Colorful Hoverable String Segment Indicator */}
                  <div className="bg-black/50 border border-white/10 p-4 font-mono text-xs break-all font-semibold leading-relaxed relative group rounded-sm select-all">
                    <div>
                      <span 
                        onMouseEnter={() => setHoveredPart("header")}
                        onMouseLeave={() => setHoveredPart(null)}
                        className={`text-red-400 transition-all duration-150 px-0.5 rounded ${hoveredPart === "header" ? "bg-red-400/30 font-bold" : "hover:bg-red-400/20"}`}
                      >
                        {decodedData.parts.header}
                      </span>
                      <span className="text-gray-400 select-none">.</span>
                      <span 
                        onMouseEnter={() => setHoveredPart("payload")}
                        onMouseLeave={() => setHoveredPart(null)}
                        className={`text-cyan-400 transition-all duration-150 px-0.5 rounded ${hoveredPart === "payload" ? "bg-cyan-400/30 font-bold" : "hover:bg-cyan-400/20"}`}
                      >
                        {decodedData.parts.payload}
                      </span>
                      <span className="text-gray-400 select-none">.</span>
                      <span 
                        onMouseEnter={() => setHoveredPart("signature")}
                        onMouseLeave={() => setHoveredPart(null)}
                        className={`text-emerald-400 transition-all duration-150 px-0.5 rounded ${hoveredPart === "signature" ? "bg-emerald-400/30 font-bold" : "hover:bg-emerald-400/20"}`}
                      >
                        {decodedData.parts.signature}
                      </span>
                    </div>
                  </div>

                  {/* Split parameters display */}
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    
                    {/* Header JSON Section */}
                    <div className={`bg-black/30 border p-4 rounded-sm transition-all duration-150 ${
                      hoveredPart === "header" ? "border-red-500 bg-red-500/[0.02]" : "border-white/5"
                    }`}>
                      <div className="text-[10px] font-mono text-red-400 uppercase tracking-widest font-black mb-2 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                        1. Header (Algorithm & Typ)
                      </div>
                      <pre className="text-red-300 text-[10px] font-mono bg-black p-3 overflow-x-auto rounded-sm leading-normal">
                        {JSON.stringify(decodedData.header, null, 2)}
                      </pre>
                    </div>

                    {/* Signature block preview */}
                    <div className={`bg-black/30 border p-4 rounded-sm transition-all duration-150 ${
                      hoveredPart === "signature" ? "border-emerald-500 bg-emerald-500/[0.02]" : "border-white/5"
                    }`}>
                      <div className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-black mb-2 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        3. Cryptographic Signature
                      </div>
                      <div className="bg-black text-emerald-300 text-[10px] font-mono p-3 rounded-sm break-all leading-normal">
                        {decodedData.signature || "Empty Signature"}
                      </div>
                      <span className="text-[8px] text-gray-500 mt-2 block italic leading-normal">
                        HMAC algorithm uses a proprietary secret password to verify that this base64 stream hasn't been altered.
                      </span>
                    </div>

                  </div>

                  {/* Claims visual tree header */}
                  <div className={`bg-black/30 border p-4 rounded-sm transition-all duration-150 ${
                    hoveredPart === "payload" ? "border-cyan-500 bg-cyan-500/[0.02]" : "border-white/5"
                  }`} id="decoder-interactive-claims">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-3">
                      <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-widest font-black flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                        2. Decoded Payload (Claims & Attributes)
                      </div>

                      <div className="flex items-center space-x-1.5" id="payload-control-group">
                        <button
                          onClick={handleCopyClaims}
                          className={`px-2 py-0.5 text-[9px] font-mono transition-all border inline-flex items-center gap-1 cursor-pointer rounded-none hover:opacity-95 ${
                            copiedClaims
                              ? "bg-emerald-500/15 border-emerald-500 text-emerald-400 font-bold"
                              : "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                          }`}
                          id="copy-payload-btn"
                          title="Copy decoded claims JSON block to clipboard"
                        >
                          <Copy className="w-2.5 h-2.5 text-cyan-400" />
                          <span>{copiedClaims ? "COPIED" : "COPY CLAIMS"}</span>
                        </button>

                        <div className="h-3.5 w-[1px] bg-white/10" />

                        <button
                          onClick={() => setPayloadFormat("tree")}
                          className={`px-2 py-0.5 text-[9px] font-mono transition-all border ${
                            payloadFormat === "tree"
                              ? "bg-cyan-500/10 border-cyan-500 text-cyan-400 font-bold"
                              : "bg-black/60 border-white/10 text-gray-500 hover:text-gray-350"
                          }`}
                        >
                          🌳 tree view
                        </button>
                        <button
                          onClick={() => setPayloadFormat("raw")}
                          className={`px-2 py-0.5 text-[9px] font-mono transition-all border ${
                            payloadFormat === "raw"
                              ? "bg-cyan-500/10 border-cyan-500 text-cyan-400 font-bold"
                              : "bg-black/60 border-white/10 text-gray-500 hover:text-gray-350"
                          }`}
                        >
                          📄 raw text
                        </button>
                      </div>
                    </div>

                    <div className="overflow-visible min-h-[140px]">
                      {payloadFormat === "tree" ? (
                        <JsonClaimsFormatter claims={decodedData.payload} />
                      ) : (
                        <pre className="text-cyan-300 text-[10px] font-mono bg-black p-3 overflow-x-auto rounded-sm leading-relaxed">
                          {JSON.stringify(decodedData.payload, null, 2)}
                        </pre>
                      )}
                    </div>
                  </div>

                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center text-gray-500 h-full">
                  <FileCode className="w-12 h-12 text-gray-700 mb-3 animate-pulse" />
                  <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">Ready for decoded token analysis</span>
                  <p className="text-[11px] text-gray-600 max-w-sm mt-1.5 leading-relaxed">
                    Paste a NodeJS-signed JWT segment stream on the left panel, or click any sample template configurations to deconstruct claims visually.
                  </p>
                </div>
              )}
            </div>

            {/* Critical educational analysis card */}
            <AnimatePresence>
              {decodedData && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-6 p-4 border border-cyan-500/10 bg-cyan-500/[0.01] text-[11px] text-gray-400 rounded-sm flex items-start gap-3 leading-relaxed"
                >
                  <Unlock className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div className="text-left space-y-1">
                    <strong className="text-cyan-300 font-bold uppercase tracking-wider block text-[10px]">
                      🛡️ CRITICAL SECURITY COMPREHENSION
                    </strong>
                    <p>
                      This decode workflow is executed <strong>purely locally</strong> using Base64URL translation keys in JavaScript memory. Notice how we didn't require the signing key at all! This demonstrates the architectural design of JSON Web Tokens: they assert absolute <strong>tamperproof integrity</strong> via signatures, but offer <strong>absolutely zero privacy or secret encryption</strong>. Any hacker or router proxy can read your claims immediately. Never put passwords or private information inside payloads!
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>

      </div>

    </div>
  );
}
