import express from 'express';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import initializePassport from './config/passport.config.js';
import './config/db.js';
import { sessionsRouter } from './routes/sessions.router.js';
import { eventsRouter } from './routes/events.router.js';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

initializePassport(); 
app.use(passport.initialize());

app.use('/api/sessions', sessionsRouter);
app.use('/api/events', eventsRouter);

export default app;