const Diagnosis = require('../models/Diagnosis');
const GeminiDiagnosisService = require('../services/ai/GeminiDiagnosisService');

const success = (res, data, statusCode = 200) => res.status(statusCode).json({ success: true, data });

exports.analyzeProblem = async (req, res, next) => {
  try {
    const { imageBase64, description, sessionId } = req.body;

    if (!imageBase64 && !description) {
      return res.status(400).json({ success: false, message: 'Must provide either imageBase64 or description' });
    }

    const aiService = new GeminiDiagnosisService();
    const result = await aiService.analyzePlumbingProblem(imageBase64, description);

    const diagnosis = new Diagnosis({
      userId: req.user ? req.user._id : undefined,
      sessionId: sessionId || 'anonymous',
      imageUrl: imageBase64 ? 'provided' : '',
      description: description || '',
      result
    });

    await diagnosis.save();

    return success(res, diagnosis, 201);
  } catch (error) {
    next(error);
  }
};

exports.getHistory = async (req, res, next) => {
  try {
    const { sessionId } = req.query;
    const query = {};
    if (req.user) {
      query.userId = req.user._id;
    } else if (sessionId) {
      query.sessionId = sessionId;
    } else {
      return res.status(400).json({ success: false, message: 'Must provide sessionId for guest users' });
    }

    const diagnoses = await Diagnosis.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    return success(res, diagnoses);
  } catch (error) {
    next(error);
  }
};

exports.getDiagnosisById = async (req, res, next) => {
  try {
    const diagnosis = await Diagnosis.findById(req.params.id);
    if (!diagnosis) {
      return res.status(404).json({ success: false, message: 'Diagnosis not found' });
    }
    return success(res, diagnosis);
  } catch (error) {
    next(error);
  }
};

exports.deleteDiagnosis = async (req, res, next) => {
  try {
    const diagnosis = await Diagnosis.findByIdAndDelete(req.params.id);
    if (!diagnosis) {
      return res.status(404).json({ success: false, message: 'Diagnosis not found' });
    }
    return res.status(200).json({ success: true, message: 'Diagnosis deleted successfully' });
  } catch (error) {
    next(error);
  }
};
