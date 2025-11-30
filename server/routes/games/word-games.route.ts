import type { Express, Router } from "express";
import Groq from "groq-sdk";

export function registerWordGameRoutes(app: Express | Router) {
  app.post("/games/validate-word", async (req: any, res) => {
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

  app.get("/games/generate-letters", async (req: any, res) => {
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
}
