import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env';
import authRoutes from './modules/auth/auth.routes';
import oauthRoutes from './modules/oauth/oauth.routes';
import usersRoutes from './modules/users/users.routes';
import servicesRoutes from './modules/services/services.routes';
import workersRoutes from './modules/workers/workers.routes';
import bookingsRoutes from './modules/bookings/bookings.routes';
import paymentsRoutes from './modules/payments/payments.routes';
import reviewsRoutes from './modules/reviews/reviews.routes';
import adminRoutes from './modules/admin/admin.routes';
import notificationsRoutes from './modules/notifications/notifications.routes';
import { errorHandler, notFound } from './middleware/error.middleware';
import path from 'path';
import routes from './modules/routes';
export const app = express();
app.set('trust proxy', 1);


app.use(express.static(path.resolve(process.cwd(), 'public')));

app.get('/', (_req, res) => {
  res.sendFile(path.resolve(process.cwd(), 'public/index.html'));
});
app.use(helmet());
app.use(
  cors({
    origin: env.WEB_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  }),
);
app.use(
  express.json({
    limit: '2mb',
    verify: (req, _res, buffer) => {
      (req as express.Request & { rawBody?: Buffer }).rawBody =
        Buffer.from(buffer);
    },
  }),
);
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

const api = '/api/v1';
app.use('/api/v1', routes);
app.use(notFound);
app.use(errorHandler);
app.use(`${api}/auth`, authRoutes);
app.use(`${api}/oauth`, oauthRoutes);
app.use(`${api}/users`, usersRoutes);
app.use(`${api}/services`, servicesRoutes);
app.use(`${api}/workers`, workersRoutes);
app.use(`${api}/bookings`, bookingsRoutes);
app.use(`${api}/payments`, paymentsRoutes);
app.use(`${api}/reviews`, reviewsRoutes);
app.use(`${api}/admin`, adminRoutes);
app.use(`${api}/notifications`, notificationsRoutes);
app.use(notFound);
app.use(errorHandler);
