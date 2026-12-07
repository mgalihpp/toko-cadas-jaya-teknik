"use client";

import { ErrorState } from "@/components/shared";

type Props = Omit<React.ComponentProps<typeof ErrorState>, "onRetry">;

export function ErrorStateDemo(props: Props) {
  return <ErrorState {...props} onRetry={() => {}} />;
}
