import type { Tile, TileDistribution } from '../types';
import { TILE_DISTRIBUTION, LETTER_POINTS, RACK_SIZE } from '../constants';

let tileIdCounter = 0;

function generateTileId(): string {
  return `tile_${++tileIdCounter}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function resetTileIdCounter(): void {
  tileIdCounter = 0;
}

export function createTileBag(): Tile[] {
  resetTileIdCounter();
  const tiles: Tile[] = [];
  
  for (const distribution of TILE_DISTRIBUTION) {
    for (let i = 0; i < distribution.count; i++) {
      tiles.push(createTile(distribution.letter, distribution.points));
    }
  }
  
  return shuffleTiles(tiles);
}

export function createTile(letter: string, points?: number): Tile {
  const isBlank = letter === '';
  return {
    id: generateTileId(),
    letter: letter.toUpperCase(),
    points: points ?? (isBlank ? 0 : LETTER_POINTS[letter.toUpperCase()] ?? 0),
    isBlank,
    isPlaced: false,
    isLocked: false,
  };
}

export function createBlankTile(assignedLetter?: string): Tile {
  return {
    id: generateTileId(),
    letter: assignedLetter?.toUpperCase() ?? '',
    points: 0,
    isBlank: true,
    isPlaced: false,
    isLocked: false,
  };
}

export function assignBlankTileLetter(tile: Tile, letter: string): Tile {
  if (!tile.isBlank) {
    throw new Error('Cannot assign letter to non-blank tile');
  }
  
  return {
    ...tile,
    letter: letter.toUpperCase(),
  };
}

export function shuffleTiles(tiles: Tile[]): Tile[] {
  const shuffled = [...tiles];
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
}

export function drawTiles(
  bag: Tile[],
  count: number
): { drawn: Tile[]; remaining: Tile[] } {
  const actualCount = Math.min(count, bag.length);
  const drawn = bag.slice(0, actualCount);
  const remaining = bag.slice(actualCount);
  
  return { drawn, remaining };
}

export function drawTilesToFillRack(
  bag: Tile[],
  currentRack: Tile[]
): { drawn: Tile[]; remaining: Tile[] } {
  const needed = Math.max(0, RACK_SIZE - currentRack.length);
  return drawTiles(bag, needed);
}

export function returnTilesToBag(bag: Tile[], tiles: Tile[]): Tile[] {
  const cleanedTiles = tiles.map(tile => ({
    ...tile,
    isPlaced: false,
    isLocked: false,
    position: undefined,
  }));
  
  return shuffleTiles([...bag, ...cleanedTiles]);
}

export function exchangeTiles(
  bag: Tile[],
  tilesToExchange: Tile[]
): { newTiles: Tile[]; newBag: Tile[] } | null {
  if (bag.length < tilesToExchange.length) {
    return null;
  }
  
  const { drawn: newTiles, remaining } = drawTiles(bag, tilesToExchange.length);
  const newBag = returnTilesToBag(remaining, tilesToExchange);
  
  return { newTiles, newBag };
}

export function shuffleRack(rack: Tile[]): Tile[] {
  return shuffleTiles(rack);
}

export function sortRackAlphabetically(rack: Tile[]): Tile[] {
  return [...rack].sort((a, b) => {
    if (a.isBlank && !b.isBlank) return 1;
    if (!a.isBlank && b.isBlank) return -1;
    return a.letter.localeCompare(b.letter);
  });
}

export function sortRackByPoints(rack: Tile[]): Tile[] {
  return [...rack].sort((a, b) => b.points - a.points);
}

export function getTilePoints(letter: string): number {
  if (letter === '' || letter === ' ') return 0;
  return LETTER_POINTS[letter.toUpperCase()] ?? 0;
}

export function getTileById(tiles: Tile[], id: string): Tile | undefined {
  return tiles.find(tile => tile.id === id);
}

export function removeTileFromRack(rack: Tile[], tileId: string): Tile[] {
  return rack.filter(tile => tile.id !== tileId);
}

export function addTileToRack(rack: Tile[], tile: Tile): Tile[] {
  if (rack.length >= RACK_SIZE) {
    throw new Error('Rack is full');
  }
  
  return [...rack, { ...tile, isPlaced: false, position: undefined }];
}

export function addTilesToRack(rack: Tile[], tiles: Tile[]): Tile[] {
  const availableSpace = RACK_SIZE - rack.length;
  const tilesToAdd = tiles.slice(0, availableSpace).map(tile => ({
    ...tile,
    isPlaced: false,
    position: undefined,
  }));
  
  return [...rack, ...tilesToAdd];
}

export function countTilesInBag(bag: Tile[]): number {
  return bag.length;
}

export function countLetterInBag(bag: Tile[], letter: string): number {
  return bag.filter(tile => tile.letter === letter.toUpperCase()).length;
}

export function getRemainingTileDistribution(bag: Tile[]): Map<string, number> {
  const distribution = new Map<string, number>();
  
  for (const tile of bag) {
    const letter = tile.isBlank ? 'BLANK' : tile.letter;
    distribution.set(letter, (distribution.get(letter) ?? 0) + 1);
  }
  
  return distribution;
}

export function getTotalTileCount(): number {
  return TILE_DISTRIBUTION.reduce((sum, dist) => sum + dist.count, 0);
}

export function getTileDistribution(): TileDistribution[] {
  return [...TILE_DISTRIBUTION];
}

export function getVowelsInRack(rack: Tile[]): Tile[] {
  const vowels = new Set(['A', 'E', 'I', 'O', 'U']);
  return rack.filter(tile => vowels.has(tile.letter));
}

export function getConsonantsInRack(rack: Tile[]): Tile[] {
  const vowels = new Set(['A', 'E', 'I', 'O', 'U']);
  return rack.filter(tile => !tile.isBlank && !vowels.has(tile.letter));
}

export function getBlanksInRack(rack: Tile[]): Tile[] {
  return rack.filter(tile => tile.isBlank);
}

export function getHighValueTilesInRack(rack: Tile[], minPoints: number = 4): Tile[] {
  return rack.filter(tile => tile.points >= minPoints);
}

export function getRackValue(rack: Tile[]): number {
  return rack.reduce((sum, tile) => sum + tile.points, 0);
}

export function hasBalancedRack(rack: Tile[]): boolean {
  const vowels = getVowelsInRack(rack).length;
  const consonants = getConsonantsInRack(rack).length;
  
  if (rack.length < 4) return true;
  
  return vowels >= 2 && consonants >= 2;
}

export function getLettersFromRack(rack: Tile[]): string {
  return rack.map(tile => tile.letter || '_').join('');
}

export function canFormWord(rack: Tile[], word: string): boolean {
  const available = new Map<string, number>();
  let blanks = 0;
  
  for (const tile of rack) {
    if (tile.isBlank) {
      blanks++;
    } else {
      available.set(tile.letter, (available.get(tile.letter) ?? 0) + 1);
    }
  }
  
  for (const letter of word.toUpperCase()) {
    const count = available.get(letter) ?? 0;
    if (count > 0) {
      available.set(letter, count - 1);
    } else if (blanks > 0) {
      blanks--;
    } else {
      return false;
    }
  }
  
  return true;
}

export function getTilesForWord(rack: Tile[], word: string): Tile[] | null {
  const available = [...rack];
  const result: Tile[] = [];
  
  for (const letter of word.toUpperCase()) {
    let found = false;
    
    for (let i = 0; i < available.length; i++) {
      if (available[i].letter === letter) {
        result.push(available[i]);
        available.splice(i, 1);
        found = true;
        break;
      }
    }
    
    if (!found) {
      for (let i = 0; i < available.length; i++) {
        if (available[i].isBlank) {
          const blankTile = assignBlankTileLetter(available[i], letter);
          result.push(blankTile);
          available.splice(i, 1);
          found = true;
          break;
        }
      }
    }
    
    if (!found) {
      return null;
    }
  }
  
  return result;
}

export function initializeTiles(): {
  tileBag: Tile[];
  playerRack: Tile[];
  aiRack: Tile[];
} {
  let tileBag = createTileBag();
  
  const playerDraw = drawTiles(tileBag, RACK_SIZE);
  tileBag = playerDraw.remaining;
  
  const aiDraw = drawTiles(tileBag, RACK_SIZE);
  tileBag = aiDraw.remaining;
  
  return {
    tileBag,
    playerRack: playerDraw.drawn,
    aiRack: aiDraw.drawn,
  };
}

export function calculateEndGamePenalty(rack: Tile[]): number {
  return getRackValue(rack);
}

export function transferRemainingTilePoints(
  winnerRack: Tile[],
  loserRack: Tile[]
): number {
  const loserPoints = getRackValue(loserRack);
  return loserPoints * 2;
}

export function cloneTile(tile: Tile): Tile {
  return { ...tile };
}

export function cloneRack(rack: Tile[]): Tile[] {
  return rack.map(cloneTile);
}

export function areTilesEqual(tile1: Tile, tile2: Tile): boolean {
  return tile1.id === tile2.id;
}

export function isRackFull(rack: Tile[]): boolean {
  return rack.length >= RACK_SIZE;
}

export function isRackEmpty(rack: Tile[]): boolean {
  return rack.length === 0;
}

export function validateRack(rack: Tile[]): boolean {
  if (rack.length > RACK_SIZE) return false;
  
  const ids = new Set<string>();
  for (const tile of rack) {
    if (ids.has(tile.id)) return false;
    ids.add(tile.id);
  }
  
  return true;
}
