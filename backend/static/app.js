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
    { id: "cand-dashboard", label: "Dashboard" },
    { id: "cand-profile", label: "My Profile & Resume" },
    { id: "cand-jobs", label: "Browse Jobs" },
    { id: "cand-recommended", label: "Recommended Jobs" },
    { id: "cand-apps", label: "My Applications" }
  ],
  recruiter: [
    { id: "rec-dashboard", label: "Dashboard" },
    { id: "rec-jobs", label: "Manage Jobs" },
    { id: "rec-apps", label: "Applications" },
    { id: "rec-rag", label: "Resume RAG Q&A" },
    { id: "rec-interview", label: "AI Interview Gen" }
  ],
  admin: [
    { id: "adm-dashboard", label: "Overview" },
    { id: "adm-jobs", label: "All Jobs" },
    { id: "adm-apps", label: "All Applications" },
    { id: "rec-rag", label: "Resume RAG Q&A" },
    { id: "rec-interview", label: "AI Interview Gen" }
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
  el.className = `px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium fade-in break-words ${colors[type] || colors.info}`;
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
  if (state.ragCandidateId !== candidateId) state.ragResult = null;
  state.ragCandidateId = candidateId;
  switchTab("rec-rag");
}

function openInterviewForApplication(candidateId, jobId) {
  if (state.intCandidateId !== candidateId || state.intJobId !== jobId) {
    state.interviewResult = null;
  }
  state.intCandidateId = candidateId;
  state.intJobId = jobId;
  switchTab("rec-interview");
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
  return `<span class="inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full capitalize ${map[s] || map.pending}">${escapeHtml(s)}</span>`;
}

function formatRichValue(val) {
  if (val === null || val === undefined || val === "") return `<span class="text-slate-400">N/A</span>`;
  if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
    return `<p class="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">${escapeHtml(val)}</p>`;
  }
  if (Array.isArray(val)) {
    if (!val.length) return `<span class="text-xs text-slate-400">None</span>`;
    if (val.every((i) => typeof i === "string" || typeof i === "number")) {
      return `<ul class="list-disc pl-5 space-y-1.5 text-sm text-slate-700">${val.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`;
    }
    return `<div class="space-y-3">${val.map((item, idx) => `
      <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
        <div class="text-[11px] font-bold uppercase tracking-wide text-slate-400 mb-1">Item ${idx + 1}</div>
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
    document.getElementById("user-info-content").innerHTML = `
      <div class="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold">
        ${escapeHtml(res.message || "Protected profile verified")}
      </div>
      <div class="space-y-2.5 text-sm">
        <div class="flex justify-between gap-2"><span class="text-slate-500">Username</span><span class="font-semibold">${escapeHtml(state.user.name)}</span></div>
        <div class="flex justify-between gap-2"><span class="text-slate-500">Email</span><span class="font-medium truncate">${escapeHtml(state.user.email)}</span></div>
        <div class="flex justify-between gap-2"><span class="text-slate-500">Role</span><span class="font-semibold capitalize">${escapeHtml(state.user.role)}</span></div>
        <div class="pt-2 border-t border-slate-100">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs text-slate-500">User ID</span>
            <button onclick="copyText('${escapeHtml(res.user_id || state.user.id)}', 'User ID')" class="text-xs font-semibold text-blue-600 hover:underline">Copy</button>
          </div>
          <div class="font-mono text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 break-all">${escapeHtml(res.user_id || state.user.id)}</div>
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
      class="w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
        state.activeTab === item.id
          ? "bg-blue-600 text-white shadow-sm"
          : "text-slate-300 hover:bg-slate-800 hover:text-white"
      }">
      ${escapeHtml(item.label)}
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
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span class="text-xs font-semibold text-blue-600 uppercase tracking-wide">${escapeHtml(job.employment_time || "full-time")}</span>
          <h3 class="text-xl font-bold text-slate-900 mt-1">${escapeHtml(job.title || "Role")}</h3>
          <p class="text-sm text-slate-500 mt-0.5">${escapeHtml(job.location || "Remote")}</p>
        </div>
        ${statusBadge(job.status || "active")}
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Experience</div>
          <div class="text-sm font-bold mt-0.5">${job.min_experience ?? 0}–${job.max_experience ?? 0} yrs</div>
        </div>
        <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Salary Range</div>
          <div class="text-sm font-bold mt-0.5">${formatCurrency(job.salary_min)} – ${formatCurrency(job.salary_max)}</div>
        </div>
        <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl col-span-2 sm:col-span-1">
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Education</div>
          <div class="text-sm font-bold mt-0.5">${escapeHtml(job.education_required || "Any")}</div>
        </div>
      </div>
      <div>
        <div class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Description</div>
        <p class="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">${escapeHtml(job.description || "")}</p>
      </div>
      ${skills.length ? `
        <div>
          <div class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">Required Skills</div>
          <div class="flex flex-wrap gap-2">
            ${skills.map((s) => `<span class="px-2.5 py-1 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100 rounded-full">${escapeHtml(s)}</span>`).join("")}
          </div>
        </div>` : ""}
      <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <button onclick="copyText('${jid}', 'Job ID')" class="text-xs font-medium text-slate-400 hover:text-blue-600" title="${jid}">Copy Job ID</button>
        ${state.user.role === "candidate" ? `
          <div class="flex gap-2">
            <button onclick="closeJobDetailModal(); explainJob('${jid}')" class="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-xs font-semibold rounded-lg">AI Match</button>
            <button onclick="closeJobDetailModal(); applyJob('${jid}')" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg">Apply Now</button>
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
  el.className = `text-[11px] font-medium ${len >= 20 ? "text-emerald-600" : "text-slate-400"}`;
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
    const roleLabel = state.user.role.charAt(0).toUpperCase() + state.user.role.slice(1);
    title.textContent = `${roleLabel} Dashboard`;
    const resumeReady = !!(state.profile?.resume_analysis);

    main.innerHTML = `
      <div class="space-y-6">
        <div class="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wider text-blue-100">${roleLabel} Workspace</p>
            <h2 class="text-2xl font-bold mt-1">Welcome back, ${escapeHtml(state.user.name)}</h2>
            <p class="text-sm text-blue-100/90 mt-1">Manage your hiring pipeline, AI tools, and applications from one place.</p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            ${state.user.role === "candidate" ? `
              <button onclick="switchTab('cand-profile')" class="px-4 py-2 bg-white text-blue-700 hover:bg-blue-50 text-xs font-bold rounded-lg transition">My Profile &amp; Resume</button>
              <button onclick="switchTab('cand-recommended')" class="px-4 py-2 bg-blue-500/30 border border-white/25 hover:bg-blue-500/40 text-white text-xs font-semibold rounded-lg transition">Recommended Jobs</button>
            ` : `
              <button onclick="openJobModal()" class="px-4 py-2 bg-white text-blue-700 hover:bg-blue-50 text-xs font-bold rounded-lg transition">+ Create Job</button>
              <button onclick="switchTab('rec-rag')" class="px-4 py-2 bg-blue-500/30 border border-white/25 hover:bg-blue-500/40 text-white text-xs font-semibold rounded-lg transition">Resume RAG Q&amp;A</button>
            `}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div class="text-xs font-semibold text-slate-500 uppercase">Total Jobs</div>
            <div class="text-3xl font-extrabold text-slate-900 mt-2">${state.jobsMeta.total_jobs}</div>
            <p class="text-xs text-slate-400 mt-1">Active job postings</p>
          </div>
          <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div class="text-xs font-semibold text-slate-500 uppercase">${state.user.role === "candidate" ? "Resume & AI Status" : "Applications"}</div>
            <div class="text-2xl font-extrabold mt-2 ${state.user.role === "candidate" ? (resumeReady ? "text-emerald-600" : "text-amber-600") : "text-slate-900"}">
              ${state.user.role === "candidate"
                ? (resumeReady ? "Ready" : (state.profile ? "Pending Upload" : "No Profile"))
                : state.applications.length}
            </div>
            <p class="text-xs text-slate-400 mt-1">${state.user.role === "candidate" ? (resumeReady ? "Indexed for AI matching" : "Complete profile & upload PDF") : "Tracked applications"}</p>
          </div>
          <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div class="text-xs font-semibold text-slate-500 uppercase">Signed In As</div>
            <div class="text-lg font-bold text-slate-900 mt-2 truncate">${escapeHtml(state.user.name)}</div>
            <p class="text-xs text-slate-400 mt-1 truncate">${escapeHtml(state.user.email)}</p>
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
      ? `<span class="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700">Processed &amp; Ready</span>`
      : (p.resume_url
        ? `<span class="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">Uploaded — Needs Processing</span>`
        : `<span class="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-600">Not Uploaded</span>`);

    main.innerHTML = `
      <div class="max-w-3xl space-y-6">
        <div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 class="text-base font-bold text-slate-900">${isExisting ? "Profile Details" : "Create Candidate Profile"}</h2>
          <p class="text-xs text-slate-500 mt-1 mb-5">
            ${isExisting ? "Keep your contact info, skills, and experience up to date." : "Create your profile first to unlock PDF resume upload and AI job matching."}
          </p>
          <form onsubmit="handleSaveProfile(event)" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Full Name * (min 2 chars)</label>
                <input id="prof-name" type="text" required minlength="2" value="${escapeHtml(p.full_name || p.name || state.user.name)}"
                  class="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Phone *</label>
                <input id="prof-phone" type="text" required value="${escapeHtml(p.phone || "")}" placeholder="+91 9876543210"
                  class="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Education *</label>
                <input id="prof-edu" type="text" required value="${escapeHtml(p.education || "")}" placeholder="B.Tech / B.E CSE"
                  class="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Experience (Years) *</label>
                <input id="prof-exp" type="number" required min="0" step="1" value="${escapeHtml(p.experience ?? 0)}"
                  class="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Skills * (comma-separated, min 1)</label>
              <input id="prof-skills" type="text" required value="${escapeHtml(Array.isArray(p.skills) ? p.skills.join(", ") : (p.skills || ""))}" placeholder="Python, FastAPI, MongoDB, SQL"
                class="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <button id="prof-save-btn" type="submit" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition">
              ${isExisting ? "Update Profile" : "Create Profile"}
            </button>
          </form>
        </div>

        <div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-base font-bold text-slate-900">Resume (PDF)</h2>
                ${resumeBadge}
              </div>
              <p class="text-xs text-slate-500 mt-1">One click uploads your PDF, indexes it, and runs AI resume analysis.</p>
            </div>
            ${p.resume_url ? `<a href="${escapeHtml(p.resume_url)}" target="_blank" rel="noopener noreferrer" class="text-xs font-semibold text-blue-600 hover:underline shrink-0">View Current PDF</a>` : ""}
          </div>

          ${!isExisting ? `
            <div class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-3.5 text-xs">
              Save your profile details above first to enable PDF resume upload.
            </div>
          ` : `
            <input id="resume-file" type="file" accept=".pdf,application/pdf"
              class="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" />
            <div class="flex flex-wrap gap-2">
              <button id="upload-process-btn" onclick="uploadAndProcessResume()"
                class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition">
                Upload &amp; Process Resume
              </button>
              ${p.resume_url && !analysis ? `
                <button id="reprocess-btn" onclick="reprocessExistingResume()"
                  class="px-4 py-2.5 border border-slate-300 hover:bg-slate-50 disabled:opacity-60 text-slate-700 text-sm font-semibold rounded-lg transition">
                  Process Current PDF
                </button>` : ""}
            </div>
            ${analysis ? `
              <div class="pt-3 border-t border-slate-100 text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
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

    main.innerHTML = `
      <div class="flex flex-col xl:flex-row gap-3 xl:items-center xl:justify-between mb-5">
        <form onsubmit="handleJobSearch(event)" class="flex flex-wrap gap-2 items-center">
          <input id="search-input" type="text" value="${escapeHtml(state.jobSearch)}" placeholder="Search job title…"
            class="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white w-44 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input id="location-input" type="text" value="${escapeHtml(state.jobLocation)}" placeholder="Location…"
            class="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white w-36 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <select id="type-input" class="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">All Types</option>
            <option value="full-time" ${state.jobType === "full-time" ? "selected" : ""}>Full-time</option>
            <option value="part-time" ${state.jobType === "part-time" ? "selected" : ""}>Part-time</option>
            <option value="internship" ${state.jobType === "internship" ? "selected" : ""}>Internship</option>
            <option value="contract" ${state.jobType === "contract" ? "selected" : ""}>Contract</option>
          </select>
          <input id="min-exp-input" type="number" min="0" value="${escapeHtml(state.jobMinExp)}" placeholder="Max yrs exp"
            class="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white w-28 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button type="submit" class="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition">Filter</button>
          ${(state.jobSearch || state.jobLocation || state.jobType || state.jobMinExp !== "") ? `
            <button type="button" onclick="resetJobFilters()" class="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900">Clear</button>` : ""}
        </form>

        <div class="flex items-center gap-3">
          <span class="text-xs text-slate-500">${total_jobs} job${total_jobs === 1 ? "" : "s"}</span>
          ${canManage ? `<button onclick="openJobModal()" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition">+ Create Job</button>` : ""}
        </div>
      </div>

      ${!state.jobs.length ? `
        <div class="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
          <p class="text-sm font-medium text-slate-700">No jobs found.</p>
          <p class="text-xs text-slate-500 mt-1">${canManage ? "Post your first job opening to start receiving applications." : "Try clearing your filters or check back soon."}</p>
          ${canManage ? `<button onclick="openJobModal()" class="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition">Post a Job</button>` : ""}
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          ${state.jobs.map((job) => {
            const jid = escapeHtml(job._id || job.id || "");
            const skills = Array.isArray(job.skills) ? job.skills : [];
            return `
              <div class="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition">
                <div>
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-semibold text-blue-600 capitalize">${escapeHtml(job.employment_time || "full-time")}</span>
                    ${statusBadge(job.status || "active")}
                  </div>
                  <h3 class="text-base font-bold mt-2 text-slate-900">${escapeHtml(job.title || "Untitled Role")}</h3>
                  <div class="text-xs text-slate-500 mt-1">${escapeHtml(job.location || "Remote")} &bull; ${job.min_experience ?? 0}–${job.max_experience ?? 0} yrs</div>
                  <div class="text-xs font-semibold text-slate-800 mt-1.5">${formatCurrency(job.salary_min)} – ${formatCurrency(job.salary_max)}</div>
                  ${job.description ? `<p class="text-xs text-slate-600 mt-2.5 line-clamp-3 leading-relaxed">${escapeHtml(job.description)}</p>` : ""}
                  ${skills.length ? `
                    <div class="mt-3 flex flex-wrap gap-1.5">
                      ${skills.slice(0, 5).map((s) => `<span class="px-2 py-0.5 text-[11px] font-medium bg-slate-100 text-slate-700 rounded-md">${escapeHtml(s)}</span>`).join("")}
                      ${skills.length > 5 ? `<span class="px-2 py-0.5 text-[11px] text-slate-400">+${skills.length - 5}</span>` : ""}
                    </div>` : ""}
                </div>

                <div class="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
                  ${state.user.role === "candidate" ? `
                    <div class="flex gap-2">
                      <button onclick="applyJob('${jid}')" class="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition">Apply</button>
                      <button onclick="explainJob('${jid}')" class="px-3 py-2 border border-slate-300 hover:bg-slate-50 text-xs font-semibold rounded-lg transition">AI Match</button>
                      <button onclick="viewJobDetail('${jid}')" class="px-3 py-2 border border-slate-300 hover:bg-slate-50 text-xs font-semibold rounded-lg transition">Details</button>
                    </div>
                  ` : `
                    <div class="flex items-center justify-between gap-2">
                      <button onclick="copyText('${jid}', 'Job ID')" class="text-xs font-medium text-slate-400 hover:text-blue-600" title="${jid}">Copy ID</button>
                      <div class="flex gap-3 shrink-0">
                        <button onclick="viewJobDetail('${jid}')" class="text-xs font-semibold text-slate-600 hover:underline">View</button>
                        <button onclick="editJobById('${jid}')" class="text-xs font-semibold text-blue-600 hover:underline">Edit</button>
                        <button onclick="openDeleteModal('${jid}')" class="text-xs font-semibold text-red-500 hover:underline">Delete</button>
                      </div>
                    </div>
                  `}
                </div>
              </div>`;
          }).join("")}
        </div>

        ${total_pages > 1 ? `
          <div class="mt-6 flex items-center justify-center gap-3">
            <button onclick="changeJobPage(${page - 1})" ${page <= 1 ? "disabled" : ""}
              class="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 transition">Previous</button>
            <span class="text-xs font-medium text-slate-600">Page ${page} of ${total_pages}</span>
            <button onclick="changeJobPage(${page + 1})" ${page >= total_pages ? "disabled" : ""}
              class="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 transition">Next</button>
          </div>` : ""}
      `}`;
    return;
  }

  // RECOMMENDED JOBS
  if (t === "cand-recommended") {
    title.textContent = "Recommended Jobs";
    const { page, total_pages, min_score } = state.recMeta;
    main.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-5 bg-white border border-slate-200 rounded-xl px-4 py-3">
        <div class="flex items-center gap-3">
          <label for="rec-score-input" class="text-xs font-semibold text-slate-700">Min Match Score:</label>
          <input id="rec-score-input" type="range" min="0" max="100" step="5" value="${min_score}"
            oninput="document.getElementById('rec-score-val').textContent = this.value + '%'" class="w-36 accent-blue-600" />
          <span id="rec-score-val" class="text-xs font-bold text-blue-600 w-9">${min_score}%</span>
          <button onclick="applyRecFilter()" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition">Apply</button>
        </div>
        <span class="text-xs text-slate-500">Matched from your AI resume analysis</span>
      </div>

      ${!state.recommendedJobs.length ? `
        <div class="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm space-y-2">
          <p class="text-sm font-semibold text-slate-700">No recommended jobs found at ${min_score}% or higher.</p>
          <p class="text-xs text-slate-500">Make sure you uploaded &amp; processed your PDF resume in <strong>My Profile &amp; Resume</strong>, and lower the score filter above.</p>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          ${state.recommendedJobs.map((item) => {
            const score = Math.max(0, Math.min(100, Math.round(item.final_score ?? 0)));
            const jid = escapeHtml(item.job_id || "");
            const barColor = score >= 75 ? "bg-emerald-500" : (score >= 50 ? "bg-blue-500" : "bg-amber-500");
            return `
              <div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="text-base font-bold text-slate-900">${escapeHtml(item.job_title || item.title || "Recommended Role")}</h3>
                  <span class="px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-100 text-emerald-700 shrink-0">${score}%</span>
                </div>
                <div>
                  <div class="text-[11px] text-slate-500 mb-1">Match Score</div>
                  <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full ${barColor} rounded-full transition-all" style="width:${score}%"></div>
                  </div>
                </div>
                <div class="flex gap-2">
                  <button onclick="applyJob('${jid}')" class="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition">Apply</button>
                  <button onclick="explainJob('${jid}')" class="px-3 py-2 border border-slate-300 hover:bg-slate-50 text-xs font-semibold rounded-lg transition">Explain Match</button>
                </div>
              </div>`;
          }).join("")}
        </div>
        ${total_pages > 1 ? `
          <div class="mt-6 flex items-center justify-center gap-3">
            <button onclick="changeRecPage(${page - 1})" ${page <= 1 ? "disabled" : ""} class="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40">Previous</button>
            <span class="text-xs font-medium text-slate-600">Page ${page} of ${total_pages}</span>
            <button onclick="changeRecPage(${page + 1})" ${page >= total_pages ? "disabled" : ""} class="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40">Next</button>
          </div>` : ""}
      `}`;
    return;
  }

  // APPLICATIONS PIPELINE
  if (t === "cand-apps" || t === "rec-apps" || t === "adm-apps") {
    const isStaff = state.user.role !== "candidate";
    title.textContent = isStaff ? "Applications Pipeline" : "My Applications";

    if (!state.applications.length) {
      main.innerHTML = `
        <div class="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm space-y-2">
          <p class="text-sm font-semibold text-slate-700">No applications yet.</p>
          <p class="text-xs text-slate-500">
            ${state.appsRouteError
              ? "Could not load the applications list. Verify ROUTES_CONFIG in backend/main.py."
              : "Applications will appear here as soon as candidates apply."}
          </p>
        </div>`;
      return;
    }

    main.innerHTML = `
      <div class="bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-sm">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 tracking-wide">
            <tr>
              <th class="px-5 py-3.5">${isStaff ? "Candidate" : "Job"}</th>
              <th class="px-5 py-3.5">${isStaff ? "Applied For" : "Location"}</th>
              <th class="px-5 py-3.5">Status</th>
              ${isStaff ? `<th class="px-5 py-3.5 text-right">AI Tools</th>` : ""}
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${state.applications.map((app) => {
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
                  <td class="px-5 py-3.5">
                    ${isStaff ? `
                      <div class="flex items-center gap-2">
                        <span class="font-semibold text-slate-900">${escapeHtml(candName)}</span>
                        ${hasResume
                          ? `<span class="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Resume</span>`
                          : `<span class="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-slate-100 text-slate-500">No PDF</span>`}
                      </div>
                      ${candEmail ? `<div class="text-xs text-slate-500 mt-0.5">${escapeHtml(candEmail)}</div>` : ""}
                    ` : `
                      <div class="font-semibold text-slate-900">${escapeHtml(jobTitle)}</div>
                    `}
                  </td>
                  <td class="px-5 py-3.5">
                    ${isStaff ? `
                      <div class="font-medium text-slate-800">${escapeHtml(jobTitle)}</div>
                      ${jobLoc ? `<div class="text-xs text-slate-500 mt-0.5">${escapeHtml(jobLoc)}</div>` : ""}
                    ` : `
                      <div class="text-slate-600">${escapeHtml(jobLoc || "—")}</div>
                    `}
                  </td>
                  <td class="px-5 py-3.5">
                    ${isStaff ? `
                      <select onchange="updateAppStatus('${aid}', this.value)"
                        class="px-2.5 py-1.5 text-xs font-semibold rounded-lg border capitalize focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${statusSelectClasses(currentStatus)}">
                        ${statusOptions.map((st) => `
                          <option value="${st}" ${currentStatus === st ? "selected" : ""} class="bg-white text-slate-900 capitalize">
                            ${st.charAt(0).toUpperCase() + st.slice(1)}
                          </option>`).join("")}
                      </select>
                    ` : statusBadge(currentStatus)}
                  </td>
                  ${isStaff ? `
                    <td class="px-5 py-3.5 text-right whitespace-nowrap">
                      <div class="inline-flex items-center gap-2">
                        <button onclick="openRagForCandidate('${cid}')"
                          class="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition">
                          Ask AI
                        </button>
                        <button onclick="openInterviewForApplication('${cid}', '${jid}')"
                          class="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition">
                          Interview Prep
                        </button>
                      </div>
                    </td>` : ""}
                </tr>`;
            }).join("")}
          </tbody>
        </table>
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
      <div class="max-w-3xl space-y-5">
        <div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h2 class="text-base font-bold text-slate-900">Ask AI About a Candidate's Resume</h2>
            <p class="text-xs text-slate-500 mt-1">Select a candidate and ask any question about their experience, skills, or projects.</p>
          </div>

          ${!candidates.length ? `
            <div class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-xs">
              No candidates available yet. Once a candidate applies to one of your jobs, they will appear here automatically.
            </div>
          ` : `
            <form onsubmit="askRag(event)" class="space-y-4">
              <div>
                <label for="rag-cand-id" class="block text-xs font-semibold text-slate-700 mb-1.5">Candidate *</label>
                <select id="rag-cand-id" required
                  class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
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
                <label for="rag-question" class="block text-xs font-semibold text-slate-700 mb-1.5">Question * (min 3 chars)</label>
                <textarea id="rag-question" rows="3" required minlength="3"
                  placeholder="What FastAPI, MongoDB, or AI projects has this candidate built?"
                  class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">${escapeHtml(state.ragQuestion)}</textarea>
              </div>
              <button id="rag-submit-btn" type="submit" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition">
                Ask AI
              </button>
            </form>
          `}
        </div>

        ${state.ragResult ? `
          <div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-slate-900">AI Answer</h3>
              <span class="text-xs font-medium text-slate-500">${escapeHtml(answeredCand?.name || "Candidate")}</span>
            </div>
            <div class="p-4 bg-blue-50/60 border border-blue-100 rounded-xl text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">${escapeHtml(state.ragResult.answer || "")}</div>
            ${cleanSources.length ? `
              <details class="pt-2 border-t border-slate-100">
                <summary class="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer select-none">
                  View supporting resume excerpts (${cleanSources.length})
                </summary>
                <div class="mt-3 space-y-2.5">
                  ${cleanSources.map((src) => `
                    <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 leading-relaxed space-y-2">
                      ${src.matchPct !== null ? `<div class="flex justify-end"><span class="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">${src.matchPct}% relevant</span></div>` : ""}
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
      <div class="max-w-3xl space-y-5">
        <div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h2 class="text-base font-bold text-slate-900">Generate Tailored Interview Questions</h2>
            <p class="text-xs text-slate-500 mt-1">Select a candidate and target role to generate customized questions using their resume and the job description.</p>
          </div>

          ${!candidates.length || !jobOptions.length ? `
            <div class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-xs">
              ${!jobOptions.length
                ? "Create a job posting first to generate tailored interview questions."
                : "No candidates available yet. Once someone applies to your job, you can select them here."}
            </div>
          ` : `
            <form onsubmit="generateQuestions(event)" class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="int-cand-id" class="block text-xs font-semibold text-slate-700 mb-1.5">Candidate *</label>
                  <select id="int-cand-id" required
                    class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Select a candidate…</option>
                    ${candidates.map((c) => {
                      const pdfHint = c.hasResume ? "" : " (No resume uploaded)";
                      const label = `${c.name}${c.email ? ` — ${c.email}` : ""}${pdfHint}`;
                      return `<option value="${escapeHtml(c.id)}" ${state.intCandidateId === c.id ? "selected" : ""}>${escapeHtml(label)}</option>`;
                    }).join("")}
                  </select>
                </div>
                <div>
                  <label for="int-job-id" class="block text-xs font-semibold text-slate-700 mb-1.5">Job Role *</label>
                  <select id="int-job-id" required
                    class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Select a job…</option>
                    ${jobOptions.map((j) => {
                      const label = `${j.title}${j.location ? ` — ${j.location}` : ""}`;
                      return `<option value="${escapeHtml(j.id)}" ${state.intJobId === j.id ? "selected" : ""}>${escapeHtml(label)}</option>`;
                    }).join("")}
                  </select>
                </div>
              </div>
              <button id="int-submit-btn" type="submit" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition">
                Generate Interview Questions
              </button>
            </form>
          `}
        </div>

        ${state.interviewResult ? `
          <div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h3 class="text-base font-bold text-slate-900">${escapeHtml(state.interviewResult.job_title || "Interview Script")}</h3>
              <span class="text-xs text-slate-400">${escapeHtml(state.interviewResult.generated_at ? new Date(state.interviewResult.generated_at).toLocaleString() : "")}</span>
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
        <div class="p-4 bg-gradient-to-r from-emerald-50 to-blue-50 border border-emerald-200 rounded-xl flex items-center justify-between gap-4">
          <div>
            <div class="text-xs font-bold uppercase tracking-wide text-emerald-700">Overall Match Score</div>
            <div class="text-xs text-slate-600 mt-0.5">${escapeHtml(m.job_title || "")}</div>
          </div>
          <div class="text-3xl font-extrabold text-emerald-700">${score}%</div>
        </div>` : ""}
      <div>
        <div class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">Score Breakdown</div>
        ${formatRichValue(m)}
      </div>
      <div class="pt-3 border-t border-slate-100">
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
    btn.textContent = "Upload & Process Resume";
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
    btn.textContent = "Ask AI";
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
    btn.textContent = "Generate Interview Questions";
  }
}

// ---------- AUTO-RESUME SESSION ----------
if (state.token && state.user) {
  enterApp();
}