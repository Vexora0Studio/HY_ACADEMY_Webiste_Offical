import { inquiries, suggestions, tasks, type InsertInquiry, type InsertSuggestion, type Inquiry, type Suggestion, type Task, type InsertTask } from "@shared/schema";
import { ACADEMY_COURSES } from "@shared/courses";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export interface UserAccountSettings {
  gamingTag: string;
  preferredRole: "IGL" | "Fragger" | "Sniper" | "Support" | "Creator";
  preferredDevice: "phone" | "tablet" | "pc";
  bio: string;
  emailNotifications: boolean;
  trainingReminders: boolean;
  showReturningWelcome: boolean;
}

export interface UserProfile {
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

export interface IStorage {
  createInquiry(inquiry: InsertInquiry): Promise<Inquiry>;
  createSuggestion(suggestion: InsertSuggestion): Promise<Suggestion>;
  getSuggestions(): Promise<Suggestion[]>;
  createTask(task: InsertTask): Promise<Task>;
  getTasks(): Promise<Task[]>;
  updateTask(id: number, data: Partial<Task>): Promise<Task>;
  getAllEmails(): Promise<string[]>;
  getUserProfile(uid: string, email?: string): Promise<UserProfile | undefined>;
  syncUserSession(params: {
    uid: string;
    email: string;
    displayName: string;
    isNewRegistration?: boolean;
    isExplicitLogin?: boolean;
    accountCreatedAt?: string;
    lastSignInAt?: string;
  }): Promise<{
    profile: UserProfile;
    isNewUser: boolean;
  }>;
  completeUserOnboarding(params: {
    uid: string;
    email?: string;
    displayName?: string;
    markStudioSeen?: boolean;
  }): Promise<UserProfile>;
  createQuickUser(displayName?: string): Promise<{
    profile: UserProfile;
    isNewUser: boolean;
  }>;
  registerLocalAccount(params: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<{
    profile: UserProfile;
    isNewUser: boolean;
  }>;
  loginLocalAccount(params: {
    email: string;
    password: string;
  }): Promise<{
    profile: UserProfile;
    isNewUser: boolean;
  }>;
  updateUserProfile(params: {
    uid: string;
    email?: string;
    displayName?: string;
    settings?: Partial<UserAccountSettings>;
    toggleCourseId?: string;
    toggleLessonKey?: string;
    completedCourses?: string[];
    completedLessons?: string[];
  }): Promise<UserProfile>;
}

export class FileStorage implements IStorage {
  private inquiries: Inquiry[] = [];
  private suggestions: Suggestion[] = [];
  private tasks: Task[] = [];
  private userProfiles: Record<string, UserProfile> = {};
  private localCredentials: Record<string, { uid: string; passwordHash: string }> = {};
  private currentIds: { [key: string]: number } = { inquiries: 1, suggestions: 1, tasks: 1 };
  private dataPath: string;

  constructor() {
    this.dataPath = path.join(process.cwd(), "data.json");
    this.loadData();
  }

  private loadData() {
    if (fs.existsSync(this.dataPath)) {
      try {
        const data = JSON.parse(fs.readFileSync(this.dataPath, "utf-8"));
        this.inquiries = data.inquiries || [];
        this.suggestions = (data.suggestions || []).map((s: any) => ({
          ...s,
          createdAt: s.createdAt ? new Date(s.createdAt) : new Date()
        }));
        this.tasks = (data.tasks || []).map((t: any) => ({
          ...t,
          deadline: new Date(t.deadline),
          createdAt: t.createdAt ? new Date(t.createdAt) : new Date()
        }));
        this.userProfiles = data.userProfiles || {};
        this.localCredentials = data.localCredentials || {};
        this.currentIds = data.currentIds || { inquiries: 1, suggestions: 1, tasks: 1 };
      } catch (e) {
        console.error("Failed to load data, starting with empty state");
      }
    }
  }

  private saveData() {
    try {
      fs.writeFileSync(this.dataPath, JSON.stringify({
        inquiries: this.inquiries,
        suggestions: this.suggestions,
        tasks: this.tasks,
        userProfiles: this.userProfiles,
        localCredentials: this.localCredentials,
        currentIds: this.currentIds
      }, null, 2));
    } catch (e) {
      console.error("Failed to save data");
    }
  }

  private hashPassword(password: string, existingSalt?: string): string {
    const salt = existingSalt || crypto.randomBytes(16).toString("hex");
    const derived = crypto.scryptSync(password, salt, 32).toString("hex");
    return `${salt}:${derived}`;
  }

  private verifyPassword(password: string, storedHash: string): boolean {
    const [salt, key] = storedHash.split(":");
    if (!salt || !key) return false;
    const derived = crypto.scryptSync(password, salt, 32);
    const keyBuf = Buffer.from(key, "hex");
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  }

  private hydrateProfile(profile: UserProfile): UserProfile {
    return {
      ...profile,
      completedCourses: Array.isArray(profile.completedCourses) ? profile.completedCourses : [],
      courseCompletions: profile.courseCompletions && typeof profile.courseCompletions === "object" ? profile.courseCompletions : {},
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

  async getUserProfile(uid: string, email?: string): Promise<UserProfile | undefined> {
    if (this.userProfiles[uid]) {
      return this.hydrateProfile(this.userProfiles[uid]);
    }
    if (email) {
      const normalizedEmail = email.toLowerCase();
      const found = Object.values(this.userProfiles).find(
        (p) => p.email.toLowerCase() === normalizedEmail
      );
      return found ? this.hydrateProfile(found) : undefined;
    }
    return undefined;
  }

  async syncUserSession(params: {
    uid: string;
    email: string;
    displayName: string;
    isNewRegistration?: boolean;
    isExplicitLogin?: boolean;
    accountCreatedAt?: string;
    lastSignInAt?: string;
  }): Promise<{ profile: UserProfile; isNewUser: boolean }> {
    const now = new Date().toISOString();
    const existing = await this.getUserProfile(params.uid, params.email);

    if (existing) {
      // Migrate key to latest uid if matched by email
      if (existing.uid !== params.uid) {
        delete this.userProfiles[existing.uid];
        existing.uid = params.uid;
      }

      if (params.displayName && params.displayName.trim()) {
        existing.displayName = params.displayName.trim();
      }

      if (params.isNewRegistration) {
        // Explicit brand-new registration (e.g., deleted & re-created Firebase user)
        existing.onboardingCompleted = false;
        existing.hasSeenHyStudio = false;
        existing.loginCount = 1;
        existing.lastLoginAt = now;
        this.userProfiles[params.uid] = existing;
        this.saveData();
        return { profile: existing, isNewUser: true };
      }

      if (params.isExplicitLogin) {
        existing.loginCount += 1;
        existing.lastLoginAt = now;
      }

      this.userProfiles[params.uid] = existing;
      this.saveData();
      return {
        profile: existing,
        isNewUser: !existing.onboardingCompleted,
      };
    }

    // No profile stored in data.json yet. Determine if brand new or legacy existing Firebase user.
    let treatedAsNew = Boolean(params.isNewRegistration);

    if (!treatedAsNew && params.accountCreatedAt) {
      const createdMs = new Date(params.accountCreatedAt).getTime();
      const lastSignInMs = params.lastSignInAt ? new Date(params.lastSignInAt).getTime() : createdMs;
      const accountAgeMs = Date.now() - createdMs;
      const signInGapMs = Math.abs(lastSignInMs - createdMs);

      // Brand-new account created within the last 2 minutes with creation ~= lastSignIn
      if (!Number.isNaN(createdMs) && accountAgeMs < 120_000 && signInGapMs < 15_000) {
        treatedAsNew = true;
      }
    }

    const newProfile: UserProfile = {
      uid: params.uid,
      email: params.email,
      displayName: params.displayName || params.email.split("@")[0] || "عضو",
      onboardingCompleted: !treatedAsNew,
      hasSeenHyStudio: !treatedAsNew,
      loginCount: treatedAsNew ? 1 : 2,
      createdAt: params.accountCreatedAt || now,
      lastLoginAt: now,
    };

    this.userProfiles[params.uid] = newProfile;
    this.saveData();

    return {
      profile: newProfile,
      isNewUser: treatedAsNew,
    };
  }

  async completeUserOnboarding(params: {
    uid: string;
    email?: string;
    displayName?: string;
    markStudioSeen?: boolean;
  }): Promise<UserProfile> {
    const now = new Date().toISOString();
    let profile = await this.getUserProfile(params.uid, params.email);

    if (!profile) {
      profile = {
        uid: params.uid,
        email: params.email || "",
        displayName: params.displayName || params.email?.split("@")[0] || "عضو",
        onboardingCompleted: true,
        hasSeenHyStudio: Boolean(params.markStudioSeen),
        loginCount: 1,
        createdAt: now,
        lastLoginAt: now,
      };
    } else {
      profile.onboardingCompleted = true;
      if (params.markStudioSeen) {
        profile.hasSeenHyStudio = true;
      }
      if (params.displayName && params.displayName.trim()) {
        profile.displayName = params.displayName.trim();
      }
      profile.lastLoginAt = now;
    }

    this.userProfiles[params.uid] = profile;
    this.saveData();
    return profile;
  }

  async createQuickUser(displayName?: string): Promise<{ profile: UserProfile; isNewUser: boolean }> {
    const now = new Date().toISOString();
    const shortId = crypto.randomBytes(3).toString("hex").toUpperCase();
    const uid = `hy-${crypto.randomUUID()}`;
    const resolvedName = displayName?.trim() || `لاعب ${shortId}`;
    const email = `player.${shortId.toLowerCase()}@hy-academy.local`;

    const profile: UserProfile = {
      uid,
      email,
      displayName: resolvedName,
      onboardingCompleted: false,
      hasSeenHyStudio: false,
      loginCount: 1,
      createdAt: now,
      lastLoginAt: now,
    };

    this.userProfiles[uid] = profile;
    this.saveData();

    return {
      profile,
      isNewUser: true,
    };
  }

  async registerLocalAccount(params: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<{ profile: UserProfile; isNewUser: boolean }> {
    const normalizedEmail = params.email.trim().toLowerCase();
    if (!normalizedEmail || !params.password || params.password.length < 6) {
      throw new Error("البريد الإلكتروني وكلمة المرور (6 أحرف على الأقل) مطلوبان.");
    }

    if (this.localCredentials[normalizedEmail]) {
      throw new Error("هذا البريد الإلكتروني مسجل بالفعل.");
    }

    const now = new Date().toISOString();
    const uid = `hy-local-${crypto.randomUUID()}`;
    const resolvedName = params.displayName?.trim() || normalizedEmail.split("@")[0] || "عضو";

    const profile: UserProfile = {
      uid,
      email: normalizedEmail,
      displayName: resolvedName,
      onboardingCompleted: false,
      hasSeenHyStudio: false,
      loginCount: 1,
      createdAt: now,
      lastLoginAt: now,
    };

    this.localCredentials[normalizedEmail] = {
      uid,
      passwordHash: this.hashPassword(params.password),
    };
    this.userProfiles[uid] = profile;
    this.saveData();

    return {
      profile,
      isNewUser: true,
    };
  }

  async loginLocalAccount(params: {
    email: string;
    password: string;
  }): Promise<{ profile: UserProfile; isNewUser: boolean }> {
    const normalizedEmail = params.email.trim().toLowerCase();
    const cred = this.localCredentials[normalizedEmail];
    if (!cred || !this.verifyPassword(params.password, cred.passwordHash)) {
      throw new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
    }

    const now = new Date().toISOString();
    const existing = this.userProfiles[cred.uid] || (await this.getUserProfile(cred.uid, normalizedEmail));
    if (!existing) {
      const recreated: UserProfile = {
        uid: cred.uid,
        email: normalizedEmail,
        displayName: normalizedEmail.split("@")[0] || "عضو",
        onboardingCompleted: true,
        hasSeenHyStudio: true,
        loginCount: 2,
        createdAt: now,
        lastLoginAt: now,
      };
      this.userProfiles[cred.uid] = recreated;
      this.saveData();
      return { profile: recreated, isNewUser: false };
    }

    existing.loginCount += 1;
    existing.lastLoginAt = now;
    this.userProfiles[existing.uid] = existing;
    this.saveData();

    return {
      profile: this.hydrateProfile(existing),
      isNewUser: !existing.onboardingCompleted,
    };
  }

  async updateUserProfile(params: {
    uid: string;
    email?: string;
    displayName?: string;
    settings?: Partial<UserAccountSettings>;
    toggleCourseId?: string;
    toggleLessonKey?: string;
    completedCourses?: string[];
    completedLessons?: string[];
  }): Promise<UserProfile> {
    const now = new Date().toISOString();
    const existingRaw = await this.getUserProfile(params.uid, params.email);
    let profile: UserProfile = existingRaw
      ? this.hydrateProfile(existingRaw)
      : this.hydrateProfile({
          uid: params.uid,
          email: params.email || "",
          displayName: params.displayName?.trim() || params.email?.split("@")[0] || "عضو",
          onboardingCompleted: true,
          hasSeenHyStudio: true,
          loginCount: 1,
          createdAt: now,
          lastLoginAt: now,
        });

    if (typeof params.displayName === "string" && params.displayName.trim()) {
      profile.displayName = params.displayName.trim().slice(0, 60);
    }

    if (params.settings) {
      const allowedRoles = ["IGL", "Fragger", "Sniper", "Support", "Creator"] as const;
      const allowedDevices = ["phone", "tablet", "pc"] as const;
      const nextSettings: Partial<UserAccountSettings> = {
        ...profile.settings,
      };
      if (typeof params.settings.gamingTag === "string") {
        nextSettings.gamingTag = params.settings.gamingTag.trim().slice(0, 40);
      }
      if (params.settings.preferredRole && allowedRoles.includes(params.settings.preferredRole)) {
        nextSettings.preferredRole = params.settings.preferredRole;
      }
      if (params.settings.preferredDevice && allowedDevices.includes(params.settings.preferredDevice)) {
        nextSettings.preferredDevice = params.settings.preferredDevice;
      }
      if (typeof params.settings.bio === "string") {
        nextSettings.bio = params.settings.bio.trim().slice(0, 240);
      }
      if (typeof params.settings.emailNotifications === "boolean") {
        nextSettings.emailNotifications = params.settings.emailNotifications;
      }
      if (typeof params.settings.trainingReminders === "boolean") {
        nextSettings.trainingReminders = params.settings.trainingReminders;
      }
      if (typeof params.settings.showReturningWelcome === "boolean") {
        nextSettings.showReturningWelcome = params.settings.showReturningWelcome;
      }
      profile.settings = nextSettings;
    }

    const validCourseIds = new Set(ACADEMY_COURSES.map((c) => c.id));
    const completedCourses = new Set<string>(
      (params.completedCourses ?? profile.completedCourses ?? []).filter((id) => validCourseIds.has(id))
    );
    const completedLessons = new Set<string>(params.completedLessons ?? profile.completedLessons ?? []);
    const courseCompletions: Record<string, string> = { ...(profile.courseCompletions ?? {}) };

    if (params.toggleCourseId && validCourseIds.has(params.toggleCourseId)) {
      const course = ACADEMY_COURSES.find((c) => c.id === params.toggleCourseId);
      if (completedCourses.has(params.toggleCourseId)) {
        completedCourses.delete(params.toggleCourseId);
        delete courseCompletions[params.toggleCourseId];
        if (course) {
          for (const lesson of course.lessons) {
            completedLessons.delete(`${course.id}:${lesson.id}`);
          }
        }
      } else {
        completedCourses.add(params.toggleCourseId);
        courseCompletions[params.toggleCourseId] = now;
        if (course) {
          for (const lesson of course.lessons) {
            completedLessons.add(`${course.id}:${lesson.id}`);
          }
        }
      }
    }

    if (params.toggleLessonKey && params.toggleLessonKey.includes(":")) {
      const [courseId, lessonId] = params.toggleLessonKey.split(":");
      const course = ACADEMY_COURSES.find((c) => c.id === courseId);
      if (course && course.lessons.some((l) => l.id === lessonId)) {
        if (completedLessons.has(params.toggleLessonKey)) {
          completedLessons.delete(params.toggleLessonKey);
        } else {
          completedLessons.add(params.toggleLessonKey);
        }
        const allDone = course.lessons.every((l) => completedLessons.has(`${course.id}:${l.id}`));
        if (allDone) {
          completedCourses.add(course.id);
          if (!courseCompletions[course.id]) {
            courseCompletions[course.id] = now;
          }
        } else {
          completedCourses.delete(course.id);
          delete courseCompletions[course.id];
        }
      }
    }

    profile.completedCourses = Array.from(completedCourses);
    profile.completedLessons = Array.from(completedLessons);
    profile.courseCompletions = courseCompletions;

    this.userProfiles[profile.uid] = profile;
    this.saveData();
    return this.hydrateProfile(profile);
  }

  async createInquiry(insertInquiry: InsertInquiry): Promise<Inquiry> {
    const inquiry: Inquiry = { ...insertInquiry, id: this.currentIds.inquiries++, createdAt: new Date() };
    this.inquiries.push(inquiry);
    this.saveData();
    return inquiry;
  }

  async createSuggestion(insertSuggestion: InsertSuggestion): Promise<Suggestion> {
    const suggestion: Suggestion = { ...insertSuggestion, id: this.currentIds.suggestions++, createdAt: new Date() };
    this.suggestions.push(suggestion);
    this.saveData();
    return suggestion;
  }

  async getSuggestions(): Promise<Suggestion[]> {
    return this.suggestions;
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const task: Task = { 
      ...insertTask, 
      status: insertTask.status || "pending",
      id: this.currentIds.tasks++, 
      createdAt: new Date(),
      notified: false,
      deadline: new Date(insertTask.deadline)
    };
    this.tasks.push(task);
    this.saveData();
    return task;
  }

  async getTasks(): Promise<Task[]> {
    return this.tasks;
  }

  async updateTask(id: number, data: Partial<Task>): Promise<Task> {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index === -1) throw new Error("Task not found");
    this.tasks[index] = { ...this.tasks[index], ...data };
    this.saveData();
    return this.tasks[index];
  }

  async getAllEmails(): Promise<string[]> {
    const emails = new Set<string>();
    this.suggestions.forEach(s => emails.add(s.email));
    this.tasks.forEach(t => emails.add(t.assignedTo));
    Object.values(this.userProfiles).forEach(p => {
      if (p.email) emails.add(p.email);
    });
    // Also include hardcoded admins just in case
    ["hamzawy.owner@gmail.com", "hamazamotaz@gmail.com", "Fares.admin@gmail.com"].forEach(e => emails.add(e));
    return Array.from(emails);
  }

  async getStats(): Promise<{ totalSuggestions: number; totalTasks: number; pendingTasks: number; totalEmails: number }> {
    const emails = await this.getAllEmails();
    const pendingTasks = this.tasks.filter(t => t.status !== "completed").length;
    
    return {
      totalSuggestions: this.suggestions.length,
      totalTasks: this.tasks.length,
      pendingTasks,
      totalEmails: emails.length
    };
  }

  async deleteSuggestion(id: number): Promise<void> {
    const index = this.suggestions.findIndex(s => s.id === id);
    if (index !== -1) {
      this.suggestions.splice(index, 1);
      this.saveData();
    }
  }
}

export const storage = new FileStorage();
