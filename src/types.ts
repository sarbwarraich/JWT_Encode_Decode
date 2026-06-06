export interface JWTTokenParts {
  header: string;
  payload: string;
  signature: string;
}

export interface JWTData {
  token: string;
  parts: JWTTokenParts;
  decodedHeader: Record<string, any>;
  decodedPayload: Record<string, any>;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface MetaphorItem {
  id: string;
  title: string;
  analogy: string;
  description: string;
  expressCode: string;
  realWorldMetaphor: string;
}
