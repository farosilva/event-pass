import { prisma } from '../lib/prisma';
import { AppError } from '../middlewares/error.middleware';
import { CreateEventInput, createEventSchema } from '../schemas/event.schemas';

export class EventService {
    async create(data: CreateEventInput) {
        const validated = createEventSchema.parse(data);

        return prisma.event.create({
            data: {
                ...validated,
                availableTickets: validated.totalTickets,
            },
        });
    }

    async list() {
        return prisma.event.findMany({
            orderBy: { date: 'asc' },
        });
    }

    async getById(id: string) {
        const event = await prisma.event.findUnique({
            where: { id },
        });

        if (!event) {
            throw new AppError('Event not found', 404);
        }

        return event;
    }
}
