import { MetaphorItem, QuizQuestion } from "./types";

export const METAPHORS: MetaphorItem[] = [
  {
    id: "wristband",
    title: "1. The Amusement Park Wristband",
    analogy: "Think of a JWT as an amusement park wristband with a holographic stamp.",
    description: "Instead of checking a central database every single time you board a dynamic ride, the ride operator just inspects your wristband. The stamp proves you bought the ticket, and the written text lists your permissions (e.g., 'All-access' vs 'Kids area only').",
    realWorldMetaphor: "The Server is the ticket booth, the JWT is the stamped wristband, and the Protected Routes are the rides.",
    expressCode: `// Express Middleware: Like a ride operator inspecting the wristband!
const checkWristband = (req, res, next) => {
  // 1. Get the token from the request header
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: "No wristband provided!" });
  }

  // 2. Inspect the holographic stamp (verify the signature)
  jwt.verify(token, 'PARK_SECRET_KEY', (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Fake stamp detected!" });
    }
    
    // 3. Wristband is real! Store user details & proceed
    req.user = user;
    next(); 
  });
};`
  },
  {
    id: "seal",
    title: "2. The Wax-Sealed Letter",
    analogy: "Think of a JWT as a folder sealed with the King's custom wax seal.",
    description: "The contents (your payload: username, user ID, expiration date) are written on plain paper that anyone can read. But, the King seals it shut with an exclusive wax press. If you try to erase your role 'User' and write 'King', the wax seal splits. The server immediately catches the forgery because the signature calculation breaks.",
    realWorldMetaphor: "The Plain Text is Base64 encoding. The Wax Press is the Secret Key. The broken wax seal is an invalid signature.",
    expressCode: `// Express Route: Signing the letter and sealing it!
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  // (Verify credentials in database first)
  const user = { name: username, role: 'member' };

  // Generate a token. Signed with our private secret key.
  const token = jwt.sign(user, 'KING_SECRET_KEY', { expiresIn: '15m' });
  
  res.json({ token });
});`
  },
  {
    id: "stateless",
    title: "3. Stateless vs Central Vault",
    analogy: "Traditional sessions are like a 'safe deposit locker'; JWT is a self-contained paper ID.",
    description: "In session auth, the server gives you a key (session ID) and stores your details in a giant cabinet (Database/RAM). Every single click, the server must look at the cabinet. If you have 1 million users, that's a massive cabinet! With JWT, the server stores nothing. You carry all your data on you, signed. It is entirely 'Stateless' and scales to millions easily.",
    realWorldMetaphor: "Central Vault implies frequent memory lookup and database strain. Stateless JWT implies immediate, cryptographic self-verification.",
    expressCode: `// Stateless verification takes ZERO database calls!
app.get('/api/vip-lounge', checkWristband, (req, res) => {
  // We already know who they are and their role from the validated token!
  res.json({ 
    message: \`Welcome to the VIP room, \${req.user.name}! Status validated!\` 
  });
});`
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "What does JWT stand for?",
    options: [
      "Java Wire Protocol",
      "JSON Web Token",
      "Jumbled Web Toolkit",
      "JavaScript Working Thread"
    ],
    answerIndex: 1,
    explanation: "JWT stands for JSON Web Token. It is an open standard (RFC 7519) that defines a compact and self-contained way for securely transmitting information between parties as a JSON object."
  },
  {
    id: 2,
    question: "Is standard JWT payload data encrypted (hidden to the public)?",
    options: [
      "Yes, absolutely. No one can see what is inside.",
      "No. It is only Base64-encoded, which is easily readable. Never store sensitive passwords in it!",
      "Yes, but only if you use HS255."
    ],
    answerIndex: 1,
    explanation: "No! JWTs are mathematically signed to prevent tampering, but they are NOT encrypted by default. Anyone can split a token and read the Base64 payload. Never store passwords, SSNs, or sensitive details inside a standard JWT payload."
  },
  {
    id: 3,
    question: "What happens if a malicious hacker changes the payload values inside their browser (e.g., changing 'role: user' to 'role: admin')?",
    options: [
      "The server accepts it because the text is changed.",
      "The server rejects it because the signature will no longer match the altered content.",
      "The server updates its database with the new role."
    ],
    answerIndex: 1,
    explanation: "The signature is computed by hashing the header, the payload, and a SECRET key that only the server knows. If the payload is modified, the signature check fails, and the server rejects it as untrusted."
  },
  {
    id: 4,
    question: "What makes JWT 'Stateless'?",
    options: [
      "The server does not need to store active sessions in RAM or look them up in a database for every request.",
      "It only works when the user has no internet connection.",
      "The token keeps rotating state dynamically in the browser."
    ],
    answerIndex: 0,
    explanation: "JWTs are stateless because the token contains all the necessary claims (user ID, permissions, expiry) within itself. The server only needs to verify the cryptographic signature—zero database searches required!"
  },
  {
    id: 5,
    question: "Which character is used to separate the three distinct parts of a JWT?",
    options: [
      "Slash (/) ",
      "Period (.)",
      "Colon (:)",
      "Semicolon (;)"
    ],
    answerIndex: 1,
    explanation: "A standard JWT consists of three parts concatenated with periods (.): the Header, the Payload, and the Signature (e.g., Header.Payload.Signature)."
  },
  {
    id: 6,
    question: "What is the standard claim key used to signify 'Expiration Time' in the JWT payload?",
    options: [
      "expireAt",
      "ext",
      "exp",
      "ttl"
    ],
    answerIndex: 2,
    explanation: "The standard registered claim key for expiration time is 'exp'. It contains a Unix timestamp representing when the token must no longer be accepted for processing."
  },
  {
    id: 7,
    question: "What is the key difference between HS256 (HMAC-SHA256) and RS256 (RSA-SHA256)?",
    options: [
      "HS256 only works on Node.js while RS256 only works in modern web browers.",
      "HS256 requires asymmetric key-pairs while RS256 uses a single shared secret key.",
      "HS256 is a symmetric algorithm using one shared secret key; RS256 is an asymmetric algorithm using a private-key to sign and a public-key to verify."
    ],
    answerIndex: 2,
    explanation: "HS256 is a symmetric algorithm, meaning both the signer and verifier must share the exact same secret. RS256 is asymmetric, utilizing a public/private key-pair where only the identity provider has the private key to sign, while external APIs verify using the public key."
  },
  {
    id: 8,
    question: "What is the danger of using a weak secret key like 'secret123' to sign your JWTs on a public-facing Express server?",
    options: [
      "The token payload size will exceed the maximum length limit.",
      "Hackers can capture tokens and crack the weak key offline using brute-force algorithms, enabling them to fabricate their own signed admin tokens.",
      "The server will run out of memory trying to load the small key."
    ],
    answerIndex: 1,
    explanation: "Because token verification occurs offline, an attacker can capture a standard token and perform highly accelerated brute-force or dictionary attacks offline without alerting the server. If a weak key is cracked, they can sign fake claims and assume full admin power."
  },
  {
    id: 9,
    question: "How should a secure Express production server respond when the 'alg' (algorithm) part of the JWT header is set to 'none'?",
    options: [
      "The server should decrypt the token anyway but print a safe warning.",
      "The server should translate it to 'none' in local memory for higher speed.",
      "The server must explicitly reject the token, as accepting 'none' allows attackers to bypass signing completely."
    ],
    answerIndex: 2,
    explanation: "Accepting an algorithm header of 'none' is a famous vulnerability. If allowed, an attacker can modify the payload to grant themselves access, change 'alg' to 'none', remove the signature entirely, and easily bypass verification."
  },
  {
    id: 10,
    question: "Where is the most secure place to store an Access JWT in the browser to prevent Cross-Site Scripting (XSS) extraction?",
    options: [
      "In standard localStorage, so javascript can read it easily.",
      "In an HttpOnly, Secure cookie, which prevents client-side javascript from reading or extracting it.",
      "In the window.name property as a custom string."
    ],
    answerIndex: 1,
    explanation: "Storing JWTs in 'localStorage' makes them easy targets during XSS attacks, because any malicious script running in your browser can scan and extract localStorage. An 'HttpOnly' flag on cookies locks client-side script access, dramatically raising the bar against XSS theft."
  }
];
