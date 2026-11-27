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
import { getFirebaseErrorMessage } from "@/lib/error-mapping";
import { apiRequest } from "@/lib/queryClient";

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

      try {
        const res = await fetch("/api/auth/session-sync", {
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
        if (res.ok) {
          const data = await res.json();
          serverProfile = data.profile;
          serverIsNew = Boolean(data.isNewUser);
        }
      } catch {
        // Fall back gracefully to local metadata if server temporarily unreachable
        if (!options.isNewRegistration && firebaseUser.metadata?.creationTime) {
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

      const resolvedProfile: UserSessionProfile = serverProfile || {
        uid,
        email,
        displayName,
        onboardingCompleted,
        hasSeenHyStudio: onboardingCompleted,
        loginCount: onboardingCompleted ? 2 : 1,
        createdAt: firebaseUser.metadata?.creationTime || new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };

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

    try {
      await fetch("/api/auth/complete-onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: activeUser.uid,
          email: activeUser.email,
          displayName: activeUser.displayName,
          markStudioSeen: false,
        }),
      });
    } catch {
      // Persisted locally as fallback
    }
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

    setUserProfile((prev) =>
      prev ? { ...prev, onboardingCompleted: true, hasSeenHyStudio: true } : prev
    );

    try {
      await fetch("/api/auth/complete-onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: activeUser.uid,
          email: activeUser.email,
          displayName: activeUser.displayName,
          markStudioSeen: true,
        }),
      });
    } catch {
      // Persisted locally as fallback
    }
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
        const res = await fetch("/api/auth/local-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password: pass }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "فشل تسجيل الدخول");
        }
        const profile: UserSessionProfile = data.profile;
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
        } else {
          try {
            sessionStorage.setItem(`${SESSION_WELCOMED_PREFIX}${profile.uid}`, "1");
          } catch {
            // Ignore
          }
          setAuthStatus("returning_user");
          setWelcomeStage("returning_welcome");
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
        const res = await fetch("/api/auth/local-register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password: pass, displayName }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "فشل إنشاء الحساب");
        }
        const profile: UserSessionProfile = data.profile;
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
      const res = await fetch("/api/auth/quick-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName }),
      });
      const data = await res.json();
      if (!res.ok || !data?.profile) {
        throw new Error(data?.error || "تعذر إنشاء الحساب الجديد");
      }

      const profile: UserSessionProfile = data.profile;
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
        const res = await fetch(`/api/profile/${encodeURIComponent(user.uid)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: user.email || undefined,
            ...patch,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.profile) {
          throw new Error(data?.error || "تعذر حفظ التغييرات");
        }

        const updated: UserSessionProfile = data.profile;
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
    [user, toast]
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
