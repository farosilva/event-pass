import { Request, Response } from 'express';
import { TicketService } from '../services/ticket.service';
import { buyTicketSchema, validateTicketSchema } from '../schemas/ticket.schemas';

export class TicketController {
    constructor(private ticketService: TicketService) { }

    buy = async (req: Request, res: Response) => {
        const { eventId } = buyTicketSchema.parse(req.body);
        const userId = req.user!.userId; // Guaranteed by authMiddleware

        const ticket = await this.ticketService.buyTicket(userId, eventId);
        return res.status(201).json(ticket);
    }

    listMyTickets = async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const tickets = await this.ticketService.listMyTickets(userId);
        return res.json(tickets);
    }

    validate = async (req: Request, res: Response) => {
        const { token } = validateTicketSchema.parse(req.body);
        const result = await this.ticketService.validateCheckIn(token);
        return res.json(result);
    }
}
