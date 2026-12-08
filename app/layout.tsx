import "./globals.css";
import type { Metadata, Viewport } from "next";
import Shell from "@/components/Shell";
import ServiceWorker from "@/components/ServiceWorker";
import { cookies } from "next/headers";
import { COOKIE, authToken } from "@/lib/auth";
import { getAssignments, isDemo } from "@/lib/canvas";
import { getIncludedAssignments } from "@/lib/data";
import { courseColor } from "@/lib/colors";
import { storageProblem } from "@/lib/store";

export const metadata: Metadata = {
  title: "Pace: your AI study team",
  description: "Agents that plan your week, keep your notes for each course and measure what you know, from your Quercus courses.",
  applicationName: "Pace",
  appleWebApp: { capable: true, title: "Pace", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#141210",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The login page shares this layout, so only load courses for a signed-in visitor.
  const pw = process.env.APP_PASSWORD;
  const signedIn = !pw || (await cookies()).get(COOKIE)?.value === (await authToken(pw));
  // Unticked courses stay out of the sidebar; if settings can't be read, show every course.
  const [assignments, problem] = signedIn
    ? await Promise.all([getIncludedAssignments().catch(() => getAssignments()).catch(() => []), storageProblem()])
    : [[], null];
  const codes = [...new Set(assignments.map((a) => a.courseCode))].sort();
  const spaces = codes.map((code) => ({
    code,
    color: courseColor(code),
    open: assignments.filter((a) => a.courseCode === code && !a.submitted && a.dueAt && new Date(a.dueAt).getTime() > Date.now()).length,
  }));
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Shell spaces={spaces} signOut={!!process.env.APP_PASSWORD} demo={isDemo()}>
          {problem && <div className="banner" role="alert">{problem}</div>}
          {children}
        </Shell>
        <ServiceWorker />
      </body>
    </html>
  );
}
