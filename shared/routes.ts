import { z } from 'zod';
import { 
  users, events, attendees, eventAttendees, 
  invitationBatches, invitationStatuses, scheduleItems, 
  eventLayouts, safetyGuidelines, queries, queryResponses,
  insertUserSchema, insertEventSchema, insertAttendeeSchema,
  insertEventAttendeeSchema, insertInvitationBatchSchema,
  insertScheduleItemSchema, insertEventLayoutSchema,
  insertSafetyGuidelineSchema, insertQuerySchema, insertQueryResponseSchema
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const, path: '/api/auth/login' as const,
      input: z.object({ username: z.string(), password: z.string() }),
      responses: { 
        200: z.custom<typeof users.$inferSelect>(), 
        401: errorSchemas.validation 
      }
    },
    me: {
      method: 'GET' as const, path: '/api/auth/me' as const,
      responses: { 
        200: z.custom<typeof users.$inferSelect>(), 
        401: errorSchemas.validation 
      }
    },
    logout: {
      method: 'POST' as const, path: '/api/auth/logout' as const,
      responses: { 200: z.object({ success: z.boolean() }) }
    }
  },
  events: {
    list: {
      method: 'GET' as const, path: '/api/events' as const,
      responses: { 
        200: z.array(z.custom<typeof events.$inferSelect & { pendingQueries: number, invitedCount: number, registeredCount: number, approvedCount: number }>()) 
      }
    },
    get: {
      method: 'GET' as const, path: '/api/events/:id' as const,
      responses: { 200: z.custom<typeof events.$inferSelect>(), 404: errorSchemas.notFound }
    },
    create: {
      method: 'POST' as const, path: '/api/events' as const,
      input: insertEventSchema,
      responses: { 201: z.custom<typeof events.$inferSelect>(), 400: errorSchemas.validation }
    }
  },
  stats: {
    get: {
      method: 'GET' as const, path: '/api/stats' as const,
      responses: { 
        200: z.object({ events: z.number(), attendees: z.number(), pendingApprovals: z.number(), pendingQueries: z.number() }) 
      }
    }
  },
  eventAttendees: {
    list: {
      method: 'GET' as const, path: '/api/events/:eventId/attendees' as const,
      responses: { 
        200: z.array(z.custom<typeof eventAttendees.$inferSelect & { attendee: typeof attendees.$inferSelect }>()) 
      }
    },
    add: {
      method: 'POST' as const, path: '/api/events/:eventId/attendees' as const,
      input: insertAttendeeSchema.extend({
        type: z.string().optional(),
      }),
      responses: { 201: z.custom<typeof eventAttendees.$inferSelect & { attendee: typeof attendees.$inferSelect }>(), 400: errorSchemas.validation }
    },
    update: {
      method: 'PUT' as const, path: '/api/events/:eventId/attendees/:id' as const,
      input: insertEventAttendeeSchema.partial(),
      responses: { 200: z.custom<typeof eventAttendees.$inferSelect>(), 400: errorSchemas.validation }
    },
    bulkApprove: {
      method: 'POST' as const, path: '/api/events/:eventId/approvals/bulk-approve' as const,
      input: z.object({ ids: z.array(z.coerce.number()) }),
      responses: { 200: z.object({ success: z.boolean() }) }
    },
    bulkAssignZone: {
      method: 'POST' as const, path: '/api/events/:eventId/seating/bulk-assign-zone' as const,
      input: z.object({ ids: z.array(z.coerce.number()), zone: z.string() }),
      responses: { 200: z.object({ success: z.boolean() }) }
    },
    assignSeating: {
      method: 'POST' as const, path: '/api/events/:eventId/seating/assign/:attendeeId' as const,
      input: z.object({ 
        seatingType: z.string(), 
        structureType: z.string(), 
        tableRow: z.string(), 
        seatNumber: z.string() 
      }),
      responses: { 200: z.object({ success: z.boolean() }) }
    }
  },
  invitations: {
    send: {
      method: 'POST' as const, path: '/api/events/:eventId/invitations/send' as const,
      input: z.object({ subject: z.string(), body: z.string(), attachmentUrl: z.string().optional() }),
      responses: { 201: z.object({ targeted: z.number(), sent: z.number(), failed: z.number() }) }
    },
    sendToAttendee: {
      method: 'POST' as const, path: '/api/events/:eventId/invitations/send/:attendeeId' as const,
      responses: { 200: z.object({ success: z.boolean() }) }
    },
    saveTemplate: {
      method: 'POST' as const, path: '/api/events/:eventId/invitations/template' as const,
      input: z.object({ subject: z.string(), body: z.string(), attachmentUrl: z.string().optional() }),
      responses: { 201: z.custom<typeof invitationBatches.$inferSelect>() }
    },
    getTemplate: {
      method: 'GET' as const, path: '/api/events/:eventId/invitations/template' as const,
      responses: { 200: z.custom<typeof invitationBatches.$inferSelect | null>() }
    }
  },
  schedule: {
    list: {
      method: 'GET' as const, path: '/api/events/:eventId/schedule' as const,
      responses: { 200: z.array(z.custom<typeof scheduleItems.$inferSelect>()) }
    },
    create: {
      method: 'POST' as const, path: '/api/events/:eventId/schedule' as const,
      input: insertScheduleItemSchema,
      responses: { 201: z.custom<typeof scheduleItems.$inferSelect>(), 400: errorSchemas.validation }
    }
  },
  safetyGuidelines: {
    list: {
      method: 'GET' as const, path: '/api/events/:eventId/safety' as const,
      responses: { 200: z.array(z.custom<typeof safetyGuidelines.$inferSelect>()) }
    },
    create: {
      method: 'POST' as const, path: '/api/events/:eventId/safety' as const,
      input: insertSafetyGuidelineSchema,
      responses: { 201: z.custom<typeof safetyGuidelines.$inferSelect>() }
    }
  },
  eventLayouts: {
    get: {
      method: 'GET' as const, path: '/api/events/:eventId/layout' as const,
      responses: { 200: z.custom<typeof eventLayouts.$inferSelect | null>() }
    },
    upload: {
      method: 'POST' as const, path: '/api/events/:eventId/layout' as const,
      input: z.object({ imageData: z.string(), fileName: z.string() }),
      responses: { 201: z.custom<typeof eventLayouts.$inferSelect>() }
    }
  },
  queries: {
    listAll: {
      method: 'GET' as const, path: '/api/queries' as const,
      responses: { 200: z.array(z.custom<typeof queries.$inferSelect & { event: typeof events.$inferSelect, response?: typeof queryResponses.$inferSelect }>()) }
    },
    listByEvent: {
      method: 'GET' as const, path: '/api/events/:eventId/queries' as const,
      responses: { 200: z.array(z.custom<typeof queries.$inferSelect & { response?: typeof queryResponses.$inferSelect }>()) }
    },
    submit: {
      method: 'POST' as const, path: '/api/queries' as const,
      input: insertQuerySchema,
      responses: { 201: z.custom<typeof queries.$inferSelect>() }
    },
    respond: {
      method: 'POST' as const, path: '/api/queries/:queryId/respond' as const,
      input: z.object({ responseText: z.string() }),
      responses: { 201: z.custom<typeof queryResponses.$inferSelect>() }
    },
    sendEmail: {
      method: 'POST' as const, path: '/api/queries/:queryId/send-email' as const,
      responses: { 200: z.object({ success: z.boolean() }) }
    }
  },
  attendance: {
    list: {
      method: 'GET' as const, path: '/api/events/:eventId/attendance' as const,
      responses: { 200: z.array(z.custom<typeof eventAttendees.$inferSelect & { attendee: typeof attendees.$inferSelect }>()) }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
