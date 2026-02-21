require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const corsOptions = require('./config/corsConfig');
const logEvents = require('./middleware/logEvents');

const app = express();
const PORT = process.env.PORT || 3000;

//Request Logger
app.use(logEvents);

//CORS
app.use(cors(corsOptions));

//Built-in Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

//Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/notes', require('./routes/noteRoutes'));

//Default 404 handler
app.all('*splat', (req, res) => {
  res.status(404).json({ message: 'Route bulunamadı'});
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
});