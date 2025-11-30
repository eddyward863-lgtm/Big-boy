import type { Express, Router } from "express";
import Groq from "groq-sdk";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { getUserId } from "../common";

export function registerTriviaRoutes(app: Express | Router) {
  app.get("/games/trivia/question", isAuthenticated, async (req: any, res) => {
    try {
      const question = await storage.getRandomTriviaQuestion();
      if (!question) {
        return res.status(404).json({ message: "No trivia questions available" });
      }
      res.json(question);
    } catch (error) {
      console.error("Error fetching trivia question:", error);
      res.status(500).json({ message: "Failed to fetch trivia question" });
    }
  });

  app.post("/games/trivia/questions", isAuthenticated, async (req: any, res) => {
    try {
      const apiKey = process.env.GROQ_API_KEY;
      
      if (!apiKey) {
        console.warn("GROQ_API_KEY not configured, returning error");
        return res.status(503).json({ 
          message: "AI question generation not available. Please configure GROQ_API_KEY.",
          useFallback: true
        });
      }

      const groq = new Groq({ apiKey });

      const categories = ["General Knowledge", "Nigerian Culture", "Campus Life", "Sports", "Entertainment"];
      const difficulties = ["easy", "medium", "hard"];

      const prompt = `Generate exactly 10 trivia questions for Nigerian university students. 
      
Requirements:
- Questions should be relevant to Nigerian culture, campus life, current affairs, sports, and entertainment
- Mix of difficulty levels: 4 easy, 4 medium, 2 hard questions
- Categories to use: ${categories.join(", ")}
- Each question must have exactly 4 answer options
- Questions should be educational, fun, and appropriate for university students
- Include questions about Nigerian music artists, Nollywood, Nigerian football, campus slang, Nigerian history, food, festivals, and pop culture

Return ONLY a valid JSON array with this exact structure (no markdown, no explanation):
[
  {
    "id": 1,
    "category": "General Knowledge",
    "question": "What is the capital of Nigeria?",
    "options": ["Lagos", "Abuja", "Kano", "Ibadan"],
    "correctAnswer": 1,
    "difficulty": "easy"
  }
]

The correctAnswer is the 0-based index of the correct option in the options array.
Generate exactly 10 unique questions with varied topics across all categories.`;

      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "You are a trivia question generator specializing in Nigerian culture and university life. You always respond with valid JSON arrays only, no markdown formatting or explanations."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.8,
        max_tokens: 3000,
      });

      const responseContent = completion.choices[0]?.message?.content;
      
      if (!responseContent) {
        console.error("Empty response from Groq API");
        return res.status(500).json({ 
          message: "Failed to generate questions - empty response",
          useFallback: true
        });
      }

      let questions;
      try {
        let cleanedResponse = responseContent.trim();
        if (cleanedResponse.startsWith("```json")) {
          cleanedResponse = cleanedResponse.slice(7);
        }
        if (cleanedResponse.startsWith("```")) {
          cleanedResponse = cleanedResponse.slice(3);
        }
        if (cleanedResponse.endsWith("```")) {
          cleanedResponse = cleanedResponse.slice(0, -3);
        }
        cleanedResponse = cleanedResponse.trim();

        questions = JSON.parse(cleanedResponse);
      } catch (parseError) {
        console.error("Failed to parse Groq response:", parseError);
        console.error("Raw response:", responseContent);
        return res.status(500).json({ 
          message: "Failed to parse AI response",
          useFallback: true
        });
      }

      if (!Array.isArray(questions) || questions.length === 0) {
        console.error("Invalid questions array from Groq");
        return res.status(500).json({ 
          message: "Invalid questions format from AI",
          useFallback: true
        });
      }

      const validatedQuestions = questions.map((q: any, index: number) => ({
        id: index + 1,
        category: categories.includes(q.category) ? q.category : "General Knowledge",
        question: String(q.question || ""),
        options: Array.isArray(q.options) && q.options.length === 4 
          ? q.options.map((opt: any) => String(opt))
          : ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: typeof q.correctAnswer === "number" && q.correctAnswer >= 0 && q.correctAnswer <= 3 
          ? q.correctAnswer 
          : 0,
        difficulty: difficulties.includes(q.difficulty) ? q.difficulty : "medium"
      }));

      const finalQuestions = validatedQuestions.slice(0, 10);
      
      if (finalQuestions.length < 10) {
        console.warn(`Only got ${finalQuestions.length} valid questions from AI`);
      }

      console.log(`Generated ${finalQuestions.length} trivia questions using Groq AI`);
      res.json({ questions: finalQuestions, isAIGenerated: true });
    } catch (error: any) {
      console.error("Error generating trivia questions with Groq:", error);
      
      if (error.status === 401) {
        return res.status(503).json({ 
          message: "Invalid Groq API key",
          useFallback: true
        });
      }
      
      if (error.status === 429) {
        return res.status(503).json({ 
          message: "Rate limit exceeded. Please try again later.",
          useFallback: true
        });
      }

      res.status(500).json({ 
        message: "Failed to generate questions",
        useFallback: true
      });
    }
  });

  app.post("/games/generate-trivia-questions", isAuthenticated, async (req: any, res) => {
    try {
      const apiKey = process.env.GROQ_API_KEY;
      const { category, difficulty, count = 10 } = req.body;
      
      if (!apiKey || apiKey === "not-set") {
        console.warn("GROQ_API_KEY not configured, returning fallback signal");
        return res.status(503).json({ 
          message: "AI question generation not available. Please configure GROQ_API_KEY.",
          useFallback: true,
          isAIGenerated: false
        });
      }

      const groq = new Groq({ apiKey });

      const allCategories = ["General Knowledge", "Nigerian Culture", "Campus Life", "Sports", "Entertainment"];
      const validCategory = category && allCategories.includes(category) ? category : null;
      const difficulties = ["easy", "medium", "hard"];
      const validDifficulty = difficulty && difficulties.includes(difficulty) ? difficulty : null;
      const questionCount = Math.min(Math.max(parseInt(count) || 10, 5), 20);

      let categoryInstruction = "";
      if (validCategory) {
        categoryInstruction = `Focus ONLY on the category: ${validCategory}. All questions must be from this category.`;
      } else {
        categoryInstruction = `Mix questions from these categories: ${allCategories.join(", ")}.`;
      }

      let difficultyInstruction = "";
      if (validDifficulty) {
        difficultyInstruction = `All questions should be ${validDifficulty} difficulty.`;
      } else {
        difficultyInstruction = `Mix of difficulty levels: roughly 40% easy, 40% medium, 20% hard questions.`;
      }

      const prompt = `Generate exactly ${questionCount} unique trivia questions for Nigerian university students.
      
Requirements:
${categoryInstruction}
${difficultyInstruction}
- Questions should be relevant to Nigerian culture, campus life, current affairs, sports, and entertainment
- Each question must have exactly 4 answer options
- Questions should be educational, fun, and appropriate for university students
- Include variety: Nigerian music artists, Nollywood, Nigerian football, campus slang, Nigerian history, food, festivals, pop culture, tech, social media trends
- Make questions engaging and current - include recent events and trending topics from 2023-2024
- Avoid repeating similar questions - each should test different knowledge

Return ONLY a valid JSON array with this exact structure (no markdown, no explanation):
[
  {
    "id": 1,
    "category": "${validCategory || 'General Knowledge'}",
    "question": "What is the capital of Nigeria?",
    "options": ["Lagos", "Abuja", "Kano", "Ibadan"],
    "correctAnswer": 1,
    "difficulty": "easy"
  }
]

The correctAnswer is the 0-based index of the correct option in the options array.
Generate exactly ${questionCount} unique questions with varied topics.`;

      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "You are a trivia question generator specializing in Nigerian culture, university life, and current events. You create engaging, accurate, and educational questions. You always respond with valid JSON arrays only, no markdown formatting or explanations. Your questions are fresh, relevant, and test real knowledge."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.85,
        max_tokens: 4000,
      });

      const responseContent = completion.choices[0]?.message?.content;
      
      if (!responseContent) {
        console.error("Empty response from Groq API");
        return res.status(500).json({ 
          message: "Failed to generate questions - empty response",
          useFallback: true,
          isAIGenerated: false
        });
      }

      let questions;
      try {
        let cleanedResponse = responseContent.trim();
        if (cleanedResponse.startsWith("```json")) {
          cleanedResponse = cleanedResponse.slice(7);
        }
        if (cleanedResponse.startsWith("```")) {
          cleanedResponse = cleanedResponse.slice(3);
        }
        if (cleanedResponse.endsWith("```")) {
          cleanedResponse = cleanedResponse.slice(0, -3);
        }
        cleanedResponse = cleanedResponse.trim();

        questions = JSON.parse(cleanedResponse);
      } catch (parseError) {
        console.error("Failed to parse Groq response:", parseError);
        console.error("Raw response:", responseContent);
        return res.status(500).json({ 
          message: "Failed to parse AI response",
          useFallback: true,
          isAIGenerated: false
        });
      }

      if (!Array.isArray(questions) || questions.length === 0) {
        console.error("Invalid questions array from Groq");
        return res.status(500).json({ 
          message: "Invalid questions format from AI",
          useFallback: true,
          isAIGenerated: false
        });
      }

      const validatedQuestions = questions.map((q: any, index: number) => ({
        id: index + 1,
        category: allCategories.includes(q.category) ? q.category : (validCategory || "General Knowledge"),
        question: String(q.question || ""),
        options: Array.isArray(q.options) && q.options.length === 4 
          ? q.options.map((opt: any) => String(opt))
          : ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: typeof q.correctAnswer === "number" && q.correctAnswer >= 0 && q.correctAnswer <= 3 
          ? q.correctAnswer 
          : 0,
        difficulty: difficulties.includes(q.difficulty) ? q.difficulty : "medium"
      }));

      const finalQuestions = validatedQuestions.filter((q: any) => q.question && q.question.length > 0).slice(0, questionCount);
      
      if (finalQuestions.length < questionCount) {
        console.warn(`Only got ${finalQuestions.length} valid questions from AI (requested ${questionCount})`);
      }

      console.log(`Generated ${finalQuestions.length} trivia questions using Groq AI${validCategory ? ` for category: ${validCategory}` : ""}`);
      res.json({ 
        questions: finalQuestions, 
        isAIGenerated: true,
        category: validCategory,
        difficulty: validDifficulty,
        count: finalQuestions.length
      });
    } catch (error: any) {
      console.error("Error generating trivia questions with Groq:", error);
      
      if (error.status === 401) {
        return res.status(503).json({ 
          message: "Invalid Groq API key",
          useFallback: true,
          isAIGenerated: false
        });
      }
      
      if (error.status === 429) {
        return res.status(503).json({ 
          message: "Rate limit exceeded. Please try again later.",
          useFallback: true,
          isAIGenerated: false
        });
      }

      res.status(500).json({ 
        message: "Failed to generate questions",
        useFallback: true,
        isAIGenerated: false
      });
    }
  });

  app.get("/games/typing/text", isAuthenticated, async (req: any, res) => {
    try {
      const text = await storage.getRandomTypingText();
      if (!text) {
        return res.status(404).json({ message: "No typing texts available" });
      }
      res.json(text);
    } catch (error) {
      console.error("Error fetching typing text:", error);
      res.status(500).json({ message: "Failed to fetch typing text" });
    }
  });

  app.get("/games/price-guess/product", isAuthenticated, async (req: any, res) => {
    try {
      const product = await storage.getRandomPriceGuessProduct();
      if (!product) {
        return res.status(404).json({ message: "No products available" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching price guess product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post("/games/score", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { gameType, won, score, earnings } = req.body;
      const updated = await storage.updateGameScore(userId, gameType, won, score, earnings);
      res.json(updated);
    } catch (error) {
      console.error("Error updating game score:", error);
      res.status(500).json({ message: "Failed to update score" });
    }
  });

  app.post("/games/seed", async (req: any, res) => {
    try {
      await storage.seedGameContent();
      res.json({ message: "Game content seeded successfully" });
    } catch (error) {
      console.error("Error seeding game content:", error);
      res.status(500).json({ message: "Failed to seed game content" });
    }
  });
}
