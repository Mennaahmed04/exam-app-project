export interface Exam {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: number; 
  questionsCount: number;
  createdAt: string;
}

export interface DiplomaExamsApiResponse {
  status: boolean;
  code: number;
  payload: {
    diploma: {
      id: string;
      title: string;
      description: string;
      image: string;
      immutable: boolean;
      createdAt: string;
      updatedAt: string;
      exams: Exam[];
    };
  };
}

export interface DiplomaExams {
  id: string;
  title: string;
  exams: Exam[];
}