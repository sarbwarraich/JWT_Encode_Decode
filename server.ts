import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import jwt from "jsonwebtoken";

const ACCESS_SECRET = "core_access_secret_99818";
const REFRESH_SECRET = "core_refresh_secret_99818";

// Simulated server database for active refresh tokens to support blacklisting/revocation
let activeRefreshTokens: string[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON payloads safely
  app.use(express.json());

  // API Route: Sign a brand new JWT token
  app.post("/api/jwt/sign", (req, res) => {
    try {
      const { payload, secret, expiresIn } = req.body;
      
      if (!secret) {
        return res.status(400).json({ error: "Secret key is required to sign a JWT." });
      }

      // Default safe checks on payload
      let parsedPayload: Record<string, any> = {};
      if (typeof payload === "string") {
        parsedPayload = JSON.parse(payload);
      } else {
        parsedPayload = payload || {};
      }

      const options: jwt.SignOptions = {};
      if (expiresIn && expiresIn !== "none") {
        options.expiresIn = expiresIn;
      }

      // Generate the token using the actual jsonwebtoken library on NodeJS
      const token = jwt.sign(parsedPayload, secret, options);

      // Break token up into its 3 visual parts
      const parts = token.split(".");
      
      res.json({
        success: true,
        token,
        parts: {
          header: parts[0] || "",
          payload: parts[1] || "",
          signature: parts[2] || ""
        },
        decodedHeader: jwt.decode(token, { complete: true })?.header || {}
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message || "Failed to sign token." });
    }
  });

  // API Route: Verify a JWT using a secret key
  app.post("/api/jwt/verify", (req, res) => {
    try {
      const { token, secret } = req.body;

      if (!token) {
        return res.status(400).json({ error: "Token is required for verification." });
      }
      if (!secret) {
        return res.status(400).json({ error: "Secret key is required to verify the signature." });
      }

      // Verify the token using NodeJS jsonwebtoken
      const decoded = jwt.verify(token, secret);

      res.json({
        success: true,
        valid: true,
        decoded
      });
    } catch (err: any) {
      res.json({
        success: false,
        valid: false,
        error: err.message || "Invalid or expired token."
      });
    }
  });

  // API Route: Decode and explain any JWT token (even if unsigned/invalid secret)
  app.post("/api/jwt/explain", (req, res) => {
    try {
      const { token } = req.body;
      if (!token) {
        return res.status(400).json({ error: "Token is required." });
      }

      const parts = token.split(".");
      if (parts.length !== 3) {
        return res.status(400).json({ error: "JWT must have exactly 3 parts separated by dots." });
      }

      const decoded = jwt.decode(token, { complete: true });
      if (!decoded) {
        return res.status(400).json({ error: "Could not decode JWT payload. Invalid format." });
      }

      res.json({
        success: true,
        parts: {
          header: parts[0],
          payload: parts[1],
          signature: parts[2]
        },
        decoded: {
          header: decoded.header,
          payload: decoded.payload
        }
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message || "Failed to parse JWT." });
    }
  });

  // ============================================
  // CHAPTER 2: REFRESH TOKEN SIMULATION ENDPOINTS
  // ============================================

  // Endpoint 1: Login / Generate Token Pair
  app.post("/api/auth/token-pair", (req, res) => {
    try {
      const { username, role, accessExpiry } = req.body;
      
      const userPayload = { 
        name: username || "Guest Wizard", 
        role: role || "explorer",
        type: "access"
      };

      // 1. Sign Access Token with a very short life (e.g. 15s or customizable)
      const accessToken = jwt.sign(
        userPayload, 
        ACCESS_SECRET, 
        { expiresIn: accessExpiry || "15s" }
      );

      // 2. Sign Refresh Token with longer life
      const refreshPayload = {
        name: username || "Guest Wizard",
        type: "refresh"
      };
      const refreshToken = jwt.sign(
        refreshPayload, 
        REFRESH_SECRET, 
        { expiresIn: "7d" }
      );

      // 3. Save to our database in memory to handle revocation list
      activeRefreshTokens.push(refreshToken);

      res.json({
        success: true,
        accessToken,
        refreshToken,
        accessExpiresAt: Date.now() + (parseInt(accessExpiry || "15") * 1000),
        activeRefreshTokensCount: activeRefreshTokens.length
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message || "Login failed." });
    }
  });

  // Endpoint 2: Refresh access token using refresh token
  app.post("/api/auth/refresh", (req, res) => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(401).json({ success: false, error: "Refresh token is missing." });
      }

      // Check if refresh token is in our database list (has it been revoked?)
      if (!activeRefreshTokens.includes(refreshToken)) {
        return res.status(403).json({ 
          success: false, 
          error: "Token has been blacklisted or revoked! Please log in again." 
        });
      }

      // Verify the cryptographic signature of the refresh token
      const decoded: any = jwt.verify(refreshToken, REFRESH_SECRET);

      // Generate a brand new Access Token for the client!
      const userPayload = { 
        name: decoded.name, 
        role: "explorer",
        type: "access"
      };
      
      const newAccessToken = jwt.sign(
        userPayload, 
        ACCESS_SECRET, 
        { expiresIn: "15s" }
      );

      res.json({
        success: true,
        accessToken: newAccessToken,
        accessExpiresAt: Date.now() + 15000
      });
    } catch (err: any) {
      res.status(403).json({ 
        success: false, 
        error: "Cryptographic check failed on Refresh Token. It may contain a tampered signature or has expired." 
      });
    }
  });

  // Endpoint 3: Revoke Refresh Token (Sign out)
  app.post("/api/auth/revoke", (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: "Refresh token is required to revoke." });
    }

    const index = activeRefreshTokens.indexOf(refreshToken);
    if (index > -1) {
      activeRefreshTokens.splice(index, 1);
      res.json({ success: true, message: "Refresh token revoked from DB list successfully." });
    } else {
      res.json({ success: false, message: "Token not found in active database list." });
    }
  });

  // Endpoint 4: Try requesting highly secure data using Access Token
  app.post("/api/auth/protected-resource", (req, res) => {
    try {
      const { accessToken } = req.body;

      if (!accessToken) {
        return res.status(401).json({ success: false, error: "Missing Bearer access token." });
      }

      // Verify the cryptographic signature on access token
      const decoded = jwt.verify(accessToken, ACCESS_SECRET);

      res.json({
        success: true,
        claims: decoded,
        secureData: {
          systemHealth: "Optimal (Green)",
          confidentialKey: "NODEJS_JWT_CHAMPION_2026",
          financialOracle: "Stateless scalability achieved with 0 DB requests."
        }
      });
    } catch (err: any) {
      if (err.name === "TokenExpiredError") {
        return res.status(401).json({ 
          success: false,
          expired: true,
          error: "Your access token has expired (TokenExpiredError). Time is up! You need to hit the refresh endpoint." 
        });
      }
      res.status(403).json({ 
        success: false, 
        error: "Invalid access token structure or bad signature check." 
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
