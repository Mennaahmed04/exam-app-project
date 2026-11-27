"use client";

import {
  isServer,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

// Creates a client with shared query defaults.
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        retry: 2,
      },
      mutations: { retry: 2 },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;

// Reuses the browser client and isolates server clients.
function getQueryClient() {
  if (isServer) {
    return makeQueryClient();
  } else {
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

// Supplies the configured query client to descendants.
export default function ReactQueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {

  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}