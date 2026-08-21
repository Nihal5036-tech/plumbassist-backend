const mongoose = require('mongoose');

const diagnosisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sessionId: { type: String }, // for guest users
  imageUrl: { type: String, default: '' },
  description: { type: String, default: '' },
  result: {
    problem: { type: String, default: '' },
    confidence: { type: Number, default: 0 },
    severity: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'EMERGENCY', 'UNKNOWN'], default: 'UNKNOWN' },
    possibleCauses: [{ type: String }],
    userCanFix: { type: String, enum: ['YES', 'POSSIBLY', 'NO', 'UNKNOWN'], default: 'UNKNOWN' },
    difficulty: { type: String, enum: ['BEGINNER', 'INTERMEDIATE', 'PROFESSIONAL', 'UNKNOWN'], default: 'UNKNOWN' },
    estimatedTime: { type: String, default: '' },
    safeSteps: [{ type: String }],
    requiredItems: [{
      name: { type: String },
      searchQuery: { type: String }
    }],
    professionalRequired: { type: Boolean, default: false },
    warning: { type: String, default: '' }
  }
}, { timestamps: true });

module.exports = mongoose.model('Diagnosis', diagnosisSchema);
