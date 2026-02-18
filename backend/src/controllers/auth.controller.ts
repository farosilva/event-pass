import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { EmailService } from '../services/email.service';
import { logger } from '../lib/logger';

export class AuthController {
    constructor(
        private authService: AuthService,
        private emailService: EmailService
    ) { }

    register = async (req: Request, res: Response) => {
        const result = await this.authService.register(req.body);

        // Send welcome email asynchronously (fire and forget)
        this.emailService.sendWelcomeEmail(result.user.email, result.user.name).catch(err => {
            logger.error('[AuthController] Failed to send welcome email:', err);
        });

        return res.status(201).json(result);
    }

    login = async (req: Request, res: Response) => {
        const result = await this.authService.login(req.body);
        return res.json(result);
    }

    createAdmin = async (req: Request, res: Response) => {
        const result = await this.authService.createAdmin(req.body);
        return res.status(201).json(result);
    }
}
