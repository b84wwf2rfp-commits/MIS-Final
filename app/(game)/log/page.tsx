import { Suspense } from "react";
import LogScreen from "./log-screen";

// LogScreen reads ?river= from the URL, which needs a Suspense boundary.
export default function LogPage() {
  return (
    <Suspense fallback={<div className="loading">Opening your log…</div>}>
      <LogScreen />
    </Suspense>
  );
}
