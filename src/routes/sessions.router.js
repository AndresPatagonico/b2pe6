import { Router } from 'express';
import passport from 'passport';
import { registerUser, loginUser, getCurrentUser, logoutUser } from '../controllers/sessions.controller.js';
import { authToken } from '../middlewares/auth.middleware.js';

const router = Router();

// Ruta de registro
router.post('/register', passport.authenticate('register', { session: false }), registerUser);

// Ruta de login
router.post('/login', passport.authenticate('login', { session: false }), loginUser);

// Ruta protegida current usando nuestro middleware authToken
router.get('/current', authToken, getCurrentUser);

// Ruta de logout
router.post('/logout', logoutUser);

export const sessionsRouter = router;