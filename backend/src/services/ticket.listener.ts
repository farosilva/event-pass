import { eventEmitter, EVENTS } from '../lib/events';
import { EmailService } from './email.service';
import { logger } from '../lib/logger';

const emailService = new EmailService();

export function setupTicketListeners() {
    eventEmitter.on(EVENTS.TICKET.PURCHASED, async (payload) => {
        try {
            await emailService.sendTicketPurchasedEmail(
                payload.user.email,
                payload.user.name,
                payload.event.title,
                payload.ticket.code
            );
        } catch (err) {
            logger.error('[TicketListener] Failed to send purchase email:', err);
        }
    });

    eventEmitter.on(EVENTS.TICKET.VALIDATED, async (payload) => {
        try {
            await emailService.sendTicketValidatedEmail(
                payload.user.email,
                payload.user.name,
                payload.event.title,
                payload.checkedInAt
            );
        } catch (err) {
            logger.error('[TicketListener] Failed to send validation email:', err);
        }
    });
}
