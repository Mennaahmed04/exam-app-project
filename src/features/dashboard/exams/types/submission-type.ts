//  request: POST /submissions 
export interface SubmitAnswer {
  questionId: string;
  answerId: string;
}

export interface SubmitExamPayload {
  examId: string;
  answers: SubmitAnswer[]; // only the answered questions, the backend marks the others as not answered
  startedAt: string; // ISO date
}

//  response 
export interface AnswerOption {
  id: string;
  text: string;
}

export interface QuestionAnalytics {
  questionId: string;
  questionText: string;
  selectedAnswer: AnswerOption | null; // null = not answered
  isCorrect: boolean;
  correctAnswer: AnswerOption;
}

export interface Submission {
  id: string;
  examId: string;
  examTitle: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  submittedAt: string;
}

export interface SubmitExamApiResponse {
  status: boolean;
  code: number;
  payload: { submission: Submission; analytics: QuestionAnalytics[] };
}

// what the rest of the app receives
export interface ExamResult {
  submission: Submission;
  analytics: QuestionAnalytics[];
}
