import axios from 'axios';
import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';
import { HEADERS } from '@/shared/constants/api.constants';

type BackendMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export async function proxyAccountApi(
  req: NextRequest,
  method: BackendMethod,
  backendPath: string,
  data?: unknown,
) {
  const jwt = await getToken({ req });

  if (!jwt?.token) {
    return NextResponse.json(
      { status: false, code: 401, message: 'Please log in first' },
      { status: 401 },
    );
  }

  try {
    const response = await axios.request({
      method,
      url: `${process.env.NEXT_PUBLIC_API_URL}${backendPath}`,
      data,
      headers: {
        ...HEADERS.jsonBody,
        ...HEADERS.authorization(jwt.token),
      },
    });

    return NextResponse.json(response.data, { status: response.status });
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      return NextResponse.json(error.response.data, {
        status: error.response.status,
      });
    }

    return NextResponse.json(
      { status: false, message: 'Could not reach the server' },
      { status: 502 },
    );
  }
}
