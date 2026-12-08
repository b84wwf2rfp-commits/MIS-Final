"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "../game-provider";
import Hud from "@/components/Hud";
import BottomNav from "@/components/BottomNav";
import Toast from "@/components/Toast";

/** Every game screen: requires sign-in, shows the XP bar on top and the tab bar below. */
export default function GameLayout({ children }: { children: React.ReactNode }) {
  const { status } = useGame();
  const router = useRouter();

  useEffect(() => {
    if (status === "signedOut") router.replace("/login");
  }, [status, router]);

  if (status !== "ready") {
    return (
      <div className="app">
        <div className="loading">{status === "loading" ? "Loading your map…" : "Taking you to sign in…"}</div>
      </div>
    );
  }

  return (
    <>
      <div className="app">
        <Hud />
        <main>{children}</main>
      </div>
      <BottomNav />
      <Toast />
    </>
  );
}
