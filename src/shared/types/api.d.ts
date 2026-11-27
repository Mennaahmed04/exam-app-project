// Represents a failed API response.
export interface ErrorResponse {
  status: false;
  message: string;
  code?: number;
}

// Represents a successful API response with data.
export interface SuccessResponse<T> {
  status: true;
  message?: string;
  code?: number;

  payload: T;
}

// Represents a successful API response without data.
export interface SuccessResponseNoPayload {
  status: true;
  message?: string;
}

// Combines the supported API response shapes.
export type ApiResponse<T> = ErrorResponse | SuccessResponse<T>;

// Shared timestamps included on persisted documents.
export interface IDocumentFields {
  createdAt: string;
  updatedAt: string;
}

// Describes pagination details for a list response.
export interface IPaginationResponse<T> {
  data: T[];
  metadata: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
// Represents an uploaded image URL.
export interface IUploadImageResponse {
  url: string;
}
// Holds the optional immutable-state message.
export interface Iimmutable{
  message?: string;
}