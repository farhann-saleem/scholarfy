export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== "false";

export const ADMIN_AUTH_DISABLED = DEMO_MODE || import.meta.env.VITE_ADMIN_AUTH_DISABLED === "true";
