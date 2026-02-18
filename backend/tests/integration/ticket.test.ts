import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { signToken } from '../../src/utils/jwt';

describe('Ticket Integration', () => {
    let userToken: string;
    let eventId: string;
    let soldOutEventId: string;

    beforeAll(async () => {
        await prisma.ticket.deleteMany();
        await prisma.event.deleteMany();
        await prisma.user.deleteMany();

        // Create User
        const user = await prisma.user.create({
            data: {
                name: 'Ticket Buyer',
                email: 'buyer@example.com',
                password: 'hashedpassword',
                role: 'USER'
            }
        });
        userToken = signToken({ userId: user.id, role: user.role });

        // Create Event with Tickets
        const event = await prisma.event.create({
            data: {
                title: 'Concert',
                description: 'Awesome Concert',
                date: new Date(),
                location: 'Stadium',
                totalTickets: 10,
                availableTickets: 10
            }
        });
        eventId = event.id;

        // Create Sold Out Event
        const soldOutEvent = await prisma.event.create({
            data: {
                title: 'Sold Out Show',
                description: 'Very Popular',
                date: new Date(),
                location: 'Small Club',
                totalTickets: 5,
                availableTickets: 0
            }
        });
        soldOutEventId = soldOutEvent.id;
    });

    afterAll(async () => {
        await prisma.ticket.deleteMany();
        await prisma.event.deleteMany();
        await prisma.user.deleteMany();
    });

    describe('POST /api/tickets', () => {
        it('should allow user to buy a ticket', async () => {
            const response = await request(app)
                .post('/api/tickets')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    eventId: eventId
                });

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('id');
            expect(response.body.eventId).toBe(eventId);
        });

        it('should prevent user from buying a duplicate ticket', async () => {
            const response = await request(app)
                .post('/api/tickets')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    eventId: eventId
                });

            expect(response.status).toBe(400); // Or whatever error code for duplicate
            expect(response.body).toHaveProperty('message');
        });

        it('should prevent purchasing from sold out event', async () => {
            const response = await request(app)
                .post('/api/tickets')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    eventId: soldOutEventId
                });

            expect(response.status).toBe(400); // Expecting sold out error
        });
    });

    describe('POST /api/tickets/validate', () => {
        let ticketToken: string;
        let adminToken: string;

        beforeAll(async () => {
            // Create Admin
            const admin = await prisma.user.create({
                data: {
                    name: 'Admin User',
                    email: 'admin@example.com',
                    password: 'hashedpassword',
                    role: 'ADMIN'
                }
            });
            adminToken = signToken({ userId: admin.id, role: admin.role });

            // Create a new user for this test to avoid "already has ticket" error
            const valUser = await prisma.user.create({
                data: {
                    name: 'Validation User',
                    email: 'validate@example.com',
                    password: 'hashedpassword',
                    role: 'USER'
                }
            });
            const valUserToken = signToken({ userId: valUser.id, role: valUser.role });

            // Buy a ticket to validate
            const response = await request(app)
                .post('/api/tickets')
                .set('Authorization', `Bearer ${valUserToken}`)
                .send({
                    eventId: eventId
                });

            // Verify purchase was successful
            if (response.status !== 201) {
                console.error('Failed to buy ticket in setup:', response.body);
                throw new Error('Failed to buy ticket in setup');
            }

            ticketToken = response.body.code;
            if (!ticketToken) {
                console.error('Ticket created but no code returned:', response.body);
                throw new Error('Ticket created but no code returned');
            }
        });

        it('should validate a valid ticket', async () => {
            const response = await request(app)
                .post('/api/tickets/validate')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    token: ticketToken
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('message', 'Ticket successfully checked in');
        });

        it('should not allow double check-in', async () => {
            const response = await request(app)
                .post('/api/tickets/validate')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    token: ticketToken
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toContain('already checked in');
        });
    });

    describe('GET /api/tickets/me', () => {
        it('should list user tickets', async () => {
            const response = await request(app)
                .get('/api/tickets/me')
                .set('Authorization', `Bearer ${userToken}`);

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBe(1);
            expect(response.body[0].eventId).toBe(eventId);
        });
    });
});
