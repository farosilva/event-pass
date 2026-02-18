import { prisma } from '../lib/prisma';
import { AppError } from '../middlewares/error.middleware';
import { verifyToken, signToken } from '../utils/jwt';
import { randomUUID } from 'crypto';
import { logger } from '../lib/logger';
import { Prisma } from '@prisma/client';
import { eventEmitter, EVENTS } from '../lib/events';
import { UserDto, TicketResponseDto } from '../types/dtos';

export class TicketService {
    constructor() { }

    async buyTicket(userId: string, eventId: string): Promise<TicketResponseDto> {
        // START ATOMIC TRANSACTION
        const ticketWithDetails = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            // ... same logic as before ...
            const event = await tx.event.findUnique({
                where: { id: eventId },
            });

            if (!event) {
                throw new AppError('Event not found', 404);
            }

            if (event.availableTickets <= 0) {
                throw new AppError('Event sold out', 400);
            }

            const existingTicket = await tx.ticket.findUnique({
                where: {
                    userId_eventId: {
                        userId,
                        eventId,
                    },
                },
            });

            if (existingTicket) {
                throw new AppError('User already has a ticket for this event', 400);
            }

            const ticketId = randomUUID();

            const ticket = await tx.ticket.create({
                data: {
                    id: ticketId,
                    userId,
                    eventId,
                    code: signToken({ ticketId, userId, eventId, eventTitle: event.title }),
                },
                include: {
                    user: true,
                    event: true
                }
            });

            await tx.event.update({
                where: { id: eventId },
                data: {
                    availableTickets: {
                        decrement: 1,
                    },
                },
            });

            return ticket;
        });

        // Emit event instead of direct email call
        eventEmitter.emit(EVENTS.TICKET.PURCHASED, {
            user: {
                email: ticketWithDetails.user.email,
                name: ticketWithDetails.user.name
            },
            event: {
                title: ticketWithDetails.event.title
            },
            ticket: {
                code: ticketWithDetails.code
            }
        });

        // Return safe DTO
        return {
            id: ticketWithDetails.id,
            code: ticketWithDetails.code,
            userId: ticketWithDetails.userId,
            eventId: ticketWithDetails.eventId,
            user: {
                id: ticketWithDetails.user.id,
                name: ticketWithDetails.user.name,
                email: ticketWithDetails.user.email
            },
            event: {
                id: ticketWithDetails.event.id,
                title: ticketWithDetails.event.title,
                date: ticketWithDetails.event.date,
                location: ticketWithDetails.event.location
            }
        };
    }

    async listMyTickets(userId: string) {
        return prisma.ticket.findMany({
            where: { userId },
            include: {
                event: true,
            },
        });
    }

    async validateCheckIn(code: string) {
        let ticketId: string;

        try {
            const payload = verifyToken(code);
            if (typeof payload === 'object' && payload !== null && 'ticketId' in payload) {
                ticketId = (payload as any).ticketId;
            } else {
                throw new Error('Invalid token payload');
            }
        } catch (_e) {
            throw new AppError('Invalid QR Code', 400);
        }

        const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            const ticket = await tx.ticket.findUnique({
                where: { id: ticketId },
                include: {
                    event: true,
                    user: true,
                },
            });

            if (!ticket) {
                throw new AppError('Ticket not found', 404);
            }

            if (ticket.checkedInAt) {
                throw new AppError('Ticket already checked in', 400);
            }

            const updatedTicket = await tx.ticket.update({
                where: { id: ticketId },
                data: { checkedInAt: new Date() },
                include: {
                    event: true,
                    user: true
                }
            });

            return {
                message: 'Ticket successfully checked in',
                ticket: {
                    id: updatedTicket.id,
                    eventId: updatedTicket.eventId,
                    userId: updatedTicket.userId,
                    checkedInAt: updatedTicket.checkedInAt,
                    event: {
                        name: updatedTicket.event.title,
                        date: updatedTicket.event.date,
                    },
                    user: {
                        email: updatedTicket.user.email,
                        name: updatedTicket.user.name
                    },
                },
                rawTicket: updatedTicket
            };
        });

        // Emit event instead of direct email call
        if (result.rawTicket.checkedInAt) {
            eventEmitter.emit(EVENTS.TICKET.VALIDATED, {
                user: {
                    email: result.rawTicket.user.email,
                    name: result.rawTicket.user.name
                },
                event: {
                    title: result.rawTicket.event.title
                },
                checkedInAt: result.rawTicket.checkedInAt
            });
        }

        return {
            message: result.message,
            ticket: result.ticket
        };
    }
}

