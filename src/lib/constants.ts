/** TanStack Query 캐시 키 */
export const QUERY_KEYS = {
  profile: {
    all: ["profile"],
    byId: (userId: string) => ["profile", "byId", userId],
  },
  academy: {
    classes: ["academy", "classes"],
    students: ["academy", "students"],
  },
  signups: {
    all: ["signups"],
    pending: (type: string) => ["signups", "pending", type],
  },
  notifications: {
    prefs: ["notifications", "prefs"],
  },
  users: {
    teachers: ["users", "teachers"],
  },
  examSheets: {
    all: ["examSheets"],
    list: (type: string) => ["examSheets", "list", type],
    detail: (id: string) => ["examSheets", "detail", id],
  },
  systemSettings: {
    all: ["systemSettings"],
    list: ["systemSettings", "list"],
    groups: ["systemSettings", "groups"],
    histories: (query: object) => ["systemSettings", "histories", query],
  },
};
