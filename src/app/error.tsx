"use client";

import { useEffect } from "react";
import { Button } from "@/components/atoms";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center"
    >
      <h2 className="text-2xl font-semibold">Something went wrong</h2>
      <p className="max-w-prose text-muted-foreground">
        An unexpected error occurred. You can try again, or head back home.
      </p>
      <pre className="max-w-prose overflow-auto rounded-md bg-muted p-3 text-left text-sm text-muted-foreground">
        <code>{error.message}</code>
      </pre>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
