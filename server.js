const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const connectDB = require('./backend/config/db');
const behaviorRoutes = require('./backend/routes/behaviorRoutes');
const userRoutes = require('./backend/routes/userRoutes');
const taskRoutes = require('./backend/routes/taskRoutes');
const chatRoutes = require('./backend/routes/chatRoutes');
const emergencyRoutes = require('./backend/routes/emergencyRoutes');
const reminderRoutes = require('./backend/routes/reminderRoutes');
const locationRoutes = require('./backend/routes/locationRoutes');
const errorHandler = require('./backend/middleware/errorHandler');

// Connect to MongoDB Atlas
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/behavior', behaviorRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/location', locationRoutes);

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'frontend')));

// Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

// Only listen if not testing and not on Vercel (serverless)
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`\n🚀 Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    console.log(`📦 Connected to Database: ${process.env.MONGO_URI}`);
    console.log('✅ Caregiver Support AI Backend successfully started and ready for requests.\n');
  });
}

module.exports = app;
