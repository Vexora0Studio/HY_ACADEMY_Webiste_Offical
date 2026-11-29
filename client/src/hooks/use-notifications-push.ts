import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./use-auth";
import { resolveApiUrl } from "@/lib/queryClient";

export interface Task {
  id: number;
  title: string;
  description: string;
  assignedTo: string;
  deadline: string;
  status: string;
  notified: boolean;
  createdAt: string;
}

export function useNotificationsPush() {
  const { user } = useAuth();
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof window !== "undefined" && "Notification" in window
      ? Notification.permission
      : "default"
  );
  const [isSupported, setIsSupported] = useState<boolean>(
    typeof window !== "undefined" && "Notification" in window
  );

  // Sync state with permission changing
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setIsSupported(true);
      setPermission(Notification.permission);
    } else {
      setIsSupported(false);
    }
  }, []);

  // Request browser Notification permission
  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      console.warn("Notifications are not supported in this browser.");
      return "default";
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch (e) {
      console.error("Error requesting notifications permission:", e);
      return "default";
    }
  }, [isSupported]);

  // General function to trigger a native notification
  const triggerNotification = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (!isSupported || permission !== "granted") {
        console.log("Cannot trigger notification: not supported or not granted");
        return null;
      }

      try {
        const defaultIcon = `${import.meta.env.BASE_URL}images/hy-logo.jpg`;
        
        const notification = new Notification(title, {
          icon: defaultIcon,
          badge: defaultIcon,
          dir: "rtl",
          lang: "ar",
          ...options,
        });

        // Open app on click if possible
        notification.onclick = (e) => {
          e.preventDefault();
          window.focus();
          notification.close();
        };

        return notification;
      } catch (e) {
        console.error("Failed to build/trigger notification object:", e);
        return null;
      }
    },
    [isSupported, permission]
  );

  // Notification for a new Assistant response
  const notifyAssistantReply = useCallback(
    (replyText: string) => {
      // Clean or truncate message
      const textToDisplay =
        replyText.length > 120
          ? `${replyText.slice(0, 120)}...`
          : replyText;

      return triggerNotification("رد جديد من الكوتش الذكي 🤖", {
        body: textToDisplay,
        tag: "ai-assistant-reply",
      });
    },
    [triggerNotification]
  );

  // Dynamic sound generator using Web Audio API for a futuristic gaming chime
  const playTacticalChime = useCallback(() => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const playTone = (freq: number, startTime: number, duration: number, volume: number) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(volume, startTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      const now = ctx.currentTime;
      // Beautiful tactical esport warning sequence (C5 -> E5 -> A5 with delay)
      playTone(523.25, now, 0.4, 0.15); // C5
      playTone(659.25, now + 0.08, 0.5, 0.12); // E5
      playTone(880.00, now + 0.16, 0.6, 0.10); // A5 ("HY Specialist" chime)
    } catch (e) {
      console.warn("Web Audio API block/failed:", e);
    }
  }, []);

  // Text-To-Speech announcement in custom voice representing "HY Specialist" Assistant
  const speakVoiceAnnouncement = useCallback((taskTitle: string) => {
    try {
      if (!("speechSynthesis" in window)) return;
      
      // Stop any ongoing voice announcements
      window.speechSynthesis.cancel();
      
      const announcementText = `تنبيه من كوتش إتش واي! كابتن، لديك مهمة عاجلة تقترب من موعد التسليم: ${taskTitle}. يرجى مراجعة لوحة التحكم فوراً!`;
      const utterance = new SpeechSynthesisUtterance(announcementText);
      utterance.lang = "ar-EG";
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      
      // Attempt to source Arabic vocal profile
      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find(v => v.lang.startsWith("ar"));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }
      
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech Synthesis voice announcement blocked/failed:", e);
    }
  }, []);

  // Check for upcoming tasks (within 24 hours) assigned to the current user
  const checkUpcomingTasks = useCallback(async () => {
    if (!user?.email || permission !== "granted") return;

    try {
      const response = await fetch(resolveApiUrl("/api/tasks"), { credentials: "include" });
      const contentType = response.headers.get("content-type") || "";
      if (!response.ok || !contentType.includes("application/json")) return;

      const tasks: Task[] = await response.json();
      const now = new Date();
      const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      // Load already notified task IDs from localStorage
      const storageKey = `notified_task_ids_${user.email}`;
      let notifiedIds: number[] = [];
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) notifiedIds = JSON.parse(raw);
      } catch (e) {
        console.error("Failed to parse notified IDs from localStorage:", e);
      }

      tasks.forEach((task) => {
        // Must be assigned to this user, pending/non-completed, and hasn't been notified already
        if (
          task.assignedTo?.toLowerCase() === user.email?.toLowerCase() &&
          task.status !== "completed" &&
          !notifiedIds.includes(task.id)
        ) {
          const deadlineDate = new Date(task.deadline);
          
          // Check if the deadline falls within the next 24 hours and is in the future
          if (deadlineDate > now && deadlineDate <= next24Hours) {
            // Trigger push notification
            triggerNotification(`اقتراب موعد تسليم المهمة! ⚠️`, {
              body: `المهمة: "${task.title}"\nموعد التسليم: ${deadlineDate.toLocaleString("ar-EG")}`,
              tag: `task-deadline-${task.id}`,
              requireInteraction: true,
            });

            // Trigger visual & spatial audio warning
            playTacticalChime();
            speakVoiceAnnouncement(task.title);

            // Mark as notified locally
            notifiedIds.push(task.id);
            localStorage.setItem(storageKey, JSON.stringify(notifiedIds));
          }
        }
      });
    } catch (error) {
      console.error("Error checking upcoming tasks for push notifications:", error);
    }
  }, [user, permission, triggerNotification, playTacticalChime, speakVoiceAnnouncement]);

  // Poll for upcoming tasks every 60 seconds
  useEffect(() => {
    if (!user?.email || permission !== "granted") return;

    // Run immediately on grant/load
    checkUpcomingTasks();

    const intervalId = setInterval(() => {
      checkUpcomingTasks();
    }, 60000); // 60 seconds

    return () => clearInterval(intervalId);
  }, [user, permission, checkUpcomingTasks]);

  return {
    permission,
    isSupported,
    requestPermission,
    triggerNotification,
    notifyAssistantReply,
    checkUpcomingTasks,
  };
}
