export function LoadingSpinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const cls = { sm: "h-4 w-4", md: "h-6 w-6", lg: "h-8 w-8" }[size];
  return (
    <div
      className={`${cls} animate-spin rounded-full border-2 border-zinc-700 border-t-indigo-500`}
      role="status"
      aria-label="Loading"
    />
  );
}
