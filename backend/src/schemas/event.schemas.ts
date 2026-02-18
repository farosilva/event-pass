import { z } from 'zod';

export const createEventSchema = z.object({
    title: z.string().min(3),
    description: z.string().min(10),
    date: z.string().transform((str) => new Date(str)),
    location: z.string().min(3),
    totalTickets: z.number().int().positive(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
