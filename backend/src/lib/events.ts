import { EventEmitter } from 'events';

export const eventEmitter = new EventEmitter();

export const EVENTS = {
    TICKET: {
        PURCHASED: 'ticket.purchased',
        VALIDATED: 'ticket.validated',
    }
} as const;
