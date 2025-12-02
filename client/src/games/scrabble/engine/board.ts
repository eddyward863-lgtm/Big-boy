import type { 
  BoardSquare, 
  BoardPosition, 
  Tile, 
  SquareType,
  Direction 
} from '../types';
import { 
  BOARD_SIZE, 
  getSquareType as getSquareTypeFromConstants,
  CENTER_POSITION 
} from '../constants';

export function createEmptyBoard(): BoardSquare[][] {
  const board: BoardSquare[][] = [];
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    const rowSquares: BoardSquare[] = [];
    for (let col = 0; col < BOARD_SIZE; col++) {
      rowSquares.push({
        row,
        col,
        type: getSquareTypeFromConstants(row, col),
        tile: null,
        isNewlyPlaced: false,
        isHighlighted: false,
        isValid: true,
        isInvalid: false,
      });
    }
    board.push(rowSquares);
  }
  
  return board;
}

export function cloneBoard(board: BoardSquare[][]): BoardSquare[][] {
  return board.map(row => 
    row.map(square => ({
      ...square,
      tile: square.tile ? { ...square.tile } : null,
    }))
  );
}

export function getSquare(board: BoardSquare[][], position: BoardPosition): BoardSquare | null {
  if (!isValidPosition(position)) {
    return null;
  }
  return board[position.row][position.col];
}

export function getSquareType(row: number, col: number): SquareType {
  return getSquareTypeFromConstants(row, col);
}

export function isValidPosition(position: BoardPosition): boolean {
  return (
    position.row >= 0 &&
    position.row < BOARD_SIZE &&
    position.col >= 0 &&
    position.col < BOARD_SIZE
  );
}

export function isSquareEmpty(board: BoardSquare[][], position: BoardPosition): boolean {
  const square = getSquare(board, position);
  return square !== null && square.tile === null;
}

export function isSquareOccupied(board: BoardSquare[][], position: BoardPosition): boolean {
  const square = getSquare(board, position);
  return square !== null && square.tile !== null;
}

export function placeTile(
  board: BoardSquare[][],
  tile: Tile,
  position: BoardPosition
): BoardSquare[][] {
  if (!isValidPosition(position)) {
    throw new Error(`Invalid position: row=${position.row}, col=${position.col}`);
  }
  
  const newBoard = cloneBoard(board);
  const square = newBoard[position.row][position.col];
  
  if (square.tile !== null && square.tile.isLocked) {
    throw new Error('Cannot place tile on a locked square');
  }
  
  const placedTile: Tile = {
    ...tile,
    isPlaced: true,
    position: { ...position },
  };
  
  newBoard[position.row][position.col] = {
    ...square,
    tile: placedTile,
    isNewlyPlaced: !tile.isLocked,
  };
  
  return newBoard;
}

export function removeTile(
  board: BoardSquare[][],
  position: BoardPosition
): { board: BoardSquare[][]; tile: Tile | null } {
  if (!isValidPosition(position)) {
    return { board, tile: null };
  }
  
  const square = board[position.row][position.col];
  
  if (!square.tile) {
    return { board, tile: null };
  }
  
  if (square.tile.isLocked) {
    throw new Error('Cannot remove a locked tile');
  }
  
  const newBoard = cloneBoard(board);
  const removedTile = { ...square.tile, isPlaced: false, position: undefined };
  
  newBoard[position.row][position.col] = {
    ...newBoard[position.row][position.col],
    tile: null,
    isNewlyPlaced: false,
  };
  
  return { board: newBoard, tile: removedTile };
}

export function lockTiles(board: BoardSquare[][]): BoardSquare[][] {
  const newBoard = cloneBoard(board);
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const square = newBoard[row][col];
      if (square.tile && square.isNewlyPlaced) {
        newBoard[row][col] = {
          ...square,
          tile: { ...square.tile, isLocked: true },
          isNewlyPlaced: false,
        };
      }
    }
  }
  
  return newBoard;
}

export function getNewlyPlacedTiles(board: BoardSquare[][]): { tile: Tile; position: BoardPosition }[] {
  const tiles: { tile: Tile; position: BoardPosition }[] = [];
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const square = board[row][col];
      if (square.tile && square.isNewlyPlaced) {
        tiles.push({
          tile: square.tile,
          position: { row, col },
        });
      }
    }
  }
  
  return tiles;
}

export function clearNewlyPlacedTiles(board: BoardSquare[][]): {
  board: BoardSquare[][];
  tiles: Tile[];
} {
  const newBoard = cloneBoard(board);
  const removedTiles: Tile[] = [];
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const square = newBoard[row][col];
      if (square.tile && square.isNewlyPlaced) {
        removedTiles.push({
          ...square.tile,
          isPlaced: false,
          position: undefined,
        });
        newBoard[row][col] = {
          ...square,
          tile: null,
          isNewlyPlaced: false,
        };
      }
    }
  }
  
  return { board: newBoard, tiles: removedTiles };
}

export function isBoardEmpty(board: BoardSquare[][]): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col].tile !== null) {
        return false;
      }
    }
  }
  return true;
}

export function hasLockedTiles(board: BoardSquare[][]): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const tile = board[row][col].tile;
      if (tile && tile.isLocked) {
        return true;
      }
    }
  }
  return false;
}

export function getAdjacentPositions(position: BoardPosition): BoardPosition[] {
  const { row, col } = position;
  const adjacent: BoardPosition[] = [];
  
  if (row > 0) adjacent.push({ row: row - 1, col });
  if (row < BOARD_SIZE - 1) adjacent.push({ row: row + 1, col });
  if (col > 0) adjacent.push({ row, col: col - 1 });
  if (col < BOARD_SIZE - 1) adjacent.push({ row, col: col + 1 });
  
  return adjacent;
}

export function getAdjacentTiles(
  board: BoardSquare[][],
  position: BoardPosition
): { tile: Tile; position: BoardPosition }[] {
  const adjacentPositions = getAdjacentPositions(position);
  const adjacentTiles: { tile: Tile; position: BoardPosition }[] = [];
  
  for (const pos of adjacentPositions) {
    const square = getSquare(board, pos);
    if (square?.tile) {
      adjacentTiles.push({ tile: square.tile, position: pos });
    }
  }
  
  return adjacentTiles;
}

export function hasAdjacentTile(
  board: BoardSquare[][],
  position: BoardPosition,
  excludeNewlyPlaced: boolean = false
): boolean {
  const adjacent = getAdjacentTiles(board, position);
  
  if (excludeNewlyPlaced) {
    return adjacent.some(({ tile }) => tile.isLocked);
  }
  
  return adjacent.length > 0;
}

export function getTileAt(board: BoardSquare[][], position: BoardPosition): Tile | null {
  const square = getSquare(board, position);
  return square?.tile ?? null;
}

export function isCenterSquare(position: BoardPosition): boolean {
  return position.row === CENTER_POSITION.row && position.col === CENTER_POSITION.col;
}

export function coversCenter(positions: BoardPosition[]): boolean {
  return positions.some(pos => isCenterSquare(pos));
}

export function getDirection(positions: BoardPosition[]): Direction | null {
  if (positions.length <= 1) {
    return 'horizontal';
  }
  
  const sortedPositions = [...positions].sort((a, b) => {
    if (a.row !== b.row) return a.row - b.row;
    return a.col - b.col;
  });
  
  const firstPos = sortedPositions[0];
  const allSameRow = sortedPositions.every(p => p.row === firstPos.row);
  const allSameCol = sortedPositions.every(p => p.col === firstPos.col);
  
  if (allSameRow) return 'horizontal';
  if (allSameCol) return 'vertical';
  
  return null;
}

export function arePositionsContiguous(
  board: BoardSquare[][],
  positions: BoardPosition[],
  direction: Direction
): boolean {
  if (positions.length <= 1) return true;
  
  const sorted = [...positions].sort((a, b) => {
    if (direction === 'horizontal') return a.col - b.col;
    return a.row - b.row;
  });
  
  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i];
    const next = sorted[i + 1];
    
    if (direction === 'horizontal') {
      for (let col = current.col + 1; col < next.col; col++) {
        const square = getSquare(board, { row: current.row, col });
        if (!square?.tile) return false;
      }
    } else {
      for (let row = current.row + 1; row < next.row; row++) {
        const square = getSquare(board, { row, col: current.col });
        if (!square?.tile) return false;
      }
    }
  }
  
  return true;
}

export function getWordTilesInDirection(
  board: BoardSquare[][],
  startPosition: BoardPosition,
  direction: Direction
): { tiles: Tile[]; positions: BoardPosition[] } {
  const tiles: Tile[] = [];
  const positions: BoardPosition[] = [];
  
  let { row, col } = startPosition;
  
  if (direction === 'horizontal') {
    while (col > 0 && getTileAt(board, { row, col: col - 1 })) {
      col--;
    }
    while (col < BOARD_SIZE) {
      const tile = getTileAt(board, { row, col });
      if (!tile) break;
      tiles.push(tile);
      positions.push({ row, col });
      col++;
    }
  } else {
    while (row > 0 && getTileAt(board, { row: row - 1, col })) {
      row--;
    }
    while (row < BOARD_SIZE) {
      const tile = getTileAt(board, { row, col });
      if (!tile) break;
      tiles.push(tile);
      positions.push({ row, col });
      row++;
    }
  }
  
  return { tiles, positions };
}

export function getAllAnchors(board: BoardSquare[][]): BoardPosition[] {
  const anchors: BoardPosition[] = [];
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const position = { row, col };
      const square = getSquare(board, position);
      
      if (square && !square.tile && hasAdjacentTile(board, position, true)) {
        anchors.push(position);
      }
    }
  }
  
  if (isBoardEmpty(board) || (!hasLockedTiles(board))) {
    anchors.push(CENTER_POSITION);
  }
  
  return anchors;
}

export function getCrossChecks(
  board: BoardSquare[][],
  position: BoardPosition,
  direction: Direction
): Set<string> | null {
  const crossDirection = direction === 'horizontal' ? 'vertical' : 'horizontal';
  const { row, col } = position;
  
  let hasCrossTiles = false;
  let checkRow = row;
  let checkCol = col;
  
  if (crossDirection === 'vertical') {
    if ((row > 0 && getTileAt(board, { row: row - 1, col })) ||
        (row < BOARD_SIZE - 1 && getTileAt(board, { row: row + 1, col }))) {
      hasCrossTiles = true;
    }
  } else {
    if ((col > 0 && getTileAt(board, { row, col: col - 1 })) ||
        (col < BOARD_SIZE - 1 && getTileAt(board, { row, col: col + 1 }))) {
      hasCrossTiles = true;
    }
  }
  
  if (!hasCrossTiles) {
    return null;
  }
  
  return new Set('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
}

export function highlightSquares(
  board: BoardSquare[][],
  positions: BoardPosition[],
  highlight: boolean
): BoardSquare[][] {
  const newBoard = cloneBoard(board);
  
  for (const pos of positions) {
    if (isValidPosition(pos)) {
      newBoard[pos.row][pos.col] = {
        ...newBoard[pos.row][pos.col],
        isHighlighted: highlight,
      };
    }
  }
  
  return newBoard;
}

export function setSquareValidity(
  board: BoardSquare[][],
  positions: BoardPosition[],
  valid: boolean
): BoardSquare[][] {
  const newBoard = cloneBoard(board);
  
  for (const pos of positions) {
    if (isValidPosition(pos)) {
      newBoard[pos.row][pos.col] = {
        ...newBoard[pos.row][pos.col],
        isValid: valid,
        isInvalid: !valid,
      };
    }
  }
  
  return newBoard;
}

export function resetSquareStates(board: BoardSquare[][]): BoardSquare[][] {
  const newBoard = cloneBoard(board);
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      newBoard[row][col] = {
        ...newBoard[row][col],
        isHighlighted: false,
        isValid: true,
        isInvalid: false,
      };
    }
  }
  
  return newBoard;
}

export function getEmptySquares(board: BoardSquare[][]): BoardPosition[] {
  const emptySquares: BoardPosition[] = [];
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (!board[row][col].tile) {
        emptySquares.push({ row, col });
      }
    }
  }
  
  return emptySquares;
}

export function getOccupiedSquares(board: BoardSquare[][]): BoardPosition[] {
  const occupied: BoardPosition[] = [];
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col].tile) {
        occupied.push({ row, col });
      }
    }
  }
  
  return occupied;
}

export function countTilesOnBoard(board: BoardSquare[][]): number {
  let count = 0;
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col].tile) {
        count++;
      }
    }
  }
  
  return count;
}

export function getBoardState(board: BoardSquare[][]): string {
  let state = '';
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const tile = board[row][col].tile;
      state += tile ? tile.letter || '_' : '.';
    }
    state += '\n';
  }
  
  return state;
}

export function findConnectedComponents(board: BoardSquare[][]): BoardPosition[][] {
  const visited = new Set<string>();
  const components: BoardPosition[][] = [];
  
  const posKey = (pos: BoardPosition) => `${pos.row},${pos.col}`;
  
  const bfs = (start: BoardPosition): BoardPosition[] => {
    const component: BoardPosition[] = [];
    const queue: BoardPosition[] = [start];
    visited.add(posKey(start));
    
    while (queue.length > 0) {
      const current = queue.shift()!;
      component.push(current);
      
      const adjacent = getAdjacentPositions(current);
      for (const pos of adjacent) {
        if (!visited.has(posKey(pos)) && getTileAt(board, pos)) {
          visited.add(posKey(pos));
          queue.push(pos);
        }
      }
    }
    
    return component;
  };
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const pos = { row, col };
      if (getTileAt(board, pos) && !visited.has(posKey(pos))) {
        components.push(bfs(pos));
      }
    }
  }
  
  return components;
}

export function isValidPlacement(
  board: BoardSquare[][],
  positions: BoardPosition[]
): { valid: boolean; error?: string } {
  if (positions.length === 0) {
    return { valid: false, error: 'No tiles placed' };
  }
  
  for (const pos of positions) {
    if (!isValidPosition(pos)) {
      return { valid: false, error: 'Invalid position' };
    }
  }
  
  const direction = getDirection(positions);
  if (direction === null) {
    return { valid: false, error: 'Tiles must be in a straight line' };
  }
  
  if (!arePositionsContiguous(board, positions, direction)) {
    return { valid: false, error: 'Tiles must be contiguous' };
  }
  
  const isFirstMove = !hasLockedTiles(board);
  if (isFirstMove) {
    if (!coversCenter(positions)) {
      return { valid: false, error: 'First word must cover center' };
    }
  } else {
    const connectsToExisting = positions.some(pos => 
      hasAdjacentTile(board, pos, true)
    );
    if (!connectsToExisting) {
      return { valid: false, error: 'Must connect to existing tiles' };
    }
  }
  
  return { valid: true };
}
