const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
const allowedOrigins = [
  process.env.FRONTEND_URL,           // e.g. https://payflow-frontend-hton.onrender.com
  'http://localhost:5173',            // local Vite dev
  'http://localhost:4173',            // local Vite preview
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // No FRONTEND_URL set (misconfigured env) → open temporarily so app doesn't break
    if (allowedOrigins.length <= 2) return callback(null, true);
    // Allow requests with no origin (curl, Render health checks, mobile)
    if (!origin) return callback(null, true);
    // Allow known frontend origins
    if (allowedOrigins.includes(origin)) return callback(null, true);
    // Block everything else with a clean rejection (not a 500)
    return callback(null, false);
  },
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth',             require('./routes/auth'));
app.use('/api/employees',        require('./routes/employees'));
app.use('/api/attendance',       require('./routes/attendance'));
app.use('/api/overtime',         require('./routes/overtime'));
app.use('/api/adjustments',      require('./routes/adjustments'));
app.use('/api/payroll',          require('./routes/payroll'));
app.use('/api/company-settings', require('./routes/companySettings'));
// Employee dual-auth routes
app.use('/api/employee-auth',    require('./routes/employeeAuth'));
app.use('/api/employee',         require('./routes/employeeData'));



// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PayFlow API is running' });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
