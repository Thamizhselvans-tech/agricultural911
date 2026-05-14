require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/authRoutes');
const landRoutes = require('./routes/landRoutes');
const workerRoutes = require('./routes/workerRoutes');
const cropRoutes = require('./routes/cropRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const path = require('path');



const app = express();

// Ensure uploads directory exists
const fs = require('fs');
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/land', landRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/expenses', expenseRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});


// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
});

const http = require('http');
const { Server } = require('socket.io');

const Land = require('./models/Land');
const Worker = require('./models/Worker');
const Crop = require('./models/Crop');
const Expense = require('./models/Expense');



const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

io.on('connection', (socket) => {
  console.log(`🔗 Client connected: ${socket.id}`);
  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Atlas connected successfully');

    // Setup Change Streams for real-time sync
    const setupChangeStream = (model, collectionName) => {
      const changeStream = model.watch();
      changeStream.on('change', (change) => {
        console.log(`[ChangeStream] ${collectionName} changed (${change.operationType})`);
        io.emit('dataUpdated', { collection: collectionName, operation: change.operationType });
      });
      changeStream.on('error', (err) => console.error(`ChangeStream Error (${collectionName}):`, err));
    };

    setupChangeStream(Land, 'lands');
    setupChangeStream(Worker, 'workers');
    setupChangeStream(Crop, 'crops');
    setupChangeStream(Expense, 'expenses');

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Smart Agro Backend running on http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

module.exports = { app, server, io };
