const { GoogleGenerativeAI } = require('@google/generative-ai');
const AIService = require('./AIService');

class GeminiDiagnosisService extends AIService {
  constructor() {
    super();
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });
  }

  async analyzePlumbingProblem(imageBase64, description) {
    try {
      const prompt = `You are PlumbAssist AI, an expert plumbing diagnosis assistant.

Analyze the plumbing problem described below and/or shown in the image.

Rules:
- Analyze ONLY what you can see or what is described.
- State your confidence level honestly.
- NEVER suggest dangerous repairs involving electrical systems, gas, high-pressure systems, or hazardous chemicals.
- For serious or complex issues, recommend professional help.
- Use simple language that a non-technical person can understand.
- Return ONLY valid JSON with no additional text, no markdown formatting, no code fences.

Return this exact JSON structure:
{
  "problem": "Brief name of the likely problem",
  "confidence": 0.0 to 1.0,
  "severity": "LOW" or "MEDIUM" or "HIGH" or "EMERGENCY",
  "possibleCauses": ["cause1", "cause2"],
  "userCanFix": "YES" or "POSSIBLY" or "NO",
  "difficulty": "BEGINNER" or "INTERMEDIATE" or "PROFESSIONAL",
  "estimatedTime": "e.g. 10-20 minutes",
  "safeSteps": ["step1", "step2"],
  "requiredItems": [{"name": "item name", "searchQuery": "search term for shopping"}],
  "professionalRequired": true/false,
  "warning": "any safety warning or empty string"
}

[User description]: ${description || "None"}`;

      const parts = [{ text: prompt }];

      if (imageBase64) {
        // Handle possible data URL format or pure base64
        const base64Data = imageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
        parts.push({
          inlineData: {
            data: base64Data,
            mimeType: 'image/jpeg',
          }
        });
      }

      const result = await this.model.generateContent({ contents: [{ role: 'user', parts }] });
      let responseText = result.response.text();

      // Clean the response (strip markdown code fences)
      responseText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();

      // Parse JSON
      let parsedResult;
      try {
        parsedResult = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Failed to parse Gemini response as JSON:", responseText);
        throw new Error('Invalid JSON response from AI');
      }

      // Fill missing defaults
      return {
        problem: parsedResult.problem || 'Unknown Problem',
        confidence: parsedResult.confidence || 0,
        severity: ['LOW', 'MEDIUM', 'HIGH', 'EMERGENCY'].includes(parsedResult.severity) ? parsedResult.severity : 'UNKNOWN',
        possibleCauses: Array.isArray(parsedResult.possibleCauses) ? parsedResult.possibleCauses : [],
        userCanFix: ['YES', 'POSSIBLY', 'NO'].includes(parsedResult.userCanFix) ? parsedResult.userCanFix : 'UNKNOWN',
        difficulty: ['BEGINNER', 'INTERMEDIATE', 'PROFESSIONAL'].includes(parsedResult.difficulty) ? parsedResult.difficulty : 'UNKNOWN',
        estimatedTime: parsedResult.estimatedTime || 'Unknown',
        safeSteps: Array.isArray(parsedResult.safeSteps) ? parsedResult.safeSteps : [],
        requiredItems: Array.isArray(parsedResult.requiredItems) ? parsedResult.requiredItems : [],
        professionalRequired: !!parsedResult.professionalRequired,
        warning: parsedResult.warning || ''
      };

    } catch (error) {
      console.error('Gemini Diagnosis Error:', error);
      // Return a fallback response
      return {
        problem: "Unable to analyze at this time",
        confidence: 0,
        severity: "UNKNOWN",
        possibleCauses: [],
        userCanFix: "UNKNOWN",
        difficulty: "UNKNOWN",
        estimatedTime: "",
        safeSteps: [],
        requiredItems: [],
        professionalRequired: true,
        warning: "Analysis failed. Please consult a professional plumber for safety."
      };
    }
  }
}

module.exports = GeminiDiagnosisService;
