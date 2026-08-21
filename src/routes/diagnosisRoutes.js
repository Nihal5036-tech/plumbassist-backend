const express = require('express');
const router = express.Router();
const diagnosisController = require('../controllers/diagnosisController');

// Apply the diagnosisLimiter rate limiter to the /analyze route.
// Fallback if diagnosisLimiter doesn't exist
let diagnosisLimiter;
try {
  const rateLimiter = require('../middleware/rateLimiter');
  diagnosisLimiter = rateLimiter.diagnosisLimiter || ((req, res, next) => next());
} catch (e) {
  diagnosisLimiter = (req, res, next) => next();
}

router.post('/analyze', diagnosisLimiter, diagnosisController.analyzeProblem);
router.get('/history', diagnosisController.getHistory);
router.get('/:id', diagnosisController.getDiagnosisById);
router.delete('/:id', diagnosisController.deleteDiagnosis);

module.exports = router;
