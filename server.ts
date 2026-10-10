import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Allow large payloads for base64 meal photos
app.use(express.json({ limit: '30mb' }));

// Shared server-side Gemini client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not defined in environment variables.');
  }
  return new GoogleGenAI({
    apiKey: apiKey || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// 1. Multimodal Food Photo Recognition
app.post('/api/food-vision', async (req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg' } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: 'Missing imageBase64 data' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
    }

    const ai = getGeminiClient();

    // Clean data URL prefix if present
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType,
              },
            },
            {
              text: `You are an expert sports nutritionist and vision AI. Analyze this meal photo and provide an accurate nutritional breakdown.
Return ONLY a valid JSON object matching this exact schema:
{
  "name": "concise name of the primary dish/meal",
  "description": "brief 1-sentence description of the components and estimated portions",
  "calories": integer estimated total kilocalories,
  "protein_g": integer grams of protein,
  "carbs_g": integer grams of carbohydrates,
  "fat_g": integer grams of fat,
  "confidence": "high" or "medium" or "low"
}
Important:
- If multiple items are in the photo, combine them into one meal estimate.
- If the image does not show food, return confidence "low" and 0s for values.
- All numbers must be integers (rounded to whole numbers).`,
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '{}';
    let parsedData;
    try {
      parsedData = JSON.parse(rawText);
    } catch {
      // Fallback regex extract if JSON contains wrapping
      const match = rawText.match(/\{[\s\S]*\}/);
      if (match) {
        parsedData = JSON.parse(match[0]);
      } else {
        throw new Error('Failed to parse AI nutrition response');
      }
    }

    // Sanitize and guarantee correct types
    const sanitized = {
      name: String(parsedData.name || 'Estimated Meal'),
      description: String(parsedData.description || 'Meal identified from photo'),
      calories: Math.max(0, Math.round(Number(parsedData.calories) || 0)),
      protein_g: Math.max(0, Math.round(Number(parsedData.protein_g) || 0)),
      carbs_g: Math.max(0, Math.round(Number(parsedData.carbs_g) || 0)),
      fat_g: Math.max(0, Math.round(Number(parsedData.fat_g) || 0)),
      confidence: ['low', 'medium', 'high'].includes(parsedData.confidence)
        ? parsedData.confidence
        : 'medium',
    };

    return res.json(sanitized);
  } catch (error: any) {
    console.error('Error in /api/food-vision:', error);
    return res.status(500).json({
      error: error?.message || 'Failed to analyze meal photo',
    });
  }
});

// 2. Data-Grounded AI Coach Advice
app.post('/api/ai-coach', async (req, res) => {
  try {
    const { profile, weeklyStats, recentWorkouts, weightChange, focusArea } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'Gemini API key is not configured.',
      });
    }

    const ai = getGeminiClient();

    const prompt = `You are ForgeMacro's elite hypertrophy and metabolic strength coach.
Compile and evaluate the trainee's actual logged metrics:
- Primary Goal: ${profile?.goal || 'Maintain'}
- Current Weight: ${profile?.weightKg || 'N/A'} kg
- Bodyweight Trend: ${weightChange !== undefined ? `${weightChange > 0 ? '+' : ''}${weightChange.toFixed(1)} kg over logged period` : 'Stable'}
- Daily Calorie Target: ${profile?.goalCalories || 'N/A'} kcal (Protein: ${profile?.goalProtein || 'N/A'}g, Carbs: ${profile?.goalCarbs || 'N/A'}g, Fat: ${profile?.goalFat || 'N/A'}g)
- Average Calories Past 7 Days: ${weeklyStats?.avgCalories || 0} kcal (${weeklyStats?.adherencePercent || 0}% target adherence)
- Workouts Completed Past 7 Days: ${recentWorkouts?.length || 0} sessions
- Total Training Volume: ${weeklyStats?.totalVolume || 0} kg
${focusArea ? `- Priority Focus: ${focusArea}` : ''}

Provide a direct, high-energy coaching evaluation grounded strictly in their numbers.
Return ONLY a valid JSON object matching this schema:
{
  "headline": "A short 3-6 word punchy title",
  "tip": "Exactly 3 to 4 concise, actionable, and personalized sentences. Directly reference their weight trend, workout volume, and calorie adherence. Absolutely no generic advice.",
  "actionItems": [
    "Specific tactical workout cue or volume adjustment with numbers",
    "Specific tactical nutrition/macro adjustment with numbers"
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const raw = response.text || '{}';
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const match = raw.match(/\{[\s\S]*\}/);
      parsed = match ? JSON.parse(match[0]) : {};
    }

    return res.json({
      headline: parsed.headline || 'Tactical Progress Assessment',
      tip: parsed.tip || response.text?.trim() || 'Keep your protein high, lock in progressive overload, and stay consistent with your deficit targets.',
      actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
    });
  } catch (error: any) {
    console.error('Error in /api/ai-coach:', error);
    return res.status(500).json({
      error: error?.message || 'Failed to generate coaching advice',
    });
  }
});

// 3. AI Progressive Overload Workout Advisor
app.post('/api/workout-advice', async (req, res) => {
  try {
    const { exerciseName, previousSets, goal } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'Gemini API key is not configured.',
      });
    }

    const ai = getGeminiClient();

    const setsSummary = Array.isArray(previousSets) && previousSets.length > 0
      ? previousSets.map((s: any, i: number) => `Set ${i + 1}: ${s.weightKg}kg x ${s.reps} reps`).join(', ')
      : 'No previous sets logged';

    const prompt = `You are a biomechanics and progressive overload specialist.
The athlete is performing: "${exerciseName}".
Goal: "${goal || 'Maintain'}".
Previous performance: ${setsSummary}.

Recommend the exact target for the upcoming session using micro-progression principles (e.g. increase weight by 1.25-2.5kg if reps were $\\ge$ 8-10, or add 1-2 reps at current weight).
Return ONLY a valid JSON object in this format:
{
  "recommendation": "1 punchy sentence telling them what to aim for and a quick form cue",
  "suggestedWeightKg": number (target working weight in kg),
  "targetReps": number (target reps per set)
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const raw = response.text || '{}';
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const match = raw.match(/\{[\s\S]*\}/);
      parsed = match ? JSON.parse(match[0]) : {};
    }

    return res.json({
      recommendation: parsed.recommendation || 'Aim to add 1 extra rep or 2.5kg to your top set with clean eccentric control.',
      suggestedWeightKg: Number(parsed.suggestedWeightKg) || 0,
      targetReps: Number(parsed.targetReps) || 8,
    });
  } catch (error: any) {
    console.error('Error in /api/workout-advice:', error);
    return res.status(500).json({
      error: error?.message || 'Failed to generate workout advice',
    });
  }
});

// Start Express server and mount Vite
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FitForge server listening on port ${PORT}`);
  });
}

startServer();
