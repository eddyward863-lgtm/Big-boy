import { Router, type Express } from "express";
import { z } from "zod";
import Groq from "groq-sdk";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { createGameSchema, completeGameSchema } from "../../../shared/schema";
import {
  getUserId,
  broadcastToGameRoom,
  addGameRoomConnection,
  removeGameRoomConnection,
  getGameRoomPlayerCount,
} from "../common";

const router = Router();

router.get("/games", isAuthenticated, async (req: any, res) => {
  try {
    const { gameType } = req.query;
    const games = await storage.getAvailableGames(gameType as string | undefined);
    res.json(games);
  } catch (error) {
    console.error("Error fetching games:", error);
    res.status(500).json({ message: "Failed to fetch games" });
  }
});

router.get("/games/history", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const games = await storage.getUserGames(userId);
    res.json(games);
  } catch (error) {
    console.error("Error fetching game history:", error);
    res.status(500).json({ message: "Failed to fetch game history" });
  }
});

router.post("/games/validate-word", async (req: any, res) => {
  try {
    const { word } = req.body;
    
    if (!word || typeof word !== "string" || word.length < 2) {
      return res.status(400).json({ 
        valid: false, 
        message: "Word must be at least 2 characters",
        feedback: "Too short! Words need at least 2 letters."
      });
    }

    const cleanWord = word.trim().toLowerCase();
    
    if (!/^[a-z]+$/.test(cleanWord)) {
      return res.status(400).json({ 
        valid: false, 
        message: "Word must contain only letters",
        feedback: "Letters only please! No numbers or symbols."
      });
    }

    const apiKey = process.env.GROQ_API_KEY;
    
    if (!apiKey) {
      return res.json({ 
        valid: true, 
        usedFallback: true,
        feedback: "Word accepted (offline mode)",
        funFact: null
      });
    }

    const groq = new Groq({ apiKey });
    
    const prompt = `You are a word validation assistant for a word game. Determine if "${cleanWord}" is a valid English word.

IMPORTANT RULES:
1. The word must be a real English word found in a standard dictionary
2. Proper nouns (names of people, places, brands) are NOT valid
3. Abbreviations and acronyms are NOT valid
4. Slang that isn't in standard dictionaries is NOT valid
5. The word must be commonly recognized

Respond in this exact JSON format:
{
  "isValid": true or false,
  "feedback": "A fun, encouraging message about the word (1 sentence max)",
  "funFact": "An interesting fact about the word if valid, or null if invalid"
}

Examples:
- "cat" -> {"isValid": true, "feedback": "Nice! A classic word choice.", "funFact": "Cats have been domesticated for about 10,000 years!"}
- "xyz" -> {"isValid": false, "feedback": "That's not a real word - try again!", "funFact": null}
- "london" -> {"isValid": false, "feedback": "That's a proper noun (place name) - regular words only!", "funFact": null}`;

    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: "You are a helpful word game assistant. Always respond with valid JSON only." },
        { role: "user", content: prompt }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      max_tokens: 200,
    });

    const responseText = completion.choices[0]?.message?.content || "";
    
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in response");
      }
      
      const result = JSON.parse(jsonMatch[0]);
      
      res.json({
        valid: result.isValid === true,
        feedback: result.feedback || (result.isValid ? "Valid word!" : "Not a valid word."),
        funFact: result.funFact || null,
        word: cleanWord
      });
    } catch (parseError) {
      console.error("Failed to parse word validation response:", parseError);
      res.json({ 
        valid: true, 
        usedFallback: true,
        feedback: "Word accepted!",
        funFact: null,
        word: cleanWord
      });
    }
  } catch (error: any) {
    console.error("Error validating word with Groq:", error);
    
    if (error.status === 401) {
      return res.json({ 
        valid: true, 
        usedFallback: true,
        feedback: "Word accepted (API unavailable)",
        funFact: null
      });
    }
    
    if (error.status === 429) {
      return res.json({ 
        valid: true, 
        usedFallback: true,
        feedback: "Word accepted (rate limited)",
        funFact: null
      });
    }

    res.json({ 
      valid: true, 
      usedFallback: true,
      feedback: "Word accepted!",
      funFact: null
    });
  }
});

router.get("/games/generate-letters", async (req: any, res) => {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    
    const generateFallbackLetters = () => {
      const VOWELS = "AEIOU";
      const CONSONANTS = "BCDFGHJKLMNPQRSTVWXYZ";
      const letters: string[] = [];
      
      const vowelCount = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < vowelCount; i++) {
        letters.push(VOWELS[Math.floor(Math.random() * VOWELS.length)]);
      }
      
      while (letters.length < 7) {
        letters.push(CONSONANTS[Math.floor(Math.random() * CONSONANTS.length)]);
      }
      
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [letters[i], letters[j]] = [letters[j], letters[i]];
      }
      
      return letters;
    };
    
    if (!apiKey) {
      return res.json({ 
        letters: generateFallbackLetters(),
        hint: null,
        usedFallback: true
      });
    }

    const groq = new Groq({ apiKey });
    
    const prompt = `Generate a set of 7 letters for a word game that allows players to form multiple English words.

REQUIREMENTS:
1. Include exactly 7 letters (can have duplicates)
2. Include 2-3 vowels (A, E, I, O, U) and 4-5 consonants
3. The letters should allow forming at least 5 different valid English words
4. Avoid rare letters like Q, X, Z unless paired with helpful letters
5. Make it challenging but fair - not too easy, not impossible

Respond in this exact JSON format:
{
  "letters": ["A", "R", "T", "S", "E", "N", "O"],
  "possibleWords": ["star", "rate", "arts", "rest", "torn"],
  "hint": "A fun hint about one possible word (optional, 1 sentence)"
}`;

    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: "You are a word game designer. Generate letter sets that are fun and challenging. Always respond with valid JSON only." },
        { role: "user", content: prompt }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.8,
      max_tokens: 200,
    });

    const responseText = completion.choices[0]?.message?.content || "";
    
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in response");
      }
      
      const result = JSON.parse(jsonMatch[0]);
      
      if (!Array.isArray(result.letters) || result.letters.length !== 7) {
        throw new Error("Invalid letters array");
      }
      
      const letters = result.letters.map((l: string) => String(l).toUpperCase().charAt(0));
      
      const validLetters = letters.every((l: string) => /^[A-Z]$/.test(l));
      if (!validLetters) {
        throw new Error("Invalid letter characters");
      }
      
      res.json({
        letters,
        hint: result.hint || null,
        possibleWordCount: result.possibleWords?.length || 5,
        usedFallback: false
      });
    } catch (parseError) {
      console.error("Failed to parse letter generation response:", parseError);
      res.json({ 
        letters: generateFallbackLetters(),
        hint: null,
        usedFallback: true
      });
    }
  } catch (error: any) {
    console.error("Error generating letters with Groq:", error);
    
    const VOWELS = "AEIOU";
    const CONSONANTS = "BCDFGHJKLMNPQRSTVWXYZ";
    const letters: string[] = [];
    
    const vowelCount = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < vowelCount; i++) {
      letters.push(VOWELS[Math.floor(Math.random() * VOWELS.length)]);
    }
    
    while (letters.length < 7) {
      letters.push(CONSONANTS[Math.floor(Math.random() * CONSONANTS.length)]);
    }
    
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    
    res.json({ 
      letters,
      hint: null,
      usedFallback: true
    });
  }
});

router.get("/games/:id", isAuthenticated, async (req: any, res) => {
  try {
    const game = await storage.getGame(req.params.id);
    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }
    res.json(game);
  } catch (error) {
    console.error("Error fetching game:", error);
    res.status(500).json({ message: "Failed to fetch game" });
  }
});

router.post("/games/create", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const validated = createGameSchema.parse(req.body);
    const stakeAmount = parseFloat(validated.stakeAmount);

    const wallet = await storage.getOrCreateWallet(userId);
    if (parseFloat(wallet.balance) < stakeAmount) {
      return res.status(400).json({ 
        message: `Insufficient balance. You need ${stakeAmount} but have ${wallet.balance}` 
      });
    }

    await storage.updateWalletBalance(userId, validated.stakeAmount, 'subtract');

    await storage.createTransaction({
      walletId: wallet.id,
      type: 'escrow_hold',
      amount: validated.stakeAmount,
      description: `Game stake for ${validated.gameType.replace('_', ' ')}`,
      status: 'completed',
    });

    const game = await storage.createGame({
      gameType: validated.gameType,
      player1Id: userId,
      stakeAmount: validated.stakeAmount,
    });

    res.json(game);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid input", errors: error.errors });
    }
    console.error("Error creating game:", error);
    res.status(500).json({ message: "Failed to create game" });
  }
});

router.post("/games/join/:id", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const gameId = req.params.id;

    const existingGame = await storage.getGame(gameId);
    if (!existingGame) {
      return res.status(404).json({ message: "Game not found" });
    }

    if (existingGame.status !== "waiting") {
      return res.status(400).json({ message: "Game is no longer available" });
    }

    if (existingGame.player1Id === userId) {
      return res.status(400).json({ message: "Cannot join your own game" });
    }

    const stakeAmount = parseFloat(existingGame.stakeAmount);

    const wallet = await storage.getOrCreateWallet(userId);
    if (parseFloat(wallet.balance) < stakeAmount) {
      return res.status(400).json({ 
        message: `Insufficient balance. You need ${stakeAmount} but have ${wallet.balance}` 
      });
    }

    await storage.updateWalletBalance(userId, existingGame.stakeAmount, 'subtract');

    await storage.createTransaction({
      walletId: wallet.id,
      type: 'escrow_hold',
      amount: existingGame.stakeAmount,
      description: `Game stake for ${existingGame.gameType.replace('_', ' ')}`,
      status: 'completed',
    });

    const game = await storage.joinGame(gameId, userId);

    res.json(game);
  } catch (error) {
    console.error("Error joining game:", error);
    res.status(500).json({ message: error instanceof Error ? error.message : "Failed to join game" });
  }
});

router.post("/games/:id/complete", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const gameId = req.params.id;
    const validated = completeGameSchema.parse(req.body);

    const game = await storage.getGame(gameId);
    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }

    if (game.player1Id !== userId && game.player2Id !== userId) {
      return res.status(403).json({ message: "You are not a player in this game" });
    }

    if (game.status !== "in_progress") {
      return res.status(400).json({ message: "Game is not in progress" });
    }

    if (validated.winnerId !== game.player1Id && validated.winnerId !== game.player2Id) {
      return res.status(400).json({ message: "Invalid winner" });
    }

    const totalStake = parseFloat(game.stakeAmount) * 2;
    const platformFee = totalStake * 0.05;
    const winnerPrize = totalStake - platformFee;

    const completedGame = await storage.completeGame(gameId, validated.winnerId);

    const winnerWallet = await storage.getOrCreateWallet(validated.winnerId);
    await storage.updateWalletBalance(validated.winnerId, winnerPrize.toFixed(2), 'add');

    await storage.createTransaction({
      walletId: winnerWallet.id,
      type: 'escrow_release',
      amount: winnerPrize.toFixed(2),
      description: `${game.gameType.replace('_', ' ')} game winnings`,
      status: 'completed',
    });

    res.json({
      game: completedGame,
      winnings: winnerPrize,
      platformFee,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid input", errors: error.errors });
    }
    console.error("Error completing game:", error);
    res.status(500).json({ message: "Failed to complete game" });
  }
});

router.post("/games/:id/cancel", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const gameId = req.params.id;

    const game = await storage.getGame(gameId);
    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }

    if (game.player1Id !== userId) {
      return res.status(403).json({ message: "Only the game creator can cancel" });
    }

    if (game.status !== "waiting") {
      return res.status(400).json({ message: "Cannot cancel a game that has already started" });
    }

    const wallet = await storage.getOrCreateWallet(userId);
    await storage.updateWalletBalance(userId, game.stakeAmount, 'add');

    await storage.createTransaction({
      walletId: wallet.id,
      type: 'refund',
      amount: game.stakeAmount,
      description: `Refund for cancelled ${game.gameType.replace('_', ' ')} game`,
      status: 'completed',
    });

    const cancelledGame = await storage.cancelGame(gameId);

    res.json(cancelledGame);
  } catch (error) {
    console.error("Error cancelling game:", error);
    res.status(500).json({ message: "Failed to cancel game" });
  }
});

router.get("/games/leaderboard/:gameType", async (req: any, res) => {
  try {
    const { gameType } = req.params;
    const limit = parseInt(req.query.limit as string) || 10;
    const leaderboard = await storage.getLeaderboard(gameType, limit);
    res.json(leaderboard);
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).json({ message: "Failed to fetch leaderboard" });
  }
});

router.get("/games/leaderboard", async (req: any, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const leaderboard = await storage.getGlobalLeaderboard(limit);
    res.json(leaderboard);
  } catch (error) {
    console.error("Error fetching global leaderboard:", error);
    res.status(500).json({ message: "Failed to fetch leaderboard" });
  }
});

router.get("/games/trivia/question", isAuthenticated, async (req: any, res) => {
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

router.post("/games/trivia/questions", isAuthenticated, async (req: any, res) => {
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

router.post("/games/generate-trivia-questions", isAuthenticated, async (req: any, res) => {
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

router.get("/games/typing/text", isAuthenticated, async (req: any, res) => {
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

router.get("/games/price-guess/product", isAuthenticated, async (req: any, res) => {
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

router.post("/games/score", isAuthenticated, async (req: any, res) => {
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

router.post("/games/seed", async (req: any, res) => {
  try {
    await storage.seedGameContent();
    res.json({ message: "Game content seeded successfully" });
  } catch (error) {
    console.error("Error seeding game content:", error);
    res.status(500).json({ message: "Failed to seed game content" });
  }
});

export function registerGamesRoutes(app: Express) {
  app.use("/api", router);
}
