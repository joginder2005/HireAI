// ---------- CONFIG (injected by FastAPI / Jinja2) ----------
const R = (window.HIREAI_CONFIG && window.HIREAI_CONFIG.routes) || {};
const ROUTES = {
  register: R.register || "/auth/register",
  login: R.login || "/auth/login",
  userProfile: R.userProfile || "/users/profile",
  jobsAll: R.jobsAll || "/job/all",
  jobsCreate: R.jobsCreate || "/job/create",
  jobsRecommended: R.jobsRecommended || "/job/recommended",
  jobsExplain: (id) => `${R.jobsExplainPrefix || "/job/explain/"}${id}`,
  jobsById: (id) => `${R.jobsByIdPrefix || "/job/"}${id}`,
  profileCreate: R.profileCreate || "/profile/create",
  profileMe: R.profileMe || "/profile/me",
  uploadResume: R.uploadResume || "/profile/upload-resume",
  parseResume: R.parseResume || "/profile/parse-resume",
  analyzeResume: R.analyzeResume || "/analyze/analyze-resume",
  askResume: R.askResume || "/analyze/ask-resume",
  generateInterview: R.generateInterview || "/interview/generate-interview-questions",
  appsList: R.appsList || "/applications",
  recruiterApps: R.recruiterApps || "/applications/recruiter-applications",
  appsApply: (jobId) => `${R.appsApplyPrefix || "/applications/apply/"}${jobId}`,
  appsStatus: (appId) => `${R.appsBasePrefix || "/applications/"}${appId}/status`
};

// ---------- SHARED UI CLASSES (consistent sizing & structure) ----------
const UI = {
  btnPrimary: "inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-sm transition cursor-pointer whitespace-nowrap",
  btnPrimaryLg: "inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-sm transition cursor-pointer whitespace-nowrap",
  btnIndigoLg: "inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-sm transition cursor-pointer whitespace-nowrap",
  btnDark: "inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-900 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-sm transition cursor-pointer whitespace-nowrap",
  btnSecondary: "inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-50 text-slate-700 text-sm font-semibold rounded-xl transition cursor-pointer whitespace-nowrap",
  btnSoftBlue: "inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 disabled:opacity-50 text-blue-700 text-sm font-semibold rounded-xl transition cursor-pointer whitespace-nowrap",
  btnSoftDanger: "inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 hover:bg-red-100 border border-red-200 disabled:opacity-50 text-red-600 text-sm font-semibold rounded-xl transition cursor-pointer whitespace-nowrap",
  btnGhost: "inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-sm font-medium rounded-xl transition cursor-pointer whitespace-nowrap",
  btnHeroWhite: "inline-flex items-center justify-center gap-2 px-5 py-3 bg-white hover:bg-blue-50 text-blue-700 text-sm font-bold rounded-xl shadow-sm transition cursor-pointer whitespace-nowrap",
  btnHeroGlass: "inline-flex items-center justify-center gap-2 px-5 py-3 bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm font-semibold rounded-xl transition cursor-pointer whitespace-nowrap",
  input: "w-full px-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition",
  select: "w-full px-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition",
  label: "block text-sm font-semibold text-slate-700 mb-1.5",
  card: "bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-sm"
};

// ---------- ICONS ----------
function icon(name, cls = "w-5 h-5 shrink-0") {
  const paths = {
    dashboard: `<path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />`,
    user: `<path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />`,
    briefcase: `<path stroke-linecap="round" stroke-linejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />`,
    sparkles: `<path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />`,
    inbox: `<path stroke-linecap="round" stroke-linejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />`,
    chat: `<path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />`,
    mic: `<path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />`,
    plus: `<path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />`,
    check: `<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />`,
    upload: `<path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />`,
    copy: `<path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />`,
    arrowRight: `<path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />`
  };
  return `<svg class="${cls}" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${paths[name] || ""}</svg>`;
}

// ---------- STATE ----------
const state = {
  isSignup: false,
  token: localStorage.getItem("hireai_token") || null,
  user: JSON.parse(localStorage.getItem("hireai_user") || "null"),
  activeTab: null,
  jobs: [],
  jobsMeta: { page: 1, limit: 9, total_jobs: 0, total_pages: 1 },
  recommendedJobs: [],
  recMeta: { page: 1, limit: 9, total_pages: 1, min_score: 0 },
  applications: [],
  appStatusFilter: "all",
  appsRouteError: false,
  profile: null,
  ragResult: null,
  ragCandidateId: "",
  ragQuestion: "",
  interviewResult: null,
  intCandidateId: "",
  intJobId: "",
  jobSearch: "",
  jobLocation: "",
  jobType: "",
  jobMinExp: ""
};

const NAV_CONFIG = {
  candidate: [
    { id: "cand-dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "cand-profile", label: "My Profile & Resume", icon: "user" },
    { id: "cand-jobs", label: "Browse Jobs", icon: "briefcase" },
    { id: "cand-recommended", label: "Recommended Jobs", icon: "sparkles" },
    { id: "cand-apps", label: "My Applications", icon: "inbox" }
  ],
  recruiter: [
    { id: "rec-dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "rec-jobs", label: "Manage Jobs", icon: "briefcase" },
    { id: "rec-apps", label: "Applications", icon: "inbox" },
    { id: "rec-rag", label: "Resume RAG Q&A", icon: "chat" },
    { id: "rec-interview", label: "AI Interview Gen", icon: "mic" }
  ],
  admin: [
    { id: "adm-dashboard", label: "Overview", icon: "dashboard" },
    { id: "adm-jobs", label: "All Jobs", icon: "briefcase" },
    { id: "adm-apps", label: "All Applications", icon: "inbox" },
    { id: "rec-rag", label: "Resume RAG Q&A", icon: "chat" },
    { id: "rec-interview", label: "AI Interview Gen", icon: "mic" }
  ]
};

// ---------- UTILITIES ----------
function decodeJwt(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return {};
  }
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

async function copyText(text, label = "ID") {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    toast(`${label} copied to clipboard.`, "info");
  } catch {
    toast("Unable to copy text.", "error");
  }
}

function toast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const existing = [...container.children].find((el) => el.dataset.toastMsg === message);
  if (existing) existing.remove();
  while (container.children.length >= 4) container.firstElementChild.remove();

  const colors = {
    success: "bg-emerald-600 text-white",
    error: "bg-red-600 text-white",
    info: "bg-slate-800 text-white"
  };
  const el = document.createElement("div");
  el.dataset.toastMsg = message;
  el.className = `px-4 py-3 rounded-xl shadow-lg text-sm font-medium fade-in break-words ${colors[type] || colors.info}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 4000);
}

async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (state.token) headers["Authorization"] = `Bearer ${state.token}`;
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && state.token && !path.includes("/login")) {
    logout("Session expired. Please sign in again.");
    throw new Error("Session expired.");
  }

  if (!res.ok) {
    const msg = Array.isArray(data.detail)
      ? data.detail.map((e) => `${e.loc?.slice(1).join(".") || e.loc?.[0] || "field"}: ${e.msg}`).join(" | ")
      : (typeof data.detail === "string" ? data.detail : `Request failed (${res.status})`);
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

function extractArray(data, keys = []) {
  if (Array.isArray(data)) return data;
  for (const k of keys) {
    if (Array.isArray(data?.[k])) return data[k];
  }
  return [];
}

function getAppCandidateName(app) {
  return app.candidate_name
    || app.candidate?.full_name
    || app.candidate?.name
    || app.candidate_email
    || "Candidate";
}

function getAppCandidateEmail(app) {
  return app.candidate_email || app.candidate?.email || "";
}

function getAppJobTitle(app) {
  return app.job_title || app.job?.title || "Untitled Role";
}

function getAppJobLocation(app) {
  return app.job_location || app.job?.location || "";
}

function getAppHasResume(app) {
  return Boolean(
    app.has_resume ?? (app.candidate?.resume_analysis || app.candidate?.resume_url || app.candidate?.resume_text)
  );
}

function getCandidateOptions() {
  const map = new Map();
  for (const app of state.applications) {
    const id = String(app.candidate_id || "");
    if (!id || map.has(id)) continue;
    const skills = Array.isArray(app.candidate_skills)
      ? app.candidate_skills
      : (Array.isArray(app.candidate?.skills) ? app.candidate.skills : []);
    map.set(id, {
      id,
      name: getAppCandidateName(app),
      email: getAppCandidateEmail(app),
      skills,
      hasResume: getAppHasResume(app)
    });
  }
  return [...map.values()];
}

function getJobOptions() {
  const map = new Map();
  for (const j of state.jobs) {
    const id = String(j._id || j.id || "");
    if (!id || map.has(id)) continue;
    map.set(id, { id, title: j.title || "Untitled Role", location: j.location || "" });
  }
  for (const app of state.applications) {
    const id = String(app.job_id || "");
    if (!id || map.has(id)) continue;
    map.set(id, { id, title: getAppJobTitle(app), location: getAppJobLocation(app) });
  }
  return [...map.values()];
}

function getCleanRagSources(sources) {
  if (!Array.isArray(sources)) return [];
  return sources
    .map((src) => {
      const text = (typeof src === "string" ? src : (src?.text || "")).trim();
      if (!text) return null;
      const hasScore = typeof src === "object" && src !== null && src.score !== null && src.score !== undefined && src.score !== "";
      const rawScore = hasScore ? Number(src.score) : NaN;
      const matchPct = Number.isFinite(rawScore)
        ? Math.max(0, Math.min(100, rawScore <= 1 ? Math.round(rawScore * 100) : Math.round(rawScore)))
        : null;
      return { text, matchPct };
    })
    .filter(Boolean);
}

function statusSelectClasses(status) {
  const s = (status || "pending").toLowerCase();
  const map = {
    pending: "bg-amber-50 text-amber-800 border-amber-200",
    applied: "bg-slate-50 text-slate-700 border-slate-200",
    shortlisted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    interview: "bg-indigo-50 text-indigo-700 border-indigo-200",
    selected: "bg-blue-50 text-blue-700 border-blue-200",
    rejected: "bg-red-50 text-red-700 border-red-200"
  };
  return map[s] || map.pending;
}

function openRagForCandidate(candidateId) {
  const cid = String(candidateId || "");
  if (state.ragCandidateId !== cid) state.ragResult = null;
  state.ragCandidateId = cid;
  switchTab("rec-rag");
}

function openInterviewForApplication(candidateId, jobId) {
  const cid = String(candidateId || "");
  const jid = String(jobId || "");
  if (state.intCandidateId !== cid || state.intJobId !== jid) {
    state.interviewResult = null;
  }
  state.intCandidateId = cid;
  state.intJobId = jid;
  switchTab("rec-interview");
}

function setAppStatusFilter(status) {
  state.appStatusFilter = status || "all";
  renderView();
}

function formatCurrency(val) {
  if (val === null || val === undefined || val === "") return "—";
  const num = Number(val);
  return Number.isFinite(num) ? `₹${num.toLocaleString("en-IN")}` : "—";
}

function statusBadge(status) {
  const s = (status || "pending").toLowerCase();
  const map = {
    pending: "bg-amber-100 text-amber-800",
    applied: "bg-slate-100 text-slate-700",
    shortlisted: "bg-emerald-100 text-emerald-700",
    interview: "bg-indigo-100 text-indigo-700",
    selected: "bg-blue-100 text-blue-700",
    rejected: "bg-red-100 text-red-700",
    active: "bg-emerald-100 text-emerald-700",
    closed: "bg-slate-200 text-slate-600"
  };
  return `<span class="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full capitalize ${map[s] || map.pending}">${escapeHtml(s)}</span>`;
}

function formatRichValue(val) {
  if (val === null || val === undefined || val === "") return `<span class="text-slate-400">N/A</span>`;
  if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
    return `<p class="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">${escapeHtml(val)}</p>`;
  }
  if (Array.isArray(val)) {
    if (!val.length) return `<span class="text-sm text-slate-400">None</span>`;
    if (val.every((i) => typeof i === "string" || typeof i === "number")) {
      return `<ul class="list-disc pl-5 space-y-1.5 text-sm text-slate-700">${val.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`;
    }
    return `<div class="space-y-3">${val.map((item, idx) => `
      <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-400 mb-1.5">Item ${idx + 1}</div>
        ${formatRichValue(item)}
      </div>`).join("")}</div>`;
  }
  return `<div class="space-y-3">${Object.entries(val).map(([k, v]) => `
    <div>
      <div class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">${escapeHtml(k.replace(/_/g, " "))}</div>
      ${formatRichValue(v)}
    </div>`).join("")}</div>`;
}

// ---------- MOBILE SIDEBAR ----------
function toggleMobileSidebar(open) {
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  if (!sidebar || !backdrop) return;
  sidebar.classList.toggle("-translate-x-full", !open);
  backdrop.classList.toggle("hidden", !open);
}

// ---------- DATA FETCHING ----------
async function loadJobs(page = state.jobsMeta.page) {
  const params = new URLSearchParams();
  if (state.jobSearch) params.set("search", state.jobSearch);
  if (state.jobLocation) params.set("location", state.jobLocation);
  if (state.jobType) params.set("employment_type", state.jobType);
  if (state.jobMinExp !== "") params.set("min_experience", state.jobMinExp);
  params.set("page", String(page));
  params.set("limit", String(state.jobsMeta.limit));

  try {
    const res = await apiFetch(`${ROUTES.jobsAll}?${params.toString()}`);
    state.jobs = extractArray(res, ["jobs"]);
    state.jobsMeta = {
      ...state.jobsMeta,
      page: res.page || page,
      total_jobs: res.total_jobs ?? state.jobs.length,
      total_pages: Math.max(1, res.total_pages || 1)
    };
  } catch (err) {
    toast(err.message, "error");
  }
}

async function loadProfile() {
  if (state.user?.role !== "candidate") return;
  try {
    const res = await apiFetch(ROUTES.profileMe);
    state.profile = res.profile || null;
  } catch {
    state.profile = null;
  }
}

async function loadRecommended(page = state.recMeta.page) {
  if (state.user?.role !== "candidate") return;
  const params = new URLSearchParams({
    min_score: String(state.recMeta.min_score ?? 0),
    page: String(page),
    limit: String(state.recMeta.limit)
  });
  try {
    const res = await apiFetch(`${ROUTES.jobsRecommended}?${params.toString()}`);
    state.recommendedJobs = extractArray(res, ["recommended_jobs"]);
    state.recMeta = {
      ...state.recMeta,
      page: res.page || page,
      total_pages: Math.max(1, res.total_pages || 1)
    };
  } catch (err) {
    state.recommendedJobs = [];
    if (err.status !== 400 && err.status !== 404) {
      toast(err.message, "error");
    }
  }
}

async function loadApplications() {
  const isStaff = state.user?.role === "recruiter" || state.user?.role === "admin";
  const endpoint = isStaff ? ROUTES.recruiterApps : ROUTES.appsList;
  try {
    const res = await apiFetch(endpoint);
    state.applications = extractArray(res, ["applications", "data", "items"]);
    state.appsRouteError = false;
  } catch (err) {
    state.appsRouteError = err.status === 404;
  }
}

async function refreshAllData() {
  const btn = document.getElementById("refresh-btn");
  if (btn) btn.textContent = "Refreshing…";
  await Promise.all([loadJobs(), loadProfile(), loadApplications()]);
  if (state.activeTab === "cand-recommended") await loadRecommended();
  if (btn) btn.textContent = "Refresh";
  renderView();
}

// ---------- AUTH ----------
function togglePasswordVisibility() {
  const input = document.getElementById("auth-password");
  const btn = document.getElementById("toggle-pw-btn");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  btn.textContent = show ? "Hide" : "Show";
}

function toggleAuthMode() {
  state.isSignup = !state.isSignup;
  document.getElementById("auth-title").textContent = state.isSignup ? "Create your account" : "Sign in to HireAI";
  document.getElementById("auth-subtitle").textContent = state.isSignup
    ? "Register to get started with HireAI."
    : "Enter your credentials to access your workspace.";
  document.getElementById("auth-submit-btn").textContent = state.isSignup ? "Create Account" : "Sign In";
  document.getElementById("auth-toggle-text").textContent = state.isSignup ? "Already have an account?" : "Don't have an account?";
  document.getElementById("auth-toggle-btn").textContent = state.isSignup ? "Sign in" : "Create one";
  document.getElementById("signup-name-field").classList.toggle("hidden", !state.isSignup);
  document.getElementById("role-select-field").classList.toggle("hidden", !state.isSignup);
  document.getElementById("auth-username").required = state.isSignup;
}

async function handleAuth(e) {
  e.preventDefault();
  const username = document.getElementById("auth-username").value.trim();
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;
  const role = document.getElementById("auth-role").value;

  const btn = document.getElementById("auth-submit-btn");
  btn.disabled = true;
  btn.textContent = "Please wait…";

  try {
    if (state.isSignup) {
      await apiFetch(ROUTES.register, {
        method: "POST",
        body: JSON.stringify({ username, email, password, role })
      });
      toast("Account created! You can now sign in.");
      toggleAuthMode();
    } else {
      const res = await apiFetch(ROUTES.login, {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      state.token = res.access_token || res.token;
      const claims = decodeJwt(state.token);

      state.user = {
        id: res.user?.id || res.user?._id || claims.sub || "",
        name: res.user?.username || res.user?.name || claims.username || email.split("@")[0],
        email: res.user?.email || claims.email || email,
        role: (res.user?.role || res.role || claims.role || "candidate").toLowerCase()
      };
      localStorage.setItem("hireai_token", state.token);
      localStorage.setItem("hireai_user", JSON.stringify(state.user));
      enterApp();
      toast(`Welcome back, ${state.user.name}!`);
    }
  } catch (err) {
    toast(err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = state.isSignup ? "Create Account" : "Sign In";
  }
}

function enterApp() {
  document.getElementById("auth-screen").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
  document.getElementById("sidebar-role-badge").textContent = state.user.role;
  document.getElementById("sidebar-user-name").textContent = state.user.name;
  document.getElementById("sidebar-user-email").textContent = state.user.email;
  document.getElementById("sidebar-user-avatar").textContent = (state.user.name || "U").charAt(0).toUpperCase();

  const items = NAV_CONFIG[state.user.role] || NAV_CONFIG.candidate;
  state.activeTab = items[0].id;
  renderSidebar();
  renderView();
  refreshAllData();
}

function logout(msg = "Logged out.") {
  state.token = null;
  state.user = null;
  state.jobs = [];
  state.recommendedJobs = [];
  state.applications = [];
  state.appStatusFilter = "all";
  state.profile = null;
  state.ragResult = null;
  state.ragCandidateId = "";
  state.ragQuestion = "";
  state.interviewResult = null;
  state.intCandidateId = "";
  state.intJobId = "";
  localStorage.removeItem("hireai_token");
  localStorage.removeItem("hireai_user");
  document.getElementById("app-shell").classList.add("hidden");
  document.getElementById("auth-screen").classList.remove("hidden");
  if (msg) toast(msg, "info");
}

async function verifySession() {
  try {
    const res = await apiFetch(ROUTES.userProfile);
    const uid = escapeHtml(res.user_id || state.user.id);
    document.getElementById("user-info-content").innerHTML = `
      <div class="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm font-semibold">
        ${escapeHtml(res.message || "Protected profile verified")}
      </div>
      <div class="space-y-3 text-sm">
        <div class="flex justify-between gap-2"><span class="text-slate-500">Username</span><span class="font-semibold">${escapeHtml(state.user.name)}</span></div>
        <div class="flex justify-between gap-2"><span class="text-slate-500">Email</span><span class="font-medium truncate">${escapeHtml(state.user.email)}</span></div>
        <div class="flex justify-between gap-2"><span class="text-slate-500">Role</span><span class="font-semibold capitalize">${escapeHtml(state.user.role)}</span></div>
        <div class="pt-3 border-t border-slate-100">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-semibold uppercase tracking-wide text-slate-500">User ID</span>
            <button onclick="copyText('${uid}', 'User ID')" class="${UI.btnSoftBlue} py-1.5 px-3 text-xs">
              ${icon("copy", "w-3.5 h-3.5")} Copy
            </button>
          </div>
          <div class="font-mono text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 break-all">${uid}</div>
        </div>
      </div>`;
    document.getElementById("user-info-modal").classList.remove("hidden");
  } catch (err) {
    toast(err.message, "error");
  }
}

function closeUserInfoModal() {
  document.getElementById("user-info-modal").classList.add("hidden");
}

async function switchTab(tabId) {
  state.activeTab = tabId;
  toggleMobileSidebar(false);
  renderSidebar();
  if (tabId === "cand-recommended") await loadRecommended();
  if (tabId === "cand-profile") await loadProfile();
  renderView();
}

function renderSidebar() {
  const items = NAV_CONFIG[state.user.role] || [];
  document.getElementById("sidebar-nav").innerHTML = items.map((item) => `
    <button onclick="switchTab('${item.id}')"
      class="w-full flex items-center gap-3 text-left px-4 py-3 rounded-xl text-sm font-medium transition cursor-pointer ${
        state.activeTab === item.id
          ? "bg-blue-600 text-white shadow-sm"
          : "text-slate-300 hover:bg-slate-800 hover:text-white"
      }">
      ${icon(item.icon, "w-5 h-5 shrink-0 opacity-90")}
      <span>${escapeHtml(item.label)}</span>
    </button>
  `).join("");
}

// ---------- MODALS ----------
function openJobModal(job = null) {
  document.getElementById("job-modal-title").textContent = job ? "Edit Job Posting" : "Create New Job";
  document.getElementById("create-job-btn").textContent = job ? "Update Job" : "Post Job";
  document.getElementById("job-edit-id").value = job ? (job._id || job.id || "") : "";
  document.getElementById("job-title").value = job?.title || "";
  document.getElementById("job-location").value = job?.location || "";
  document.getElementById("job-employment-time").value = job?.employment_time || "full-time";
  document.getElementById("job-min-exp").value = job?.min_experience ?? 0;
  document.getElementById("job-max-exp").value = job?.max_experience ?? 3;
  document.getElementById("job-salary-min").value = job?.salary_min ?? 500000;
  document.getElementById("job-salary-max").value = job?.salary_max ?? 1000000;
  document.getElementById("job-education").value = job?.education_required || "";
  document.getElementById("job-skills").value = Array.isArray(job?.skills) ? job.skills.join(", ") : (job?.skills || "");
  document.getElementById("job-description").value = job?.description || "";
  document.getElementById("job-modal").classList.remove("hidden");
}

function editJobById(jobId) {
  const job = state.jobs.find((j) => (j._id || j.id) === jobId);
  if (job) openJobModal(job);
}

function closeJobModal() {
  document.getElementById("job-modal").classList.add("hidden");
  document.getElementById("create-job-form").reset();
  document.getElementById("job-edit-id").value = "";
}

async function viewJobDetail(jobId) {
  try {
    const res = await apiFetch(ROUTES.jobsById(jobId));
    const job = res.job || res;
    const skills = Array.isArray(job.skills) ? job.skills : [];
    const jid = escapeHtml(job._id || job.id || jobId);
    document.getElementById("job-detail-content").innerHTML = `
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span class="text-xs font-bold text-blue-600 uppercase tracking-wide">${escapeHtml(job.employment_time || "full-time")}</span>
          <h3 class="text-2xl font-bold text-slate-900 mt-1">${escapeHtml(job.title || "Role")}</h3>
          <p class="text-sm text-slate-500 mt-1">${escapeHtml(job.location || "Remote")}</p>
        </div>
        ${statusBadge(job.status || "active")}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div class="text-xs font-semibold text-slate-500 uppercase">Experience</div>
          <div class="text-sm font-bold text-slate-900 mt-1">${job.min_experience ?? 0}–${job.max_experience ?? 0} yrs</div>
        </div>
        <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div class="text-xs font-semibold text-slate-500 uppercase">Salary Range</div>
          <div class="text-sm font-bold text-slate-900 mt-1">${formatCurrency(job.salary_min)} – ${formatCurrency(job.salary_max)}</div>
        </div>
        <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div class="text-xs font-semibold text-slate-500 uppercase">Education</div>
          <div class="text-sm font-bold text-slate-900 mt-1">${escapeHtml(job.education_required || "Any")}</div>
        </div>
      </div>
      <div>
        <div class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">Description</div>
        <p class="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">${escapeHtml(job.description || "")}</p>
      </div>
      ${skills.length ? `
        <div>
          <div class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">Required Skills</div>
          <div class="flex flex-wrap gap-2">
            ${skills.map((s) => `<span class="px-3 py-1 text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100 rounded-full">${escapeHtml(s)}</span>`).join("")}
          </div>
        </div>` : ""}
      <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <button onclick="copyText('${jid}', 'Job ID')" class="${UI.btnGhost}" title="${jid}">
          ${icon("copy", "w-4 h-4")} Copy Job ID
        </button>
        ${state.user.role === "candidate" ? `
          <div class="flex flex-wrap gap-2.5">
            <button onclick="closeJobDetailModal(); explainJob('${jid}')" class="${UI.btnSoftBlue}">AI Match</button>
            <button onclick="closeJobDetailModal(); applyJob('${jid}')" class="${UI.btnPrimary}">Apply Now</button>
          </div>` : ""}
      </div>`;
    document.getElementById("job-detail-modal").classList.remove("hidden");
  } catch (err) {
    toast(err.message, "error");
  }
}

function closeJobDetailModal() {
  document.getElementById("job-detail-modal").classList.add("hidden");
}

function openDeleteModal(jobId) {
  const job = state.jobs.find((j) => (j._id || j.id) === jobId);
  document.getElementById("delete-job-id").value = jobId;
  document.getElementById("delete-job-title").textContent = job?.title ? `"${job.title}"` : "this job";
  document.getElementById("delete-modal").classList.remove("hidden");
}

function closeDeleteModal() {
  document.getElementById("delete-modal").classList.add("hidden");
  document.getElementById("delete-job-id").value = "";
}

function applyJob(jobId) {
  const job = state.jobs.find((j) => (j._id || j.id) === jobId)
    || state.recommendedJobs.find((j) => j.job_id === jobId);
  document.getElementById("apply-job-id").value = jobId;
  document.getElementById("apply-job-title").textContent = job?.title || job?.job_title || "Selected Position";
  const parts = [];
  if (job?.location) parts.push(job.location);
  if (job?.employment_time) parts.push(job.employment_time);
  document.getElementById("apply-job-meta").textContent = parts.join(" • ");
  document.getElementById("apply-cover-letter").value = "";
  updateCoverCount();
  document.getElementById("apply-modal").classList.remove("hidden");
}

function closeApplyModal() {
  document.getElementById("apply-modal").classList.add("hidden");
}

function updateCoverCount() {
  const len = document.getElementById("apply-cover-letter").value.trim().length;
  const el = document.getElementById("cover-letter-count");
  el.textContent = `${len} / 20 min`;
  el.className = `text-xs font-medium ${len >= 20 ? "text-emerald-600" : "text-slate-400"}`;
}

function closeExplainModal() {
  document.getElementById("explain-modal").classList.add("hidden");
}

// ---------- VIEWS ----------
function renderView() {
  const main = document.getElementById("main-content");
  const title = document.getElementById("page-title");
  const t = state.activeTab;

  // DASHBOARDS
  if (t === "cand-dashboard" || t === "rec-dashboard" || t === "adm-dashboard") {
    const isCand = state.user.role === "candidate";
    const roleLabel = state.user.role.charAt(0).toUpperCase() + state.user.role.slice(1);
    title.textContent = `${roleLabel} Dashboard`;

    const hasProfile = !!state.profile;
    const hasResumePdf = !!state.profile?.resume_url;
    const resumeReady = !!state.profile?.resume_analysis;
    const recentApps = state.applications.slice(0, 5);
    const shortlistedCount = state.applications.filter((a) => ["shortlisted", "interview", "selected"].includes((a.status || "").toLowerCase())).length;

    main.innerHTML = `
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white rounded-2xl p-7 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 shadow-md">
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-blue-100">${roleLabel} Workspace</p>
            <h2 class="text-2xl sm:text-3xl font-bold mt-1.5">Welcome back, ${escapeHtml(state.user.name)}</h2>
            <p class="text-sm sm:text-base text-blue-100/90 mt-1.5 max-w-2xl">
              ${isCand
                ? "Keep your resume updated to unlock AI-powered job matching and track every application in one place."
                : "Manage active openings, screen applicants faster, and run AI-powered resume Q&A and interview prep."}
            </p>
          </div>
          <div class="flex flex-wrap gap-3 shrink-0">
            ${isCand ? `
              <button onclick="switchTab('cand-profile')" class="${UI.btnHeroWhite}">
                ${icon("user", "w-4 h-4")} Profile &amp; Resume
              </button>
              <button onclick="switchTab('cand-recommended')" class="${UI.btnHeroGlass}">
                ${icon("sparkles", "w-4 h-4")} Recommended Jobs
              </button>
            ` : `
              <button onclick="openJobModal()" class="${UI.btnHeroWhite}">
                ${icon("plus", "w-4 h-4")} Create Job
              </button>
              <button onclick="switchTab('rec-apps')" class="${UI.btnHeroGlass}">
                ${icon("inbox", "w-4 h-4")} View Applications
              </button>
            `}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <button onclick="switchTab('${isCand ? "cand-jobs" : (state.user.role === "admin" ? "adm-jobs" : "rec-jobs")}')"
            class="text-left bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl p-6 shadow-sm hover:shadow-md transition cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-500 uppercase tracking-wide">Active Jobs</span>
              <span class="p-2.5 rounded-xl bg-blue-50 text-blue-600">${icon("briefcase", "w-5 h-5")}</span>
            </div>
            <div class="text-3xl font-extrabold text-slate-900 mt-3">${state.jobsMeta.total_jobs}</div>
            <p class="text-sm text-slate-500 mt-1">${isCand ? "Open roles to explore" : "Posted openings"}</p>
          </button>

          <button onclick="switchTab('${isCand ? "cand-profile" : (state.user.role === "admin" ? "adm-apps" : "rec-apps")}')"
            class="text-left bg-white border border-slate-200/90 hover:border-emerald-300 rounded-2xl p-6 shadow-sm hover:shadow-md transition cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-500 uppercase tracking-wide">${isCand ? "Resume & AI Status" : "Applications"}</span>
              <span class="p-2.5 rounded-xl ${isCand ? (resumeReady ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600") : "bg-indigo-50 text-indigo-600"}">
                ${icon(isCand ? "sparkles" : "inbox", "w-5 h-5")}
              </span>
            </div>
            <div class="text-3xl font-extrabold mt-3 ${isCand ? (resumeReady ? "text-emerald-600" : "text-amber-600") : "text-slate-900"}">
              ${isCand ? (resumeReady ? "Ready" : (hasProfile ? "Pending" : "Setup")) : state.applications.length}
            </div>
            <p class="text-sm text-slate-500 mt-1">
              ${isCand
                ? (resumeReady ? "Indexed for AI matching" : "Upload & process your PDF")
                : `${shortlistedCount} shortlisted or selected`}
            </p>
          </button>

          <div class="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-500 uppercase tracking-wide">${isCand ? "My Applications" : "Signed In As"}</span>
              <span class="p-2.5 rounded-xl bg-slate-100 text-slate-600">${icon(isCand ? "inbox" : "user", "w-5 h-5")}</span>
            </div>
            <div class="${isCand ? "text-3xl" : "text-xl"} font-extrabold text-slate-900 mt-3 truncate">
              ${isCand ? state.applications.length : escapeHtml(state.user.name)}
            </div>
            <p class="text-sm text-slate-500 mt-1 truncate">
              ${isCand ? "Submitted applications" : escapeHtml(state.user.email)}
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div class="${UI.card} lg:col-span-3 space-y-4">
            <div class="flex items-center justify-between gap-3">
              <div>
                <h3 class="text-lg font-bold text-slate-900">Recent Applications</h3>
                <p class="text-sm text-slate-500">${isCand ? "Latest updates on your submissions" : "Most recent candidates who applied"}</p>
              </div>
              <button onclick="switchTab('${isCand ? "cand-apps" : (state.user.role === "admin" ? "adm-apps" : "rec-apps")}')" class="${UI.btnSecondary}">
                View All ${icon("arrowRight", "w-4 h-4")}
              </button>
            </div>
            ${!recentApps.length ? `
              <div class="p-8 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center">
                <p class="text-sm font-medium text-slate-600">No applications yet.</p>
              </div>
            ` : `
              <div class="divide-y divide-slate-100">
                ${recentApps.map((app) => `
                  <div class="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div class="min-w-0">
                      <div class="text-sm font-bold text-slate-900 truncate">
                        ${escapeHtml(isCand ? getAppJobTitle(app) : getAppCandidateName(app))}
                      </div>
                      <div class="text-xs text-slate-500 mt-0.5 truncate">
                        ${escapeHtml(isCand ? (getAppJobLocation(app) || "Remote") : getAppJobTitle(app))}
                      </div>
                    </div>
                    ${statusBadge(app.status || "pending")}
                  </div>`).join("")}
              </div>`}
          </div>

          <div class="${UI.card} lg:col-span-2 space-y-4">
            <h3 class="text-lg font-bold text-slate-900">${isCand ? "AI Readiness Checklist" : "Quick Actions"}</h3>
            ${isCand ? `
              <div class="space-y-3">
                ${[
                  { done: hasProfile, label: "Create candidate profile", sub: "Add contact details, skills & experience" },
                  { done: hasResumePdf, label: "Upload PDF resume", sub: "Attach your latest CV" },
                  { done: resumeReady, label: "Complete AI analysis", sub: "Unlock match scores & recommendations" }
                ].map((step) => `
                  <div class="flex items-start gap-3 p-3.5 rounded-xl border ${step.done ? "bg-emerald-50/70 border-emerald-200" : "bg-slate-50 border-slate-200"}">
                    <span class="mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${step.done ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-500"}">
                      ${icon("check", "w-3.5 h-3.5")}
                    </span>
                    <div>
                      <div class="text-sm font-semibold text-slate-900">${step.label}</div>
                      <div class="text-xs text-slate-500 mt-0.5">${step.sub}</div>
                    </div>
                  </div>`).join("")}
              </div>
              <button onclick="switchTab('cand-profile')" class="${UI.btnPrimaryLg} w-full">
                ${resumeReady ? "Manage Profile & Resume" : "Finish Setup"}
              </button>
            ` : `
              <div class="space-y-3">
                <button onclick="openJobModal()" class="${UI.btnPrimaryLg} w-full justify-start">
                  ${icon("plus", "w-5 h-5")} Post a New Job
                </button>
                <button onclick="switchTab('rec-rag')" class="${UI.btnSoftBlue} w-full py-3 justify-start">
                  ${icon("chat", "w-5 h-5")} Ask AI About a Resume
                </button>
                <button onclick="switchTab('rec-interview')" class="${UI.btnSecondary} w-full py-3 justify-start">
                  ${icon("mic", "w-5 h-5")} Generate Interview Questions
                </button>
              </div>
            `}
          </div>
        </div>
      </div>`;
    return;
  }

  // CANDIDATE PROFILE + ONE-CLICK RESUME PIPELINE
  if (t === "cand-profile") {
    title.textContent = "My Profile & Resume";
    const p = state.profile || {};
    const isExisting = !!state.profile;
    const analysis = p.resume_analysis;
    const resumeBadge = analysis
      ? `<span class="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700">Processed &amp; Ready</span>`
      : (p.resume_url
        ? `<span class="px-3 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">Uploaded — Needs Processing</span>`
        : `<span class="px-3 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-600">Not Uploaded</span>`);

    main.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-6">
        <div class="${UI.card}">
          <h2 class="text-lg font-bold text-slate-900">${isExisting ? "Profile Details" : "Create Candidate Profile"}</h2>
          <p class="text-sm text-slate-500 mt-1 mb-6">
            ${isExisting ? "Keep your contact info, skills, and experience up to date." : "Create your profile first to unlock PDF resume upload and AI job matching."}
          </p>
          <form onsubmit="handleSaveProfile(event)" class="space-y-5">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label class="${UI.label}">Full Name * (min 2 chars)</label>
                <input id="prof-name" type="text" required minlength="2" value="${escapeHtml(p.full_name || p.name || state.user.name)}" class="${UI.input}" />
              </div>
              <div>
                <label class="${UI.label}">Phone *</label>
                <input id="prof-phone" type="text" required value="${escapeHtml(p.phone || "")}" placeholder="+91 9876543210" class="${UI.input}" />
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label class="${UI.label}">Education *</label>
                <input id="prof-edu" type="text" required value="${escapeHtml(p.education || "")}" placeholder="B.Tech / B.E CSE" class="${UI.input}" />
              </div>
              <div>
                <label class="${UI.label}">Experience (Years) *</label>
                <input id="prof-exp" type="number" required min="0" step="1" value="${escapeHtml(p.experience ?? 0)}" class="${UI.input}" />
              </div>
            </div>
            <div>
              <label class="${UI.label}">Skills * (comma-separated, min 1)</label>
              <input id="prof-skills" type="text" required value="${escapeHtml(Array.isArray(p.skills) ? p.skills.join(", ") : (p.skills || ""))}" placeholder="Python, FastAPI, MongoDB, SQL" class="${UI.input}" />
            </div>
            <div class="pt-1">
              <button id="prof-save-btn" type="submit" class="${UI.btnPrimaryLg}">
                ${isExisting ? "Update Profile" : "Create Profile"}
              </button>
            </div>
          </form>
        </div>

        <div class="${UI.card} space-y-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="flex flex-wrap items-center gap-2.5">
                <h2 class="text-lg font-bold text-slate-900">Resume (PDF)</h2>
                ${resumeBadge}
              </div>
              <p class="text-sm text-slate-500 mt-1">One click uploads your PDF, indexes it, and runs AI resume analysis.</p>
            </div>
            ${p.resume_url ? `<a href="${escapeHtml(p.resume_url)}" target="_blank" rel="noopener noreferrer" class="${UI.btnSoftBlue}">View Current PDF</a>` : ""}
          </div>

          ${!isExisting ? `
            <div class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-sm">
              Save your profile details above first to enable PDF resume upload.
            </div>
          ` : `
            <div class="p-5 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl">
              <input id="resume-file" type="file" accept=".pdf,application/pdf"
                class="block w-full text-sm text-slate-700 file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer" />
            </div>
            <div class="flex flex-wrap gap-3">
              <button id="upload-process-btn" onclick="uploadAndProcessResume()" class="${UI.btnIndigoLg}">
                ${icon("upload", "w-4 h-4")} Upload &amp; Process Resume
              </button>
              ${p.resume_url && !analysis ? `
                <button id="reprocess-btn" onclick="reprocessExistingResume()" class="${UI.btnSecondary} py-3 px-5">
                  Process Current PDF
                </button>` : ""}
            </div>
            ${analysis ? `
              <div class="pt-4 border-t border-slate-100 text-sm text-slate-600 flex flex-wrap gap-x-6 gap-y-2">
                <span><strong>Status:</strong> Ready for AI matching &amp; recruiter Q&amp;A</span>
                ${Array.isArray(analysis.skills) ? `<span><strong>Detected Skills:</strong> ${analysis.skills.length}</span>` : ""}
                ${p.resume_text ? `<span><strong>Extracted Length:</strong> ${p.resume_text.length.toLocaleString()} chars</span>` : ""}
              </div>` : ""}
          `}
        </div>
      </div>`;
    return;
  }

  // JOBS BOARD (Candidate / Recruiter / Admin)
  if (t === "cand-jobs" || t === "rec-jobs" || t === "adm-jobs") {
    title.textContent = t === "rec-jobs" ? "Manage Jobs" : (t === "adm-jobs" ? "All Jobs" : "Browse Jobs");
    const canManage = state.user.role === "recruiter" || state.user.role === "admin";
    const { page, total_pages, total_jobs } = state.jobsMeta;
    const hasFilters = !!(state.jobSearch || state.jobLocation || state.jobType || state.jobMinExp !== "");

    main.innerHTML = `
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <span class="text-sm font-semibold text-slate-700">${total_jobs} job opening${total_jobs === 1 ? "" : "s"}</span>
            ${canManage ? `<button onclick="openJobModal()" class="${UI.btnPrimary}">${icon("plus", "w-4 h-4")} Create Job</button>` : ""}
          </div>
          <form onsubmit="handleJobSearch(event)" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input id="search-input" type="text" value="${escapeHtml(state.jobSearch)}" placeholder="Search job title…" class="${UI.input} lg:col-span-2" />
            <input id="location-input" type="text" value="${escapeHtml(state.jobLocation)}" placeholder="Location…" class="${UI.input}" />
            <select id="type-input" class="${UI.select}">
              <option value="">All Types</option>
              <option value="full-time" ${state.jobType === "full-time" ? "selected" : ""}>Full-time</option>
              <option value="part-time" ${state.jobType === "part-time" ? "selected" : ""}>Part-time</option>
              <option value="internship" ${state.jobType === "internship" ? "selected" : ""}>Internship</option>
              <option value="contract" ${state.jobType === "contract" ? "selected" : ""}>Contract</option>
            </select>
            <input id="min-exp-input" type="number" min="0" value="${escapeHtml(state.jobMinExp)}" placeholder="Max yrs exp" class="${UI.input}" />
            <div class="flex gap-2">
              <button type="submit" class="${UI.btnDark} flex-1">Filter</button>
              ${hasFilters ? `<button type="button" onclick="resetJobFilters()" class="${UI.btnSecondary}">Clear</button>` : ""}
            </div>
          </form>
        </div>

        ${!state.jobs.length ? `
          <div class="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm space-y-3">
            <p class="text-base font-bold text-slate-800">No jobs found.</p>
            <p class="text-sm text-slate-500">${canManage ? "Post your first job opening to start receiving applications." : "Try clearing your filters or check back soon."}</p>
            ${canManage ? `<button onclick="openJobModal()" class="${UI.btnPrimaryLg} mt-2">${icon("plus", "w-4 h-4")} Post a Job</button>` : ""}
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            ${state.jobs.map((job) => {
              const jid = escapeHtml(job._id || job.id || "");
              const skills = Array.isArray(job.skills) ? job.skills : [];
              return `
                <div class="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition">
                  <div>
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-bold uppercase tracking-wide text-blue-600">${escapeHtml(job.employment_time || "full-time")}</span>
                      ${statusBadge(job.status || "active")}
                    </div>
                    <h3 class="text-lg font-bold mt-2.5 text-slate-900">${escapeHtml(job.title || "Untitled Role")}</h3>
                    <div class="text-sm text-slate-500 mt-1">${escapeHtml(job.location || "Remote")} &bull; ${job.min_experience ?? 0}–${job.max_experience ?? 0} yrs</div>
                    <div class="text-sm font-semibold text-slate-800 mt-2">${formatCurrency(job.salary_min)} – ${formatCurrency(job.salary_max)}</div>
                    ${job.description ? `<p class="text-sm text-slate-600 mt-3 line-clamp-3 leading-relaxed">${escapeHtml(job.description)}</p>` : ""}
                    ${skills.length ? `
                      <div class="mt-4 flex flex-wrap gap-2">
                        ${skills.slice(0, 5).map((s) => `<span class="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg">${escapeHtml(s)}</span>`).join("")}
                        ${skills.length > 5 ? `<span class="px-2.5 py-1 text-xs font-medium text-slate-400">+${skills.length - 5}</span>` : ""}
                      </div>` : ""}
                  </div>

                  <div class="mt-5 pt-4 border-t border-slate-100">
                    ${state.user.role === "candidate" ? `
                      <div class="flex flex-wrap gap-2.5">
                        <button onclick="applyJob('${jid}')" class="${UI.btnPrimary} flex-1">Apply Now</button>
                        <button onclick="explainJob('${jid}')" class="${UI.btnSoftBlue}">AI Match</button>
                        <button onclick="viewJobDetail('${jid}')" class="${UI.btnSecondary}">Details</button>
                      </div>
                    ` : `
                      <div class="flex flex-wrap items-center gap-2">
                        <button onclick="viewJobDetail('${jid}')" class="${UI.btnSecondary} flex-1">View</button>
                        <button onclick="editJobById('${jid}')" class="${UI.btnSoftBlue} flex-1">Edit</button>
                        <button onclick="openDeleteModal('${jid}')" class="${UI.btnSoftDanger}">Delete</button>
                        <button onclick="copyText('${jid}', 'Job ID')" class="${UI.btnGhost} px-2.5" title="Copy Job ID (${jid})" aria-label="Copy Job ID">
                          ${icon("copy", "w-4 h-4")}
                        </button>
                      </div>
                    `}
                  </div>
                </div>`;
            }).join("")}
          </div>

          ${total_pages > 1 ? `
            <div class="pt-2 flex items-center justify-center gap-4">
              <button onclick="changeJobPage(${page - 1})" ${page <= 1 ? "disabled" : ""} class="${UI.btnSecondary} px-5">Previous</button>
              <span class="text-sm font-semibold text-slate-600">Page ${page} of ${total_pages}</span>
              <button onclick="changeJobPage(${page + 1})" ${page >= total_pages ? "disabled" : ""} class="${UI.btnSecondary} px-5">Next</button>
            </div>` : ""}
        `}
      </div>`;
    return;
  }

  // RECOMMENDED JOBS
  if (t === "cand-recommended") {
    title.textContent = "Recommended Jobs";
    const { page, total_pages, min_score } = state.recMeta;
    main.innerHTML = `
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/90 rounded-2xl px-5 py-4 shadow-sm">
          <div class="flex flex-wrap items-center gap-4">
            <label for="rec-score-input" class="text-sm font-semibold text-slate-700">Min Match Score:</label>
            <input id="rec-score-input" type="range" min="0" max="100" step="5" value="${min_score}"
              oninput="document.getElementById('rec-score-val').textContent = this.value + '%'" class="w-40 accent-blue-600 cursor-pointer" />
            <span id="rec-score-val" class="text-sm font-bold text-blue-600 w-10">${min_score}%</span>
            <button onclick="applyRecFilter()" class="${UI.btnDark}">Apply Filter</button>
          </div>
          <span class="text-sm text-slate-500">Matched from your AI resume analysis</span>
        </div>

        ${!state.recommendedJobs.length ? `
          <div class="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm space-y-2">
            <p class="text-base font-bold text-slate-800">No recommended jobs found at ${min_score}% or higher.</p>
            <p class="text-sm text-slate-500">Make sure you uploaded &amp; processed your PDF resume in <strong>My Profile &amp; Resume</strong>, and try lowering the score filter above.</p>
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            ${state.recommendedJobs.map((item) => {
              const score = Math.max(0, Math.min(100, Math.round(item.final_score ?? 0)));
              const jid = escapeHtml(item.job_id || "");
              const barColor = score >= 75 ? "bg-emerald-500" : (score >= 50 ? "bg-blue-500" : "bg-amber-500");
              return `
                <div class="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5 shadow-sm hover:shadow-md transition">
                  <div class="flex items-start justify-between gap-3">
                    <h3 class="text-lg font-bold text-slate-900">${escapeHtml(item.job_title || item.title || "Recommended Role")}</h3>
                    <span class="px-3 py-1 text-sm font-bold rounded-full bg-emerald-100 text-emerald-700 shrink-0">${score}%</span>
                  </div>
                  <div>
                    <div class="text-xs font-semibold text-slate-500 mb-1.5">AI Match Score</div>
                    <div class="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div class="h-full ${barColor} rounded-full transition-all" style="width:${score}%"></div>
                    </div>
                  </div>
                  <div class="flex flex-wrap gap-2.5 pt-1">
                    <button onclick="applyJob('${jid}')" class="${UI.btnPrimary} flex-1">Apply Now</button>
                    <button onclick="explainJob('${jid}')" class="${UI.btnSoftBlue}">Explain Match</button>
                  </div>
                </div>`;
            }).join("")}
          </div>
          ${total_pages > 1 ? `
            <div class="pt-2 flex items-center justify-center gap-4">
              <button onclick="changeRecPage(${page - 1})" ${page <= 1 ? "disabled" : ""} class="${UI.btnSecondary} px-5">Previous</button>
              <span class="text-sm font-semibold text-slate-600">Page ${page} of ${total_pages}</span>
              <button onclick="changeRecPage(${page + 1})" ${page >= total_pages ? "disabled" : ""} class="${UI.btnSecondary} px-5">Next</button>
            </div>` : ""}
        `}
      </div>`;
    return;
  }

  // APPLICATIONS PIPELINE
  if (t === "cand-apps" || t === "rec-apps" || t === "adm-apps") {
    const isStaff = state.user.role !== "candidate";
    title.textContent = isStaff ? "Applications Pipeline" : "My Applications";

    if (!state.applications.length) {
      main.innerHTML = `
        <div class="max-w-4xl mx-auto bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm space-y-2">
          <p class="text-base font-bold text-slate-800">No applications yet.</p>
          <p class="text-sm text-slate-500">
            ${state.appsRouteError
              ? "Could not load the applications list. Verify ROUTES_CONFIG in backend/main.py."
              : "Applications will appear here as soon as candidates apply."}
          </p>
        </div>`;
      return;
    }

    const filterTabs = ["all", "pending", "shortlisted", "interview", "selected", "rejected"];
    const counts = { all: state.applications.length };
    for (const app of state.applications) {
      const s = (app.status || "pending").toLowerCase();
      counts[s] = (counts[s] || 0) + 1;
    }
    const filteredApps = state.appStatusFilter === "all"
      ? state.applications
      : state.applications.filter((a) => (a.status || "pending").toLowerCase() === state.appStatusFilter);

    main.innerHTML = `
      <div class="max-w-7xl mx-auto space-y-5">
        <div class="flex flex-wrap gap-2.5">
          ${filterTabs.filter((k) => k === "all" || counts[k]).map((k) => {
            const active = state.appStatusFilter === k;
            const label = k.charAt(0).toUpperCase() + k.slice(1);
            return `
              <button onclick="setAppStatusFilter('${k}')"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }">
                <span>${label}</span>
                <span class="px-2 py-0.5 text-xs rounded-full ${active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}">${counts[k] || 0}</span>
              </button>`;
          }).join("")}
        </div>

        <div class="bg-white border border-slate-200/90 rounded-2xl overflow-x-auto shadow-sm">
          ${!filteredApps.length ? `
            <div class="p-10 text-center text-sm text-slate-500">No applications with status <strong>${escapeHtml(state.appStatusFilter)}</strong>.</div>
          ` : `
            <table class="w-full text-sm text-left">
              <thead class="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500 tracking-wide">
                <tr>
                  <th class="px-6 py-4">${isStaff ? "Candidate" : "Job"}</th>
                  <th class="px-6 py-4">${isStaff ? "Applied For" : "Location"}</th>
                  <th class="px-6 py-4">Status</th>
                  ${isStaff ? `<th class="px-6 py-4 text-right">AI Tools</th>` : ""}
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${filteredApps.map((app) => {
                  const aid = escapeHtml(app._id || app.id || "");
                  const cid = escapeHtml(app.candidate_id || "");
                  const jid = escapeHtml(app.job_id || "");
                  const candName = getAppCandidateName(app);
                  const candEmail = getAppCandidateEmail(app);
                  const hasResume = getAppHasResume(app);
                  const jobTitle = getAppJobTitle(app);
                  const jobLoc = getAppJobLocation(app);
                  const currentStatus = (app.status || "pending").toLowerCase();
                  const statuses = ["pending", "shortlisted", "interview", "selected", "rejected"];
                  const statusOptions = statuses.includes(currentStatus) ? statuses : [currentStatus, ...statuses];

                  return `
                    <tr class="hover:bg-slate-50/70 transition">
                      <td class="px-6 py-4">
                        ${isStaff ? `
                          <div class="flex flex-wrap items-center gap-2">
                            <span class="font-bold text-slate-900">${escapeHtml(candName)}</span>
                            ${hasResume
                              ? `<span class="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Resume</span>`
                              : `<span class="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-500">No PDF</span>`}
                          </div>
                          ${candEmail ? `<div class="text-xs text-slate-500 mt-1">${escapeHtml(candEmail)}</div>` : ""}
                        ` : `
                          <div class="font-bold text-slate-900">${escapeHtml(jobTitle)}</div>
                        `}
                      </td>
                      <td class="px-6 py-4">
                        ${isStaff ? `
                          <div class="font-semibold text-slate-800">${escapeHtml(jobTitle)}</div>
                          ${jobLoc ? `<div class="text-xs text-slate-500 mt-1">${escapeHtml(jobLoc)}</div>` : ""}
                        ` : `
                          <div class="text-slate-700">${escapeHtml(jobLoc || "—")}</div>
                        `}
                      </td>
                      <td class="px-6 py-4">
                        ${isStaff ? `
                          <select onchange="updateAppStatus('${aid}', this.value)"
                            class="min-w-[140px] px-3.5 py-2 text-sm font-semibold rounded-xl border capitalize focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${statusSelectClasses(currentStatus)}">
                            ${statusOptions.map((st) => `
                              <option value="${st}" ${currentStatus === st ? "selected" : ""} class="bg-white text-slate-900 capitalize">
                                ${st.charAt(0).toUpperCase() + st.slice(1)}
                              </option>`).join("")}
                          </select>
                        ` : statusBadge(currentStatus)}
                      </td>
                      ${isStaff ? `
                        <td class="px-6 py-4 text-right whitespace-nowrap">
                          <div class="inline-flex items-center gap-2.5">
                            <button onclick="openRagForCandidate('${cid}')" class="${UI.btnSecondary}">
                              ${icon("chat", "w-4 h-4")} Ask AI
                            </button>
                            <button onclick="openInterviewForApplication('${cid}', '${jid}')" class="${UI.btnSoftBlue}">
                              ${icon("mic", "w-4 h-4")} Interview Prep
                            </button>
                          </div>
                        </td>` : ""}
                    </tr>`;
                }).join("")}
              </tbody>
            </table>
          `}
        </div>
      </div>`;
    return;
  }

  // RECRUITER / ADMIN: RESUME RAG Q&A
  if (t === "rec-rag") {
    title.textContent = "Resume RAG Q&A";
    const candidates = getCandidateOptions();
    const answeredCand = candidates.find((c) => c.id === String(state.ragResult?.candidate_id || state.ragCandidateId));
    const cleanSources = getCleanRagSources(state.ragResult?.sources);

    main.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-6">
        <div class="${UI.card} space-y-5">
          <div>
            <h2 class="text-lg font-bold text-slate-900">Ask AI About a Candidate's Resume</h2>
            <p class="text-sm text-slate-500 mt-1">Select a candidate and ask any question about their experience, skills, or projects.</p>
          </div>

          ${!candidates.length ? `
            <div class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-sm">
              No candidates available yet. Once a candidate applies to one of your jobs, they will appear here automatically.
            </div>
          ` : `
            <form onsubmit="askRag(event)" class="space-y-5">
              <div>
                <label for="rag-cand-id" class="${UI.label}">Candidate *</label>
                <select id="rag-cand-id" required class="${UI.select} py-3">
                  <option value="">Select a candidate…</option>
                  ${candidates.map((c) => {
                    const skillHint = c.skills.length ? ` • ${c.skills.slice(0, 3).join(", ")}` : "";
                    const pdfHint = c.hasResume ? "" : " (No resume uploaded)";
                    const label = `${c.name}${c.email ? ` — ${c.email}` : ""}${skillHint}${pdfHint}`;
                    return `<option value="${escapeHtml(c.id)}" ${state.ragCandidateId === c.id ? "selected" : ""}>${escapeHtml(label)}</option>`;
                  }).join("")}
                </select>
              </div>
              <div>
                <label for="rag-question" class="${UI.label}">Question * (min 3 chars)</label>
                <textarea id="rag-question" rows="4" required minlength="3"
                  placeholder="What FastAPI, MongoDB, or AI projects has this candidate built?"
                  class="${UI.input}">${escapeHtml(state.ragQuestion)}</textarea>
              </div>
              <button id="rag-submit-btn" type="submit" class="${UI.btnPrimaryLg}">
                ${icon("chat", "w-4 h-4")} Ask AI
              </button>
            </form>
          `}
        </div>

        ${state.ragResult ? `
          <div class="${UI.card} space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-base font-bold text-slate-900">AI Answer</h3>
              <span class="px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-600">${escapeHtml(answeredCand?.name || "Candidate")}</span>
            </div>
            <div class="p-5 bg-blue-50/60 border border-blue-100 rounded-xl text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">${escapeHtml(state.ragResult.answer || "")}</div>
            ${cleanSources.length ? `
              <details class="pt-3 border-t border-slate-100">
                <summary class="text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer select-none">
                  View supporting resume excerpts (${cleanSources.length})
                </summary>
                <div class="mt-3 space-y-3">
                  ${cleanSources.map((src) => `
                    <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 leading-relaxed space-y-2">
                      ${src.matchPct !== null ? `<div class="flex justify-end"><span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">${src.matchPct}% relevant</span></div>` : ""}
                      <p class="whitespace-pre-wrap">${escapeHtml(src.text)}</p>
                    </div>`).join("")}
                </div>
              </details>` : ""}
          </div>` : ""}
      </div>`;
    return;
  }

  // RECRUITER / ADMIN: AI INTERVIEW GENERATOR
  if (t === "rec-interview") {
    title.textContent = "AI Interview Question Generator";
    const candidates = getCandidateOptions();
    const jobOptions = getJobOptions();

    main.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-6">
        <div class="${UI.card} space-y-5">
          <div>
            <h2 class="text-lg font-bold text-slate-900">Generate Tailored Interview Questions</h2>
            <p class="text-sm text-slate-500 mt-1">Select a candidate and target role to generate customized questions using their resume and the job description.</p>
          </div>

          ${!candidates.length || !jobOptions.length ? `
            <div class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-sm">
              ${!jobOptions.length
                ? "Create a job posting first to generate tailored interview questions."
                : "No candidates available yet. Once someone applies to your job, you can select them here."}
            </div>
          ` : `
            <form onsubmit="generateQuestions(event)" class="space-y-5">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label for="int-cand-id" class="${UI.label}">Candidate *</label>
                  <select id="int-cand-id" required class="${UI.select} py-3">
                    <option value="">Select a candidate…</option>
                    ${candidates.map((c) => {
                      const pdfHint = c.hasResume ? "" : " (No resume uploaded)";
                      const label = `${c.name}${c.email ? ` — ${c.email}` : ""}${pdfHint}`;
                      return `<option value="${escapeHtml(c.id)}" ${state.intCandidateId === c.id ? "selected" : ""}>${escapeHtml(label)}</option>`;
                    }).join("")}
                  </select>
                </div>
                <div>
                  <label for="int-job-id" class="${UI.label}">Job Role *</label>
                  <select id="int-job-id" required class="${UI.select} py-3">
                    <option value="">Select a job…</option>
                    ${jobOptions.map((j) => {
                      const label = `${j.title}${j.location ? ` — ${j.location}` : ""}`;
                      return `<option value="${escapeHtml(j.id)}" ${state.intJobId === j.id ? "selected" : ""}>${escapeHtml(label)}</option>`;
                    }).join("")}
                  </select>
                </div>
              </div>
              <button id="int-submit-btn" type="submit" class="${UI.btnPrimaryLg}">
                ${icon("sparkles", "w-4 h-4")} Generate Interview Questions
              </button>
            </form>
          `}
        </div>

        ${state.interviewResult ? `
          <div class="${UI.card} space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <h3 class="text-lg font-bold text-slate-900">${escapeHtml(state.interviewResult.job_title || "Interview Script")}</h3>
              <span class="text-xs font-medium text-slate-500">${escapeHtml(state.interviewResult.generated_at ? new Date(state.interviewResult.generated_at).toLocaleString() : "")}</span>
            </div>
            ${formatRichValue(state.interviewResult.interview_questions || state.interviewResult)}
          </div>` : ""}
      </div>`;
  }
}

// ---------- ACTIONS ----------
async function handleJobSearch(e) {
  e.preventDefault();
  state.jobSearch = document.getElementById("search-input").value.trim();
  state.jobLocation = document.getElementById("location-input").value.trim();
  state.jobType = document.getElementById("type-input").value;
  state.jobMinExp = document.getElementById("min-exp-input").value.trim();
  await loadJobs(1);
  renderView();
}

async function resetJobFilters() {
  state.jobSearch = "";
  state.jobLocation = "";
  state.jobType = "";
  state.jobMinExp = "";
  await loadJobs(1);
  renderView();
}

async function changeJobPage(page) {
  if (page < 1 || page > state.jobsMeta.total_pages) return;
  await loadJobs(page);
  renderView();
}

async function applyRecFilter() {
  state.recMeta.min_score = Number(document.getElementById("rec-score-input").value || 0);
  await loadRecommended(1);
  renderView();
}

async function changeRecPage(page) {
  if (page < 1 || page > state.recMeta.total_pages) return;
  await loadRecommended(page);
  renderView();
}

async function handleSaveJob(e) {
  e.preventDefault();
  const editId = document.getElementById("job-edit-id").value.trim();
  const skills = document.getElementById("job-skills").value.split(",").map((s) => s.trim()).filter(Boolean);
  const minExp = Number(document.getElementById("job-min-exp").value || 0);
  const maxExp = Number(document.getElementById("job-max-exp").value || 0);
  const salaryMin = Number(document.getElementById("job-salary-min").value || 0);
  const salaryMax = Number(document.getElementById("job-salary-max").value || 0);

  if (!skills.length) return toast("Please enter at least one required skill.", "error");
  if (maxExp < minExp) return toast("Max experience cannot be less than min experience.", "error");
  if (salaryMax < salaryMin) return toast("Salary max cannot be less than salary min.", "error");

  const payload = {
    title: document.getElementById("job-title").value.trim(),
    description: document.getElementById("job-description").value.trim(),
    skills,
    location: document.getElementById("job-location").value.trim(),
    employment_time: document.getElementById("job-employment-time").value,
    education_required: document.getElementById("job-education").value.trim() || null,
    min_experience: minExp,
    max_experience: maxExp,
    salary_min: salaryMin,
    salary_max: salaryMax
  };

  const btn = document.getElementById("create-job-btn");
  btn.disabled = true;
  btn.textContent = "Saving…";

  try {
    if (editId) {
      await apiFetch(ROUTES.jobsById(editId), { method: "PATCH", body: JSON.stringify(payload) });
      toast("Job updated successfully!");
    } else {
      await apiFetch(ROUTES.jobsCreate, { method: "POST", body: JSON.stringify(payload) });
      toast("Job posted successfully!");
    }
    closeJobModal();
    await loadJobs(editId ? state.jobsMeta.page : 1);
    renderView();
  } catch (err) {
    toast(err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = editId ? "Update Job" : "Post Job";
  }
}

async function confirmDeleteJob() {
  const jobId = document.getElementById("delete-job-id").value;
  if (!jobId) return;
  const btn = document.getElementById("delete-confirm-btn");
  btn.disabled = true;
  btn.textContent = "Deleting…";

  try {
    await apiFetch(ROUTES.jobsById(jobId), { method: "DELETE" });
    toast("Job deleted.", "info");
    closeDeleteModal();
    await loadJobs();
    renderView();
  } catch (err) {
    toast(err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Delete Job";
  }
}

async function explainJob(jobId) {
  try {
    const res = await apiFetch(ROUTES.jobsExplain(jobId));
    const m = res.match_result || {};
    const score = m.final_score != null ? Math.round(m.final_score) : null;

    document.getElementById("explain-content").innerHTML = `
      ${score !== null ? `
        <div class="p-5 bg-gradient-to-r from-emerald-50 to-blue-50 border border-emerald-200 rounded-xl flex items-center justify-between gap-4">
          <div>
            <div class="text-xs font-bold uppercase tracking-wide text-emerald-700">Overall Match Score</div>
            <div class="text-sm text-slate-600 mt-1">${escapeHtml(m.job_title || "")}</div>
          </div>
          <div class="text-4xl font-extrabold text-emerald-700">${score}%</div>
        </div>` : ""}
      <div>
        <div class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">Score Breakdown</div>
        ${formatRichValue(m)}
      </div>
      <div class="pt-4 border-t border-slate-100">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">AI Explanation</div>
        <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          ${formatRichValue(res.ai_explanation)}
        </div>
      </div>`;
    document.getElementById("explain-modal").classList.remove("hidden");
  } catch (err) {
    toast(err.message, "error");
  }
}

async function handleSaveProfile(e) {
  e.preventDefault();
  const skills = document.getElementById("prof-skills").value.split(",").map((s) => s.trim()).filter(Boolean);
  if (!skills.length) return toast("Please enter at least one skill.", "error");

  const payload = {
    full_name: document.getElementById("prof-name").value.trim(),
    phone: document.getElementById("prof-phone").value.trim(),
    skills,
    education: document.getElementById("prof-edu").value.trim(),
    experience: parseInt(document.getElementById("prof-exp").value || "0", 10)
  };

  const btn = document.getElementById("prof-save-btn");
  btn.disabled = true;
  btn.textContent = "Saving…";

  try {
    if (state.profile) {
      await apiFetch(ROUTES.profileMe, { method: "PATCH", body: JSON.stringify(payload) });
      toast("Profile updated!");
    } else {
      await apiFetch(ROUTES.profileCreate, { method: "POST", body: JSON.stringify(payload) });
      toast("Profile created!");
    }
    await loadProfile();
    renderView();
  } catch (err) {
    toast(err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = state.profile ? "Update Profile" : "Create Profile";
  }
}

async function uploadAndProcessResume() {
  const fileInput = document.getElementById("resume-file");
  if (!fileInput || !fileInput.files.length) return toast("Please select a PDF file first.", "error");
  const file = fileInput.files[0];
  if (!file.name.toLowerCase().endsWith(".pdf")) return toast("Only PDF files are supported.", "error");

  const btn = document.getElementById("upload-process-btn");
  btn.disabled = true;

  try {
    btn.textContent = "Uploading PDF…";
    const fd = new FormData();
    fd.append("file", file);
    await apiFetch(ROUTES.uploadResume, { method: "POST", body: fd });

    btn.textContent = "Parsing & Indexing…";
    await apiFetch(ROUTES.parseResume, { method: "POST" });

    btn.textContent = "Analyzing with AI…";
    await apiFetch(ROUTES.analyzeResume, { method: "POST" });

    toast("Resume uploaded, parsed, and analyzed!");
    await loadProfile();
    renderView();
  } catch (err) {
    toast(err.message, "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = `${icon("upload", "w-4 h-4")} Upload &amp; Process Resume`;
  }
}

async function reprocessExistingResume() {
  const btn = document.getElementById("reprocess-btn");
  if (btn) btn.disabled = true;
  try {
    if (btn) btn.textContent = "Parsing…";
    await apiFetch(ROUTES.parseResume, { method: "POST" });
    if (btn) btn.textContent = "Analyzing…";
    await apiFetch(ROUTES.analyzeResume, { method: "POST" });
    toast("Resume processed successfully!");
    await loadProfile();
    renderView();
  } catch (err) {
    toast(err.message, "error");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Process Current PDF";
    }
  }
}

async function submitApplication(e) {
  e.preventDefault();
  const jobId = document.getElementById("apply-job-id").value;
  const cover_letter = document.getElementById("apply-cover-letter").value.trim();
  if (cover_letter.length < 20) return toast("Cover letter must be at least 20 characters.", "error");

  const btn = document.getElementById("apply-submit-btn");
  btn.disabled = true;
  btn.textContent = "Submitting…";

  try {
    await apiFetch(ROUTES.appsApply(jobId), {
      method: "POST",
      body: JSON.stringify({ job_id: jobId, cover_letter })
    });
    toast("Application submitted! Confirmation email triggered.");
    closeApplyModal();
    await loadApplications();
    renderView();
  } catch (err) {
    toast(err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Submit Application";
  }
}

async function updateAppStatus(appId, status) {
  try {
    await apiFetch(ROUTES.appsStatus(appId), {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    toast(`Status updated to ${status}.`);
    const app = state.applications.find((a) => (a._id || a.id) === appId);
    if (app) app.status = status;
    renderView();
  } catch (err) {
    toast(err.message, "error");
    renderView();
  }
}

async function askRag(e) {
  e.preventDefault();
  const candidate_id = document.getElementById("rag-cand-id").value.trim();
  const question = document.getElementById("rag-question").value.trim();
  if (!candidate_id) return toast("Please select a candidate first.", "error");

  state.ragCandidateId = candidate_id;
  state.ragQuestion = question;

  const btn = document.getElementById("rag-submit-btn");
  btn.disabled = true;
  btn.textContent = "Searching resume…";

  try {
    state.ragResult = await apiFetch(ROUTES.askResume, {
      method: "POST",
      body: JSON.stringify({ candidate_id, question })
    });
    renderView();
  } catch (err) {
    toast(err.message, "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = `${icon("chat", "w-4 h-4")} Ask AI`;
  }
}

async function generateQuestions(e) {
  e.preventDefault();
  const candidate_id = document.getElementById("int-cand-id").value.trim();
  const job_id = document.getElementById("int-job-id").value.trim();
  if (!candidate_id || !job_id) return toast("Please select both a candidate and a job.", "error");

  state.intCandidateId = candidate_id;
  state.intJobId = job_id;

  const btn = document.getElementById("int-submit-btn");
  btn.disabled = true;
  btn.textContent = "Generating…";

  try {
    state.interviewResult = await apiFetch(ROUTES.generateInterview, {
      method: "POST",
      body: JSON.stringify({ candidate_id, job_id })
    });
    toast("Interview questions generated!");
    renderView();
  } catch (err) {
    toast(err.message, "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = `${icon("sparkles", "w-4 h-4")} Generate Interview Questions`;
  }
}

// ---------- AUTO-RESUME SESSION ----------
if (state.token && state.user) {
  enterApp();
}