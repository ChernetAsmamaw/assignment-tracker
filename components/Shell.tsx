"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import CommandBar from "./CommandBar";
import Icon, { type IconName } from "./Icon";
import InstallApp from "./InstallApp";
import RecordingDock from "./RecordingDock";

export interface Space {
  code: string;
  color: string;
  open: number;
}

const NAV: { href: string; label: string; short: string; icon: IconName }[] = [
  { href: "/", label: "Today", short: "Today", icon: "today" },
  { href: "/plan", label: "Planner", short: "Plan", icon: "plan" },
  { href: "/study", label: "Study", short: "Study", icon: "study" },
  { href: "/performance", label: "Performance", short: "Progress", icon: "perf" },
  { href: "/careers", label: "Internships", short: "Internships", icon: "career" },
  { href: "/settings", label: "Settings", short: "Settings", icon: "settings" },
];
// The phone's bottom bar keeps four destinations; the rest live under More.
const TABS = ["/", "/plan", "/study", "/careers"];

const isOn = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

function Spaces({ spaces, onPick }: { spaces: Space[]; onPick?: () => void }) {
  const path = usePathname();
  const params = useSearchParams();
  const course = path === "/assignments" ? params.get("course") : null;
  return (
    <div className="tabs">
      <Link href="/assignments" onClick={onPick} className={`tab ${path === "/assignments" && !course ? "on" : ""}`}>
        <Icon name="list" size={16} /> All assignments
        <span className="n">{spaces.reduce((n, s) => n + s.open, 0)}</span>
      </Link>
      {spaces.map((s) => (
        <Link key={s.code} href={`/assignments?course=${encodeURIComponent(s.code)}`} onClick={onPick} className={`tab ${course === s.code ? "on" : ""}`}>
          <span className="dot" style={{ background: s.color }} /> {s.code}
          <span className="n">{s.open || ""}</span>
        </Link>
      ))}
    </div>
  );
}

function SignOut() {
  return (
    <form method="post" action="/api/logout">
      <button className="link small side-out"><Icon name="out" size={15} /> Sign out</button>
    </form>
  );
}

export default function Shell({ spaces, signOut, demo, children }: { spaces: Space[]; signOut: boolean; demo: boolean; children: React.ReactNode }) {
  const path = usePathname();
  const [cmd, setCmd] = useState<string | null>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "t")) {
        e.preventDefault();
        setCmd((c) => (c === null ? "" : null));
      }
      if (e.key === "Escape") {
        setCmd(null);
        setMore(false);
      }
    };
    const onOpen = (e: Event) => setCmd((e as CustomEvent<string>).detail ?? "");
    window.addEventListener("keydown", onKey);
    window.addEventListener("pace:ask", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pace:ask", onOpen);
    };
  }, []);

  // Leaving a page closes the More sheet.
  useEffect(() => setMore(false), [path]);

  if (path === "/login") return <>{children}</>;
  const current = NAV.filter((n) => isOn(path, n.href)).at(-1);
  const moreOn = !TABS.some((t) => isOn(path, t)) || more;

  return (
    <div className="shell">
      <aside className="side">
        <Link href="/" className="brand"><span className="logo" aria-hidden /> Pace</Link>
        <button type="button" className="omni" onClick={() => setCmd("")}>
          <Icon name="spark" size={16} /> Ask Pace… <kbd>⌘K</kbd>
        </button>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`nav-item ${isOn(path, n.href) ? "on" : ""}`} aria-current={isOn(path, n.href) ? "page" : undefined}>
              <Icon name={n.icon} size={18} /> {n.label}
            </Link>
          ))}
        </nav>
        <div className="side-label">Courses <Link href="/settings">Choose</Link></div>
        <Suspense fallback={null}><Spaces spaces={spaces} /></Suspense>
        <div className="side-foot">
          <InstallApp />
          <div className="side-foot-row">
            <span>{demo ? "Sample data" : "Synced with Quercus"}</span>
            {signOut && <SignOut />}
          </div>
        </div>
      </aside>

      <header className="appbar">
        <Link href="/" className="brand"><span className="logo" aria-hidden /> {current && current.href !== "/" ? current.label : "Pace"}</Link>
        <button type="button" className="appbar-ask" onClick={() => setCmd("")} aria-label="Ask Pace">
          <Icon name="spark" size={18} /> Ask
        </button>
      </header>

      <main className="panel">
        <div className="panel-inner">{children}</div>
      </main>

      <nav className="tabbar" aria-label="Main">
        {NAV.filter((n) => TABS.includes(n.href)).map((n) => (
          <Link key={n.href} href={n.href} className={`tabbar-item ${isOn(path, n.href) && !more ? "on" : ""}`} aria-current={isOn(path, n.href) ? "page" : undefined}>
            <Icon name={n.icon} size={22} />
            <span>{n.short}</span>
          </Link>
        ))}
        <button type="button" className={`tabbar-item ${moreOn ? "on" : ""}`} onClick={() => setMore((m) => !m)} aria-expanded={more}>
          <Icon name="more" size={22} />
          <span>More</span>
        </button>
      </nav>

      {more && (
        <div className="sheet-backdrop" onClick={() => setMore(false)}>
          <div className="sheet" role="dialog" aria-label="More" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grip" aria-hidden />
            <div className="sheet-grid">
              {NAV.filter((n) => !TABS.includes(n.href)).map((n) => (
                <Link key={n.href} href={n.href} className={`sheet-tile ${isOn(path, n.href) ? "on" : ""}`} onClick={() => setMore(false)}>
                  <Icon name={n.icon} size={22} /> {n.label}
                </Link>
              ))}
            </div>
            <div className="side-label">Courses</div>
            <Suspense fallback={null}><Spaces spaces={spaces} onPick={() => setMore(false)} /></Suspense>
            <div className="sheet-foot">
              <InstallApp />
              <div className="side-foot-row">
                <span>{demo ? "Sample data" : "Synced with Quercus"}</span>
                {signOut && <SignOut />}
              </div>
            </div>
          </div>
        </div>
      )}

      <RecordingDock />
      {cmd !== null && <CommandBar initial={cmd} onClose={() => setCmd(null)} />}
    </div>
  );
}

// Lets any page open the command bar, optionally with text filled in.
export const ask = (text = "") => window.dispatchEvent(new CustomEvent("pace:ask", { detail: text }));
