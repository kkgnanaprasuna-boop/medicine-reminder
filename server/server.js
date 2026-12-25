
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const { User, Medicine } = require('./models');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL
}));

app.use(express.json());

// Session creation
const session = (user) => ({
  token: jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  ),
  name: user.name
});

// Error response
const fail = (res, code, message) =>
  res.status(code).json({ message });

// Async error handler
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);


// =====================================
// USER REGISTRATION
// =====================================

app.post('/api/auth/register', asyncHandler(async (req, res) => {

  const { name, email, password } = req.body || {};

  if (typeof name !== 'string' || !name.trim()) {
    return fail(res, 400, 'Please enter your name');
  }

  if (
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return fail(res, 400, 'Please enter a valid email');
  }

  if (typeof password !== 'string' || password.length < 8) {
    return fail(res, 400, 'Password must contain at least 8 characters');
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    email: normalizedEmail
  });

  if (existingUser) {
    return fail(res, 409, 'Email is already registered');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword
  });

  res.status(201).json(session(user));

}));


// =====================================
// USER LOGIN
// =====================================

app.post('/api/auth/login', asyncHandler(async (req, res) => {

  const { email, password } = req.body || {};

  if (
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    !password
  ) {
    return fail(res, 400, 'Please enter email and password');
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase()
  });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return fail(res, 401, 'Invalid email or password');
  }

  res.json(session(user));

}));


// =====================================
// AUTHENTICATION MIDDLEWARE
// =====================================

function auth(req, res, next) {

  try {

    const token = (req.headers.authorization || '').split(' ')[1];

    if (!token) {
      return fail(res, 401, 'Please log in first');
    }

    req.userId = jwt.verify(
      token,
      process.env.JWT_SECRET
    ).id;

    next();

  } catch (error) {

    return fail(res, 401, 'Please log in again');

  }

}


// =====================================
// MEDICINE HELPERS
// =====================================

const pick = (body = {}) => Object.fromEntries(

  [
    'medicineName',
    'dosage',
    'date',
    'time',
    'notes',
    'status'
  ]
    .filter((key) => body[key] !== undefined)
    .map((key) => [key, body[key]])

);

const mine = (req) => ({
  _id: req.params.id,
  user: req.userId
});

const send = (res, doc) => {

  if (!doc) {
    return fail(res, 404, 'Medicine not found');
  }

  return res.json(doc);

};


// =====================================
// GET ALL MEDICINES
// =====================================

app.get('/api/medicines', auth, asyncHandler(async (req, res) => {

  const medicines = await Medicine.find({
    user: req.userId
  }).sort({
    date: 1,
    time: 1
  });

  res.json(medicines);

}));


// =====================================
// GET SINGLE MEDICINE
// =====================================

app.get('/api/medicines/:id', auth, asyncHandler(async (req, res) => {

  const medicine = await Medicine.findOne(mine(req));

  send(res, medicine);

}));


// =====================================
// ADD MEDICINE
// =====================================

app.post('/api/medicines', auth, asyncHandler(async (req, res) => {

  const medicine = await Medicine.create({
    ...pick(req.body),
    user: req.userId
  });

  res.status(201).json(medicine);

}));


// =====================================
// UPDATE MEDICINE
// =====================================

app.put('/api/medicines/:id', auth, asyncHandler(async (req, res) => {

  const medicine = await Medicine.findOneAndUpdate(
    mine(req),
    pick(req.body),
    {
      new: true,
      runValidators: true
    }
  );

  send(res, medicine);

}));


// =====================================
// DELETE MEDICINE
// =====================================

app.delete('/api/medicines/:id', auth, asyncHandler(async (req, res) => {

  const medicine = await Medicine.findOneAndDelete(mine(req));

  send(res, medicine);

}));


// =====================================
// ERROR HANDLING
// =====================================

app.use((err, req, res, next) => {

  console.error(err);

  if (err.code === 11000) {
    return fail(res, 409, 'That email is already registered');
  }

  if (
    err.name === 'ValidationError' ||
    err.name === 'CastError'
  ) {
    return fail(res, 400, err.message);
  }

  return fail(res, 500, 'Server error');

});


// =====================================
// DATABASE CONNECTION
// =====================================

async function start() {

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing in server/.env');
  }

  let mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is missing in server/.env');
  }

  try {

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000
    });

    console.log('MongoDB connected successfully');

  } catch (localError) {

    if (
      !mongoUri.startsWith('mongodb://127.0.0.1') &&
      !mongoUri.startsWith('mongodb://localhost')
    ) {
      throw localError;
    }

    console.log(
      'Local MongoDB not running; starting in-memory database'
    );

    const memory = await MongoMemoryServer.create({
      instance: {
        dbName: 'medicine-reminder',
        port: 27017
      }
    });

    mongoUri = memory.getUri();

    await mongoose.connect(mongoUri);

    console.log('In-memory MongoDB connected');

  }


  // Development test account
  // Remove this account seeding before production deployment.

  const testEmail = 'test@example.com';

  let testUser = await User.findOne({
    email: testEmail
  });

  if (!testUser) {

    testUser = await User.create({
      name: 'Test User',
      email: testEmail,
      password: await bcrypt.hash('test123', 10)
    });

  }


  // Add sample medicines if none exist

  const medicineCount = await Medicine.countDocuments({
    user: testUser._id
  });

  if (medicineCount === 0) {

    const today = new Date().toLocaleDateString(
      'en-CA',
      { timeZone: 'Asia/Kolkata' }
    );

    await Medicine.create(
      ['08:00', '14:00', '21:00'].map((time, i) => ({
        medicineName: `Sample medicine ${'ABC'[i]}`,
        dosage: '1 tablet',
        date: today,
        time,
        notes: 'after food',
        user: testUser._id
      }))
    );

  }


  // Start server

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`API running at http://localhost:${PORT}`);
  });

}


// Start application

start().catch((error) => {

  console.error('Server startup failed:', error.message);

  process.exit(1);

});