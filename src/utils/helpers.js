export const LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "java",
  "cpp",
  "c",
  "php",
  "go",
  "rust",
  "html",
  "css",
  "sql",
  "json",
];

export const RESOURCE_TYPES = [
  { id: "code", label: "Code", hint: "Snippet / solution" },
  { id: "note", label: "Note", hint: "Explain why / how" },
  { id: "youtube", label: "YouTube", hint: "Tutorial link" },
  { id: "file", label: "File", hint: "File name + code" },
];

export const IDEA_STATUSES = [
  { id: "spark", label: "Spark", hint: "Just caught it" },
  { id: "exploring", label: "Exploring", hint: "Researching" },
  { id: "building", label: "Building", hint: "In progress" },
  { id: "shipped", label: "Shipped", hint: "Done / live" },
  { id: "paused", label: "Paused", hint: "On hold" },
];

export const TECH_SUGGESTIONS = [
  "React",
  "Node.js",
  "MongoDB",
  "Express",
  "TypeScript",
  "Python",
  "Flutter",
  "Next.js",
  "Firebase",
  "Tailwind",
  "Socket.io",
  "AI / ML",
];

export function saveAuthSession({ accessToken, refreshToken, user }) {
  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("refreshToken", refreshToken);
  localStorage.setItem("token", accessToken);
  if (user) localStorage.setItem("user", JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(localStorage.getItem("accessToken") || localStorage.getItem("token"));
}

export function youtubeEmbedUrl(url = "") {
  try {
    const u = new URL(url.startsWith("http") ? url : `https://${url}`);
    if (u.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    }
    if (u.searchParams.get("v")) {
      return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
    }
    const shorts = u.pathname.match(/\/shorts\/([^/]+)/);
    if (shorts) return `https://www.youtube.com/embed/${shorts[1]}`;
    const embed = u.pathname.match(/\/embed\/([^/]+)/);
    if (embed) return `https://www.youtube.com/embed/${embed[1]}`;
  } catch {
    return "";
  }
  return "";
}

export function copyText(text) {
  return navigator.clipboard.writeText(text);
}

export function shareUrl(kind, slug) {
  return `${window.location.origin}/share/${kind}/${slug}`;
}
