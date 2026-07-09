'use client';

// Route-segment error boundary. Business-specific recovery UI to be added
// per section once features are implemented.
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert">
      <button onClick={reset}>Try again</button>
    </div>
  );
}
