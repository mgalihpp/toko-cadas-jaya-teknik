"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createTRPCClient, type TRPCLink } from "@trpc/client";
import { observable } from "@trpc/server/observable";
import { useState } from "react";
import type { AppRouter } from "@/server/api/root";
import { TRPCProvider } from "@/trpc/client";
import { mockResolve } from "./mock-data";

const mockLink: TRPCLink<AppRouter> = () => ({ op }) =>
  observable((observer) => {
    observer.next({ result: { data: mockResolve(op.path, op.input) }, context: op.context });
    observer.complete();
  });

export function MockProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } }),
  );
  const [client] = useState(() => createTRPCClient<AppRouter>({ links: [mockLink] }));
  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={client} queryClient={queryClient}>
        {children}
      </TRPCProvider>
    </QueryClientProvider>
  );
}
