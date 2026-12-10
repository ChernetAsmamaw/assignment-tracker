import type { Opportunity } from "./careers";

// Roles you asked to have on your list. Each one is added once, the next time the careers page
// loads; after that it's an ordinary opportunity you can edit, mark applied or delete, and it
// won't come back. Give every entry a fixed id so it can't be added twice.
export type SeedRole = Pick<Opportunity, "id" | "title" | "organization" | "kind" | "location" | "url" | "deadline" | "startDate" | "summary" | "requirements" | "notes" | "priority"> &
  Partial<Pick<Opportunity, "status" | "whyRelevant" | "source">>;

// Researched finds land as "New finds" (status suggested) for you to add or dismiss, like the Scout's.
const find = (r: Omit<SeedRole, "status" | "source" | "priority" | "notes" | "startDate"> & Partial<SeedRole>): SeedRole => ({
  status: "suggested",
  source: "agent",
  priority: false,
  notes: "Found Dec 8, 2026 from the company's posting and Canadian 2027 internship lists. Check the posting for the current deadline before applying.",
  startDate: "Summer 2027",
  ...r,
});

export const SEED_ROLES: SeedRole[] = [
  {
    id: "pfizer-stats-aiml-2027",
    title: "Statistics and AI/ML Summer Internship 2027",
    organization: "Pfizer (through AtriumWorks)",
    kind: "internship",
    location: "On-site, US (8 Pfizer sites)",
    url: "https://pfizerstatistics-internprogram-atriumworks.icims.com/jobs/intro",
    deadline: "2027-01-31",
    startDate: "Summer 2027, 12 weeks between May and September",
    summary:
      "Pfizer's summer internship program with a Statistics track and an AI/ML track; you can apply to one or both. Run jointly by Pfizer and AtriumWorks, paid $40/hr. On-site at one of: San Diego CA, Groton CT, Andover MA, Cambridge MA, New York NY, Pearl River NY, Collegeville PA or Bothell WA.",
    requirements: [
      "Active graduate student in a full-time accredited program during the internship",
      "At least one year of graduate study completed by June 2027",
      "Authorized to work in the U.S. for summer 2027",
      "On-site at one of eight Pfizer offices; housing is not provided",
    ],
    notes:
      "Rolling, highly selective recruitment, so apply early. Interviews usually run November to March. As of Nov 15, 2026 the iCIMS page said there were no openings posted yet, so check the link for when the application opens.",
    priority: true,
  },
  {
    id: "wfusm-bds-summer-2027",
    title: "Biostatistics and Data Science Summer Internship 2027",
    organization: "Wake Forest University School of Medicine",
    kind: "internship",
    location: "Winston-Salem, NC (hybrid, at least 1 day a week in person)",
    url: "https://redcap.school.wakehealth.edu/surveys/?s=XKLNWJF7LTE49EMP",
    deadline: null,
    startDate: "Summer 2027, about 8 weeks (June to July in past years)",
    summary:
      "Paid summer internship in the Department of Biostatistics and Data Science. You apply through the REDCap intake survey at the link and upload your resume there.",
    requirements: [
      "Undergraduate or graduate student in biostatistics, math, bioinformatics, epidemiology, data science or a related field",
      "U.S. citizen, permanent resident or F-1 visa holder (2026 rules)",
      "Priority to applicants living or studying in North Carolina and nearby states (2026 rules)",
    ],
    notes:
      "The survey page couldn't be read automatically, so the title and details come from the department's 2025 and 2026 postings. Check them when you open the form. The deadline was Jan 31 in both 2025 and 2026, so expect late January 2027; set the real date once you see it.",
    priority: true,
  },

  // ---- Researched Dec 8, 2026: open summer 2027 data, statistics and ML internships in Canada ----
  find({
    id: "bmo-data-scientist-2027",
    title: "Data Scientist Intern, Summer 2027 (4 months)",
    organization: "BMO",
    kind: "internship",
    location: "Toronto, ON",
    url: "https://jobs.bmo.com/ca/en/search-results?keywords=Data%20Scientist%20Intern%20Summer%202027",
    deadline: "2026-12-27",
    startDate: "May 3 to Aug 13, 2027",
    summary: "4-month data science co-op/internship at BMO's King Street office. Apply with a cover letter, resume and unofficial transcript.",
    requirements: ["Currently enrolled and returning to school after the term", "Available for the full May to August term"],
    whyRelevant: "Data science in Toronto, closing soonest of the Canadian roles.",
  }),
  find({
    id: "bmo-quant-analyst-2027",
    title: "Quantitative Analyst Co-op, Summer 2027 (4 months)",
    organization: "BMO",
    kind: "co-op",
    location: "Toronto, ON",
    url: "https://bmo.wd3.myworkdayjobs.com/External/job/Toronto-ON-CAN/Quantitative-Analyst--Summer-2027--Co-op-Internship----4-Months_R260031097",
    deadline: null,
    summary: "Quantitative analyst co-op in Toronto. Posted Nov 6, 2026.",
    requirements: ["Currently enrolled student"],
    whyRelevant: "Statistics and modelling role in Toronto.",
  }),
  find({
    id: "manulife-data-analytics-2027",
    title: "Summer Intern 2027, Data and Analytics",
    organization: "Manulife",
    kind: "internship",
    location: "Toronto, ON",
    url: "https://careers.manulife.com/global/en/job/JR26081967/Summer-Intern-2027-Data-Analytics",
    deadline: null,
    summary: "Data and analytics summer internship in Toronto.",
    requirements: ["Currently enrolled student"],
    whyRelevant: "Analytics role in Toronto at an insurer, where statistics skills are central.",
  }),
  find({
    id: "exacare-data-analytics-2027",
    title: "Data and Analytics Intern, Summer 2027",
    organization: "exacare ai",
    kind: "internship",
    location: "Toronto, ON",
    url: "https://ats.rippling.com/exacare-inc/jobs/e42f12bc-041a-4ef2-90d8-a77cd7f1f166",
    deadline: null,
    summary: "Data and analytics internship at a Toronto health-care AI company. Posted Nov 11, 2026.",
    requirements: ["Currently enrolled student"],
    whyRelevant: "Health data in Toronto, the closest Canadian match to the biostatistics programs you picked.",
  }),
  find({
    id: "capitalpower-data-science-2027",
    title: "Summer Student, Data Science (2027)",
    organization: "Capital Power",
    kind: "internship",
    location: "Edmonton, AB",
    url: "https://capitalpower.wd10.myworkdayjobs.com/External/job/Edmonton-AB/Summer-Student---Data-Science_JR807223-1",
    deadline: null,
    summary: "Summer data science student role. A Data Analytics version is also open in Calgary (JR807222). Posted Nov 12, 2026.",
    requirements: ["Currently enrolled student"],
  }),
  find({
    id: "ea-analytics-2027",
    title: "Analytics Intern, Summer 2027",
    organization: "Electronic Arts",
    kind: "internship",
    location: "Vancouver, BC",
    url: "https://jobs.ea.com/en_US/careers/JobDetail/Analytics-Intern/216232",
    deadline: null,
    summary: "Game analytics internship in Vancouver. Posted Oct 16, 2026.",
    requirements: ["Currently enrolled student"],
  }),
  find({
    id: "stripe-ml-2027",
    title: "Machine Learning Engineer Intern, Summer 2027",
    organization: "Stripe",
    kind: "internship",
    location: "Toronto, ON",
    url: "https://stripe.com/jobs/search?gh_jid=8333122",
    deadline: null,
    summary: "ML engineering internship in Toronto. Stripe also has a PhD ML intern posting (gh_jid=8328664). Posted Oct 30, 2026.",
    requirements: ["Currently enrolled student", "Strong programming alongside ML and statistics"],
  }),
  find({
    id: "qualcomm-dl-research-2027",
    title: "Deep Learning Research Intern, Summer 2027",
    organization: "Qualcomm",
    kind: "internship",
    location: "Markham, ON",
    url: "https://qualcomm.eightfold.ai/careers/job/446721913898",
    deadline: null,
    summary: "AI research internship. Qualcomm has several similar Summer 2027 ML intern postings in Markham and Vancouver.",
    requirements: ["Currently enrolled student, graduate preferred for research roles"],
  }),
  find({
    id: "rbc-amplify-data-2027",
    title: "Data Engineer, RBC Amplify 2027",
    organization: "RBC",
    kind: "internship",
    location: "Toronto, ON",
    url: "https://rbc.wd3.myworkdayjobs.com/rbcglobal1/job/TORONTO-Ontario-Canada/Data-Engineer--RBC-Amplify-2027--Toronto_R-0000191192",
    deadline: null,
    summary: "RBC's summer innovation program, working in a small team on a real business problem. Also offered in Vancouver and Calgary.",
    requirements: ["Currently enrolled student"],
  }),
];

// Finds that were added before but no longer fit your rules (outside Canada without visa
// sponsorship). Each is dismissed once if you haven't acted on it; roles you already added stay.
export const RETIRED_FINDS = [
  "lilly-ms-stats-2027", "stjude-biostat-2027", "novartis-analytics-2027", "amgen-biostat-2027", "genentech-biostat-2027",
  "astellas-biostat-2027", "astrazeneca-biostat-2027", "daiichi-biostat-2027", "jefferson-biostat-2027", "biogen-biostat-2027", "takeda-biostat-2027",
];

// Companies you asked the Scout to watch every day. Each is added to your profile's company
// list once; remove one in Profile & Scout settings and it stays removed.
export const WATCH_COMPANIES: { name: string; url: string }[] = [
  { name: "Deloitte", url: "https://www.deloitte.com/ca/en/careers/students.html" },
  { name: "KPMG", url: "https://kpmg.com/ca/en/home/careers/students.html" },
  { name: "TD", url: "https://jobs.td.com/en-CA/" },
  { name: "CIBC", url: "https://jobs.cibc.com/" },
  { name: "Digital Health Canada", url: "https://digitalhealthcanada.com/" },
];
