import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { signToken } from '../../src/utils/jwt';

describe('Event Integration', () => {
    let adminToken: string;
    let userToken: string;

    beforeAll(async () => {
        // Clean everything
        await prisma.ticket.deleteMany();
        await prisma.event.deleteMany();
        await prisma.user.deleteMany();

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

        // Create Regular User
        const user = await prisma.user.create({
            data: {
                name: 'Regular User',
                email: 'user@example.com',
                password: 'hashedpassword',
                role: 'USER'
            }
        });
        userToken = signToken({ userId: user.id, role: user.role });
    });

    afterAll(async () => {
        await prisma.ticket.deleteMany();
        await prisma.event.deleteMany();
        await prisma.user.deleteMany();
    });

    describe('POST /api/events', () => {
        it('should create an event as admin', async () => {
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    title: 'Test Event',
                    description: 'This is a test event description',
                    date: new Date().toISOString(),
                    location: 'Test Location',
                    totalTickets: 100
                });

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('id');
            expect(response.body.title).toBe('Test Event');
        });

        it('should not allow regular user to create event', async () => {
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    title: 'Test Event 2',
                    description: 'This is a test event description',
                    date: new Date().toISOString(),
                    location: 'Test Location',
                    totalTickets: 100
                });

            expect(response.status).toBe(403);
        });
    });

    describe('GET /api/events', () => {
        it('should list events', async () => {
            const response = await request(app)
                .get('/api/events');

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThan(0);
        });
    });
});
