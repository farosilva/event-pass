import { z } from 'zod';

export const buyTicketSchema = z.object({
    eventId: z.string().uuid(),
});

export const validateTicketSchema = z.object({
    token: z.string(),
});
