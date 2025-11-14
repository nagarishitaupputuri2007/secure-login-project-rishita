const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const csrf = require('csurf');
const rateLimit = require('express-rate-limit');

const loginRouter = require('./routes/login');
const welcomeRouter = require('./routes/welcome');

const app = express();
const PORT = 3000;

// Security middleware
app.use(helmet());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// Rate limiting (100 requests / 15 minutes)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false
});
app.use(limiter);

// CSRF protection
const csrfProtection = csrf({ cookie: true });

// Serve static pages
app.use(express.static(path.join(__dirname, 'public')));

// Apply CSRF token to login page
app.get('/login.html', csrfProtection, (req, res, next) => {
    res.cookie("XSRF-TOKEN", req.csrfToken());
    next();
});

// Routes
app.use('/', csrfProtection, loginRouter);
app.use('/', welcomeRouter);

app.listen(PORT, () => console.log(`Enhanced Secure Login running at http://localhost:${PORT}`));
