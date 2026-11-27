import axios, { AxiosError } from 'axios';

import { getAuthToken } from '@/features/auth/utils/token.action';
import { HEADERS } from '@/shared/constants/api.constants';

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

const DEFAULT_FILE_NAME = 'exam-image';

// Shortcut for JSON error responses
const errorResponse = (message: string, status: number) =>
  Response.json({ message }, { status });

// Parse the requested URL and allow only plain URLs from our own API storage
const parseAllowedImageUrl = (requestedUrl: string, apiUrl: string): URL | null => {
  try {
    const imageUrl = new URL(requestedUrl);
    const apiOrigin = new URL(apiUrl).origin;

    const isAllowed =
      imageUrl.origin === apiOrigin &&
      imageUrl.pathname.startsWith('/storage/') &&
      !imageUrl.username &&
      !imageUrl.password;

    return isAllowed ? imageUrl : null;
  } catch {
    return null;
  }
};

// Build a safe file name from the URL path
const getFileName = (imageUrl: URL): string => {
  let fileName = imageUrl.pathname.split('/').pop() || DEFAULT_FILE_NAME;

  try {
    fileName = decodeURIComponent(fileName);
  } catch {
    fileName = DEFAULT_FILE_NAME;
  }

  // Remove characters that could break the header
  return fileName.replace(/[\r\n"\\]/g, '_');
};

export async function GET(request: Request) {
  // Only signed-in users can download
  const jwt = await getAuthToken();
  if (typeof jwt?.token !== 'string') {
    return errorResponse('Please sign in to download this image', 401);
  }

  const requestedUrl = new URL(request.url).searchParams.get('url');
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!requestedUrl || !apiUrl) {
    return errorResponse('Image download is not configured', 400);
  }

  const imageUrl = parseAllowedImageUrl(requestedUrl, apiUrl);
  if (!imageUrl) {
    return errorResponse('Image URL is not allowed', 400);
  }

  try {
    const response = await axios.get<ArrayBuffer>(imageUrl.toString(), {
      responseType: 'arraybuffer',
      headers: HEADERS.authorization(jwt.token),
    });

    // Make sure the backend really returned an image
    const contentType = String(response.headers['content-type'] ?? '')
      .split(';')[0]
      .toLowerCase();
    if (!IMAGE_TYPES.has(contentType)) {
      return errorResponse('The requested file is not a supported image', 415);
    }

    const fileName = getFileName(imageUrl);
    // ASCII-only name for old browsers, the UTF-8 name is used by modern ones
    const fallbackName = fileName.replace(/[^\x20-\x7E]/g, '_') || DEFAULT_FILE_NAME;

    return new Response(new Uint8Array(response.data), {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${fallbackName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (error) {
    if (error instanceof AxiosError) {
      return errorResponse('Could not download exam image', error.response?.status ?? 502);
    }
    throw error;
  }
}