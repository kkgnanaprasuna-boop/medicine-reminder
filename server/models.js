const { Schema, model } = require('mongoose');
const req = { type: String, required: true, trim: true };

const User = model('User', new Schema({
  name: req,
  email: { ...req, unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
  password: { type: String, required: true }, // bcrypt hash
}));

const Medicine = model('Medicine', new Schema({
  medicineName: req,
  dosage: req,
  date: { type: Date, required: true },
  time: { ...req, match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be HH:MM'] },
  notes: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['Pending', 'Taken'], default: 'Pending' },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}));

module.exports = { User, Medicine };
