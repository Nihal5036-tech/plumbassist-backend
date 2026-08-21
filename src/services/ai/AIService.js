class AIService {
  async analyzePlumbingProblem(imageBase64, description) {
    throw new Error('analyzePlumbingProblem must be implemented by subclass');
  }
}
module.exports = AIService;
