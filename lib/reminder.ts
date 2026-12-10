import { Resend } from "resend";
import { loadAll } from "./data";
import { formatDue } from "./format";
import { fmtHours, PRESSURE_LABEL, type Plan } from "./planner";
import { STATUS_LABEL, type Assignment, type Progress } from "./types";
import { addSeedRoles, getProfile, listOpportunities } from "./careers-store";
import { daysBetween, formatDay, isToApply, isWatched, sortRelevance, torontoToday, type Opportunity } from "./careers";

// The morning brief only goes out when something needs you:
// - an assignment you haven't submitted is due in exactly 7 days, exactly 3 days, or 2 days or less, or
// - an application you're tracking (or a new find) closes on that same 7 / 3 / 2-or-less schedule.
// When it does go out, it lists everything due in the next 7 days, so nothing is missing.
export const WINDOW_DAYS = 7;
export const isNudgeDay = (d: number) => d === 7 || d === 3 || (d >= 0 && d <= 2);

export interface DueItem {
  a: Assignment;
  days: number; // calendar days until due, in Toronto
}

export interface CareerDigest {
  finds: Opportunity[]; // the Scout's suggestions waiting for review
  deadlines: { o: Opportunity; days: number }[]; // applications closing in the next 7 days
  watching: string[]; // company names you watch
}

const dayOf = (iso: string) => torontoToday(new Date(iso));

export async function buildReminder() {
  await addSeedRoles().catch((e) => console.error("seed roles", e));
  const [{ assignments, progress, plan }, opps, profile] = await Promise.all([loadAll(), listOpportunities(), getProfile()]);
  const today = torontoToday();

  const due: DueItem[] = assignments
    .filter((a) => a.dueAt && !a.submitted && progress[a.id]?.status !== "done")
    .map((a) => ({ a, days: daysBetween(today, dayOf(a.dueAt!)) }))
    .filter((x) => x.days >= 0 && x.days <= WINDOW_DAYS)
    .sort((x, y) => x.a.dueAt!.localeCompare(y.a.dueAt!));

  const careers = careerDigest(opps, profile.companies.map((c) => c.name), today);
  const send = due.some((x) => isNudgeDay(x.days)) || careers.deadlines.some((x) => isNudgeDay(x.days));
  return { due, progress, plan, careers, send, today };
}

export function careerDigest(opps: Opportunity[], watching: string[] = [], today = torontoToday()): CareerDigest {
  const open = opps.filter((o) => isToApply(o) || o.status === "suggested");
  return {
    finds: sortRelevance(opps.filter((o) => o.status === "suggested")),
    deadlines: open
      .flatMap((o) => (o.deadline ? [{ o, days: daysBetween(today, o.deadline) }] : []))
      .filter((x) => x.days >= 0 && x.days <= WINDOW_DAYS)
      .sort((x, y) => x.days - y.days || Number(y.o.priority) - Number(x.o.priority)),
    watching,
  };
}

// ---------- Email ----------

const C = {
  page: "#efe9df",
  card: "#fffdf9",
  text: "#171512",
  muted: "#6e665c",
  line: "#e3dbcf",
  walnut: "#7a4f2c",
  walnutSoft: "#f1e6d8",
  ink: "#171512",
  danger: "#a3362a",
  dangerSoft: "#f7e3de",
  warn: "#9a5b12",
  warnSoft: "#f8ebd6",
  ok: "#4d6b38",
};
const FONT = `Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`;
const SERIF = `Fraunces,Georgia,'Times New Roman',serif`;

function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

const whenLabel = (d: number) => (d === 0 ? "Today" : d === 1 ? "Tomorrow" : `${d} days`);
const tone = (d: number) => (d <= 1 ? [C.danger, C.dangerSoft] : d <= 3 ? [C.warn, C.warnSoft] : [C.walnut, C.walnutSoft]);

function badge(d: number) {
  const [fg, bg] = tone(d);
  return `<td width="78" valign="top" style="padding:14px 0 14px 16px">
    <div style="background:${bg};color:${fg};border-radius:10px;text-align:center;padding:8px 4px;font:700 13px/1.2 ${FONT}">
      ${d >= 2 ? `<div style="font:700 22px/1 ${SERIF}">${d}</div><div style="font-size:11px;letter-spacing:.04em;text-transform:uppercase;margin-top:2px">days</div>` : esc(whenLabel(d))}
    </div></td>`;
}

function section(title: string, note: string, body: string) {
  return `<tr><td style="padding:22px 24px 8px">
      <div style="font:700 11px/1 ${FONT};letter-spacing:.12em;text-transform:uppercase;color:${C.walnut}">${esc(title)}</div>
      ${note ? `<div style="font:13px/1.4 ${FONT};color:${C.muted};margin-top:6px">${note}</div>` : ""}
    </td></tr>
    <tr><td style="padding:6px 24px 4px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${C.line};border-radius:12px;border-collapse:separate;background:${C.card}">${body}</table>
    </td></tr>`;
}

// A table row whose cells get a divider underneath, except on the last row.
const row = (cells: string, last: boolean) => `<tr>${last ? cells : cells.replace(/<td([^>]*?)style="/g, `<td$1style="border-bottom:1px solid ${C.line};`)}</tr>`;

function link(href: string, label: string, strong = false) {
  return `<a href="${esc(href)}" style="color:${strong ? C.text : C.walnut};text-decoration:none;font-weight:${strong ? 700 : 600}">${label}</a>`;
}

function button(href: string, label: string) {
  return `<a href="${esc(href)}" style="display:inline-block;background:${C.ink};color:#fffdf9;text-decoration:none;font:600 13px/1 ${FONT};padding:9px 14px;border-radius:8px">${esc(label)}</a>`;
}

export function renderEmail(due: DueItem[], progress: Record<string, Progress>, plan?: Plan, careers?: CareerDigest, today = torontoToday()) {
  const app = (process.env.APP_URL || "").replace(/\/$/, "");
  const dateLine = formatDay(today, true);
  const apps = careers?.deadlines ?? [];
  const finds = (careers?.finds ?? []).filter((o) => !apps.some((x) => x.o.id === o.id)).slice(0, 3);
  const watching = careers?.watching ?? [];

  // Headline
  const soonest = due[0];
  const headline = soonest
    ? `${due.length} assignment${due.length === 1 ? "" : "s"} due this week`
    : `${apps.length} application${apps.length === 1 ? "" : "s"} closing this week`;
  const sub = [
    soonest && `Next: ${soonest.a.name}, ${whenLabel(soonest.days).toLowerCase()}`,
    apps.length && soonest && `${apps.length} application${apps.length === 1 ? "" : "s"} closing`,
    plan?.days[0]?.items.length && `${fmtHours(plan.days[0].load)} planned today`,
  ].filter(Boolean).join(" · ");

  const dueRows = due
    .map(({ a, days }, i) => {
      const p = progress[a.id];
      const pct = p?.percent ?? 0;
      const state = p ? STATUS_LABEL[p.status] : "Not started";
      const href = app ? `${app}/a/${a.id}` : a.url;
      return row(
        `${badge(days)}<td valign="top" style="padding:14px 16px">
          <div style="font:15px/1.35 ${FONT}">${link(href, esc(a.name), true)}</div>
          <div style="font:13px/1.5 ${FONT};color:${C.muted};margin-top:2px">${esc(a.courseCode)} · ${esc(formatDue(a.dueAt))} · ${esc(state)}${pct ? ` · ${pct}%` : ""}</div>
          <div style="height:4px;background:${C.line};border-radius:4px;margin-top:8px;overflow:hidden"><div style="height:4px;width:${Math.max(0, Math.min(100, pct))}%;background:${pct >= 100 ? C.ok : C.walnut}"></div></div>
        </td>`,
        i === due.length - 1,
      );
    })
    .join("");

  const todayPlan = plan?.days[0];
  const planRows = (todayPlan?.items ?? [])
    .map((it, i, all) =>
      row(
        `<td width="70" valign="top" style="padding:10px 0 10px 16px;font:700 13px/1.4 ${FONT};color:${C.walnut}">${esc(fmtHours(it.hours))}</td>
         <td style="padding:10px 16px;font:14px/1.4 ${FONT};color:${C.text}">${esc(it.title)} <span style="color:${C.muted}">· ${esc(it.courseCode)} ${esc(it.name)}</span></td>`,
        i === all.length - 1,
      ),
    )
    .join("");

  const appRows = apps
    .map(({ o, days }, i) => {
      const inApp = app ? `${app}/careers/${o.id}` : "";
      const tags = [o.priority && "★ Priority", isWatched(o, watching) && "Watching", o.status === "suggested" && "Not on your list yet"].filter(Boolean).join(" · ");
      return row(
        `${badge(days)}<td valign="top" style="padding:14px 16px">
          <div style="font:15px/1.35 ${FONT}">${inApp ? link(inApp, esc(o.title), true) : `<b>${esc(o.title)}</b>`}</div>
          <div style="font:13px/1.5 ${FONT};color:${C.muted};margin-top:2px">${esc(o.organization)}${o.location ? ` · ${esc(o.location)}` : ""} · apply by ${esc(formatDay(o.deadline))}</div>
          ${tags ? `<div style="font:600 12px/1.4 ${FONT};color:${C.walnut};margin-top:4px">${esc(tags)}</div>` : ""}
          ${o.url && !o.url.includes("google.com/search") ? `<div style="margin-top:10px">${button(o.url, "Apply")}</div>` : ""}
        </td>`,
        i === apps.length - 1,
      );
    })
    .join("");

  const findRows = finds
    .map((o, i) =>
      row(
        `<td style="padding:12px 16px">
          <div style="font:14px/1.35 ${FONT}">${link(app ? `${app}/careers/${o.id}` : o.url, esc(o.title), true)}${isWatched(o, watching) ? ` <span style="font:600 11px ${FONT};color:${C.walnut}">· Watching</span>` : ""}</div>
          <div style="font:13px/1.5 ${FONT};color:${C.muted}">${esc(o.organization)}${o.location ? ` · ${esc(o.location)}` : ""}${o.deadline ? ` · apply by ${esc(formatDay(o.deadline))}` : ""}</div>
        </td>`,
        i === finds.length - 1,
      ),
    )
    .join("");

  const html = `<!doctype html><html><body style="margin:0;padding:0;background:${C.page}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page}"><tr><td align="center" style="padding:24px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${C.card};border-radius:16px;overflow:hidden;border:1px solid ${C.line}">
    <tr><td style="height:6px;background:linear-gradient(90deg,#6b4428,#a7744a 30%,#8a5a34 55%,#b5844f 80%,#7a4f2c);background-color:${C.walnut};font-size:0;line-height:0">&nbsp;</td></tr>
    <tr><td style="background:${C.ink};padding:22px 24px">
      <div style="font:700 11px/1 ${FONT};letter-spacing:.14em;text-transform:uppercase;color:#d9c3a5">Pace · ${esc(dateLine)}</div>
      <div style="font:600 26px/1.2 ${SERIF};color:#fffdf9;margin-top:10px">${esc(headline)}</div>
      ${sub ? `<div style="font:14px/1.5 ${FONT};color:#cfc6b8;margin-top:6px">${esc(sub)}</div>` : ""}
    </td></tr>
    ${due.length ? section("Due soon", "Not submitted yet, due in the next 7 days.", dueRows) : ""}
    ${planRows ? section(`Today's plan · ${fmtHours(todayPlan!.load)}`, plan ? `${esc(PRESSURE_LABEL[plan.pressure])}: ${esc(fmtHours(plan.next7Hours))} of work this week, ${esc(fmtHours(plan.next7Capacity))} available.${plan.risks.length ? ` <b style="color:${C.danger}">${plan.risks.length} at risk.</b>` : ""}` : "", planRows) : ""}
    ${apps.length ? section("Apply this week", "Applications closing in the next 7 days.", appRows) : ""}
    ${findRows ? section("New finds", `The Scout found ${careers!.finds.length} role${careers!.finds.length === 1 ? "" : "s"} to review.${app ? ` ${link(`${app}/careers`, "Review them")}` : ""}`, findRows) : ""}
    <tr><td style="padding:22px 24px 26px;font:12px/1.6 ${FONT};color:${C.muted}">
      ${app ? `${link(app, "Open Pace")} · ${link(`${app}/settings`, "Choose courses in this email")} · ${link(`${app}/careers/profile`, "Watched companies")}<br>` : ""}
      You get this when an assignment is due in 7 days, 3 days or 2 days or less, or an application closes on the same schedule.
    </td></tr>
  </table>
</td></tr></table></body></html>`;

  const text = [
    headline + (sub ? ` (${sub})` : ""),
    ...(due.length ? ["", "Due soon:", ...due.map(({ a, days }) => `- ${whenLabel(days)}: ${a.name} (${a.courseCode}), ${formatDue(a.dueAt)}`)] : []),
    ...(todayPlan?.items.length ? ["", "Today's plan:", ...todayPlan.items.map((i) => `- ${fmtHours(i.hours)} ${i.title} (${i.courseCode} ${i.name})`)] : []),
    ...(apps.length ? ["", "Apply this week:", ...apps.map(({ o, days }) => `- ${whenLabel(days)}: ${o.organization}, ${o.title}${o.url ? ` ${o.url}` : ""}`)] : []),
    ...(finds.length ? ["", "New finds:", ...finds.map((o) => `- ${o.title}, ${o.organization}`)] : []),
    ...(app ? ["", app] : []),
  ].join("\n");

  const firstApp = apps[0];
  const subject = soonest
    ? `${soonest.days === 0 ? "Due today" : soonest.days === 1 ? "Due tomorrow" : `Due in ${soonest.days} days`}: ${soonest.a.name}${due.length > 1 ? ` (+${due.length - 1} more this week)` : ""}`
    : firstApp
      ? `${firstApp.days === 0 ? "Apply today" : `Apply ${firstApp.days === 1 ? "by tomorrow" : `within ${firstApp.days} days`}`}: ${firstApp.o.organization}, ${firstApp.o.title}`
      : "Your week at a glance";
  return { subject, html, text };
}

export async function sendReminder() {
  const { due, progress, plan, careers, send, today } = await buildReminder();
  if (!send) return { sent: false, count: due.length, reason: "Nothing due in 7 days, 3 days or 2 days or less" };

  const { subject, html, text } = renderEmail(due, progress, plan, careers, today);
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: process.env.REMINDER_FROM || "Pace <onboarding@resend.dev>",
    to: process.env.REMINDER_TO!,
    subject,
    html,
    text,
  });
  if (error) throw new Error(`Resend: ${error.message}`);
  return { sent: true, count: due.length, subject };
}
