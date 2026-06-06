export interface InterviewQuestion {
  id: number;
  question: string;
  answer: string;
  difficulty: "Easy" | "Medium" | "Hard";
  category: "Fundamentals" | "Security" | "Architecture" | "Implementation";
}

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 1,
    category: "Fundamentals",
    difficulty: "Easy",
    question: "What is the difference between Session-based auth and Token-based (JWT) auth?",
    answer: "Session-based auth is stateful: the server stores a session ID in its memory or database and hands a matching cookie to the client. On every request, the server must look up that ID. Token-based auth is stateless: all user claims are stored directly in the JWT payload and signed. The server only validates the cryptographic signature, requiring zero memory or database lookups for standard requests."
  },
  {
    id: 2,
    category: "Fundamentals",
    difficulty: "Easy",
    question: "What are the three parts of a JSON Web Token?",
    answer: "A JWT consists of three parts separated by periods (.): 1. Header (specifies token type and signature algorithm like HS256), 2. Payload (contains the claims about the user, roles, and metadata), 3. Signature (calculated by taking the encoded header & payload, combining them with a secret key, and hashing them using the specified algorithm)."
  },
  {
    id: 3,
    category: "Fundamentals",
    difficulty: "Easy",
    question: "Is standard JWT payload data encrypted? Can anyone read it?",
    answer: "No, standard JWTs are merely signed to prevent tampering, not encrypted. The Header and Payload are encoded in Base64URL, which can be easily decoded by anyone in a split second. Sensitive information like raw passwords, Social Security Numbers, or credit cards must never be stored inside a standard JWT payload."
  },
  {
    id: 4,
    category: "Fundamentals",
    difficulty: "Easy",
    question: "Why does JWT use Base64URL encoding instead of standard Base64?",
    answer: "Classic Base64 includes characters like '+', '/' and '=', which have special meanings in URL queries, HTTP headers, and filenames. Base64URL changes '+' to '-' and '/' to '_', and omits '=', making the resulting token strictly URL-safe and compatible across all web communication channels."
  },
  {
    id: 5,
    category: "Fundamentals",
    difficulty: "Easy",
    question: "What are registered claims in a JWT, and what are some common examples?",
    answer: "Registered claims are predefined, recommended keys specified in RFC 7519 to ensure interoperability. Common examples include: 'iss' (issuer), 'sub' (subject/user ID), 'aud' (audience), 'exp' (expiration time), 'nbf' (not before), 'iat' (issued at), and 'jti' (JWT ID)."
  },
  {
    id: 6,
    category: "Fundamentals",
    difficulty: "Medium",
    question: "What is the difference between JWS and JWE?",
    answer: "JWS (JSON Web Signature) has a signed payload that is visible to everyone but shielded against tampering (the standard JWT). JWE (JSON Web Encryption) actually encrypts the payload, rendering it unreadable to those without the proper decryption key, offering both integrity and data confidentiality."
  },
  {
    id: 7,
    category: "Fundamentals",
    difficulty: "Medium",
    question: "What is the 'iss' (Issuer) claim, and why is it useful?",
    answer: "The 'iss' claim identifies who generated and issued the JWT. In multi-tenant environments or systems integrating multiple authentication authorities, verifying 'iss' guarantees you are accepting tokens minted by a trusted domain rather than a cloned server."
  },
  {
    id: 8,
    category: "Fundamentals",
    difficulty: "Easy",
    question: "What is the function of the 'sub' (Subject) claim?",
    answer: "The 'sub' claim represents the subject of the token, usually a unique, non-changing user ID or login identifier. Application controllers use this subject value to load user privileges and associate records in the databases."
  },
  {
    id: 9,
    category: "Fundamentals",
    difficulty: "Medium",
    question: "What is the 'aud' (Audience) claim, and what happens if you skip verifying it?",
    answer: "The 'aud' claim identifies the specific receivers or API domains that are authorized to accept the token. Skipping the audience check means a token minted for a low-security client site could be maliciously replay-submitted to a high-security backend resource pool on another domain."
  },
  {
    id: 10,
    category: "Fundamentals",
    difficulty: "Easy",
    question: "Explain ‘iat’, ‘nbf’, and ‘exp’ claims and how they work together.",
    answer: "’iat’ is Issued At (creation timestamp). ’nbf’ is Not Before (the token is invalid before this exact block of time). ’exp’ is Expiration Time (the token is invalid after this timestamp). Together they establish the precise temporal boundary of a token's validity."
  },
  {
    id: 11,
    category: "Fundamentals",
    difficulty: "Medium",
    question: "What is the 'jti' claim, and how is it used to prevent replay attacks?",
    answer: "’jti’ stands for JWT ID, providing a unique identifier for that specific token. Servers can track a catalog of used 'jti' identifiers within their active validity window. If an identical token containing a previously logged 'jti' is received, the server blocks it immediately as a replay exploit."
  },
  {
    id: 12,
    category: "Security",
    difficulty: "Easy",
    question: "What happens to a JWT's signature when an attacker modifies a payload claim?",
    answer: "The signature was calculated using the original payload hash combined with a secret server key. Because hashing is a one-way mathematical function, modifying even a single character of the payload causes the calculated signature on the backend to mismatch, forcing instant rejection."
  },
  {
    id: 13,
    category: "Security",
    difficulty: "Medium",
    question: "What is the differences between HS256 and RS256 algorithms in JWT signing?",
    answer: "HS256 (HMAC with SHA-256) is symmetric: the same secret key is used both for signing and verifying the token. RS256 (RSA with SHA-256) is asymmetric: it requires a private key to sign (kept secret by the Auth Server) and a public key to verify (freely shared with any API gateways or client microservices)."
  },
  {
    id: 14,
    category: "Security",
    difficulty: "Medium",
    question: "Why is asymmetric RS256 preferred over HS256 in standard microservice architectures?",
    answer: "In HS256, every single microservice must know the shared secret to verify signatures. If one microservice is compromised, hackers steal the secret and forge infinite tokens for other systems. With RS256, microservices only get the raw public key—they can verify tokens, but can never forge them if compromised."
  },
  {
    id: 15,
    category: "Security",
    difficulty: "Medium",
    question: "Explain the classic 'alg: none' vulnerability and how to defend against it.",
    answer: "Early JWT libraries validated signatures based on the algorithm specified in the user's token header. An attacker could change the header to 'alg: none' and remove the signature completely. Modern defense involves using libraries that ignore the token's header suggestions and enforce code-defined algorithm rules."
  },
  {
    id: 16,
    category: "Security",
    difficulty: "Medium",
    question: "Why are offline brute-force key-recovery attacks possible against JWT?",
    answer: "Since JWTs are fully self-contained strings read directly by clients, an attacker can capture a token and attempt to guess the server’s secret key entirely offline. They can test billions of hash combinations a second on custom GPUs without querying the server. Therefore, symmetric secrets must be long, highly random, and complex."
  },
  {
    id: 17,
    category: "Security",
    difficulty: "Medium",
    question: "How does storing JWTs in localStorage make them vulnerable to Cross-Site Scripting (XSS)?",
    answer: "Any script running inside your webpage (including third-party scripts, injected analytics, or compromised dependencies) has full access to the browser's 'localStorage' object. If XSS occurs, an attacker can execute javascript like 'localStorage.getItem(\"token\")' to steal credentials instantly."
  },
  {
    id: 18,
    category: "Security",
    difficulty: "Medium",
    question: "If storing a JWT in a cookie prevents XSS, how does it introduce vulnerability to CSRF?",
    answer: "When a JWT is stored in standard cookies, browsers automatically append that cookie to any request sent to the destination domain—even if initiated of a malicious external page. If a user clicks a malicious link, their authenticated credentials are automatically sent with the unauthorized request."
  },
  {
    id: 19,
    category: "Security",
    difficulty: "Medium",
    question: "How do ‘HttpOnly’ and ‘SameSite=Strict’ cookie flags alleviate XSS and CSRF risks?",
    answer: "’HttpOnly’ instructs the browser to forbid client-side scripts from reading the cookie, completely neutralizing XSS token theft. ‘SameSite=Strict’ (or Lax) prevents the browser from attaching the cookie to cross-site web links and cross-origin forms, crushing standard CSRF vectors."
  },
  {
    id: 20,
    category: "Security",
    difficulty: "Easy",
    question: "What is an Access Token, and what is its standard recommended lifetime?",
    answer: "An Access Token is the credential submitted on APIs to bypass login guards. Since it is stateless and hard to revoke, it must utilize a short life span (usually 10 to 15 minutes) to minimize exposure windows if stolen."
  },
  {
    id: 21,
    category: "Security",
    difficulty: "Easy",
    question: "What is a Refresh Token, and how does its lifecycle vary from an Access Token?",
    answer: "A Refresh Token is a long-lived credential (days or weeks) used solely to request fresh newborn Access Tokens once the old ones expire. It is handled with strict storage layers and is usually blacklisted/rotated on use to secure sessions."
  },
  {
    id: 22,
    category: "Architecture",
    difficulty: "Medium",
    question: "How does 'Refresh Token Rotation' secure a user's remote session?",
    answer: "In token rotation, the server invalidates the old Refresh Token and issues a matching child Refresh Token pair on every rotation request. If the server detects a request using a previously invalidated parent Refresh Token, it assumes theft occurred, instantly blocking all active descendant tokens."
  },
  {
    id: 23,
    category: "Architecture",
    difficulty: "Hard",
    question: "What is the Stateless Revocation Paradox, and how is it solved? ",
    answer: "Since JWT verification is offline and stateless, the server does not check a database and cannot realize a token was revoked before exp. To solve this, developers use short-lived Access Tokens (15m expiry) and store blacklisted tokens in an in-memory database like Redis that matches the brief expiry window."
  },
  {
    id: 24,
    category: "Architecture",
    difficulty: "Medium",
    question: "How does the Redis Blacklist design pattern balance scalability and instant logout?",
    answer: "When a user logs out, their current Access Token is stored in a Redis fast-access blacklist with an expiration set to the remaining TTL of the token. During request validation, the server first queries Redis. This balances speed and allows absolute instant logouts without querying SQL databases on every single API load."
  },
  {
    id: 25,
    category: "Architecture",
    difficulty: "Hard",
    question: "What is JWKS (JSON Web Key Set), and how does key rotation work under it?",
    answer: "JWKS is a standard endpoint (e.g. /well-known/jwks.json) exposing a server’s public cryptographic keys. When APIs verify RS256 tokens, they fetch these public keys dynamically. The auth server can rotate keys seamlessly, and APIs automatically pull the matching key details via matching 'kid' (Key ID) headers."
  },
  {
    id: 26,
    category: "Architecture",
    difficulty: "Medium",
    question: "How does a JWT help split monolith authentication into client-facing Microservices?",
    answer: "A central monolith Auth Server authenticates the user once and signs a JWT. Downstream microservices don't need any shared DB connection with the Auth monolith; they independently verify the signature using the Auth Server's shared master credentials, allowing them to scale separately."
  },
  {
    id: 27,
    category: "Architecture",
    difficulty: "Medium",
    question: "What is an API Gateway, and how does it optimize JWT evaluation in enterprise architectures?",
    answer: "An API Gateway serves as a single entry point. It evaluates and verifies JWTs at the network boundary. Requests sent to internal microservice clusters are then forwarded with plain, validated user headers, freeing back-end servers from performing repetitive cryptographic verification."
  },
  {
    id: 28,
    category: "Architecture",
    difficulty: "Hard",
    question: "What are the security and privacy risks of mapping database auto-incrementing integer IDs inside public JWT scopes?",
    answer: "Storing sequential database IDs (like id: 45) leaks system size, enables automated scraping enumerations, and tells attackers how to target specific endpoints if vulnerabilities are found. You should prefer UUIDv4 or random string identifiers to prevent data exposure."
  },
  {
    id: 29,
    category: "Architecture",
    difficulty: "Medium",
    question: "What is 'Scope' inside a JWT versus a user's 'Role'?",
    answer: "’Scope’ is delegation: it authorizes what an application or client interface is allowed to perform on behalf of a user (e.g., read:profile). ’Role’ is identity: it defines what the actual logged-in user is entitled to perform inside the product hierarchy (e.g., Manager, Administrator)."
  },
  {
    id: 30,
    category: "Architecture",
    difficulty: "Medium",
    question: "Explain ‘Clock Drift’ and how a secure token verification engine accounts for it.",
    answer: "Clock Drift occurs when a client and server's system times disagree by a few seconds or minutes. This causes valid tokens to be rejected as expired. Secure verification engines allow a 'leeway' tolerance (usually 30 to 60 seconds) to prevent false failures."
  },
  {
    id: 31,
    category: "Implementation",
    difficulty: "Easy",
    question: "How does the 'Authorization' header specify a standard JWT Bearer token?",
    answer: "The token is placed in an HTTP header named 'Authorization' matching the schema: 'Bearer <token_string>'. This signals to routing controllers that the credentials are a self-contained token rather than custom user credentials."
  },
  {
    id: 32,
    category: "Implementation",
    difficulty: "Medium",
    question: "Write or outline an Express middleware block that checks if a request carries a valid Bearer JWT.",
    answer: "`const verify = (req, res, next) => { const header = req.headers['authorization']; const token = header && header.split(' ')[1]; if (!token) return res.sendStatus(401); jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => { if (err) return res.sendStatus(403); req.user = decoded; next(); }); };`"
  },
  {
    id: 33,
    category: "Implementation",
    difficulty: "Medium",
    question: "How do you configure Axios interceptors to automatically refresh an expired Auth JWT?",
    answer: "You capture the response in an Axios interceptor. If an API call fails with status '401 Unauthorized' and has an error code indicating token expiration, you pause outstanding requests, send a refresh call, store the fresh Access Token, and replay all paused requests."
  },
  {
    id: 34,
    category: "Implementation",
    difficulty: "Hard",
    question: "If a user opens your web app in 10 browser tabs, how do active tabs coordinate token refresh to avoid 10 parallel API hits?",
    answer: "Active tabs can utilize a 'BroadcastChannel' or watch updates in 'localStorage' events. Only one tab initiates the actual refresh handshake with the server, while the remaining tabs listen for the newborn token broadcast to prevent server congestion and token rotation locks."
  },
  {
    id: 35,
    category: "Implementation",
    difficulty: "Medium",
    question: "How do you enforce key complexity on the JWT secret key during Express server startup?",
    answer: "During initialization, the application should run a validation check on the environment configs: `const secret = process.env.JWT_SECRET; if (!secret || secret.length < 32) { throw new Error('Security Error: JWT_SECRET must be at least 32 characters long!'); }` to prevent weak keys from ever entering production."
  },
  {
    id: 36,
    category: "Implementation",
    difficulty: "Medium",
    question: "Why can't you verify a JWT by simply doing a string match on a compiled database dictionary?",
    answer: "A JWT is dynamic. Even if contents are identical, components like timestamps (iat) are distinct on every sign. Verification requires computing complex cryptography (HMAC signature hashing) on each request, rather than static database string lookups."
  },
  {
    id: 37,
    category: "Implementation",
    difficulty: "Easy",
    question: "In Node.js jsonwebtoken, what is the impact of passing expiresIn: '2h' when signing?",
    answer: "The library automatically calculates the current Unix time, adds 2 hours to that value, and embeds a calibrated numeric Unix timestamp under the payload 'exp' claim, guaranteeing automatic expiration."
  },
  {
    id: 38,
    category: "Implementation",
    difficulty: "Medium",
    question: "Why should you avoid passing a raw database Sequelize/Mongoose object directly into jwt.sign()?",
    answer: "Pass-by-value triggers serialization of the entire model state—including private fields, schema configuration data, helper functions, and database overhead. It dramatically expands token size and risks leaking internal system states directly inside the decoded public payload."
  },
  {
    id: 39,
    category: "Implementation",
    difficulty: "Hard",
    question: "What is an Asymmetric JWKS endpoint caching mechanism, and why is it mandatory for high-performance servers?",
    answer: "Microservices fetch the public keys from the JWKS endpoint. If they did so on every single request, the auth server would melt from traffic. Mandating caching (via libraries like jwks-rsa) and setting a reasonable rate limit prevents network bottlenecks."
  },
  {
    id: 40,
    category: "Implementation",
    difficulty: "Hard",
    question: "In standard token expiration handling, how does an invalid JWT signature error differ from an expired JWT error in JSON formats?",
    answer: "An invalid signature indicates active tampering or key mismatch, highlighting an active security threat. An expired token is standard user flow, signaling that the user just needs to request a rotation update to renew their session."
  },
  {
    id: 41,
    category: "Security",
    difficulty: "Medium",
    question: "What is a Replay Attack? How does SSL/TLS and JWT claims mitigate it?",
    answer: "A Replay Attack occurs when an eavesdropper captures an authentic credential string and replies it to the server to mimic permissions. Enforcing SSL/TLS encrypts standard headers in transit, and setting tight JWT 'exp' periods locks open windows."
  },
  {
    id: 42,
    category: "Security",
    difficulty: "Hard",
    question: "What are the core parameters in a JWT header, and what is the responsibility of ‘kid’?",
    answer: "Header parameters include ‘alg’ (cryptography algorithm) and ‘typ’ (usually JWT). ‘kid’ stands for Key ID, indicating which specific cryptographic key from a multi-key set of public certificates was used, helping streamline rotation."
  },
  {
    id: 43,
    category: "Security",
    difficulty: "Hard",
    question: "Describe WebAuthn / Passkeys. Do they replace JWTs entirely inside web application ecosystems?",
    answer: "No. WebAuthn authenticates the identity of the user locally on device (Biometrics/PIN). Once confirmed, the backend still issues a JWT to manage stateless API authorization across subsequent microservice sessions."
  },
  {
    id: 44,
    category: "Security",
    difficulty: "Hard",
    question: "What is JWT signature stripping? How does a modern framework automatically render this technique useless?",
    answer: "Stripping involves removing the signature section of the token. Modern libraries require you to declare supported algorithms in your verify rules. If the incoming token has a deleted signature, the verification library automatically throws an error."
  },
  {
    id: 45,
    category: "Fundamentals",
    difficulty: "Easy",
    question: "What is an ID Token in OIDC, and how does it compare to an API Access Token?",
    answer: "An ID Token functions similarly to a digital business card, carrying personal information (name, avatar, email) for front-end UI layouts. An Access Token is opaque, designed purely for the API gatekeeper to authorize route requests."
  },
  {
    id: 46,
    category: "Fundamentals",
    difficulty: "Medium",
    question: "Why does the compact serialization format of JWT consist of three segments?",
    answer: "It guarantees a clean, compact, web-safe payload representing: metadata (Header), state values (Payload), and a third security checksum verifying integrity (Signature). It is easily concatenated by periods to optimize network performance."
  },
  {
    id: 47,
    category: "Architecture",
    difficulty: "Hard",
    question: "Explain federated identity and single sign-on (SSO) in context with enterprise JWT handshakes.",
    answer: "SSO allows a user to sign in once on an Identity Provider (e.g., Okta or Google). The provider signs an assertion token and redirects back to client systems. Codebases verify this trusted certificate without storing master credentials."
  },
  {
    id: 48,
    category: "Architecture",
    difficulty: "Medium",
    question: "Why does moving from session cookie authentication to JWT usually break browser 'active tab session logout' synchronizations?",
    answer: "Session cookies can be deleted easily on the server. Because stateless JWTs live entirely inside the client’s browser state, logging out of one active tab doesn't automatically purge local token variables in other open tabs unless tab synchronization tools are implemented."
  },
  {
    id: 49,
    category: "Architecture",
    difficulty: "Medium",
    question: "Is there a size limits for JWT storage in browsers? What happens if headers exceed HTTP size restrictions?",
    answer: "Yes. Cookies generally limit size to 4KB. Standard headers in servers like Apache or Nginx limit header size to 8KB or 16KB. Storing bloated payloads inside JWT parameters triggers HTTP 431 Request Header Fields Too Large errors on backends."
  },
  {
    id: 50,
    category: "Implementation",
    difficulty: "Medium",
    question: "Describe sliding session mechanics using JWTs and access-refresh patterns.",
    answer: "Sliding sessions keep a session alive so long as the user remains active. When the client makes an API call, if the Access Token has expired but the user was active, the client silently issues a Refresh Token call to revive authorization seamlessly."
  }
];
