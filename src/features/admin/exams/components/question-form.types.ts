export type AnswerDraft = { id: number; text: string };

export type QuestionDraft = {
  id: number;
  questionId?: string;
  immutable: boolean;
  pendingDelete?: boolean;
  text: string;
  answers: AnswerDraft[];
  correctAnswerId: number | null;
};

export const MAX_ANSWERS = 4;
