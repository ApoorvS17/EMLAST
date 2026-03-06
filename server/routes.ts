import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { db } from "./db";
import { events, safetyGuidelines, eventAttendees } from "@shared/schema";
import { sql, eq } from "drizzle-orm";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.auth.login.path, async (req, res) => {
    const user = await storage.getUserByUsername(req.body.username);
    if (!user || user.password !== req.body.password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    res.json(user);
  });
  
  app.get(api.auth.me.path, async (req, res) => {
    const user = await storage.getUserByUsername('admin');
    res.json(user);
  });

  app.post(api.auth.logout.path, async (req, res) => {
    res.json({ success: true });
  });

  app.get(api.events.list.path, async (req, res) => {
    const events = await storage.getEvents();
    res.json(events);
  });

  app.get(api.events.get.path, async (req, res) => {
    const event = await storage.getEvent(Number(req.params.id));
    if (!event) return res.status(404).json({ message: 'Not found' });
    res.json(event);
  });

  app.post(api.events.create.path, async (req, res) => {
    try {
      const input = api.events.create.input.parse(req.body);
      const event = await storage.createEvent(input);
      res.status(201).json(event);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.get(api.stats.get.path, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get(api.eventAttendees.list.path, async (req, res) => {
    try {
      const attendees = await storage.getEventAttendees(Number(req.params.eventId));
      res.json(attendees);
    } catch (e: any) {
      console.error('Error fetching attendees:', e);
      res.status(500).json({ message: e.message || 'Failed to fetch attendees' });
    }
  });

  app.post(api.eventAttendees.add.path, async (req, res) => {
    try {
      const input = api.eventAttendees.add.input.parse(req.body);
      const attendee = await storage.addEventAttendee(Number(req.params.eventId), input);
      res.status(201).json(attendee);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.put(api.eventAttendees.update.path, async (req, res) => {
    try {
      const input = api.eventAttendees.update.input.parse(req.body);
      const updated = await storage.updateEventAttendee(Number(req.params.id), input);
      res.json(updated);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.delete('/api/events/:eventId/attendees/:id', async (req, res) => {
    try {
      await db.delete(eventAttendees).where(eq(eventAttendees.id, Number(req.params.id)));
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message || 'Delete failed' });
    }
  });

  app.post('/api/events/:eventId/invitations/bulk-send', async (req, res) => {
    try {
      const { attendeeIds } = req.body;
      let sent = 0;
      for (const id of attendeeIds) {
        sent++;
      }
      res.json({ success: true, sent });
    } catch (e: any) {
      res.status(400).json({ message: e.message || 'Bulk send failed' });
    }
  });

  app.get(api.safetyGuidelines.list.path, async (req, res) => {
    const items = await storage.getSafetyGuidelines(Number(req.params.eventId));
    res.json(items);
  });

  app.post(api.safetyGuidelines.create.path, async (req, res) => {
    try {
      const input = api.safetyGuidelines.create.input.parse(req.body);
      const item = await storage.createSafetyGuideline(Number(req.params.eventId), input);
      res.status(201).json(item);
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Validation failed' });
    }
  });

  app.delete('/api/events/:eventId/safety/:id', async (req, res) => {
    try {
      await db.delete(safetyGuidelines)
        .where(sql`${safetyGuidelines.eventId} = ${Number(req.params.eventId)} AND ${safetyGuidelines.id} = ${Number(req.params.id)}`);
      res.json({ success: true });
    } catch(e: any) {
      res.status(400).json({ message: e.message || 'Delete failed' });
    }
  });

  return httpServer;
}