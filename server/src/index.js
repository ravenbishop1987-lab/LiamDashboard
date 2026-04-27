require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { connectDB } = require('./config/db');
const funnelRoutes = require('./routes/funnel');
const trackRoutes = require('./routes/track');
const webhookRoutes = require('./routes/webhook');
const systemeRoutes = require('./routes/systeme');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

connectDB();

app.use(helmet({ contentSecurityPolicy: false }));
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((o) => o.trim()) : []),
];

app.use(
  cors({
    origin: (origin, cb) => {
      // allow server-to-server / curl requests (no origin header)
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error(`CORS blocked: ${origin}`));
    },
    credentials: true,
  })
);
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/funnel', funnelRoutes);
app.use('/api/track', trackRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/systeme', systemeRoutes);

app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', timestamp: new Date() })
);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

module.exports = app;
