export interface Exam {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: number;
  immutable: boolean;
  questionsCount: number;
  diplomaId: string;
  diploma: { id: string; title: string };
  createdAt: string;
}


export interface ExamsApiResponse {
  status: boolean;
  code: number;
  payload: {
    data: Exam[];
    metadata: { page: number; limit: number; total: number; totalPages: number };
  };
}

export interface ExamsBatch {
  exams: Exam[];
  nextPage: number | null;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}


export interface ExamDetailsApiResponse {
  status: boolean;
  code: number;
  payload: { exam: Exam };
}

export interface ExamDetails {
  id: string;
  title: string;
  description: string;
  image: string;
  immutable: boolean;
  duration: number; 
  questionsCount: number;
  diplomaId: string;
  diplomaTitle: string;
}
