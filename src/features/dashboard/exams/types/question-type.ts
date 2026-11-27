export interface Answer {
  id: string;
  text: string;
  isCorrect?: boolean;
}

export interface Question {
  id: string;
  text: string;
  examId: string;
  immutable?: boolean;
  answers: Answer[];
}

export interface QuestionDetails extends Question {
  immutable: boolean;
  answers: (Answer & { isCorrect: boolean })[];
  exam: { id: string; title: string };
}

export interface QuestionDetailsApiResponse {
  status: boolean;
  code: number;
  payload: { question: QuestionDetails };
}

export interface QuestionsApiResponse {
  status: boolean;
  code: number;
  payload: { questions: Question[] };
}

// questionId -> the answerId the user picked
export type SelectedAnswers = Record<string, string>;
