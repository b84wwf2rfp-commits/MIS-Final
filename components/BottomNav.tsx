"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CameraIcon, HistoryIcon, MapIcon, ProfileIcon } from "./icons";

export default function BottomNav() {
  const path = usePathname();
  const onMap = path === "/" || path.startsWith("/river");
  const riverId = path.startsWith("/river/") ? path.split("/")[2] : "";
  return (
    <nav className="nav" aria-label="Main">
      <div className="in">
        <Link href="/" className={onMap ? "on" : ""} aria-current={onMap ? "page" : undefined}>
          <MapIcon />
          <span>Map</span>
        </Link>
        <Link href="/history" className={path === "/history" ? "on" : ""} aria-current={path === "/history" ? "page" : undefined}>
          <HistoryIcon />
          <span>History</span>
        </Link>
        <Link href={riverId ? `/log?river=${riverId}` : "/log"} className="fab" aria-label="Log a catch">
          <CameraIcon size={28} />
        </Link>
        <Link href="/profile" className={path === "/profile" ? "on" : ""} aria-current={path === "/profile" ? "page" : undefined}>
          <ProfileIcon />
          <span>Profile</span>
        </Link>
      </div>
    </nav>
  );
}
