# Games Routes

Handles multiplayer games with stake-based betting and AI-powered features.

## Files

| File | Purpose |
|------|---------|
| `index.ts` | Barrel export - combines all game routes |
| `base.route.ts` | Core game CRUD operations |
| `word-games.route.ts` | Word validation and letter generation (AI) |
| `leaderboard.route.ts` | Leaderboard endpoints |
| `trivia.route.ts` | Trivia questions and AI generation |

## Endpoints Summary

### Base Operations
- `GET /api/games` - Available games
- `GET /api/games/history` - User game history
- `POST /api/games/create` - Create game (with stake)
- `POST /api/games/join/:id` - Join game
- `POST /api/games/:id/complete` - End game
- `POST /api/games/:id/cancel` - Cancel game

### Word Games (Groq AI)
- `POST /api/games/validate-word` - AI word validation
- `GET /api/games/generate-letters` - AI letter generation

### Leaderboards
- `GET /api/games/leaderboard` - Global leaderboard
- `GET /api/games/leaderboard/:gameType` - Game-specific

### Trivia (Groq AI)
- `GET /api/games/trivia/question` - Random question
- `POST /api/games/trivia/questions` - AI-generated batch
- `POST /api/games/generate-trivia-questions` - Custom AI generation

## Supported Games
- Ludo, Whot, Chess, Draughts
- Trivia, Word Battle, Speed Typing
- Aviator, Spin Wheel, Dice Duel
- Campus Bingo, Truth or Dare
- Ayo Olopon, Colour Colour
- Quick Draw, Guess the Price

## Platform Fee
5% of total stake goes to platform on game completion.

## Known Issues
- [ ] None currently
