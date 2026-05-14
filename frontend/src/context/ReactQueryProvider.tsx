/**
 * ReactQueryProvider component
 * Provides a QueryClient context for React Query to all child components.
 * Should wrap the app at the top level.
 */
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

/**
 * ReactQueryProvider React component
 * @param children - Child components to be wrapped by QueryClientProvider
 */
export function ReactQueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
