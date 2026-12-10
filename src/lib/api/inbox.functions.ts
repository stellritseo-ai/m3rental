import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { connectDB } from "../db";
import { upsertCustomer } from "../customers.server";
import { sendInquiryNotificationEmail } from "../email.server";
import { checkFormBotSignals } from "../security.server";

export type InboxTag =
  | "General Inquire"
  | "Fleet Booking"
  | "Jobsite Delivery"
  | "Commercial Bid"
  | "Landing Page Form"
  | "Contact Page Form";

export interface DispatchMessageDoc {
  id: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  company?: string | undefined;
  subject: string;
  preview: string;
  thread: {
    sender: "client" | "dispatch";
    text: string;
    timestamp: string;
  }[];
  date: string;
  unread: boolean;
  starred: boolean;
  tag: InboxTag;
  equipmentRequested?: string | undefined;
  rentalDuration?: string | undefined;
  startDate?: string | undefined;
  jobsiteLocation?: string | undefined;
  operatorRequired?: boolean | undefined;
  emailNotified?: boolean | undefined;
}
const SEED_MESSAGES: DispatchMessageDoc[] = [];

// ── 1. Fetch Messages from Database ───────────────────────────────────────
export const getMessagesDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ filter: z.string().optional() }).optional())
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (!db) {
        return { success: true, messages: [], source: "fallback" };
      }

      const col = db.collection<DispatchMessageDoc>("messages");

      // Auto-purge any legacy dummy seed IDs from the collection
      await col.deleteMany({
        id: { $in: ["msg-1", "msg-2", "msg-3", "msg-101", "msg-102", "msg-103"] },
      }).catch(() => {});

      const query: Record<string, any> = {
        id: { $nin: ["msg-1", "msg-2", "msg-3", "msg-101", "msg-102", "msg-103"] },
      };
      if (data?.filter === "unread") query["unread"] = true;
      if (data?.filter === "starred") query["starred"] = true;

      const raw = await col.find(query).sort({ date: -1 }).toArray();
      const formatted: DispatchMessageDoc[] = raw.map((item) => {
        const { _id, ...rest } = item as any;
        return rest as DispatchMessageDoc;
      });

      return { success: true, messages: formatted, source: "mongodb" };
    } catch (err: any) {
      console.error("[DB] Error fetching messages:", err);
      return { success: false, error: err.message, messages: [], source: "fallback" };
    }
  });

// ── 2. Update Message (Read, Star, Reply) ─────────────────────────────────
export const updateMessageDb = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string(),
      unread: z.boolean().optional(),
      starred: z.boolean().optional(),
      replyText: z.string().optional(),
    })
  )
  .handler(async ({ data }) => {
    const now = new Date().toISOString();
    const updates: Record<string, any> = {};

    if (data.unread !== undefined) updates["unread"] = data.unread;
    if (data.starred !== undefined) updates["starred"] = data.starred;

    try {
      const db = await connectDB();
      if (db) {
        const col = db.collection<DispatchMessageDoc>("messages");
        if (data.replyText) {
          await col.updateOne(
            { id: data.id },
            {
              $set: { ...updates, date: now },
              $push: {
                thread: {
                  sender: "dispatch",
                  text: data.replyText,
                  timestamp: now,
                },
              } as any,
            }
          );
        } else {
          await col.updateOne({ id: data.id }, { $set: updates });
        }
        console.log(`[DB] Updated message ${data.id} in MongoDB`);
      }
    } catch (err: any) {
      console.warn("[DB] Error updating message in MongoDB:", err);
    }

    return { success: true, id: data.id, updates };
  });

// ── 3. Create Inbound Message (Contact / Landing Page Form) ──────────────
export const createMessageDb = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string().optional(),
      senderName: z.string().trim().min(1).max(120),
      senderEmail: z.string().trim().max(180),
      senderPhone: z.string().trim().min(1).max(40),
      company: z.string().trim().max(120).optional(),
      subject: z.string().trim().min(1).max(200),
      message: z.string().trim().max(5000),
      tag: z
        .enum([
          "General Inquire",
          "Fleet Booking",
          "Jobsite Delivery",
          "Commercial Bid",
          "Landing Page Form",
          "Contact Page Form",
        ])
        .optional(),
      equipmentRequested: z.string().trim().max(200).optional(),
      rentalDuration: z.string().trim().max(100).optional(),
      startDate: z.string().trim().max(40).optional(),
      jobsiteLocation: z.string().trim().max(200).optional(),
      operatorRequired: z.boolean().optional(),
      // Anti-bot signals (honeypot + load timestamp)
      website: z.string().optional(),
      formLoadedAt: z.number().optional(),
    })
  )
  .handler(async ({ data }) => {
    const now = new Date().toISOString();
    const id = data.id || `inq-${Date.now()}`;
    const tag: InboxTag = data.tag || "General Inquire";

    const botCheck = checkFormBotSignals({
      honeypot: data.website,
      formLoadedAt: data.formLoadedAt,
      identifier: data.senderPhone || data.senderEmail,
    });
    if (botCheck.blocked) {
      if (botCheck.silent) {
        return { success: true, persisted: false, emailSent: false };
      }
      return {
        success: false,
        persisted: false,
        emailSent: false,
        error: botCheck.error || "Too many requests. Please try again later.",
      };
    }

    const newMsg: DispatchMessageDoc = {
      id,
      senderName: data.senderName,
      senderEmail: data.senderEmail || "inquiry@m3rental.com",
      senderPhone: data.senderPhone,
      subject: data.subject,
      preview: data.message.slice(0, 100) + (data.message.length > 100 ? "..." : ""),
      thread: [
        {
          sender: "client",
          text: data.message,
          timestamp: now,
        },
      ],
      date: now,
      unread: true,
      starred: false,
      tag,
      ...(data.company ? { company: data.company } : {}),
      ...(data.equipmentRequested ? { equipmentRequested: data.equipmentRequested } : {}),
      ...(data.rentalDuration ? { rentalDuration: data.rentalDuration } : {}),
      ...(data.startDate ? { startDate: data.startDate } : {}),
      ...(data.jobsiteLocation ? { jobsiteLocation: data.jobsiteLocation } : {}),
      ...(data.operatorRequired !== undefined ? { operatorRequired: data.operatorRequired } : {}),
    };

    let persisted = false;
    try {
      const db = await connectDB();
      if (db) {
        await db.collection("messages").insertOne({ ...newMsg } as any);
        await db.collection("notifications").insertOne({
          id: `notif-${Date.now()}`,
          title: `New ${tag} from ${data.senderName}`,
          message: `${data.subject} — ${data.senderPhone}`,
          type: "system",
          link: "/dashboard/inbox",
          read: false,
          createdAt: now,
        });
        await upsertCustomer(db, {
          kind: "quote",
          name: data.senderName,
          email: data.senderEmail || "inquiry@m3rental.com",
          phone: data.senderPhone,
          company: data.company,
          itemName: data.equipmentRequested || data.subject,
        });
        persisted = true;
        console.log(`[DB] Created message ${id} (${tag}) in MongoDB`);
      }
    } catch (err: any) {
      console.warn("[DB] Error creating message in MongoDB:", err);
    }

    // Send email notification to configured Zoho notification inbox (from .env)
    const emailRes = await sendInquiryNotificationEmail({
      id,
      sourceLabel: tag,
      senderName: data.senderName,
      senderEmail: data.senderEmail,
      senderPhone: data.senderPhone,
      company: data.company,
      subject: data.subject,
      equipmentRequested: data.equipmentRequested,
      rentalDuration: data.rentalDuration,
      startDate: data.startDate,
      jobsiteLocation: data.jobsiteLocation,
      operatorRequired: data.operatorRequired,
      notes: data.message,
      submittedAt: now,
    });

    if (persisted && emailRes.sent) {
      try {
        const db = await connectDB();
        await db?.collection("messages").updateOne({ id }, { $set: { emailNotified: true } });
        newMsg.emailNotified = true;
      } catch {}
    }

    if (!persisted && !emailRes.sent) {
      return {
        success: false,
        persisted: false,
        emailSent: false,
        error: "Unable to deliver your request right now. Please call (281) 933-5000.",
      };
    }

    return {
      success: true,
      persisted,
      emailSent: emailRes.sent,
      message: newMsg,
    };
  });

// ── 4. Delete Message ────────────────────────────────────────────────────
export const deleteMessageDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    try {
      const db = await connectDB();
      if (db) {
        await db.collection("messages").deleteOne({ id: data.id });
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

// ── 5. Purge All Messages (Admin clear all test messages) ───────────────
export const purgeAllMessagesDb = createServerFn({ method: "POST" })
  .handler(async () => {
    try {
      const db = await connectDB();
      if (db) {
        const res = await db.collection("messages").deleteMany({});
        console.log(`[DB] Purged all messages from MongoDB, count: ${res.deletedCount}`);
      }
      return { success: true };
    } catch (err: any) {
      console.error("[DB] Error purging all messages:", err);
      return { success: false, error: err.message };
    }
  });
