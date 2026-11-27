import axios, { AxiosError } from 'axios';

import { getAuthToken } from '@/features/auth/utils/token.action';
import { HEADERS } from '@/shared/constants/api.constants';
import type { ApiResponse, IUploadImageResponse } from '@/shared/types/api';

type UploadResponse = ApiResponse<IUploadImageResponse>;

// Allowed image formats and max size (5 MB)
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const UPLOAD_FAILED_MESSAGE = 'Could not upload diploma image';

// Shortcut for JSON error responses
const errorResponse = (message: string, status: number) =>
  Response.json({ message }, { status });

// Return an error message if the image is invalid, otherwise null
const validateImage = (image: File): string | null => {
  if (!IMAGE_TYPES.has(image.type)) {
    return 'Image must be a JPEG, PNG, GIF, or WebP file';
  }
  if (image.size > MAX_IMAGE_SIZE) {
    return 'Image must be 5 MB or smaller';
  }
  return null;
};

export async function POST(request: Request) {
  // Only signed-in users can upload
  const jwt = await getAuthToken();
  if (typeof jwt?.token !== 'string') {
    return errorResponse('Please sign in to upload an image', 401);
  }

  // Read and validate the uploaded image
  const formData = await request.formData();
  const image = formData.get('image');
  if (!(image instanceof File)) {
    return errorResponse('Choose an image to upload', 400);
  }

  const validationError = validateImage(image);
  if (validationError) {
    return errorResponse(validationError, 400);
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    return errorResponse('Image upload is not configured', 500);
  }

  // Forward the image to the backend
  const uploadData = new FormData();
  uploadData.append('image', image);

  try {
    const response = await axios.post<UploadResponse>(`${apiUrl}/upload`, uploadData, {
      headers: HEADERS.authorization(jwt.token),
    });

    if (!response.data.status) {
      return errorResponse(response.data.message || UPLOAD_FAILED_MESSAGE, 502);
    }

    const imageUrl = response.data.payload.url;
    if (typeof imageUrl !== 'string' || !imageUrl) {
      return errorResponse('Image upload did not return a URL', 502);
    }

    // Convert relative URLs to absolute ones
    return Response.json({ url: new URL(imageUrl, `${apiUrl}/`).toString() });
  } catch (error) {
    // Pass the backend error message through when there is one
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message;
      return errorResponse(
        typeof message === 'string' ? message : UPLOAD_FAILED_MESSAGE,
        error.response?.status ?? 502,
      );
    }
    throw error;
  }
}