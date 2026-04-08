const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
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
  res.json({ status: 'ok', message: 'PettyFlow API is running' });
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
