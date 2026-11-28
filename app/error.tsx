"use client";
export default function Error({ error }: { error: Error }) {
  return (
    <div role="alert" className="rounded border border-red-300 bg-red-50 p-4 text-sm">
      <p className="font-bold">Something went wrong</p>
      <p className="mt-1 break-all">{error.message}</p>
    </div>
  );
}
