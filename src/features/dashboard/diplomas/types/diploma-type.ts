
export interface Diploma {
  id: string;
  title: string;
  description: string;
  image: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}
 
// raw shape sent by the backend 
export interface DiplomasApiResponse {
  status: boolean;
  code: number;
  payload: {
    data: Diploma[];
    metadata: { page: number; limit: number; total: number; totalPages: number };
  };
}

export interface DiplomasBatch {
  diplomas: Diploma[];
  nextPage: number | null;
  total: number;
  totalPages: number;
}