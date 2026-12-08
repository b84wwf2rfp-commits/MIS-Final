"use client";

import { Fragment } from "react";
import { useGame } from "@/app/game-provider";

export default function Toast() {
  const { toast } = useGame();
  return (
    <div className="toast" role="status" hidden={!toast}>
      {toast?.lines.map((l, i) => (
        <Fragment key={`${toast.id}-${i}`}>
          {i > 0 && " · "}
          {l.text}
          {l.xp ? <b> +{l.xp}</b> : null}
        </Fragment>
      ))}
    </div>
  );
}
