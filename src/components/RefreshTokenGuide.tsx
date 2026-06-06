import React, { useState, useEffect, useRef } from "react";
import { Key, Shield, ShieldAlert, CheckCircle2, AlertCircle, RefreshCw, Server, Play, Zap, Database, Lock, Power, Info, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ConsoleLog {
  timestamp: string;
  type: "info" | "success" | "error" | "network-req" | "network-res";
  message: string;
}

export default function RefreshTokenGuide() {
  // Simulator states
  const [username, setUsername] = useState("Sarb Warraich");
  const [role, setRole] = useState("Wizard Admin");
  const [accessExpirySeconds, setAccessExpirySeconds] = useState(15);
  
  const [accessToken, setAccessToken] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [tokenCreationTime, setTokenCreationTime] = useState<number | null>(null);
  const [tokenExpiryTime, setTokenExpiryTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  
  const [secureData, setSecureData] = useState<any>(null);
  const [logs, setLogs] = useState<ConsoleLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);
  const [isAccessingResource, setIsAccessingResource] = useState(false);

  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Helper to add logs to terminal
  const addLog = (type: ConsoleLog["type"], message: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { timestamp: time, type, message }]);
  };

  // Handle countdown calculation
  useEffect(() => {
    if (tokenExpiryTime) {
      // Clear old interval
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

      countdownIntervalRef.current = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((tokenExpiryTime - Date.now()) / 1000));
        setTimeLeft(remaining);
        
        if (remaining === 0) {
          if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
          addLog("error", "⚠️ [CLIENT EVENT] Access token has hit 0s and is now locally EXPIRED!");
        }
      }, 1000);
    }

    return () => {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [tokenExpiryTime]);

  const handleLogin = async () => {
    setLoading(true);
    setSecureData(null);
    setLogs([]); // Reset log console
    
    addLog("network-req", `POST /api/auth/token-pair | Payload: { username: "${username}", role: "${role}", accessExpiry: "${accessExpirySeconds}s" }`);
    
    try {
      const response = await fetch("/api/auth/token-pair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          role,
          accessExpiry: `${accessExpirySeconds}s`
        })
      });
      const data = await response.json();
      
      if (data.success) {
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        setTokenCreationTime(Date.now());
        setTokenExpiryTime(data.accessExpiresAt);
        setTimeLeft(accessExpirySeconds);
        
        addLog("network-res", `200 OK | Received Access Token (15s life) & Refresh Token (7 days life)`);
        addLog("success", `🔑 Session Active. Access token signed securely with password. Refresh Token stored in memory DB!`);
      } else {
        addLog("error", `Server login error: ${data.error}`);
      }
    } catch (e) {
      addLog("error", "Failed to connect to authentication backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleAccessProtected = async () => {
    if (!accessToken) {
      addLog("error", "🔒 Client blocked: No active Access Token exists in browser memory.");
      return;
    }

    setIsAccessingResource(true);
    setSecureData(null);
    
    const tokenPreview = accessToken.substring(0, 15) + "..." + accessToken.slice(-15);
    addLog("network-req", `POST /api/auth/protected-resource | Header [Authorization: Bearer ${tokenPreview}]`);

    try {
      const response = await fetch("/api/auth/protected-resource", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken })
      });
      const data = await response.json();

      if (response.status === 200 && data.success) {
        setSecureData(data.secureData);
        addLog("network-res", `200 OK | Cryptographic verification succeeded on server. Sensitive vaults unlocked!`);
        addLog("success", `🎉 Decoded claims: ${JSON.stringify(data.claims)}`);
      } else if (response.status === 401) {
        addLog("network-res", `401 Unauthorized | Server rejected expired signature (TokenExpiredError).`);
        addLog("error", `🛑 ACCESS DENIED: Your Token is invalid. You must refresh it using your longer-last Refresh Token!`);
      } else {
        addLog("network-res", `${response.status} Forbidden | ${data.error || "Signature validation failed."}`);
      }
    } catch (e) {
      addLog("error", "Error requesting protected resource.");
    } finally {
      setIsAccessingResource(false);
    }
  };

  const handleRefreshTokens = async () => {
    if (!refreshToken) {
      addLog("error", "🔒 Client error: No Refresh Token found in browser storage!");
      return;
    }

    setIsRefreshing(true);
    const refreshPreview = refreshToken.substring(0, 15) + "..." + refreshToken.slice(-15);
    
    addLog("network-req", `POST /api/auth/refresh | Payload: { refreshToken: "${refreshPreview}" }`);

    try {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken })
      });
      const data = await response.json();

      if (response.status === 200 && data.success) {
        setAccessToken(data.accessToken);
        setTokenExpiryTime(data.accessExpiresAt);
        setTimeLeft(15); // Server returned standard 15s token
        
        addLog("network-res", `200 OK | Server successfully verified Refresh Token signature & whitelist status.`);
        addLog("success", `⚡ Silent Renewal Successful! Received brand new Access Token. Countdown reset to 15 seconds!`);
      } else {
        addLog("network-res", `${response.status} Forbidden | Res: ${data.error}`);
        addLog("error", `🛑 Silent Refresh Rejected! The server checks failed. User must perform full Username/Password login again.`);
      }
    } catch (e) {
      addLog("error", "Failed to connect to rotation endpoint.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleRevoke = async () => {
    if (!refreshToken) return;
    setIsRevoking(true);
    
    const refreshPreview = refreshToken.substring(0, 15) + "..." + refreshToken.slice(-15);
    addLog("network-req", `POST /api/auth/revoke | Request to blacklist Refresh Token from the server storage list.`);

    try {
      const response = await fetch("/api/auth/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken })
      });
      const data = await response.json();

      if (data.success) {
        addLog("network-res", `200 OK | Refresh Token successfully popped from Server DB dynamic Whitelist.`);
        addLog("success", `🚫 Success: Logout simulation completed. The server will now reject any future renewal using this token!`);
      } else {
        addLog("error", `Revocation error: ${data.message}`);
      }
    } catch (e) {
      addLog("error", "Failed executing revocation request.");
    } finally {
      setIsRevoking(false);
    }
  };

  const forceExpire = () => {
    if (!accessToken) return;
    setTokenExpiryTime(Date.now()); // Expire immediately in countdown math
    setTimeLeft(0);
    addLog("info", "⚡ Manually fast-forwarded time. Access Token is now expired!");
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8" id="refresh-token-page">
      
      {/* Visual Header introduction Banner */}
      <div className="bg-[#121214] border border-white/5 p-6 mb-4 relative rounded-sm">
        <div className="absolute top-0 right-0 w-32 h-[1px] bg-emerald-500"></div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-left">
            <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>Chapter 02 / Advanced Authorization Rules</span>
            </div>
            <h3 className="text-xl font-bold uppercase tracking-tight text-white font-display">
              Token Rotation & Expiry Simulation
            </h3>
            <p className="text-xs text-gray-400 max-w-xl leading-relaxed">
              Why do real apps use TWO tokens instead of just one? Learn how to renew short-lived access credentials using secure, state-managed Refresh Tokens in Express.
            </p>
          </div>

          <div className="flex items-center space-x-1.5 bg-emerald-500/10 border border-emerald-500/15 px-3 py-1.5 text-[11px] font-mono text-emerald-400 shrink-0 uppercase rounded-sm">
            <Server className="w-4 h-4" />
            <span>Stateful Whitelists Supported</span>
          </div>
        </div>
      </div>

      {/* Main interactive grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Interactive panel (col-span-6) */}
        <div className="lg:col-span-6 flex flex-col space-y-6 justify-between">
          
          {/* Step 1: Simulated User Log In */}
          <div className="bg-white/5 border border-white/10 p-6 rounded-sm relative text-left">
            <div className="absolute top-0 left-0 w-12 h-[2px] bg-emerald-500"></div>
            
            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">
              Step 1: Credential Handshake
            </span>
            <h3 className="text-lg font-bold font-display uppercase mt-1 mb-4">
              Acknowledge Credentials
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase font-black text-gray-400">Claims Name</label>
                <input
                  type="text"
                  className="w-full bg-black/40 border border-white/10 px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 rounded-none"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  id="refresh-name-input"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase font-black text-gray-400">Claims Role</label>
                <input
                  type="text"
                  className="w-full bg-black/40 border border-white/10 px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 rounded-none"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  id="refresh-role-input"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="text-xs text-gray-400 leading-snug max-w-xs">
                To keep this simulation super responsive, the Access Token expiration has been preset to <strong className="text-white font-mono">{accessExpirySeconds} seconds</strong>!
              </div>

              <button
                onClick={handleLogin}
                disabled={loading}
                className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black uppercase font-display tracking-widest transition-all rounded-none shrink-0 cursor-pointer"
                id="refresh-login-btn"
              >
                {loading ? "Authenticating..." : "Perform Login Handshake"}
              </button>
            </div>
          </div>

          {/* Step 2: Browsers storage layout */}
          <div className="bg-white/5 border border-white/10 p-6 rounded-sm relative text-left flex-1 flex flex-col justify-between">
            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold block mb-4">
              Step 2: Micro Token Inspector
            </span>

            {accessToken ? (
              <div className="space-y-5">
                {/* Access Token Box */}
                <div className="bg-black/30 border border-cyan-500/20 p-4 rounded-sm relative">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase font-black tracking-wider flex items-center gap-1">
                      <Lock className="w-3 h-3 text-cyan-400" />
                      1. ACCESS TOKEN (Local Memory)
                    </span>
                    <span className="text-[10px] font-mono bg-cyan-950/20 text-cyan-400 px-1.5 border border-cyan-500/10 uppercase">
                      Short Expriy ({accessExpirySeconds}s)
                    </span>
                  </div>
                  
                  <div className="font-mono text-[10px] text-gray-300 break-all bg-black/40 p-2 select-all rounded-sm leading-relaxed mb-3">
                    {accessToken}
                  </div>

                  {/* Real-time countdown clock */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-white/5 h-2 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full ${timeLeft > 5 ? "bg-cyan-500" : timeLeft > 0 ? "bg-amber-500 animate-pulse" : "bg-red-500"}`}
                        initial={{ width: "100%" }}
                        animate={{ width: `${(timeLeft / accessExpirySeconds) * 100}%` }}
                        transition={{ duration: 1, ease: "linear" }}
                      />
                    </div>
                    <div className="shrink-0 font-mono text-xs font-black flex items-center gap-1.5">
                      <span className="text-gray-400">EXPIRING IN:</span>
                      <span className={`px-2 py-0.5 font-bold ${timeLeft > 5 ? "text-cyan-400" : timeLeft > 0 ? "text-amber-500 animate-pulse" : "text-red-400"}`}>
                        {timeLeft}s
                      </span>
                    </div>
                  </div>

                  {/* Force expiry shortcut */}
                  {timeLeft > 0 && (
                    <button
                      onClick={forceExpire}
                      className="absolute top-2.5 right-2 bg-amber-500 text-black px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase hover:bg-amber-400 cursor-pointer"
                    >
                      Skip Time ⏰
                    </button>
                  )}
                </div>

                {/* Refresh Token Box */}
                <div className="bg-black/30 border border-emerald-500/20 p-4 rounded-sm">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] font-mono text-emerald-400 uppercase font-black tracking-wider flex items-center gap-1">
                      <Database className="w-3 h-3 text-emerald-400" />
                      2. REFRESH TOKEN (HttpOnly Cookie)
                    </span>
                    <span className="text-[10px] font-mono bg-emerald-950/20 text-emerald-400 px-1.5 border border-emerald-500/10 uppercase">
                      Long Expiry (7 Days)
                    </span>
                  </div>

                  <div className="font-mono text-[10px] text-gray-300 break-all bg-black/40 p-2 select-all rounded-sm leading-relaxed mb-2">
                    {refreshToken}
                  </div>

                  <div className="text-[10px] text-gray-500 italic">
                    Signed and stored inside an encrypted browser vault. If we want users to stay logged in without sending their passwords again, we send this instead!
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-8 bg-black/20 border border-white/5 rounded-sm min-h-[200px]">
                <Power className="w-10 h-10 text-gray-600 mb-2 animate-pulse" />
                <span className="text-xs text-gray-500 uppercase font-mono">No active token structures detected</span>
                <span className="text-[10px] text-gray-600 text-center mt-1">Please trigger the login handshake block on top to launch simulation!</span>
              </div>
            )}
          </div>

          {/* Step 3: Protected actions */}
          <div className="bg-white/5 border border-white/10 p-6 rounded-sm relative text-left">
            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold block mb-4">
              Step 3: Trigger Secured API Calls
            </span>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                onClick={handleAccessProtected}
                disabled={!accessToken || isAccessingResource}
                className="px-3 py-3 border border-white/15 hover:border-cyan-500 bg-black/45 hover:bg-cyan-500/10 text-cyan-400 font-bold uppercase font-display tracking-widest text-[10px] transition-colors rounded-none disabled:opacity-30 disabled:border-white/10 disabled:text-gray-600 cursor-pointer text-center"
                id="access-protected-btn"
              >
                1. Access Vault Data
              </button>

              <button
                onClick={handleRefreshTokens}
                disabled={!refreshToken || isRefreshing}
                className="px-3 py-3 border border-white/15 hover:border-emerald-500 bg-black/45 hover:bg-emerald-500/10 text-emerald-400 font-bold uppercase font-display tracking-widest text-[10px] transition-colors rounded-none disabled:opacity-30 disabled:border-white/10 disabled:text-gray-600 cursor-pointer text-center"
                id="trigger-refresh-btn"
              >
                2. Silently Refresh Token
              </button>

              <button
                onClick={handleRevoke}
                disabled={!refreshToken || isRevoking}
                className="px-3 py-3 border border-white/15 hover:border-red-500 bg-black/45 hover:bg-red-500/10 text-red-400 font-bold uppercase font-display tracking-widest text-[10px] transition-colors rounded-none disabled:opacity-30 disabled:border-white/10 disabled:text-gray-600 cursor-pointer text-center"
                id="revoke-token-btn"
              >
                3. Revoke/Sign Out
              </button>
            </div>

            {/* Simulated Server Security Response Panel */}
            <AnimatePresence>
              {secureData && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-4 p-4 border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 rounded-sm"
                >
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>200 OK — Secured Database Unlocked</span>
                  </div>
                  <pre className="font-mono text-[10px] text-emerald-300 leading-relaxed bg-black/30 p-2.5 overflow-x-auto">
                    {JSON.stringify(secureData, null, 2)}
                  </pre>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Right Active Terminal Console for output logging (col-span-6) */}
        <div className="lg:col-span-6 bg-[#0E0F11] border border-white/10 rounded-sm flex flex-col justify-between overflow-hidden" id="refresh-terminal">
          {/* Output Header */}
          <div className="flex justify-between items-center px-6 py-4 bg-black/60 border-b border-white/10">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/70"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70"></span>
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest pl-2 font-bold">
                Live NodeJS Server Event Stream Console
              </span>
            </div>
            <button
              onClick={() => {
                setLogs([]);
                addLog("info", "Console output flushed.");
              }}
              className="text-[9px] font-mono font-bold text-gray-500 hover:text-white uppercase tracking-wider cursor-pointer"
            >
              Flush Logs [C]
            </button>
          </div>

          {/* Out stream */}
          <div className="p-6 bg-black/60 flex-1 font-mono text-xs overflow-y-auto leading-relaxed min-h-[350px] max-h-[500px] flex flex-col space-y-3">
            {logs.length === 0 ? (
              <div className="text-gray-600 italic text-center my-auto">
                No server trace yet. Click "Perform Login Handshake" on left to start streaming real HTTP activities!
              </div>
            ) : (
              logs.map((log, index) => {
                let textStyle = "text-gray-400";
                
                if (log.type === "success") textStyle = "text-emerald-400 font-medium";
                if (log.type === "error") textStyle = "text-red-400 font-bold";
                if (log.type === "network-req") textStyle = "text-cyan-400 font-semibold";
                if (log.type === "network-res") textStyle = "text-purple-400";

                return (
                  <div key={index} className="border-b border-white/5 pb-1 flex items-start gap-2.5 text-left text-[11px]">
                    <span className="text-[10px] font-mono text-gray-600 shrink-0">{log.timestamp}</span>
                    <span className={`font-mono break-all ${textStyle}`}>
                      {log.type === "network-req" && "⚡ -> "}
                      {log.type === "network-res" && "🛡️ <- "}
                      {log.message}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          <div className="px-6 py-3.5 bg-black border-t border-white/10 flex items-center justify-between text-xs text-gray-500 font-mono">
            <span>Server Response Simulator API</span>
            <span className="text-emerald-500 font-bold animate-pulse">● Connected</span>
          </div>
        </div>

      </div>

      {/* Chapter 2 Theory and Explainer */}
      <div className="bg-white/5 border border-white/10 p-8 rounded-sm relative text-left" id="refresh-faq-section">
        <div className="absolute top-0 right-10 w-24 h-[2px] bg-cyan-500"></div>
        <div className="flex gap-2 items-center mb-6">
          <HelpCircle className="w-5 h-5 text-cyan-400" />
          <h3 className="text-xl font-bold uppercase tracking-tight text-white font-display">
            Under the Hood: Access vs Refresh Tokens
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs leading-relaxed text-gray-400 font-sans">
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-display flex items-center gap-1">
                <Info className="w-4 h-4 text-cyan-400" />
                The Security Vulnerability
              </h4>
              <p className="mt-2 pl-5">
                Access tokens are transmitted in every HTTP request header. Because they are on the wire constantly, they have high exposure to theft. If you gave an access token a 1-year lifetime, any hacker stealing it would control the account for a year. <strong>By making them expire in 15 minutes, standard theft carries minimal long-term danger.</strong>
              </p>
            </div>
            
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-display flex items-center gap-1">
                <Info className="w-4 h-4 text-cyan-400" />
                The Silent Renewer
              </h4>
              <p className="mt-2 pl-5">
                We can't ask the user to type password every 15 minutes. Thus, we sign a second token: the <strong>Refresh Token (7-day life)</strong>. In production:
              </p>
              <ul className="list-decimal pl-10 mt-2 space-y-1">
                <li>The browser notices the Access Token exploded.</li>
                <li>In the background, JavaScript sends the Refresh Token to our server endpoint.</li>
                <li>The server signs a brand new Access Token.</li>
                <li>The page updates smoothly, and the user experiences NO interruption!</li>
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-display flex items-center gap-1">
                <Info className="w-4 h-4 text-cyan-400" />
                Stateful Revocation Lists (The Database Guard)
              </h4>
              <p className="mt-2 pl-5">
                While standard JWTs require ZERO database checks (Stateless), a master Refresh Token setup can be stateful. By storing valid Refresh Tokens in our Redis database list (dynamic whitelist), we can sofort block security threats:
              </p>
              <ul className="list-disc pl-10 mt-2 space-y-1">
                <li>When a user hits "Sign Out" or is compromised, we delete their Refresh Token from our whitelist on server.</li>
                <li>Even if the user has that token, future refresh requests fail verification!</li>
              </ul>
            </div>

            <div className="p-4 bg-cyan-500/5 border border-cyan-500/10 rounded-sm">
              <h5 className="font-bold text-white uppercase mb-1">Standard Production Secrets:</h5>
              <div className="font-mono text-[10px] text-cyan-400 space-y-1 leading-normal">
                <div>✓ Access Token Header: <code className="bg-black/40 px-1 font-bold">Authorization: Bearer &lt;token&gt;</code></div>
                <div>✓ Refresh Token Storage: <code className="bg-black/40 px-1 font-bold">HttpOnly, Secure, SameSite=Strict Cookies</code></div>
                <div>✓ Expiry Practice: Access Token = <code className="text-white">15m</code> | Refresh Token = <code className="text-white">7d</code></div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
