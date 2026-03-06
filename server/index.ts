import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { initializeSecrets } from "./secrets";
import { initializeDatabase, db } from "./db";
import { events, em_eventAttendees } from "@shared/schema";
import { eq, sql } from "drizzle-orm";

const app = express();
const httpServer = createServer(app);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
    if (capturedJsonResponse) {
      logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
    }
    log(logLine);
  });

  next();
});

(async () => {
  // Initialize secrets first
  await initializeSecrets();
  
  // Initialize database with secrets
  initializeDatabase();
  
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'Your App is healthy', timestamp: new Date().toISOString() });
  });
  
  // Simple test endpoint
  app.get('/api/test', async (req, res) => {
    try {
      const result = await db.select({ count: sql<number>`count(*)` }).from(events);
      res.json({ success: true, eventCount: Number(result[0].count) });
    } catch (error: any) {
      console.error('Test endpoint error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Debug endpoint to test the actual query
  app.get('/api/debug-events', async (req, res) => {
    try {
      console.log('Testing events query...');
      const allEvents = await db.select().from(events);
      console.log('Events fetched:', allEvents.length);
      
      if (allEvents.length > 0) {
        const firstEvent = allEvents[0];
        console.log('Testing attendees query for event:', firstEvent.id);
        const evAttendees = await db.select().from(em_eventAttendees).where(eq(em_eventAttendees.eventId, firstEvent.id));
        console.log('Attendees fetched:', evAttendees.length);
        console.log('Attendee columns:', evAttendees[0] ? Object.keys(evAttendees[0]) : 'No attendees');
      }
      
      res.json({ success: true, eventsCount: allEvents.length });
    } catch (error: any) {
      console.error('Debug test error:', error);
      res.status(500).json({ error: error.message, stack: error.stack });
    }
  });

  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    console.error("Internal Server Error:", err);

    if (res.headersSent) {
      return next(err);
    }

    return res.status(status).json({ message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    () => {
      log(`serving on port ${port}`);
    },
  );
})();
