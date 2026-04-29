export const DEMO_DATA_EVENT = "scholarfy:demo-data";
export const DEMO_AUTH_EVENT = "scholarfy:demo-auth";

const DEMO_DB_KEY = "scholarfy-demo-db-v1";
const DEMO_SESSION_KEY = "scholarfy-demo-session-v1";

export interface DemoUser {
  id: string;
  email: string;
  password: string;
  display_name: string;
  created_at: string;
  is_admin: boolean;
}

export interface DemoTeamMember {
  id: string;
  name: string;
  role: string;
  intro: string;
  image_url: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface DemoTherapist {
  id: string;
  name: string;
  bio: string;
  image_url: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface DemoNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface DemoMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export interface DemoNewsletter {
  id: string;
  image_path: string | null;
  updated_at: string;
}

interface DemoDb {
  users: DemoUser[];
  team: DemoTeamMember[];
  therapists: DemoTherapist[];
  notifications: DemoNotification[];
  messages: DemoMessage[];
  newsletter: DemoNewsletter;
}

const nowIso = () => new Date().toISOString();

const seedDb = (): DemoDb => {
  const now = nowIso();

  return {
    users: [
      {
        id: "demo-admin-1",
        email: "admin@scholarfy.demo",
        password: "demo123",
        display_name: "Demo Admin",
        created_at: now,
        is_admin: true,
      },
      {
        id: "demo-pending-1",
        email: "coordinator@scholarfy.demo",
        password: "demo123",
        display_name: "Coordinator",
        created_at: now,
        is_admin: false,
      },
    ],
    team: [
      {
        id: "team-1",
        name: "Dr. Ayesha Khan",
        role: "Founder & CEO",
        intro: "Leads Scholarfy's mission to make world-class education accessible.",
        image_url: null,
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: "team-2",
        name: "Bilal Ahmed",
        role: "Head of Tutoring",
        intro: "Designs personalised learning paths across STEM and humanities.",
        image_url: null,
        sort_order: 2,
        created_at: now,
        updated_at: now,
      },
      {
        id: "team-3",
        name: "Sara Malik",
        role: "Research Lead",
        intro: "Guides students through publishable academic research.",
        image_url: null,
        sort_order: 3,
        created_at: now,
        updated_at: now,
      },
      {
        id: "team-4",
        name: "Hira Javed",
        role: "Student Success",
        intro: "Mentors learners from enrolment to graduation.",
        image_url: null,
        sort_order: 4,
        created_at: now,
        updated_at: now,
      },
    ],
    therapists: [
      {
        id: "therapist-1",
        name: "Dr. Nimra Sheikh",
        bio: "Dr. Nimra Sheikh is a clinical psychologist with over twelve years of experience supporting adolescents and young adults. Her work focuses on exam anxiety, burnout, perfectionism, and the emotional pressures that build around ambitious academic goals.\n\nAt Scholarfy, she leads therapy programmes that help students regain structure, build healthier routines, and stay emotionally steady while pursuing demanding educational paths.",
        image_url: null,
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: "therapist-2",
        name: "Dr. Imran Qureshi",
        bio: "Dr. Imran Qureshi is a counselling psychologist specialising in university transitions, academic stress, and identity work for students navigating difficult decisions.\n\nHis style is direct, calm, and practical, with a focus on helping clients leave each session with insight they can use immediately.",
        image_url: null,
        sort_order: 2,
        created_at: now,
        updated_at: now,
      },
    ],
    notifications: [
      {
        id: "notification-1",
        title: "Welcome to Scholarfy",
        message: "Explore tutoring, scholarships, therapy, and guided research support in demo mode.",
        date: now,
        created_at: now,
        updated_at: now,
      },
      {
        id: "notification-2",
        title: "Demo Mode Active",
        message: "The site is currently running on local mock data, so you can test the full UI without Supabase.",
        date: now,
        created_at: now,
        updated_at: now,
      },
    ],
    messages: [
      {
        id: "message-1",
        name: "Areeba Hassan",
        email: "areeba@example.com",
        message: "I want to ask about scholarship mentoring for postgraduate study.",
        created_at: now,
      },
    ],
    newsletter: {
      id: "newsletter-1",
      image_path: null,
      updated_at: now,
    },
  };
};

const safeWindow = () => typeof window !== "undefined";

const emitDataChange = (table?: string) => {
  if (!safeWindow()) return;
  window.dispatchEvent(new CustomEvent(DEMO_DATA_EVENT, { detail: { table } }));
};

const emitAuthChange = () => {
  if (!safeWindow()) return;
  window.dispatchEvent(new Event(DEMO_AUTH_EVENT));
};

const readDb = (): DemoDb => {
  if (!safeWindow()) return seedDb();

  const raw = window.localStorage.getItem(DEMO_DB_KEY);
  if (!raw) {
    const seeded = seedDb();
    window.localStorage.setItem(DEMO_DB_KEY, JSON.stringify(seeded));
    return seeded;
  }

  try {
    return JSON.parse(raw) as DemoDb;
  } catch {
    const seeded = seedDb();
    window.localStorage.setItem(DEMO_DB_KEY, JSON.stringify(seeded));
    return seeded;
  }
};

const writeDb = (db: DemoDb, table?: string) => {
  if (!safeWindow()) return;
  window.localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
  if (table) emitDataChange(table);
};

const readSessionUserId = () => {
  if (!safeWindow()) return null;
  return window.localStorage.getItem(DEMO_SESSION_KEY);
};

const writeSessionUserId = (userId: string | null) => {
  if (!safeWindow()) return;
  if (userId) {
    window.localStorage.setItem(DEMO_SESSION_KEY, userId);
  } else {
    window.localStorage.removeItem(DEMO_SESSION_KEY);
  }
  emitAuthChange();
};

const sortedByDateDesc = <T extends { date?: string; created_at: string }>(items: T[]) =>
  [...items].sort((a, b) => {
    const left = a.date ?? a.created_at;
    const right = b.date ?? b.created_at;
    return right.localeCompare(left);
  });

export const fileToDataUrl = async (file: File): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(new Error("Could not read file"));
  reader.readAsDataURL(file);
});

export const demoStore = {
  getTeam: async () => [...readDb().team].sort((a, b) => a.sort_order - b.sort_order),
  saveTeam: async (payload: Partial<DemoTeamMember> & Pick<DemoTeamMember, "name" | "role" | "intro">) => {
    const db = readDb();
    const timestamp = nowIso();
    if (payload.id) {
      db.team = db.team.map((item) => item.id === payload.id ? {
        ...item,
        ...payload,
        image_url: payload.image_url ?? item.image_url,
        sort_order: payload.sort_order ?? item.sort_order,
        updated_at: timestamp,
      } : item);
    } else {
      db.team.push({
        id: crypto.randomUUID(),
        name: payload.name,
        role: payload.role,
        intro: payload.intro,
        image_url: payload.image_url ?? null,
        sort_order: payload.sort_order ?? db.team.length + 1,
        created_at: timestamp,
        updated_at: timestamp,
      });
    }
    writeDb(db, "team");
  },
  deleteTeam: async (id: string) => {
    const db = readDb();
    db.team = db.team.filter((item) => item.id !== id);
    writeDb(db, "team");
  },
  getTherapists: async () => [...readDb().therapists].sort((a, b) => a.sort_order - b.sort_order),
  saveTherapist: async (payload: Partial<DemoTherapist> & Pick<DemoTherapist, "name" | "bio">) => {
    const db = readDb();
    const timestamp = nowIso();
    if (payload.id) {
      db.therapists = db.therapists.map((item) => item.id === payload.id ? {
        ...item,
        ...payload,
        image_url: payload.image_url ?? item.image_url,
        sort_order: payload.sort_order ?? item.sort_order,
        updated_at: timestamp,
      } : item);
    } else {
      db.therapists.push({
        id: crypto.randomUUID(),
        name: payload.name,
        bio: payload.bio,
        image_url: payload.image_url ?? null,
        sort_order: payload.sort_order ?? db.therapists.length + 1,
        created_at: timestamp,
        updated_at: timestamp,
      });
    }
    writeDb(db, "therapists");
  },
  deleteTherapist: async (id: string) => {
    const db = readDb();
    db.therapists = db.therapists.filter((item) => item.id !== id);
    writeDb(db, "therapists");
  },
  getNotifications: async () => sortedByDateDesc(readDb().notifications),
  saveNotification: async (payload: Partial<DemoNotification> & Pick<DemoNotification, "title" | "message" | "date">) => {
    const db = readDb();
    const timestamp = nowIso();
    if (payload.id) {
      db.notifications = db.notifications.map((item) => item.id === payload.id ? {
        ...item,
        title: payload.title,
        message: payload.message,
        date: payload.date,
        updated_at: timestamp,
      } : item);
    } else {
      db.notifications.push({
        id: crypto.randomUUID(),
        title: payload.title,
        message: payload.message,
        date: payload.date,
        created_at: timestamp,
        updated_at: timestamp,
      });
    }
    writeDb(db, "notifications");
  },
  deleteNotification: async (id: string) => {
    const db = readDb();
    db.notifications = db.notifications.filter((item) => item.id !== id);
    writeDb(db, "notifications");
  },
  createNotification: async (title: string, message: string) => {
    await demoStore.saveNotification({ title, message, date: nowIso() });
  },
  getMessages: async () => sortedByDateDesc(readDb().messages),
  createMessage: async (payload: Pick<DemoMessage, "name" | "email" | "message">) => {
    const db = readDb();
    db.messages.unshift({
      id: crypto.randomUUID(),
      created_at: nowIso(),
      ...payload,
    });
    writeDb(db, "messages");
  },
  deleteMessage: async (id: string) => {
    const db = readDb();
    db.messages = db.messages.filter((item) => item.id !== id);
    writeDb(db, "messages");
  },
  getNewsletter: async () => readDb().newsletter,
  saveNewsletterImage: async (imagePath: string) => {
    const db = readDb();
    db.newsletter = {
      ...db.newsletter,
      image_path: imagePath,
      updated_at: nowIso(),
    };
    writeDb(db, "newsletter");
  },
  clearNewsletter: async () => {
    const db = readDb();
    db.newsletter = {
      ...db.newsletter,
      image_path: null,
      updated_at: nowIso(),
    };
    writeDb(db, "newsletter");
  },
  getAdminUsers: async () => {
    const db = readDb();
    return [...db.users]
      .sort((a, b) => Number(b.is_admin) - Number(a.is_admin) || a.created_at.localeCompare(b.created_at))
      .map((user) => ({
        user_id: user.id,
        display_name: user.display_name,
        email: user.email,
        created_at: user.created_at,
        is_admin: user.is_admin,
      }));
  },
  setAdminAccess: async (targetUserId: string, grantAdmin: boolean) => {
    const db = readDb();
    const target = db.users.find((item) => item.id === targetUserId);
    if (!target) throw new Error("Target user does not exist");

    if (!grantAdmin) {
      const otherAdmins = db.users.filter((item) => item.is_admin && item.id !== targetUserId);
      if (otherAdmins.length === 0) {
        throw new Error("Cannot remove the last admin");
      }
    }

    target.is_admin = grantAdmin;
    writeDb(db, "user_roles");
    emitAuthChange();
  },
  bootstrapFirstAdmin: async (userId: string) => {
    const db = readDb();
    if (db.users.some((item) => item.is_admin)) return false;

    const target = db.users.find((item) => item.id === userId);
    if (!target) throw new Error("Target user does not exist");
    target.is_admin = true;
    writeDb(db, "user_roles");
    emitAuthChange();
    return true;
  },
  getSessionUser: () => {
    const db = readDb();
    const userId = readSessionUserId();
    if (!userId) return null;
    const user = db.users.find((item) => item.id === userId);
    return user ?? null;
  },
  signIn: async (email: string, password: string) => {
    const db = readDb();
    const user = db.users.find((item) => item.email.toLowerCase() === email.toLowerCase().trim());
    if (!user || user.password !== password) {
      throw new Error("Invalid email or password");
    }
    writeSessionUserId(user.id);
    return user;
  },
  signUp: async (email: string, password: string) => {
    const trimmedEmail = email.toLowerCase().trim();
    const db = readDb();
    if (db.users.some((item) => item.email.toLowerCase() === trimmedEmail)) {
      throw new Error("An account with this email already exists");
    }
    const timestamp = nowIso();
    const user: DemoUser = {
      id: crypto.randomUUID(),
      email: trimmedEmail,
      password,
      display_name: trimmedEmail.split("@")[0],
      created_at: timestamp,
      is_admin: false,
    };
    db.users.push(user);
    writeDb(db, "profiles");
    writeSessionUserId(user.id);
    return user;
  },
  signOut: async () => {
    writeSessionUserId(null);
  },
  isAdmin: async (userId: string) => {
    const user = readDb().users.find((item) => item.id === userId);
    return !!user?.is_admin;
  },
  resetDemoData: async () => {
    if (!safeWindow()) return;
    const seeded = seedDb();
    window.localStorage.setItem(DEMO_DB_KEY, JSON.stringify(seeded));
    window.localStorage.setItem(DEMO_SESSION_KEY, "demo-admin-1");
    emitDataChange();
    emitAuthChange();
  },
};
