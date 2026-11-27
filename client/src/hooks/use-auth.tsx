import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut, 
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  getAdditionalUserInfo
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { ADMIN_EMAILS } from "@shared/schema";
import { ACADEMY_COURSES } from "@shared/courses";
import { getFirebaseErrorMessage } from "@/lib/error-mapping";
import { apiRequest, resolveApiUrl } from "@/lib/queryClient";

export type UserAuthStatus = "idle" | "new_user" | "returning_user" | "active_session";
export type WelcomeStage = "none" | "new_user_welcome" | "hy_studio_intro" | "returning_welcome";

export interface UserAccountSettings {
  gamingTag: string;
  preferredRole: "IGL" | "Fragger" | "Sniper" | "Support" | "Creator";
  preferredDevice: "phone" | "tablet" | "pc";
  bio: string;
  emailNotifications: boolean;
  trainingReminders: boolean;
  showReturningWelcome: boolean;
}

export interface UserSessionProfile {
  uid: string;
  email: string;
  displayName: string;
  onboardingCompleted: boolean;
  hasSeenHyStudio: boolean;
  loginCount: number;
  createdAt: string;
  lastLoginAt: string;
  completedCourses?: string[];
  courseCompletions?: Record<string, string>;
  completedLessons?: string[];
  settings?: Partial<UserAccountSettings>;
}

export type ProfileUpdatePayload = {
  displayName?: string;
  settings?: Partial<UserAccountSettings>;
  toggleCourseId?: string;
  toggleLessonKey?: string;
  completedCourses?: string[];
  completedLessons?: string[];
};

type AuthContextType = {
  user: FirebaseUser | null;
  isLoading: boolean;
  isCreatingAccount: boolean;
  authStatus: UserAuthStatus;
  welcomeStage: WelcomeStage;
  userProfile: UserSessionProfile | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, displayName: string) => Promise<void>;
  createInstantAccount: (displayName?: string) => Promise<boolean>;
  updateUserProfile: (patch: ProfileUpdatePayload) => Promise<UserSessionProfile | null>;
  replayWelcomeExperience: (stage?: "new_user_welcome" | "returning_welcome") => void;
  completeNewUserWelcome: () => Promise<void>;
  completeHyStudioIntro: () => Promise<void>;
  dismissReturningWelcome: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

const ONBOARDING_STORAGE_PREFIX = "hy_onboarding_done_";
const SESSION_WELCOMED_PREFIX = "hy_session_welcomed_";
const LOCAL_ACTIVE_USER_KEY = "hy_local_active_user";
const STATIC_PROFILES_KEY = "hy_static_profiles_v1";
const STATIC_CREDS_KEY = "hy_static_creds_v1";

function readStaticProfiles(): Record<string, UserSessionProfile> {
  try {
    const raw = localStorage.getItem(STATIC_PROFILES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeStaticProfile(profile: UserSessionProfile) {
  try {
    const map = readStaticProfiles();
    map[profile.uid] = profile;
    localStorage.setItem(STATIC_PROFILES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

function hydrateStaticProfile(profile: UserSessionProfile): UserSessionProfile {
  return {
    ...profile,
    completedCourses: Array.isArray(profile.completedCourses) ? profile.completedCourses : [],
    courseCompletions:
      profile.courseCompletions && typeof profile.courseCompletions === "object"
        ? profile.courseCompletions
        : {},
    completedLessons: Array.isArray(profile.completedLessons) ? profile.completedLessons : [],
    settings: {
      gamingTag: profile.settings?.gamingTag || "",
      preferredRole: profile.settings?.preferredRole || "IGL",
      preferredDevice: profile.settings?.preferredDevice || "phone",
      bio: profile.settings?.bio || "",
      emailNotifications: profile.settings?.emailNotifications ?? true,
      trainingReminders: profile.settings?.trainingReminders ?? true,
      showReturningWelcome: profile.settings?.showReturningWelcome ?? true,
    },
  };
}

function readStaticCreds(): Record<string, { uid: string; password: string }> {
  try {
    const raw = localStorage.getItem(STATIC_CREDS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeStaticCred(email: string, uid: string, password: string) {
  try {
    const map = readStaticCreds();
    map[email.toLowerCase()] = { uid, password };
    localStorage.setItem(STATIC_CREDS_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

async function tryApiJson(
  path: string,
  init: RequestInit
): Promise<{ available: true; ok: boolean; status: number; data: any } | { available: false }> {
  try {
    const res = await fetch(resolveApiUrl(path), init);
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return { available: false };
    }
    const data = await res.json();
    return { available: true, ok: res.ok, status: res.status, data };
  } catch {
    return { available: false };
  }
}

function saveLocalActiveUser(profile: Pick<UserSessionProfile, "uid" | "email" | "displayName">) {
  try {
    localStorage.setItem(
      LOCAL_ACTIVE_USER_KEY,
      JSON.stringify({
        uid: profile.uid,
        email: profile.email,
        displayName: profile.displayName,
      })
    );
  } catch {
    // Ignore storage errors
  }
}

function readLocalActiveUser(): FirebaseUser | null {
  try {
    const raw = localStorage.getItem(LOCAL_ACTIVE_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.uid || !parsed?.email) return null;
    return {
      uid: String(parsed.uid),
      email: String(parsed.email),
      displayName: String(parsed.displayName || "عضو"),
      emailVerified: true,
    } as FirebaseUser;
  } catch {
    return null;
  }
}

function clearLocalActiveUser() {
  try {
    localStorage.removeItem(LOCAL_ACTIVE_USER_KEY);
  } catch {
    // Ignore
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [authStatus, setAuthStatus] = useState<UserAuthStatus>("idle");
  const [welcomeStage, setWelcomeStage] = useState<WelcomeStage>("none");
  const [userProfile, setUserProfile] = useState<UserSessionProfile | null>(null);
  const { toast } = useToast();

  const explicitAuthInFlightRef = useRef(false);
  const lastSyncedUidRef = useRef<string | null>(null);

  const syncUserSession = useCallback(
    async (
      firebaseUser: FirebaseUser,
      options: {
        isNewRegistration?: boolean;
        isExplicitLogin?: boolean;
        overrideDisplayName?: string;
      } = {}
    ) => {
      const uid = firebaseUser.uid;
      const email = firebaseUser.email || "";
      const displayName =
        options.overrideDisplayName ||
        firebaseUser.displayName ||
        (email ? email.split("@")[0] : "عضو");

      const localOnboardingKey = `${ONBOARDING_STORAGE_PREFIX}${uid}`;
      const sessionWelcomedKey = `${SESSION_WELCOMED_PREFIX}${uid}`;

      let localCompleted = false;
      try {
        localCompleted = localStorage.getItem(localOnboardingKey) === "true";
      } catch {
        // Ignore storage restrictions
      }

      let serverProfile: UserSessionProfile | null = null;
      let serverIsNew = Boolean(options.isNewRegistration);

      const apiResult = await tryApiJson("/api/auth/session-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid,
          email,
          displayName,
          isNewRegistration: Boolean(options.isNewRegistration),
          isExplicitLogin: Boolean(options.isExplicitLogin),
          accountCreatedAt: firebaseUser.metadata?.creationTime,
          lastSignInAt: firebaseUser.metadata?.lastSignInTime,
        }),
      });

      if (apiResult.available && apiResult.ok) {
        serverProfile = apiResult.data.profile;
        serverIsNew = Boolean(apiResult.data.isNewUser);
        if (serverProfile) writeStaticProfile(hydrateStaticProfile(serverProfile));
      } else {
        const staticMap = readStaticProfiles();
        const stored = staticMap[uid];
        if (stored) {
          const updatedStored = hydrateStaticProfile({
            ...stored,
            displayName: displayName || stored.displayName,
            loginCount: options.isExplicitLogin ? (stored.loginCount || 1) + 1 : stored.loginCount || 1,
            lastLoginAt: options.isExplicitLogin ? new Date().toISOString() : stored.lastLoginAt,
          });
          writeStaticProfile(updatedStored);
          serverProfile = updatedStored;
          serverIsNew = !updatedStored.onboardingCompleted;
        } else if (!options.isNewRegistration && firebaseUser.metadata?.creationTime) {
          const createdMs = new Date(firebaseUser.metadata.creationTime).getTime();
          const lastSignInMs = firebaseUser.metadata.lastSignInTime
            ? new Date(firebaseUser.metadata.lastSignInTime).getTime()
            : createdMs;
          const isFreshAccount =
            !Number.isNaN(createdMs) &&
            Date.now() - createdMs < 120_000 &&
            Math.abs(lastSignInMs - createdMs) < 15_000;
          serverIsNew = isFreshAccount && !localCompleted;
        }
      }

      const onboardingCompleted = options.isNewRegistration
        ? false
        : Boolean(serverProfile?.onboardingCompleted ?? (!serverIsNew || localCompleted));

      if (onboardingCompleted) {
        try {
          localStorage.setItem(localOnboardingKey, "true");
        } catch {
          // Ignore storage restrictions
        }
      }

      const resolvedProfile: UserSessionProfile = hydrateStaticProfile(
        serverProfile || {
          uid,
          email,
          displayName,
          onboardingCompleted,
          hasSeenHyStudio: onboardingCompleted,
          loginCount: onboardingCompleted ? 2 : 1,
          createdAt: firebaseUser.metadata?.creationTime || new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
        }
      );
      writeStaticProfile(resolvedProfile);

      setUserProfile(resolvedProfile);
      lastSyncedUidRef.current = uid;

      let alreadyWelcomedInSession = false;
      try {
        alreadyWelcomedInSession = sessionStorage.getItem(sessionWelcomedKey) === "1";
      } catch {
        // Ignore storage restrictions
      }

      if (!onboardingCompleted) {
        setAuthStatus("new_user");
        setWelcomeStage("new_user_welcome");
      } else if (!resolvedProfile.hasSeenHyStudio) {
        setAuthStatus("new_user");
        setWelcomeStage("hy_studio_intro");
      } else if (
        (options.isExplicitLogin || !alreadyWelcomedInSession) &&
        resolvedProfile.settings?.showReturningWelcome !== false
      ) {
        try {
          sessionStorage.setItem(sessionWelcomedKey, "1");
        } catch {
          // Ignore
        }
        setAuthStatus("returning_user");
        setWelcomeStage("returning_welcome");
      } else {
        setAuthStatus("active_session");
        setWelcomeStage("none");
      }
    },
    []
  );

  useEffect(() => {
    const restoreLocalFallbackSession = async () => {
      const localUser = readLocalActiveUser();
      if (localUser) {
        setUser(localUser);
        setIsLoading(false);
        await syncUserSession(localUser, {
          isNewRegistration: false,
          isExplicitLogin: false,
        });
      } else {
        setIsLoading(false);
      }
    };

    if (!auth) {
      void restoreLocalFallbackSession();
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        const localUser = readLocalActiveUser();
        if (localUser) {
          setUser(localUser);
          setIsLoading(false);
          if (!explicitAuthInFlightRef.current && lastSyncedUidRef.current !== localUser.uid) {
            await syncUserSession(localUser, {
              isNewRegistration: false,
              isExplicitLogin: false,
            });
          }
          return;
        }
        setUser(null);
        setIsLoading(false);
        lastSyncedUidRef.current = null;
        setUserProfile(null);
        setAuthStatus("idle");
        setWelcomeStage("none");
        return;
      }

      setUser(firebaseUser);
      setIsLoading(false);

      if (explicitAuthInFlightRef.current) {
        return;
      }

      if (lastSyncedUidRef.current !== firebaseUser.uid) {
        await syncUserSession(firebaseUser, {
          isNewRegistration: false,
          isExplicitLogin: false,
        });
      }
    });
    return () => unsubscribe();
  }, [syncUserSession]);

  const completeNewUserWelcome = useCallback(async () => {
    const activeUser = user;
    setWelcomeStage("hy_studio_intro");

    if (!activeUser) return;

    try {
      localStorage.setItem(`${ONBOARDING_STORAGE_PREFIX}${activeUser.uid}`, "true");
    } catch {
      // Ignore
    }

    setUserProfile((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, onboardingCompleted: true };
      writeStaticProfile(updated);
      return updated;
    });

    await tryApiJson("/api/auth/complete-onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uid: activeUser.uid,
        email: activeUser.email,
        displayName: activeUser.displayName,
        markStudioSeen: false,
      }),
    });
  }, [user]);

  const completeHyStudioIntro = useCallback(async () => {
    setWelcomeStage("none");
    setAuthStatus("active_session");

    const activeUser = user;
    if (!activeUser) return;

    try {
      localStorage.setItem(`${ONBOARDING_STORAGE_PREFIX}${activeUser.uid}`, "true");
      sessionStorage.setItem(`${SESSION_WELCOMED_PREFIX}${activeUser.uid}`, "1");
    } catch {
      // Ignore
    }

    setUserProfile((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, onboardingCompleted: true, hasSeenHyStudio: true };
      writeStaticProfile(updated);
      return updated;
    });

    await tryApiJson("/api/auth/complete-onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uid: activeUser.uid,
        email: activeUser.email,
        displayName: activeUser.displayName,
        markStudioSeen: true,
      }),
    });
  }, [user]);

  const dismissReturningWelcome = useCallback(() => {
    setWelcomeStage("none");
    setAuthStatus("active_session");
    if (user) {
      try {
        sessionStorage.setItem(`${SESSION_WELCOMED_PREFIX}${user.uid}`, "1");
      } catch {
        // Ignore
      }
    }
  }, [user]);

  const loginWithGoogle = async () => {
    if (!auth) {
      toast({
        title: "خطأ في الإعداد",
        description: "يرجى إضافة مفاتيح Firebase في الإعدادات أولاً.",
        variant: "destructive",
      });
      return;
    }
    explicitAuthInFlightRef.current = true;
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const details = getAdditionalUserInfo(res);
      const isNew = Boolean(details?.isNewUser);

      if (isNew) {
        apiRequest("POST", "/api/auth/welcome", {
          email: res.user.email,
          name: res.user.displayName,
        }).catch(() => {});
      }

      setUser(res.user);
      await syncUserSession(res.user, {
        isNewRegistration: isNew,
        isExplicitLogin: true,
      });

      toast({
        title: "تم تسجيل الدخول",
        description: "مرحباً بك في HY ACADEMY",
      });
    } catch (error: any) {
      toast({
        title: "فشل الدخول عبر Google",
        description: getFirebaseErrorMessage(error),
        variant: "destructive",
      });
    } finally {
      explicitAuthInFlightRef.current = false;
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    // Hardcoded Admin Fallback with the user-provided password
    const isAdmin = ADMIN_EMAILS.includes(email) && pass === "KsT'EJG_zML9snp";

    if (isAdmin) {
      const adminUser = {
        uid: `admin-${email}`,
        email: email,
        displayName: email.split("@")[0],
        emailVerified: true,
      } as FirebaseUser;
      saveLocalActiveUser({
        uid: adminUser.uid,
        email: adminUser.email || email,
        displayName: adminUser.displayName || "Admin",
      });
      setUser(adminUser);
      setIsLoading(false);
      await syncUserSession(adminUser, {
        isNewRegistration: false,
        isExplicitLogin: true,
      });
      toast({
        title: "تم دخول المسؤول",
        description: "مرحباً بك مجدداً",
      });
      return;
    }

    if (!auth) {
      explicitAuthInFlightRef.current = true;
      try {
        const apiResult = await tryApiJson("/api/auth/local-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password: pass }),
        });

        let profile: UserSessionProfile;
        if (apiResult.available) {
          if (!apiResult.ok) {
            throw new Error(apiResult.data?.error || "فشل تسجيل الدخول");
          }
          profile = hydrateStaticProfile(apiResult.data.profile);
        } else {
          const normalized = email.trim().toLowerCase();
          const creds = readStaticCreds();
          const cred = creds[normalized];
          if (!cred || cred.password !== pass) {
            throw new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
          }
          const profiles = readStaticProfiles();
          const now = new Date().toISOString();
          const existing = profiles[cred.uid];
          profile = hydrateStaticProfile(
            existing
              ? { ...existing, loginCount: (existing.loginCount || 1) + 1, lastLoginAt: now }
              : {
                  uid: cred.uid,
                  email: normalized,
                  displayName: normalized.split("@")[0] || "عضو",
                  onboardingCompleted: true,
                  hasSeenHyStudio: true,
                  loginCount: 2,
                  createdAt: now,
                  lastLoginAt: now,
                }
          );
        }

        writeStaticProfile(profile);
        const localUser = {
          uid: profile.uid,
          email: profile.email,
          displayName: profile.displayName,
          emailVerified: true,
        } as FirebaseUser;

        saveLocalActiveUser(profile);
        setUser(localUser);
        setUserProfile(profile);
        lastSyncedUidRef.current = profile.uid;

        if (!profile.onboardingCompleted) {
          setAuthStatus("new_user");
          setWelcomeStage("new_user_welcome");
        } else if (profile.settings?.showReturningWelcome !== false) {
          try {
            sessionStorage.setItem(`${SESSION_WELCOMED_PREFIX}${profile.uid}`, "1");
          } catch {
            // Ignore
          }
          setAuthStatus("returning_user");
          setWelcomeStage("returning_welcome");
        } else {
          setAuthStatus("active_session");
          setWelcomeStage("none");
        }

        toast({
          title: "تم تسجيل الدخول",
          description: "مرحباً بك مجدداً",
        });
      } catch (error: any) {
        toast({
          title: "فشل تسجيل الدخول",
          description: error?.message || "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
          variant: "destructive",
        });
      } finally {
        explicitAuthInFlightRef.current = false;
      }
      return;
    }

    explicitAuthInFlightRef.current = true;
    try {
      const res = await signInWithEmailAndPassword(auth, email, pass);
      setUser(res.user);
      await syncUserSession(res.user, {
        isNewRegistration: false,
        isExplicitLogin: true,
      });
      toast({
        title: "تم تسجيل الدخول",
        description: "مرحباً بك مجدداً",
      });
    } catch (error: any) {
      toast({
        title: "فشل تسجيل الدخول",
        description: getFirebaseErrorMessage(error),
        variant: "destructive",
      });
    } finally {
      explicitAuthInFlightRef.current = false;
    }
  };

  const registerWithEmail = async (email: string, pass: string, displayName: string) => {
    if (!auth) {
      explicitAuthInFlightRef.current = true;
      try {
        const apiResult = await tryApiJson("/api/auth/local-register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password: pass, displayName }),
        });

        let profile: UserSessionProfile;
        if (apiResult.available) {
          if (!apiResult.ok) {
            throw new Error(apiResult.data?.error || "فشل إنشاء الحساب");
          }
          profile = hydrateStaticProfile(apiResult.data.profile);
        } else {
          const normalized = email.trim().toLowerCase();
          if (!normalized || !pass || pass.length < 6) {
            throw new Error("البريد الإلكتروني وكلمة المرور (6 أحرف على الأقل) مطلوبان.");
          }
          const creds = readStaticCreds();
          if (creds[normalized]) {
            throw new Error("هذا البريد الإلكتروني مسجل بالفعل.");
          }
          const now = new Date().toISOString();
          const uid = `hy-local-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
          writeStaticCred(normalized, uid, pass);
          profile = hydrateStaticProfile({
            uid,
            email: normalized,
            displayName: displayName.trim() || normalized.split("@")[0] || "عضو",
            onboardingCompleted: false,
            hasSeenHyStudio: false,
            loginCount: 1,
            createdAt: now,
            lastLoginAt: now,
          });
        }

        writeStaticProfile(profile);
        const localUser = {
          uid: profile.uid,
          email: profile.email,
          displayName: profile.displayName,
          emailVerified: true,
        } as FirebaseUser;

        saveLocalActiveUser(profile);
        setUser(localUser);
        setUserProfile(profile);
        lastSyncedUidRef.current = profile.uid;
        setAuthStatus("new_user");
        setWelcomeStage("new_user_welcome");

        toast({
          title: "تم إنشاء الحساب",
          description: "أهلاً بك في عائلتنا",
        });
      } catch (error: any) {
        toast({
          title: "فشل إنشاء الحساب",
          description: error?.message || "تعذر إنشاء الحساب الجديد.",
          variant: "destructive",
        });
      } finally {
        explicitAuthInFlightRef.current = false;
      }
      return;
    }

    explicitAuthInFlightRef.current = true;
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(res.user, { displayName });

      // Trigger welcome email asynchronously so UI opens immediately
      apiRequest("POST", "/api/auth/welcome", { email, name: displayName }).catch(() => {});

      const hydratedUser = {
        ...res.user,
        uid: res.user.uid,
        email: res.user.email,
        displayName,
        metadata: res.user.metadata,
      } as FirebaseUser;

      setUser(hydratedUser);
      await syncUserSession(hydratedUser, {
        isNewRegistration: true,
        isExplicitLogin: true,
        overrideDisplayName: displayName,
      });

      toast({
        title: "تم إنشاء الحساب",
        description: "أهلاً بك في عائلتنا",
      });
    } catch (error: any) {
      toast({
        title: "فشل إنشاء الحساب",
        description: getFirebaseErrorMessage(error),
        variant: "destructive",
      });
    } finally {
      explicitAuthInFlightRef.current = false;
    }
  };

  const createInstantAccount = useCallback(async (displayName?: string): Promise<boolean> => {
    if (isCreatingAccount) return false;
    setIsCreatingAccount(true);
    explicitAuthInFlightRef.current = true;

    try {
      const apiResult = await tryApiJson("/api/auth/quick-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName }),
      });

      let profile: UserSessionProfile;
      if (apiResult.available) {
        if (!apiResult.ok || !apiResult.data?.profile) {
          throw new Error(apiResult.data?.error || "تعذر إنشاء الحساب الجديد");
        }
        profile = hydrateStaticProfile(apiResult.data.profile);
      } else {
        const shortId = Math.random().toString(16).slice(2, 8).toUpperCase();
        const now = new Date().toISOString();
        profile = hydrateStaticProfile({
          uid: `hy-${shortId.toLowerCase()}-${Date.now().toString(36)}`,
          email: `player.${shortId.toLowerCase()}@hy-academy.local`,
          displayName: displayName?.trim() || `لاعب ${shortId}`,
          onboardingCompleted: false,
          hasSeenHyStudio: false,
          loginCount: 1,
          createdAt: now,
          lastLoginAt: now,
        });
      }

      writeStaticProfile(profile);
      const quickUser = {
        uid: profile.uid,
        email: profile.email,
        displayName: profile.displayName,
        emailVerified: true,
      } as FirebaseUser;

      saveLocalActiveUser(profile);
      setUser(quickUser);
      setUserProfile(profile);
      lastSyncedUidRef.current = profile.uid;
      setAuthStatus("new_user");
      setWelcomeStage("new_user_welcome");

      toast({
        title: "تم إنشاء حساب جديد بنجاح",
        description: `أهلاً بك ${profile.displayName} في HY ACADEMY`,
      });
      return true;
    } catch (error: any) {
      toast({
        title: "تعذر إنشاء الحساب",
        description: error?.message || "حدث خطأ أثناء إنشاء الحساب الجديد",
        variant: "destructive",
      });
      return false;
    } finally {
      explicitAuthInFlightRef.current = false;
      setIsCreatingAccount(false);
    }
  }, [isCreatingAccount, toast]);

  const updateUserProfile = useCallback(
    async (patch: ProfileUpdatePayload): Promise<UserSessionProfile | null> => {
      if (!user) return null;
      try {
        const apiResult = await tryApiJson(`/api/profile/${encodeURIComponent(user.uid)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: user.email || undefined,
            ...patch,
          }),
        });

        let updated: UserSessionProfile;
        if (apiResult.available) {
          if (!apiResult.ok || !apiResult.data?.profile) {
            throw new Error(apiResult.data?.error || "تعذر حفظ التغييرات");
          }
          updated = hydrateStaticProfile(apiResult.data.profile);
        } else {
          const now = new Date().toISOString();
          const staticMap = readStaticProfiles();
          const baseProfile = hydrateStaticProfile(
            staticMap[user.uid] ||
              userProfile || {
                uid: user.uid,
                email: user.email || "",
                displayName: user.displayName || "عضو",
                onboardingCompleted: true,
                hasSeenHyStudio: true,
                loginCount: 1,
                createdAt: now,
                lastLoginAt: now,
              }
          );

          if (patch.displayName && patch.displayName.trim()) {
            baseProfile.displayName = patch.displayName.trim().slice(0, 60);
          }
          if (patch.settings) {
            baseProfile.settings = { ...baseProfile.settings, ...patch.settings };
          }

          const completedCourses = new Set(patch.completedCourses ?? baseProfile.completedCourses ?? []);
          const completedLessons = new Set(patch.completedLessons ?? baseProfile.completedLessons ?? []);
          const courseCompletions: Record<string, string> = {
            ...(baseProfile.courseCompletions ?? {}),
          };

          if (patch.toggleCourseId) {
            const course = ACADEMY_COURSES.find((c) => c.id === patch.toggleCourseId);
            if (completedCourses.has(patch.toggleCourseId)) {
              completedCourses.delete(patch.toggleCourseId);
              delete courseCompletions[patch.toggleCourseId];
              course?.lessons.forEach((l) => completedLessons.delete(`${course.id}:${l.id}`));
            } else {
              completedCourses.add(patch.toggleCourseId);
              courseCompletions[patch.toggleCourseId] = now;
              course?.lessons.forEach((l) => completedLessons.add(`${course.id}:${l.id}`));
            }
          }

          if (patch.toggleLessonKey && patch.toggleLessonKey.includes(":")) {
            const [cId, lId] = patch.toggleLessonKey.split(":");
            const course = ACADEMY_COURSES.find((c) => c.id === cId);
            if (course && course.lessons.some((l) => l.id === lId)) {
              if (completedLessons.has(patch.toggleLessonKey)) {
                completedLessons.delete(patch.toggleLessonKey);
              } else {
                completedLessons.add(patch.toggleLessonKey);
              }
              if (course.lessons.every((l) => completedLessons.has(`${course.id}:${l.id}`))) {
                completedCourses.add(course.id);
                if (!courseCompletions[course.id]) courseCompletions[course.id] = now;
              } else {
                completedCourses.delete(course.id);
                delete courseCompletions[course.id];
              }
            }
          }

          baseProfile.completedCourses = Array.from(completedCourses);
          baseProfile.completedLessons = Array.from(completedLessons);
          baseProfile.courseCompletions = courseCompletions;
          updated = hydrateStaticProfile(baseProfile);
        }

        writeStaticProfile(updated);
        setUserProfile(updated);

        if (patch.displayName && patch.displayName.trim()) {
          const nextName = updated.displayName;
          setUser((prev) => (prev ? ({ ...prev, displayName: nextName } as FirebaseUser) : prev));
          if (readLocalActiveUser()) {
            saveLocalActiveUser({
              uid: updated.uid,
              email: updated.email,
              displayName: nextName,
            });
          }
          if (auth?.currentUser && auth.currentUser.uid === user.uid) {
            updateProfile(auth.currentUser, { displayName: nextName }).catch(() => {});
          }
        }

        return updated;
      } catch (error: any) {
        toast({
          title: "تعذر تحديث الملف الشخصي",
          description: error?.message || "يرجى المحاولة مرة أخرى.",
          variant: "destructive",
        });
        return null;
      }
    },
    [user, userProfile, toast]
  );

  const replayWelcomeExperience = useCallback(
    (stage: "new_user_welcome" | "returning_welcome" = "returning_welcome") => {
      if (!user) return;
      setWelcomeStage(stage);
    },
    [user]
  );

  const logout = async () => {
    const currentUid = user?.uid;
    if (currentUid) {
      try {
        sessionStorage.removeItem(`${SESSION_WELCOMED_PREFIX}${currentUid}`);
      } catch {
        // Ignore
      }
    }
    clearLocalActiveUser();
    lastSyncedUidRef.current = null;
    setUser(null);
    setUserProfile(null);
    setAuthStatus("idle");
    setWelcomeStage("none");

    try {
      if (auth && auth.currentUser) {
        await signOut(auth);
      }
      toast({
        title: "تم تسجيل الخروج",
        description: "نراك قريباً",
      });
    } catch (error: any) {
      toast({
        title: "خطأ عند الخروج",
        description: getFirebaseErrorMessage(error),
        variant: "destructive",
      });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isCreatingAccount,
        authStatus,
        welcomeStage,
        userProfile,
        loginWithGoogle,
        logout,
        loginWithEmail,
        registerWithEmail,
        createInstantAccount,
        updateUserProfile,
        replayWelcomeExperience,
        completeNewUserWelcome,
        completeHyStudioIntro,
        dismissReturningWelcome,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
