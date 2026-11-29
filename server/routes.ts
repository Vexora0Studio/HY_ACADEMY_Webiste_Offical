import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertInquirySchema, insertSuggestionSchema, insertTaskSchema } from "@shared/schema";
import { registerImageRoutes } from "./replit_integrations/image";
import { registerGeminiRoutes } from "./gemini";
import nodemailer from "nodemailer";
import { Parser } from "json2csv";

// Email service state tracker
let transporter: nodemailer.Transporter | null = null;
const emailServiceState = {
  configured: false,
  authFailed: false,
  lastError: null as string | null,
  warnedOnce: false
};

function getTransporter() {
  const user = process.env.GMAIL_USER?.trim();
  // Remove any spaces or accidental quotes from the app password
  const pass = process.env.GMAIL_APP_PASSWORD?.trim().replace(/[\s"']/g, '');

  if (!user || !pass) {
    emailServiceState.configured = false;
    emailServiceState.authFailed = false;
    return null;
  }

  emailServiceState.configured = true;

  // If authentication is known to be failing with bad credentials, don't spam Google SMTP
  if (emailServiceState.authFailed) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass }
    });
  }
  return transporter;
}

async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  const mailTransporter = getTransporter();
  if (!mailTransporter) return false;

  const mailOptions = {
    from: `"HY ACADEMY" <${process.env.GMAIL_USER?.trim()}>`,
    to,
    subject,
    text
  };

  try {
    const info = await mailTransporter.sendMail(mailOptions);
    console.log(`[Email Service] Delivered email to ${to}: ${info.response}`);
    emailServiceState.authFailed = false;
    emailServiceState.lastError = null;
    return true;
  } catch (error: any) {
    const errorMsg = error?.message || String(error);
    
    if (errorMsg.includes('535-5.7.8') || errorMsg.includes('Invalid login') || errorMsg.includes('BadCredentials')) {
      emailServiceState.authFailed = true;
      emailServiceState.lastError = "Google App Password غير صالح أو تم إلغاؤه (خطأ 535-5.7.8). يرجى توليد كلمة مرور تطبيقات جديدة من رابط أمان Google.";
      transporter = null; // Reset transporter so it can retry if new credentials are provided
      
      if (!emailServiceState.warnedOnce) {
        console.warn("[Email Service] Notice: Gmail authentication requires an active 16-letter App Password from https://myaccount.google.com/apppasswords.");
        emailServiceState.warnedOnce = true;
      }
    } else {
      console.warn(`[Email Service] Notice: Unable to send email to ${to}:`, errorMsg);
      emailServiceState.lastError = errorMsg;
    }
    return false;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Health check endpoint for external hosting & uptime verification
  app.get("/api/health", (_req, res) => {
    const gmailUser = process.env.GMAIL_USER?.trim();
    const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();
    res.json({
      ok: true,
      service: "hy-academy-api",
      nodeVersion: process.version,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "undefined"),
      emailConfigured: Boolean(gmailUser && gmailPass),
      timestamp: new Date().toISOString(),
    });
  });

  // Register AI and integration routes
  registerImageRoutes(app);
  registerGeminiRoutes(app);

  // Inquiry Routes (Contact form & Bug reports)
  app.post("/api/inquiries", async (req, res) => {
    try {
      const result = insertInquirySchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({
          message: result.error.errors[0]?.message || "Invalid inquiry data",
          field: result.error.errors[0]?.path?.join("."),
        });
      }

      const inquiry = await storage.createInquiry(result.data);

      const adminEmail = process.env.GMAIL_USER?.trim();
      if (adminEmail) {
        await sendEmail(
          adminEmail,
          `New ${inquiry.type} from ${inquiry.name}`,
          `Name: ${inquiry.name}\nEmail: ${inquiry.email}\nType: ${inquiry.type}\n\nMessage:\n${inquiry.message}`
        );
      }

      res.status(201).json(inquiry);
    } catch (error) {
      console.error("Create inquiry error:", error);
      res.status(500).json({ message: "Failed to create inquiry" });
    }
  });

  // Task Routes
  app.get("/api/tasks", async (_req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const result = insertTaskSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      const task = await storage.createTask(result.data);
      
      // Notify assigned user
      await sendEmail(
        task.assignedTo,
        `New Task Assigned: ${task.title}`,
        `Hello,\n\nYou have been assigned a new task: ${task.title}\nDescription: ${task.description}\nDeadline: ${task.deadline.toLocaleString()}\n\nPlease check the dashboard for details.`
      );

      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  // Background check for deadlines (every hour)
  setInterval(async () => {
    console.log("Checking for approaching deadlines...");
    const tasks = await storage.getTasks();
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    for (const task of tasks) {
      if (!task.notified && task.status !== "completed") {
        if (task.deadline > now && task.deadline <= tomorrow) {
          console.log(`Sending deadline reminder for task: ${task.title} to ${task.assignedTo}`);
          const sent = await sendEmail(
            task.assignedTo,
            `Task Deadline Approaching: ${task.title}`,
            `Reminder: The deadline for your task "${task.title}" is approaching.\nDeadline: ${task.deadline.toLocaleString()}\n\nPlease ensure it's completed on time.`
          );
          if (sent) {
            await storage.updateTask(task.id, { notified: true });
          }
        }
      }
    }
  }, 60 * 60 * 1000); // 1 hour

  app.get("/api/suggestions/export/csv", async (_req, res) => {
    try {
      const suggestions = await storage.getSuggestions();
      const fields = ["id", "name", "email", "content", "createdAt"];
      const parser = new Parser({ fields });
      const csv = parser.parse(suggestions);
      
      res.header("Content-Type", "text/csv");
      res.attachment("suggestions.csv");
      res.send(csv);
    } catch (error) {
      res.status(500).json({ error: "Failed to export CSV" });
    }
  });

  app.get("/api/suggestions/export/pdf", async (_req, res) => {
    // PDF generation is better handled on client-side for simple data
    // but we can provide the raw data for a specialized PDF endpoint if needed.
    // For now, we'll provide a simple JSON endpoint that the client can use to generate PDF
    try {
      const suggestions = await storage.getSuggestions();
      res.json(suggestions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch data for PDF" });
    }
  });

  app.get("/api/suggestions", async (_req, res) => {
    try {
      const suggestions = await storage.getSuggestions();
      res.json(suggestions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch suggestions" });
    }
  });

  app.post("/api/admin/broadcast", async (req, res) => {
    try {
      const { subject, body } = req.body;
      if (!subject || !body) {
        return res.status(400).json({ error: "Subject and body are required" });
      }

      const emails = await storage.getAllEmails();
      console.log(`Broadcasting to ${emails.length} emails:`, emails);

      let successCount = 0;
      for (const email of emails) {
        const sent = await sendEmail(email, subject, body);
        if (sent) successCount++;
      }

      res.json({ message: `Broadcast complete. Sent ${successCount}/${emails.length} emails.` });
    } catch (error) {
      res.status(500).json({ error: "Failed to send broadcast" });
    }
  });

  app.get("/api/admin/config-status", async (_req, res) => {
    const hasUser = !!process.env.GMAIL_USER?.trim();
    const hasPass = !!process.env.GMAIL_APP_PASSWORD?.trim();
    const isConfigured = hasUser && hasPass;

    res.json({
      emailConfigured: isConfigured,
      emailActive: isConfigured && !emailServiceState.authFailed,
      authFailed: emailServiceState.authFailed,
      user: process.env.GMAIL_USER?.trim() || null,
      lastError: emailServiceState.lastError
    });
  });

  app.post("/api/admin/test-email", async (req, res) => {
    try {
      const recipient = req.body?.to || process.env.GMAIL_USER?.trim();
      if (!recipient) {
        return res.json({ success: false, error: "Recipient email is required" });
      }

      // Reset failure state to allow retry test
      emailServiceState.authFailed = false;
      emailServiceState.warnedOnce = false;
      transporter = null;

      const sent = await sendEmail(
        recipient,
        "تجربة خدمة البريد - HY ACADEMY",
        `مرحباً،\n\nتم إرسال هذا البريد التجريبي للتأكد من عمل خدمة البريد الإلكتروني في HY ACADEMY بنجاح.\nالوقت: ${new Date().toLocaleString('ar-EG')}`
      );

      if (sent) {
        res.json({ success: true, message: `تم إرسال البريد التجريبي بنجاح إلى ${recipient}` });
      } else {
        res.json({ 
          success: false, 
          error: emailServiceState.lastError || "فشل إرسال البريد الإلكتروني. يرجى التأكد من استخدام Google App Password (كلمة مرور التطبيقات المكونة من 16 حرفاً)."
        });
      }
    } catch (error: any) {
      res.json({ success: false, error: error?.message || "خطأ أثناء محاولة الإرسال" });
    }
  });

  app.get("/api/admin/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.get("/api/admin/emails", async (req, res) => {
    try {
      const emails = await storage.getAllEmails();
      res.json(emails);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch emails" });
    }
  });

  app.delete("/api/suggestions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteSuggestion(id);
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete suggestion" });
    }
  });

  app.post("/api/suggestions", async (req, res) => {
    try {
      const parsed = insertSuggestionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: parsed.error.errors[0]?.message || "Invalid suggestion data",
          field: parsed.error.errors[0]?.path?.join("."),
        });
      }

      const suggestion = await storage.createSuggestion(parsed.data);

      const adminEmail = process.env.GMAIL_USER?.trim();
      if (adminEmail) {
        await sendEmail(
          adminEmail,
          `New Suggestion from ${suggestion.name}`,
          `Name: ${suggestion.name}\nEmail: ${suggestion.email}\nWhatsApp: ${suggestion.whatsapp}\nContent: ${suggestion.content}`
        );
      }

      res.status(201).json(suggestion);
    } catch (error) {
      res.status(500).json({ message: "Failed to create suggestion" });
    }
  });

  app.post("/api/auth/welcome", async (req, res) => {
    try {
      const { email, name } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }

      await sendEmail(
        email,
        "مرحباً بك في HY ACADEMY! 🚀",
        `مرحباً ${name || 'بك'} في HY ACADEMY – وجهتك الأولى لاحتراف PUBG Mobile! 🚀\n\nجاهز لتكون من النخبة في عالم الـ eSports؟\nتعلّم، تدرب، وتنافس معنا.\n\n🚀 انطلق الآن!`
      );

      res.json({ success: true });
    } catch (error) {
      console.error("Welcome email error:", error);
      res.status(500).json({ error: "Failed to send welcome email" });
    }
  });

  app.post("/api/auth/session-sync", async (req, res) => {
    try {
      const {
        uid,
        email,
        displayName,
        isNewRegistration,
        isExplicitLogin,
        accountCreatedAt,
        lastSignInAt,
      } = req.body || {};

      if (!uid || !email) {
        return res.status(400).json({ error: "uid and email are required" });
      }

      const result = await storage.syncUserSession({
        uid: String(uid),
        email: String(email),
        displayName: String(displayName || ""),
        isNewRegistration: Boolean(isNewRegistration),
        isExplicitLogin: Boolean(isExplicitLogin),
        accountCreatedAt: accountCreatedAt ? String(accountCreatedAt) : undefined,
        lastSignInAt: lastSignInAt ? String(lastSignInAt) : undefined,
      });

      res.json(result);
    } catch (error) {
      console.error("Session sync error:", error);
      res.status(500).json({ error: "Failed to sync user session" });
    }
  });

  app.post("/api/auth/complete-onboarding", async (req, res) => {
    try {
      const { uid, email, displayName, markStudioSeen } = req.body || {};
      if (!uid) {
        return res.status(400).json({ error: "uid is required" });
      }

      const profile = await storage.completeUserOnboarding({
        uid: String(uid),
        email: email ? String(email) : undefined,
        displayName: displayName ? String(displayName) : undefined,
        markStudioSeen: Boolean(markStudioSeen),
      });

      res.json({ success: true, profile });
    } catch (error) {
      console.error("Complete onboarding error:", error);
      res.status(500).json({ error: "Failed to save onboarding state" });
    }
  });

  app.post("/api/auth/quick-register", async (req, res) => {
    try {
      const displayName = typeof req.body?.displayName === "string" ? req.body.displayName : undefined;
      const result = await storage.createQuickUser(displayName);
      res.json(result);
    } catch (error) {
      console.error("Quick register error:", error);
      res.status(500).json({ error: "تعذر إنشاء الحساب الجديد" });
    }
  });

  app.post("/api/auth/local-register", async (req, res) => {
    try {
      const { email, password, displayName } = req.body || {};
      const result = await storage.registerLocalAccount({
        email: String(email || ""),
        password: String(password || ""),
        displayName: String(displayName || ""),
      });
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error?.message || "تعذر إنشاء الحساب الجديد" });
    }
  });

  app.post("/api/auth/local-login", async (req, res) => {
    try {
      const { email, password } = req.body || {};
      const result = await storage.loginLocalAccount({
        email: String(email || ""),
        password: String(password || ""),
      });
      res.json(result);
    } catch (error: any) {
      res.status(401).json({ error: error?.message || "بيانات الدخول غير صحيحة" });
    }
  });

  app.get("/api/profile/:uid", async (req, res) => {
    try {
      const uid = String(req.params.uid || "").trim();
      const email = typeof req.query.email === "string" ? req.query.email : undefined;
      if (!uid) {
        return res.status(400).json({ error: "uid is required" });
      }
      const existing = await storage.getUserProfile(uid, email);
      if (existing) {
        return res.json({ profile: existing });
      }
      const hydrated = await storage.updateUserProfile({ uid, email });
      return res.json({ profile: hydrated });
    } catch (error) {
      console.error("Get profile error:", error);
      res.status(500).json({ error: "تعذر تحميل بيانات الملف الشخصي" });
    }
  });

  app.patch("/api/profile/:uid", async (req, res) => {
    try {
      const uid = String(req.params.uid || "").trim();
      if (!uid) {
        return res.status(400).json({ error: "uid is required" });
      }
      const {
        email,
        displayName,
        settings,
        toggleCourseId,
        toggleLessonKey,
        completedCourses,
        completedLessons,
      } = req.body || {};

      const profile = await storage.updateUserProfile({
        uid,
        email: typeof email === "string" ? email : undefined,
        displayName: typeof displayName === "string" ? displayName : undefined,
        settings: settings && typeof settings === "object" ? settings : undefined,
        toggleCourseId: typeof toggleCourseId === "string" ? toggleCourseId : undefined,
        toggleLessonKey: typeof toggleLessonKey === "string" ? toggleLessonKey : undefined,
        completedCourses: Array.isArray(completedCourses) ? completedCourses : undefined,
        completedLessons: Array.isArray(completedLessons) ? completedLessons : undefined,
      });

      res.json({ success: true, profile });
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({ error: "تعذر حفظ بيانات الملف الشخصي" });
    }
  });

  return httpServer;
}
