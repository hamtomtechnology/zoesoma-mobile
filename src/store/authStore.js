import { create } from "zustand";
import { api } from "../services/api";
import { clearSession, getSession, saveSession } from "../services/storage";

const portalRoleGroups = {
  admin: ["administrator", "managing_director", "project_manager"],
  member: ["network_user"],
  client: ["client"],
  student: ["student"],
  teacher: ["teacher"],
  cms: ["news_admin"],
  shop: ["shop_operator", "franchise_manager"],
};

const portalNames = {
  admin: "Administration",
  member: "Member",
  client: "Client",
  student: "Student",
  teacher: "Teacher",
  cms: "News CMS",
  shop: "Shop",
};

const portalDeviceNames = {
  admin: "zoe-soma-admin-portal",
  member: "zoe-soma-member-portal",
  client: "zoe-soma-client-portal",
  student: "zoe-soma-student-mobile",
  teacher: "zoe-soma-teacher-mobile",
  cms: "zoe-soma-news-cms",
  shop: "zoe-soma-shop-portal",
};

export const useAuthStore = create((set) => ({
  user: null,
  ready: false,
  loading: false,
  error: "",
  enterStudentDemo: () =>
    set({
      user: {
        id: "student-demo",
        name: "Amara Moyo",
        email: "student.preview@zoesoma.local",
        role: "student",
        status: "active",
        client_code: "ZSC-STUDENT-DEMO",
        student_level: "Form 2",
        institution: "Zoe Soma Learning Centre",
        demo: true,
      },
      ready: true,
      loading: false,
      error: "",
    }),
  enterTeacherDemo: () =>
    set({
      user: {
        id: "teacher-demo",
        name: "Tariro Moyo",
        email: "teacher.preview@zoesoma.local",
        role: "teacher",
        status: "active",
        demo: true,
      },
      ready: true,
      loading: false,
      error: "",
    }),
  hydrate: async () => {
    const session = await getSession();
    if (!session.token) return set({ ready: true });
    try {
      const response = await api.get("/user");
      const user = response.data?.data;
      await saveSession(session.token, user);
      set({ user, ready: true });
    } catch (error) {
      // Keep a valid local session during temporary connectivity/API outages.
      // Only an explicit unauthorized response means the token is no longer valid.
      if (error.response?.status === 401) {
        await clearSession();
        set({ user: null, ready: true });
      } else if (session.user) {
        set({ user: session.user, ready: true });
      } else {
        set({ user: null, ready: true });
      }
    }
  },
  login: async (email, password, portalRole = null) => {
    set({ loading: true, error: "" });
    try {
      // Keep this request identical to the existing web portals. Portal
      // selection is validated after the shared API login succeeds.
      const response = await api.post("/login", {
        email,
        password,
        portal_role: portalRole,
        device_name: portalDeviceNames[portalRole] || "zoe-soma-mobile",
      });
      const { token, user } = response.data?.data || {};
      if (!token || !user)
        throw new Error("The server returned an incomplete sign-in response.");
      const allowedRoles = portalRole ? portalRoleGroups[portalRole] : null;
      if (allowedRoles && !allowedRoles.includes(user.role)) {
        try {
          await api.post(
            "/logout",
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );
        } catch {
          /* best-effort server logout */
        }
        throw new Error(
          `This account is not authorized to access the ${
            portalNames[portalRole] || "selected"
          } portal.`
        );
      }
      await saveSession(token, user);
      set({ user, ready: true, loading: false });
    } catch (error) {
      set({ loading: false, error: error.message || "Unable to sign in." });
      throw error;
    }
  },
  registerTeacher: async (payload) => {
    set({ loading: true, error: "" });
    try {
      const response = await api.post("/teacher/register", payload, {
        headers: payload instanceof FormData ? { "Content-Type": undefined } : undefined,
      });
      const { token, user } = response.data?.data || {};
      if (!token || !user) throw new Error("The server returned an incomplete teacher registration response.");
      await saveSession(token, user);
      set({ user, ready: true, loading: false });
      return user;
    } catch (error) {
      set({ loading: false, error: error.message || "Unable to create the teacher account." });
      throw error;
    }
  },
  activate: async (email, setupToken, password) => {
    set({ loading: true, error: "" });
    try {
      const response = await api.post("/activation/password", {
        email,
        setup_token: setupToken,
        password,
        password_confirmation: password,
        device_name: "Zoesoma Mobile",
      });
      const { token, user } = response.data.data;
      await saveSession(token, user);
      set({ user, ready: true, loading: false });
      return user;
    } catch (error) {
      set({
        loading: false,
        error: error.message || "Unable to activate this account.",
      });
      throw error;
    }
  },
  logout: async () => {
    try {
      await api.post("/logout");
    } catch {
      /* local logout still completes */
    }
    await clearSession();
    set({ user: null });
  },
}));
