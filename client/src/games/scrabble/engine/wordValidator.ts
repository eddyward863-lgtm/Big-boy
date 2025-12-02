import type {
  BoardSquare,
  BoardPosition,
  Tile,
  PlacedWord,
  Direction,
  MoveResult,
  WordValidationResult,
  DictionaryEntry,
} from '../types';
import {
  BOARD_SIZE,
  CENTER_POSITION,
  COMMON_WORDS,
} from '../constants';
import {
  getSquare,
  getTileAt,
  getDirection,
  getWordTilesInDirection,
  isValidPosition,
  hasLockedTiles,
  coversCenter,
  arePositionsContiguous,
  hasAdjacentTile,
  getNewlyPlacedTiles,
} from './board';
import { findAllFormedWords, calculateMoveScore } from './scoring';

class TrieNode {
  children: Map<string, TrieNode>;
  isEndOfWord: boolean;
  definition?: string;
  partOfSpeech?: string;

  constructor() {
    this.children = new Map();
    this.isEndOfWord = false;
  }
}

class Trie {
  private root: TrieNode;
  private wordCount: number;

  constructor() {
    this.root = new TrieNode();
    this.wordCount = 0;
  }

  insert(word: string, definition?: string, partOfSpeech?: string): void {
    let current = this.root;
    const normalizedWord = word.toUpperCase().trim();

    for (const char of normalizedWord) {
      if (!current.children.has(char)) {
        current.children.set(char, new TrieNode());
      }
      current = current.children.get(char)!;
    }

    if (!current.isEndOfWord) {
      this.wordCount++;
    }
    current.isEndOfWord = true;
    if (definition) current.definition = definition;
    if (partOfSpeech) current.partOfSpeech = partOfSpeech;
  }

  search(word: string): { found: boolean; definition?: string; partOfSpeech?: string } {
    const node = this.findNode(word.toUpperCase().trim());
    if (node && node.isEndOfWord) {
      return {
        found: true,
        definition: node.definition,
        partOfSpeech: node.partOfSpeech,
      };
    }
    return { found: false };
  }

  startsWith(prefix: string): boolean {
    return this.findNode(prefix.toUpperCase().trim()) !== null;
  }

  private findNode(prefix: string): TrieNode | null {
    let current = this.root;
    for (const char of prefix) {
      if (!current.children.has(char)) {
        return null;
      }
      current = current.children.get(char)!;
    }
    return current;
  }

  getAllWordsWithPrefix(prefix: string, maxResults: number = 100): string[] {
    const words: string[] = [];
    const normalizedPrefix = prefix.toUpperCase().trim();
    const node = this.findNode(normalizedPrefix);

    if (!node) return words;

    const collectWords = (currentNode: TrieNode, currentWord: string): void => {
      if (words.length >= maxResults) return;

      if (currentNode.isEndOfWord) {
        words.push(currentWord);
      }

      for (const [char, childNode] of currentNode.children) {
        collectWords(childNode, currentWord + char);
      }
    };

    collectWords(node, normalizedPrefix);
    return words;
  }

  getWordCount(): number {
    return this.wordCount;
  }

  clear(): void {
    this.root = new TrieNode();
    this.wordCount = 0;
  }
}

const TWO_LETTER_WORDS = new Set([
  'AA', 'AB', 'AD', 'AE', 'AG', 'AH', 'AI', 'AL', 'AM', 'AN', 'AR', 'AS', 'AT', 'AW', 'AX', 'AY',
  'BA', 'BE', 'BI', 'BO', 'BY',
  'DA', 'DE', 'DI', 'DO',
  'ED', 'EF', 'EH', 'EL', 'EM', 'EN', 'ER', 'ES', 'ET', 'EW', 'EX',
  'FA', 'FE', 'FY',
  'GI', 'GO', 'GU',
  'HA', 'HE', 'HI', 'HM', 'HO',
  'ID', 'IF', 'IN', 'IS', 'IT',
  'JA', 'JO',
  'KA', 'KI', 'KO',
  'LA', 'LI', 'LO',
  'MA', 'ME', 'MI', 'MM', 'MO', 'MU', 'MY',
  'NA', 'NE', 'NO', 'NU',
  'OD', 'OE', 'OF', 'OH', 'OI', 'OK', 'OM', 'ON', 'OP', 'OR', 'OS', 'OU', 'OW', 'OX', 'OY',
  'PA', 'PE', 'PI', 'PO',
  'QI',
  'RE',
  'SH', 'SI', 'SO', 'ST',
  'TA', 'TE', 'TI', 'TO', 'UG', 'UH', 'UM', 'UN', 'UP', 'UR', 'US', 'UT',
  'WE', 'WO',
  'XI', 'XU',
  'YA', 'YE', 'YO', 'YU',
  'ZA', 'ZO',
]);

const Q_WITHOUT_U_WORDS = new Set([
  'QI', 'QOPH', 'QADI', 'QAID', 'QANAT', 'QAT', 'QAWWALI', 'QAWWALIS',
  'QINTAR', 'QINDAR', 'QINTARS', 'QINDARS', 'QOPH', 'QOPHS',
  'QORMA', 'QORMAS', 'QWERTY', 'QWERTYS',
  'SHEQEL', 'SHEQELS', 'TRANQ', 'TRANQS',
  'FAQIR', 'FAQIRS', 'MBAQANGA', 'MBAQANGAS',
  'QABALAH', 'QABALAHS', 'QABALISM', 'QABALISMS',
  'QABALIST', 'QABALISTS', 'QANAT', 'QANATS',
  'QATS', 'QAWWAL', 'QAWWALS',
  'QIBLA', 'QIBLAS', 'QIGONG', 'QIGONGS',
  'QIVIUT', 'QIVIUTS',
  'SUQS', 'SUQED', 'SUQ',
  'WAQF', 'WAQFS',
]);

const PROFANITY_LIST = new Set([
  'FUCK', 'SHIT', 'DAMN', 'BITCH', 'BASTARD', 'ASS', 'ASSHOLE',
  'CRAP', 'PISS', 'DICK', 'COCK', 'PUSSY', 'CUNT', 'WHORE',
  'SLUT', 'NIGGER', 'NIGGA', 'FAGGOT', 'FAG', 'RETARD',
]);

const HIGH_VALUE_WORD_LIST = new Set([
  'QUIZ', 'QUIZZED', 'QUIZZES', 'QUIZZING',
  'JAZZ', 'JAZZY', 'JAZZED', 'JAZZING',
  'FIZZ', 'FIZZY', 'FIZZED', 'FIZZING', 'FIZZLE',
  'BUZZ', 'BUZZY', 'BUZZED', 'BUZZING', 'BUZZWORD',
  'FUZZ', 'FUZZY', 'FUZZED', 'FUZZING',
  'PIZZAZZ', 'PIZZAZZY',
  'ZEPHYR', 'ZEPHYRS',
  'OXYGEN', 'OXYGENS',
  'JINX', 'JINXED', 'JINXES', 'JINXING',
  'SPHINX', 'SPHINXES',
  'MAXIMIZE', 'MAXIMIZED', 'MAXIMIZES',
  'VEXING', 'VEXED', 'VEX',
  'HEXING', 'HEXED', 'HEX',
  'MIXING', 'MIXED', 'MIX',
  'FIXING', 'FIXED', 'FIX',
  'BOXING', 'BOXED', 'BOX',
  'TAXING', 'TAXED', 'TAX',
  'WAXING', 'WAXED', 'WAX',
  'FOXING', 'FOXED', 'FOX',
  'JINX', 'MINX', 'LYNX', 'ONYX', 'ORYX',
  'JACKAL', 'JACKET', 'JACKPOT',
  'ZODIAC', 'ZIGZAG', 'ZENITH', 'ZEALOT', 'ZAPPING',
]);

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

class DictionaryCache {
  private cache: Map<string, CacheEntry<WordValidationResult>>;
  private definitionCache: Map<string, CacheEntry<string>>;
  private maxSize: number;
  private defaultTTL: number;

  constructor(maxSize: number = 10000, defaultTTL: number = 3600000) {
    this.cache = new Map();
    this.definitionCache = new Map();
    this.maxSize = maxSize;
    this.defaultTTL = defaultTTL;
  }

  setValidation(word: string, result: WordValidationResult, ttl?: number): void {
    this.ensureCapacity();
    const now = Date.now();
    this.cache.set(word.toUpperCase(), {
      data: result,
      timestamp: now,
      expiresAt: now + (ttl ?? this.defaultTTL),
    });
  }

  getValidation(word: string): WordValidationResult | null {
    const entry = this.cache.get(word.toUpperCase());
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(word.toUpperCase());
      return null;
    }
    return entry.data;
  }

  setDefinition(word: string, definition: string, ttl?: number): void {
    this.ensureCapacity();
    const now = Date.now();
    this.definitionCache.set(word.toUpperCase(), {
      data: definition,
      timestamp: now,
      expiresAt: now + (ttl ?? this.defaultTTL),
    });
  }

  getDefinition(word: string): string | null {
    const entry = this.definitionCache.get(word.toUpperCase());
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.definitionCache.delete(word.toUpperCase());
      return null;
    }
    return entry.data;
  }

  private ensureCapacity(): void {
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) this.cache.delete(oldestKey);
    }
    if (this.definitionCache.size >= this.maxSize) {
      const oldestKey = this.definitionCache.keys().next().value;
      if (oldestKey) this.definitionCache.delete(oldestKey);
    }
  }

  clear(): void {
    this.cache.clear();
    this.definitionCache.clear();
  }

  getStats(): { validationCacheSize: number; definitionCacheSize: number } {
    return {
      validationCacheSize: this.cache.size,
      definitionCacheSize: this.definitionCache.size,
    };
  }
}

class DictionaryManager {
  private trie: Trie;
  private cache: DictionaryCache;
  private isInitialized: boolean;
  private initializationPromise: Promise<void> | null;
  private enableProfanityFilter: boolean;
  private apiBaseUrl: string;
  private apiEnabled: boolean;

  constructor() {
    this.trie = new Trie();
    this.cache = new DictionaryCache();
    this.isInitialized = false;
    this.initializationPromise = null;
    this.enableProfanityFilter = true;
    this.apiBaseUrl = 'https://api.dictionaryapi.dev/api/v2/entries/en';
    this.apiEnabled = true;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    if (this.initializationPromise) return this.initializationPromise;

    this.initializationPromise = this.loadDictionaries();
    await this.initializationPromise;
    this.isInitialized = true;
    this.initializationPromise = null;
  }

  private async loadDictionaries(): Promise<void> {
    this.loadTwoLetterWords();
    this.loadQWithoutUWords();
    this.loadCommonWords();
    this.loadHighValueWords();
    await this.loadExtendedWordList();
  }

  private loadTwoLetterWords(): void {
    for (const word of TWO_LETTER_WORDS) {
      this.trie.insert(word, `Valid two-letter Scrabble word`);
    }
  }

  private loadQWithoutUWords(): void {
    for (const word of Q_WITHOUT_U_WORDS) {
      this.trie.insert(word, `Q without U word - valid in Scrabble`);
    }
  }

  private loadCommonWords(): void {
    for (const word of COMMON_WORDS) {
      this.trie.insert(word);
    }
  }

  private loadHighValueWords(): void {
    for (const word of HIGH_VALUE_WORD_LIST) {
      this.trie.insert(word);
    }
  }

  private async loadExtendedWordList(): Promise<void> {
    const extendedWords = this.generateExtendedWordList();
    for (const word of extendedWords) {
      this.trie.insert(word);
    }
  }

  private generateExtendedWordList(): string[] {
    const words: string[] = [];
    
    const baseWords = [
      'ABLE', 'ABOUT', 'ABOVE', 'ACE', 'ACHE', 'ACID', 'ACRE', 'ACT', 'ADD', 'AGE', 'AGO', 'AID',
      'AIM', 'AIR', 'ALE', 'ALL', 'ALLY', 'ALSO', 'ANT', 'ANY', 'APE', 'ARC', 'ARE', 'ARK', 'ARM',
      'ART', 'ASK', 'ATE', 'AWE', 'AXE', 'BAD', 'BAG', 'BAKE', 'BALL', 'BAND', 'BANK', 'BAR',
      'BASE', 'BATH', 'BEAD', 'BEAM', 'BEAN', 'BEAR', 'BEAT', 'BED', 'BEEF', 'BEEN', 'BEER',
      'BELL', 'BELT', 'BEND', 'BENT', 'BEST', 'BET', 'BIKE', 'BILL', 'BIND', 'BIRD', 'BIT', 'BITE',
      'BLACK', 'BLADE', 'BLAME', 'BLANK', 'BLAST', 'BLAZE', 'BLEED', 'BLEND', 'BLESS', 'BLIND',
      'BLOCK', 'BLOOD', 'BLOW', 'BLUE', 'BOARD', 'BOAT', 'BODY', 'BOIL', 'BOLD', 'BOLT', 'BOMB',
      'BOND', 'BONE', 'BOOK', 'BOOM', 'BOOT', 'BORE', 'BORN', 'BOSS', 'BOTH', 'BOWL', 'BOY',
      'BRAIN', 'BRAKE', 'BRANCH', 'BRAND', 'BRASS', 'BRAVE', 'BREAD', 'BREAK', 'BREAST', 'BREATH',
      'BREED', 'BRICK', 'BRIDGE', 'BRIEF', 'BRIGHT', 'BRING', 'BROAD', 'BROKE', 'BRONZE', 'BROOK',
      'BROOM', 'BRUSH', 'BUILD', 'BULK', 'BULL', 'BUNCH', 'BURN', 'BURST', 'BUSH', 'BUSY', 'BUY',
      'CABIN', 'CABLE', 'CAGE', 'CAKE', 'CALL', 'CALM', 'CAME', 'CAMP', 'CAN', 'CAP', 'CAR',
      'CARD', 'CARE', 'CARRY', 'CART', 'CASE', 'CASH', 'CAST', 'CAT', 'CATCH', 'CATTLE', 'CAUSE',
      'CAVE', 'CEASE', 'CELL', 'CENT', 'CHAIN', 'CHAIR', 'CHALK', 'CHANCE', 'CHANGE', 'CHARGE',
      'CHARM', 'CHART', 'CHASE', 'CHEAP', 'CHEAT', 'CHECK', 'CHEEK', 'CHEER', 'CHEESE', 'CHEST',
      'CHIEF', 'CHILD', 'CHIN', 'CHOICE', 'CHOOSE', 'CHURCH', 'CIRCLE', 'CITY', 'CLAIM', 'CLAP',
      'CLASS', 'CLAY', 'CLEAN', 'CLEAR', 'CLERK', 'CLEVER', 'CLIFF', 'CLIMB', 'CLOCK', 'CLOSE',
      'CLOTH', 'CLOUD', 'CLUB', 'CLUE', 'COACH', 'COAL', 'COAST', 'COAT', 'CODE', 'COFFEE', 'COIN',
      'COLD', 'COLLAR', 'COLLECT', 'COLOR', 'COLUMN', 'COMBINE', 'COME', 'COMFORT', 'COMMAND',
      'COMMON', 'COMPANY', 'COMPARE', 'COMPETE', 'COMPLETE', 'CONCERN', 'CONDITION', 'CONDUCT',
      'CONFESS', 'CONFIRM', 'CONNECT', 'CONSIDER', 'CONTAIN', 'CONTENT', 'CONTINUE', 'CONTRACT',
      'CONTROL', 'COOK', 'COOL', 'COPPER', 'COPY', 'CORD', 'CORE', 'CORN', 'CORNER', 'CORRECT',
      'COST', 'COTTON', 'COUCH', 'COULD', 'COUNT', 'COUNTRY', 'COUPLE', 'COURAGE', 'COURSE',
      'COURT', 'COUSIN', 'COVER', 'COW', 'CRACK', 'CRAFT', 'CRASH', 'CRAZY', 'CREAM', 'CREATE',
      'CREDIT', 'CREEK', 'CREW', 'CRIME', 'CRITIC', 'CROP', 'CROSS', 'CROWD', 'CROWN', 'CRUEL',
      'CRUSH', 'CRY', 'CUP', 'CURE', 'CURIOUS', 'CURRENT', 'CURSE', 'CURVE', 'CUSTOM', 'CUT',
      'DAILY', 'DAMAGE', 'DAMP', 'DANCE', 'DANGER', 'DARE', 'DARK', 'DASH', 'DATA', 'DATE',
      'DAUGHTER', 'DAWN', 'DAY', 'DEAD', 'DEAF', 'DEAL', 'DEAR', 'DEATH', 'DEBATE', 'DEBT',
      'DECADE', 'DECIDE', 'DECK', 'DECLARE', 'DECLINE', 'DEEP', 'DEER', 'DEFEAT', 'DEFEND',
      'DEFINE', 'DEGREE', 'DELAY', 'DELIVER', 'DEMAND', 'DENY', 'DEPART', 'DEPEND', 'DEPTH',
      'DESCRIBE', 'DESERT', 'DESIGN', 'DESIRE', 'DESK', 'DESTROY', 'DETAIL', 'DETECT', 'DEVELOP',
      'DEVICE', 'DEVIL', 'DEVOTE', 'DIAMOND', 'DICTIONARY', 'DIE', 'DIFFER', 'DIFFICULT', 'DIG',
      'DINNER', 'DIRECT', 'DIRT', 'DIRTY', 'DISAPPEAR', 'DISCOVER', 'DISCUSS', 'DISEASE', 'DISH',
      'DISMISS', 'DISTANCE', 'DISTANT', 'DISTRICT', 'DISTURB', 'DIVIDE', 'DOCTOR', 'DOCUMENT',
      'DOG', 'DOLLAR', 'DOMESTIC', 'DOOR', 'DOUBLE', 'DOUBT', 'DOWN', 'DOZEN', 'DRAFT', 'DRAG',
      'DRAGON', 'DRAIN', 'DRAMA', 'DRAW', 'DRAWER', 'DREAM', 'DRESS', 'DRINK', 'DRIVE', 'DROP',
      'DROWN', 'DRUG', 'DRUM', 'DRY', 'DUCK', 'DUE', 'DULL', 'DURING', 'DUST', 'DUTY', 'DWELL',
      'EACH', 'EAGER', 'EAR', 'EARLY', 'EARN', 'EARTH', 'EASE', 'EAST', 'EASY', 'EAT', 'ECHO',
      'EDGE', 'EDITOR', 'EDUCATE', 'EFFECT', 'EFFORT', 'EGG', 'EIGHT', 'EITHER', 'ELBOW', 'ELDER',
      'ELECT', 'ELECTRIC', 'ELEMENT', 'ELEPHANT', 'ELEVEN', 'ELSE', 'ELSEWHERE', 'EMERGE', 'EMOTION',
      'EMPEROR', 'EMPIRE', 'EMPLOY', 'EMPTY', 'ENABLE', 'ENCOUNTER', 'ENCOURAGE', 'END', 'ENEMY',
      'ENERGY', 'ENGINE', 'ENGLISH', 'ENJOY', 'ENOUGH', 'ENTER', 'ENTIRE', 'ENTRANCE', 'ENTRY',
      'ENVELOPE', 'ENVIRONMENT', 'EQUAL', 'EQUIP', 'ERROR', 'ESCAPE', 'ESPECIALLY', 'ESSENTIAL',
      'ESTABLISH', 'ESTATE', 'ESTIMATE', 'EUROPE', 'EVALUATE', 'EVEN', 'EVENING', 'EVENT', 'EVER',
      'EVERY', 'EVIDENCE', 'EVIL', 'EXACT', 'EXAMINE', 'EXAMPLE', 'EXCELLENT', 'EXCEPT', 'EXCHANGE',
      'EXCITE', 'EXCUSE', 'EXECUTE', 'EXERCISE', 'EXIST', 'EXIT', 'EXPAND', 'EXPECT', 'EXPENSE',
      'EXPERIENCE', 'EXPERIMENT', 'EXPERT', 'EXPLAIN', 'EXPLODE', 'EXPLORE', 'EXPORT', 'EXPOSE',
      'EXPRESS', 'EXTEND', 'EXTENT', 'EXTRA', 'EXTREME', 'EYE', 'FACE', 'FACILITY', 'FACT',
      'FACTOR', 'FACTORY', 'FADE', 'FAIL', 'FAINT', 'FAIR', 'FAITH', 'FALL', 'FALSE', 'FAME',
      'FAMILIAR', 'FAMILY', 'FAMOUS', 'FAN', 'FANCY', 'FAR', 'FARM', 'FARMER', 'FASHION', 'FAST',
      'FAT', 'FATE', 'FATHER', 'FAULT', 'FAVOR', 'FAVORITE', 'FEAR', 'FEAST', 'FEATHER', 'FEATURE',
      'FEDERAL', 'FEE', 'FEED', 'FEEL', 'FELLOW', 'FEMALE', 'FENCE', 'FESTIVAL', 'FETCH', 'FEVER',
      'FEW', 'FICTION', 'FIELD', 'FIERCE', 'FIFTEEN', 'FIFTH', 'FIFTY', 'FIG', 'FIGHT', 'FIGURE',
      'FILE', 'FILL', 'FILM', 'FILTER', 'FINAL', 'FINALLY', 'FINANCE', 'FIND', 'FINE', 'FINGER',
      'FINISH', 'FIRE', 'FIRM', 'FIRST', 'FISH', 'FIT', 'FIVE', 'FLAG', 'FLAME', 'FLASH', 'FLAT',
      'FLAVOR', 'FLEE', 'FLESH', 'FLIGHT', 'FLOAT', 'FLOCK', 'FLOOD', 'FLOOR', 'FLOUR', 'FLOW',
      'FLOWER', 'FLY', 'FOAM', 'FOG', 'FOLD', 'FOLK', 'FOLLOW', 'FOOD', 'FOOL', 'FOOT', 'FOR',
      'FORCE', 'FOREIGN', 'FOREST', 'FOREVER', 'FORGET', 'FORGIVE', 'FORK', 'FORM', 'FORMAL',
      'FORMER', 'FORMULA', 'FORT', 'FORTUNE', 'FORTY', 'FORWARD', 'FOUND', 'FOUNDATION', 'FOUNTAIN',
      'FOUR', 'FOURTH', 'FRAME', 'FRANCE', 'FRANK', 'FREE', 'FREEDOM', 'FREEZE', 'FRENCH', 'FREQUENT',
      'FRESH', 'FRIDAY', 'FRIEND', 'FRIENDLY', 'FRIENDSHIP', 'FRIGHT', 'FROM', 'FRONT', 'FRUIT',
      'FUEL', 'FULL', 'FUN', 'FUNCTION', 'FUND', 'FUNDAMENTAL', 'FUNERAL', 'FUNNY', 'FUR', 'FURNITURE',
      'FURTHER', 'FUTURE', 'GAIN', 'GALLERY', 'GAME', 'GAP', 'GARAGE', 'GARDEN', 'GAS', 'GATE',
      'GATHER', 'GAVE', 'GAY', 'GAZE', 'GEAR', 'GENERAL', 'GENERATION', 'GENEROUS', 'GENTLE',
      'GENTLEMAN', 'GENUINE', 'GERMAN', 'GET', 'GHOST', 'GIANT', 'GIFT', 'GIRL', 'GIVE', 'GLAD',
      'GLANCE', 'GLASS', 'GLOBE', 'GLORY', 'GLOVE', 'GLOW', 'GOAL', 'GOAT', 'GOD', 'GOLD', 'GOLDEN',
      'GOLF', 'GONE', 'GOOD', 'GOODS', 'GOOSE', 'GOVERN', 'GOVERNMENT', 'GOVERNOR', 'GRACE', 'GRADE',
      'GRADUAL', 'GRAIN', 'GRAND', 'GRANDFATHER', 'GRANDMOTHER', 'GRANT', 'GRAPE', 'GRASP', 'GRASS',
      'GRATEFUL', 'GRAVE', 'GRAY', 'GREAT', 'GREEN', 'GREET', 'GREW', 'GRIEF', 'GRIN', 'GRIND', 'GRIP',
      'GROCERY', 'GROSS', 'GROUND', 'GROUP', 'GROVE', 'GROW', 'GROWTH', 'GUARD', 'GUESS', 'GUEST',
      'GUIDE', 'GUILTY', 'GUN', 'HABIT', 'HAIR', 'HALF', 'HALL', 'HALT', 'HAM', 'HAMMER', 'HAND',
      'HANDLE', 'HANDSOME', 'HANG', 'HAPPEN', 'HAPPY', 'HARBOR', 'HARD', 'HARDLY', 'HARM', 'HARSH',
      'HARVEST', 'HASTE', 'HASTY', 'HAT', 'HATE', 'HATRED', 'HAUL', 'HAVE', 'HAY', 'HEAD', 'HEAL',
      'HEALTH', 'HEALTHY', 'HEAP', 'HEAR', 'HEARD', 'HEART', 'HEAT', 'HEAVEN', 'HEAVY', 'HEDGE',
      'HEEL', 'HEIGHT', 'HEIR', 'HELD', 'HELL', 'HELLO', 'HELP', 'HELPFUL', 'HEN', 'HENCE', 'HER',
      'HERB', 'HERD', 'HERE', 'HERO', 'HEROIC', 'HERSELF', 'HESITATE', 'HIDE', 'HIGH', 'HIGHWAY',
      'HILL', 'HIMSELF', 'HINT', 'HIP', 'HIRE', 'HISTORICAL', 'HISTORY', 'HIT', 'HOBBY', 'HOLD',
      'HOLE', 'HOLIDAY', 'HOLLOW', 'HOLY', 'HOME', 'HONEST', 'HONEY', 'HONOR', 'HOOK', 'HOPE',
      'HOPEFUL', 'HORIZON', 'HORN', 'HORSE', 'HOSPITAL', 'HOST', 'HOT', 'HOTEL', 'HOUR', 'HOUSE',
      'HOUSEHOLD', 'HOW', 'HOWEVER', 'HUG', 'HUGE', 'HUMAN', 'HUMBLE', 'HUMOR', 'HUNDRED', 'HUNGER',
      'HUNGRY', 'HUNT', 'HUNTER', 'HURRY', 'HURT', 'HUSBAND', 'HUT', 'ICE', 'IDEA', 'IDEAL',
      'IDENTIFY', 'IDLE', 'IGNORANT', 'ILL', 'ILLNESS', 'IMAGE', 'IMAGINATION', 'IMAGINE', 'IMMEDIATE',
      'IMMENSE', 'IMPORT', 'IMPORTANCE', 'IMPORTANT', 'IMPOSE', 'IMPOSSIBLE', 'IMPRESS', 'IMPRESSION',
      'IMPROVE', 'IMPROVEMENT', 'INCH', 'INCIDENT', 'INCLUDE', 'INCOME', 'INCREASE', 'INDEED',
      'INDEPENDENT', 'INDEX', 'INDIA', 'INDIAN', 'INDICATE', 'INDIVIDUAL', 'INDOOR', 'INDUSTRIAL',
      'INDUSTRY', 'INEVITABLE', 'INFANT', 'INFLUENCE', 'INFORM', 'INFORMATION', 'INITIAL', 'INJURE',
      'INJURY', 'INK', 'INN', 'INNER', 'INNOCENT', 'INQUIRY', 'INSECT', 'INSIDE', 'INSIST', 'INSPECT',
      'INSTANCE', 'INSTANT', 'INSTEAD', 'INSTITUTE', 'INSTITUTION', 'INSTRUCTION', 'INSTRUMENT',
      'INSURANCE', 'INTELLECTUAL', 'INTELLIGENCE', 'INTELLIGENT', 'INTEND', 'INTENSE', 'INTENTION',
      'INTEREST', 'INTERESTING', 'INTERIOR', 'INTERNAL', 'INTERNATIONAL', 'INTERPRET', 'INTERRUPT',
      'INTERVAL', 'INTERVIEW', 'INTO', 'INTRODUCE', 'INTRODUCTION', 'INVENT', 'INVENTION', 'INVEST',
      'INVESTIGATE', 'INVESTMENT', 'INVITATION', 'INVITE', 'INVOLVE', 'IRON', 'ISLAND', 'ISSUE',
      'ITEM', 'JACKET', 'JAIL', 'JAM', 'JANUARY', 'JAPAN', 'JAPANESE', 'JAR', 'JAW', 'JEALOUS',
      'JELLY', 'JEWEL', 'JOB', 'JOIN', 'JOINT', 'JOKE', 'JOURNAL', 'JOURNEY', 'JOY', 'JUDGE',
      'JUDGMENT', 'JUICE', 'JULY', 'JUMP', 'JUNE', 'JUNGLE', 'JUNIOR', 'JURY', 'JUST', 'JUSTICE',
      'KEEN', 'KEEP', 'KEPT', 'KETTLE', 'KEY', 'KICK', 'KID', 'KILL', 'KIND', 'KINDNESS', 'KING',
      'KINGDOM', 'KISS', 'KITCHEN', 'KNEE', 'KNEEL', 'KNEW', 'KNIFE', 'KNOCK', 'KNOT', 'KNOW',
      'KNOWLEDGE', 'KNOWN', 'LABEL', 'LABOR', 'LABORATORY', 'LACK', 'LAD', 'LADDER', 'LADY', 'LAID',
      'LAKE', 'LAMB', 'LAME', 'LAMP', 'LAND', 'LANDLORD', 'LANDSCAPE', 'LANE', 'LANGUAGE', 'LAP',
      'LARGE', 'LARGELY', 'LAST', 'LATE', 'LATELY', 'LATER', 'LATTER', 'LAUGH', 'LAUGHTER', 'LAUNCH',
      'LAW', 'LAWN', 'LAWYER', 'LAY', 'LAYER', 'LAZY', 'LEAD', 'LEADER', 'LEADERSHIP', 'LEAF',
      'LEAGUE', 'LEAN', 'LEAP', 'LEARN', 'LEARNED', 'LEARNING', 'LEAST', 'LEATHER', 'LEAVE', 'LECTURE',
      'LED', 'LEFT', 'LEG', 'LEGAL', 'LEISURE', 'LEMON', 'LEND', 'LENGTH', 'LESS', 'LESSON', 'LET',
      'LETTER', 'LEVEL', 'LIAR', 'LIBERAL', 'LIBERTY', 'LIBRARY', 'LID', 'LIE', 'LIFE', 'LIFT',
      'LIGHT', 'LIGHTNING', 'LIKE', 'LIKELY', 'LIMB', 'LIME', 'LIMIT', 'LINE', 'LINEN', 'LINK',
      'LIP', 'LIQUID', 'LIST', 'LISTEN', 'LITERARY', 'LITERATURE', 'LITTLE', 'LIVE', 'LIVELY',
      'LIVER', 'LIVING', 'LOAD', 'LOAF', 'LOAN', 'LOCAL', 'LOCATE', 'LOCATION', 'LOCK', 'LODGE',
      'LOG', 'LOGIC', 'LONELY', 'LONG', 'LOOK', 'LOOSE', 'LORD', 'LORRY', 'LOSE', 'LOSS', 'LOST',
      'LOT', 'LOUD', 'LOVE', 'LOVELY', 'LOVER', 'LOW', 'LOWER', 'LOYAL', 'LUCK', 'LUCKY', 'LUGGAGE',
      'LUMBER', 'LUNCH', 'LUNG', 'MACHINE', 'MACHINERY', 'MAD', 'MAGAZINE', 'MAGIC', 'MAIL', 'MAIN',
      'MAINLY', 'MAINTAIN', 'MAJOR', 'MAJORITY', 'MAKE', 'MAKER', 'MALE', 'MAN', 'MANAGE', 'MANAGEMENT',
      'MANAGER', 'MANKIND', 'MANNER', 'MANUFACTURE', 'MANUFACTURER', 'MANY', 'MAP', 'MARBLE', 'MARCH',
      'MARGIN', 'MARK', 'MARKET', 'MARRIAGE', 'MARRIED', 'MARRY', 'MASK', 'MASS', 'MASTER', 'MATCH',
      'MATE', 'MATERIAL', 'MATHEMATICS', 'MATTER', 'MATURE', 'MAXIMUM', 'MAY', 'MAYOR', 'MEAL', 'MEAN',
      'MEANING', 'MEANS', 'MEANWHILE', 'MEASURE', 'MEAT', 'MECHANIC', 'MECHANICAL', 'MECHANISM',
      'MEDAL', 'MEDICAL', 'MEDICINE', 'MEDIUM', 'MEET', 'MEETING', 'MELT', 'MEMBER', 'MEMBERSHIP',
      'MEMORY', 'MENTAL', 'MENTION', 'MERCHANT', 'MERCY', 'MERE', 'MERELY', 'MERIT', 'MERRY', 'MESSAGE',
      'METAL', 'METHOD', 'MIDDLE', 'MIDNIGHT', 'MIGHT', 'MIGHTY', 'MILD', 'MILE', 'MILITARY', 'MILK',
      'MILL', 'MILLION', 'MIND', 'MINE', 'MINERAL', 'MINISTER', 'MINISTRY', 'MINOR', 'MINORITY',
      'MINUTE', 'MIRROR', 'MISERABLE', 'MISERY', 'MISS', 'MISSION', 'MISTAKE', 'MISTRESS', 'MIXED',
      'MIXTURE', 'MODEL', 'MODERATE', 'MODERN', 'MODEST', 'MODIFY', 'MOMENT', 'MONEY', 'MONKEY',
      'MONTH', 'MONTHLY', 'MOOD', 'MOON', 'MORAL', 'MORE', 'MOREOVER', 'MORNING', 'MOST', 'MOSTLY',
      'MOTHER', 'MOTION', 'MOTOR', 'MOUNT', 'MOUNTAIN', 'MOUSE', 'MOUTH', 'MOVE', 'MOVEMENT', 'MOVIE',
      'MUCH', 'MUD', 'MULTIPLY', 'MURDER', 'MUSCLE', 'MUSEUM', 'MUSIC', 'MUSICAL', 'MUSICIAN', 'MUST',
      'MUTUAL', 'MYSTERY', 'NAIL', 'NAKED', 'NAME', 'NARRATIVE', 'NARROW', 'NATION', 'NATIONAL',
      'NATIVE', 'NATURAL', 'NATURALLY', 'NATURE', 'NAVAL', 'NAVY', 'NEAR', 'NEARBY', 'NEARLY', 'NEAT',
      'NECESSARY', 'NECESSITY', 'NECK', 'NEED', 'NEEDLE', 'NEGATIVE', 'NEGLECT', 'NEGOTIATE', 'NEGRO',
      'NEIGHBOR', 'NEIGHBORHOOD', 'NEITHER', 'NERVE', 'NERVOUS', 'NEST', 'NET', 'NETWORK', 'NEUTRAL',
      'NEVER', 'NEW', 'NEWS', 'NEWSPAPER', 'NEXT', 'NICE', 'NIGHT', 'NINE', 'NINETEEN', 'NINETY',
      'NOBLE', 'NOBODY', 'NOD', 'NOISE', 'NONE', 'NOR', 'NORMAL', 'NORMALLY', 'NORTH', 'NORTHERN',
      'NOSE', 'NOTE', 'NOTHING', 'NOTICE', 'NOTION', 'NOVEL', 'NOVEMBER', 'NOW', 'NOWHERE', 'NUCLEAR',
      'NUMBER', 'NUMEROUS', 'NURSE', 'NUT', 'OBEY', 'OBJECT', 'OBJECTIVE', 'OBSERVATION', 'OBSERVE',
      'OBTAIN', 'OBVIOUS', 'OBVIOUSLY', 'OCCASION', 'OCCASIONAL', 'OCCUPATION', 'OCCUPY', 'OCCUR',
      'OCEAN', 'OCTOBER', 'ODD', 'ODDS', 'OFF', 'OFFEND', 'OFFENSE', 'OFFENSIVE', 'OFFER', 'OFFICE',
      'OFFICER', 'OFFICIAL', 'OFTEN', 'OIL', 'OLD', 'OLYMPIC', 'ONCE', 'ONE', 'ONION', 'ONLY', 'ONTO',
      'OPEN', 'OPENING', 'OPERA', 'OPERATE', 'OPERATION', 'OPERATOR', 'OPINION', 'OPPONENT', 'OPPORTUNITY',
      'OPPOSE', 'OPPOSITE', 'OPPOSITION', 'OPTION', 'ORANGE', 'ORDER', 'ORDINARY', 'ORGAN', 'ORGANIZATION',
      'ORGANIZE', 'ORIGIN', 'ORIGINAL', 'OTHER', 'OTHERWISE', 'OUGHT', 'OUNCE', 'OUR', 'OURSELVES', 'OUT',
      'OUTCOME', 'OUTER', 'OUTLINE', 'OUTPUT', 'OUTSIDE', 'OUTSTANDING', 'OVEN', 'OVER', 'OVERALL',
      'OVERCOME', 'OVERLOOK', 'OVERNIGHT', 'OWE', 'OWN', 'OWNER', 'OWNERSHIP', 'PACE', 'PACK', 'PACKAGE',
      'PAGE', 'PAID', 'PAIN', 'PAINFUL', 'PAINT', 'PAINTER', 'PAINTING', 'PAIR', 'PALACE', 'PALE', 'PALM',
      'PAN', 'PANEL', 'PANIC', 'PAPER', 'PARADE', 'PARALLEL', 'PARENT', 'PARIS', 'PARK', 'PARLIAMENT',
      'PART', 'PARTIAL', 'PARTICIPATE', 'PARTICULAR', 'PARTICULARLY', 'PARTLY', 'PARTNER', 'PARTY', 'PASS',
      'PASSAGE', 'PASSENGER', 'PASSION', 'PAST', 'PATCH', 'PATH', 'PATIENCE', 'PATIENT', 'PATTERN', 'PAUSE',
      'PAY', 'PAYMENT', 'PEACE', 'PEACEFUL', 'PEAK', 'PEN', 'PENALTY', 'PENCIL', 'PENNY', 'PENSION',
      'PEOPLE', 'PEPPER', 'PERCEIVE', 'PERCENT', 'PERCENTAGE', 'PERCEPTION', 'PERFECT', 'PERFECTLY',
      'PERFORM', 'PERFORMANCE', 'PERHAPS', 'PERIOD', 'PERMANENT', 'PERMISSION', 'PERMIT', 'PERSON',
      'PERSONAL', 'PERSONALITY', 'PERSONNEL', 'PERSPECTIVE', 'PERSUADE', 'PHASE', 'PHENOMENON',
      'PHILOSOPHER', 'PHILOSOPHY', 'PHONE', 'PHOTO', 'PHOTOGRAPH', 'PHRASE', 'PHYSICAL', 'PIANO', 'PICK',
      'PICTURE', 'PIE', 'PIECE', 'PIG', 'PILE', 'PILOT', 'PIN', 'PINK', 'PIPE', 'PIT', 'PITCH', 'PITY',
      'PLACE', 'PLAIN', 'PLAN', 'PLANE', 'PLANET', 'PLANT', 'PLASTIC', 'PLATE', 'PLATFORM', 'PLAY',
      'PLAYER', 'PLEASANT', 'PLEASE', 'PLEASURE', 'PLEDGE', 'PLENTY', 'PLOT', 'PLUNGE', 'PLUS', 'POCKET',
      'POEM', 'POET', 'POETRY', 'POINT', 'POISON', 'POLE', 'POLICE', 'POLICEMAN', 'POLICY', 'POLISH',
      'POLITE', 'POLITICAL', 'POLITICIAN', 'POLITICS', 'POLL', 'POLLUTION', 'POND', 'POOL', 'POOR', 'POP',
      'POPULAR', 'POPULARITY', 'POPULATION', 'PORT', 'PORTION', 'PORTRAIT', 'POSE', 'POSITION', 'POSITIVE',
      'POSSESS', 'POSSESSION', 'POSSIBILITY', 'POSSIBLE', 'POSSIBLY', 'POST', 'POSTPONE', 'POT', 'POTATO',
      'POTENTIAL', 'POUND', 'POUR', 'POVERTY', 'POWDER', 'POWER', 'POWERFUL', 'PRACTICAL', 'PRACTICE',
      'PRAISE', 'PRAY', 'PRAYER', 'PRECIOUS', 'PRECISE', 'PRECISELY', 'PREDICT', 'PREFER', 'PREFERENCE',
      'PREGNANT', 'PREJUDICE', 'PRELIMINARY', 'PREMISE', 'PREMIUM', 'PREPARATION', 'PREPARE', 'PRESENCE',
      'PRESENT', 'PRESERVE', 'PRESIDENT', 'PRESS', 'PRESSURE', 'PRETEND', 'PRETTY', 'PREVAIL', 'PREVENT',
      'PREVIOUS', 'PREVIOUSLY', 'PRICE', 'PRIDE', 'PRIEST', 'PRIMARY', 'PRIME', 'PRIMITIVE', 'PRINCE',
      'PRINCESS', 'PRINCIPAL', 'PRINCIPLE', 'PRINT', 'PRIOR', 'PRIORITY', 'PRISON', 'PRISONER', 'PRIVACY',
      'PRIVATE', 'PRIZE', 'PROBABLY', 'PROBLEM', 'PROCEDURE', 'PROCEED', 'PROCESS', 'PRODUCE', 'PRODUCER',
      'PRODUCT', 'PRODUCTION', 'PROFESSION', 'PROFESSIONAL', 'PROFESSOR', 'PROFIT', 'PROGRAM', 'PROGRESS',
      'PROJECT', 'PROMISE', 'PROMOTE', 'PROMPT', 'PROOF', 'PROPER', 'PROPERLY', 'PROPERTY', 'PROPORTION',
      'PROPOSAL', 'PROPOSE', 'PROSE', 'PROSPECT', 'PROTECT', 'PROTECTION', 'PROTEIN', 'PROTEST', 'PROUD',
      'PROVE', 'PROVIDE', 'PROVINCE', 'PROVISION', 'PSYCHOLOGICAL', 'PSYCHOLOGY', 'PUBLIC', 'PUBLICATION',
      'PUBLISH', 'PUBLISHER', 'PULL', 'PUMP', 'PUNCH', 'PUNISH', 'PUNISHMENT', 'PUPIL', 'PURCHASE', 'PURE',
      'PURPLE', 'PURPOSE', 'PURSUE', 'PURSUIT', 'PUSH', 'PUT', 'QUALIFY', 'QUALITY', 'QUANTITY', 'QUARTER',
      'QUEEN', 'QUESTION', 'QUICK', 'QUICKLY', 'QUIET', 'QUIETLY', 'QUIT', 'QUITE', 'QUOTE', 'RACE',
      'RACIAL', 'RADICAL', 'RADIO', 'RAGE', 'RAID', 'RAIL', 'RAILROAD', 'RAILWAY', 'RAIN', 'RAISE', 'RANGE',
      'RANK', 'RAPID', 'RAPIDLY', 'RARE', 'RARELY', 'RATE', 'RATHER', 'RAW', 'RAY', 'REACH', 'REACT',
      'REACTION', 'READ', 'READER', 'READILY', 'READING', 'READY', 'REAL', 'REALISTIC', 'REALITY', 'REALIZE',
      'REALLY', 'REALM', 'REAR', 'REASON', 'REASONABLE', 'REBEL', 'RECALL', 'RECEIVE', 'RECENT', 'RECENTLY',
      'RECOGNITION', 'RECOGNIZE', 'RECOMMEND', 'RECOMMENDATION', 'RECORD', 'RECOVER', 'RECOVERY', 'RED',
      'REDUCE', 'REDUCTION', 'REFER', 'REFERENCE', 'REFLECT', 'REFLECTION', 'REFORM', 'REFRIGERATOR',
      'REFUSE', 'REGARD', 'REGARDING', 'REGIME', 'REGION', 'REGIONAL', 'REGISTER', 'REGULAR', 'REGULARLY',
      'REGULATE', 'REGULATION', 'REINFORCE', 'REJECT', 'RELATE', 'RELATED', 'RELATION', 'RELATIONSHIP',
      'RELATIVE', 'RELATIVELY', 'RELAX', 'RELEASE', 'RELEVANT', 'RELIEF', 'RELIEVE', 'RELIGION', 'RELIGIOUS',
      'RELY', 'REMAIN', 'REMAINING', 'REMARK', 'REMARKABLE', 'REMEMBER', 'REMIND', 'REMOTE', 'REMOVE',
      'RENT', 'REPAIR', 'REPEAT', 'REPLACE', 'REPLY', 'REPORT', 'REPORTER', 'REPRESENT', 'REPRESENTATIVE',
      'REPUBLIC', 'REPUTATION', 'REQUEST', 'REQUIRE', 'REQUIREMENT', 'RESCUE', 'RESEARCH', 'RESEARCHER',
      'RESERVE', 'RESIDENCE', 'RESIDENT', 'RESIST', 'RESISTANCE', 'RESOLUTION', 'RESOLVE', 'RESORT',
      'RESOURCE', 'RESPECT', 'RESPOND', 'RESPONSE', 'RESPONSIBILITY', 'RESPONSIBLE', 'REST', 'RESTAURANT',
      'RESTORE', 'RESTRICTION', 'RESULT', 'RETAIN', 'RETIRE', 'RETIREMENT', 'RETREAT', 'RETURN', 'REVEAL',
      'REVENUE', 'REVERSE', 'REVIEW', 'REVOLUTION', 'REWARD', 'RHYTHM', 'RICE', 'RICH', 'RIDE', 'RIDICULOUS',
      'RIFLE', 'RIGHT', 'RING', 'RIOT', 'RISE', 'RISK', 'RITUAL', 'RIVAL', 'RIVER', 'ROAD', 'ROAR', 'ROB',
      'ROCK', 'ROCKET', 'ROLE', 'ROLL', 'ROMAN', 'ROMANTIC', 'ROOF', 'ROOM', 'ROOT', 'ROPE', 'ROSE', 'ROUGH',
      'ROUND', 'ROUTE', 'ROUTINE', 'ROW', 'ROYAL', 'RUB', 'RUBBER', 'RUDE', 'RUIN', 'RULE', 'RULER', 'RUMOR',
      'RUN', 'RUNNER', 'RUNNING', 'RURAL', 'RUSH', 'SACRED', 'SAD', 'SAFE', 'SAFETY', 'SAIL', 'SAILOR',
      'SAINT', 'SAKE', 'SALAD', 'SALARY', 'SALE', 'SALT', 'SAME', 'SAMPLE', 'SAND', 'SANDWICH', 'SATELLITE',
      'SATISFACTION', 'SATISFY', 'SATURDAY', 'SAUCE', 'SAVE', 'SAVING', 'SAY', 'SCALE', 'SCANDAL', 'SCARE',
      'SCENE', 'SCHEDULE', 'SCHEME', 'SCHOLAR', 'SCHOLARSHIP', 'SCHOOL', 'SCIENCE', 'SCIENTIFIC', 'SCIENTIST',
      'SCOPE', 'SCORE', 'SCRATCH', 'SCREAM', 'SCREEN', 'SCRIPT', 'SEA', 'SEAL', 'SEARCH', 'SEASON', 'SEAT',
      'SECOND', 'SECONDARY', 'SECRET', 'SECRETARY', 'SECTION', 'SECTOR', 'SECURE', 'SECURITY', 'SEE', 'SEED',
      'SEEK', 'SEEM', 'SEGMENT', 'SEIZE', 'SELECT', 'SELECTION', 'SELF', 'SELL', 'SENATE', 'SENATOR', 'SEND',
      'SENIOR', 'SENSE', 'SENSITIVE', 'SENTENCE', 'SEPARATE', 'SEPTEMBER', 'SEQUENCE', 'SERIES', 'SERIOUS',
      'SERIOUSLY', 'SERVANT', 'SERVE', 'SERVICE', 'SESSION', 'SET', 'SETTING', 'SETTLE', 'SETTLEMENT',
      'SEVEN', 'SEVENTEEN', 'SEVENTH', 'SEVENTY', 'SEVERAL', 'SEVERE', 'SEW', 'SHADE', 'SHADOW', 'SHAKE',
      'SHALL', 'SHALLOW', 'SHAME', 'SHAPE', 'SHARE', 'SHARP', 'SHATTER', 'SHED', 'SHEEP', 'SHEER', 'SHEET',
      'SHELF', 'SHELL', 'SHELTER', 'SHIFT', 'SHINE', 'SHINY', 'SHIP', 'SHIRT', 'SHOCK', 'SHOE', 'SHOOT',
      'SHOP', 'SHORE', 'SHORT', 'SHORTLY', 'SHOT', 'SHOULD', 'SHOULDER', 'SHOUT', 'SHOW', 'SHOWER', 'SHUT',
      'SICK', 'SIDE', 'SIGH', 'SIGHT', 'SIGN', 'SIGNAL', 'SIGNATURE', 'SIGNIFICANCE', 'SIGNIFICANT',
      'SILENCE', 'SILENT', 'SILK', 'SILLY', 'SILVER', 'SIMILAR', 'SIMILARLY', 'SIMPLE', 'SIMPLY', 'SIN',
      'SINCE', 'SING', 'SINGER', 'SINGLE', 'SINK', 'SISTER', 'SIT', 'SITE', 'SITUATION', 'SIX', 'SIXTEEN',
      'SIXTH', 'SIXTY', 'SIZE', 'SKILL', 'SKIN', 'SKY', 'SLAVE', 'SLEEP', 'SLICE', 'SLIDE', 'SLIGHT',
      'SLIGHTLY', 'SLIP', 'SLOPE', 'SLOW', 'SLOWLY', 'SMALL', 'SMART', 'SMELL', 'SMILE', 'SMOKE', 'SMOOTH',
      'SNAP', 'SNOW', 'SOCIAL', 'SOCIETY', 'SOFT', 'SOFTWARE', 'SOIL', 'SOLAR', 'SOLDIER', 'SOLE', 'SOLID',
      'SOLUTION', 'SOLVE', 'SOME', 'SOMEBODY', 'SOMEHOW', 'SOMEONE', 'SOMETHING', 'SOMETIMES', 'SOMEWHAT',
      'SOMEWHERE', 'SON', 'SONG', 'SOON', 'SOPHISTICATED', 'SORRY', 'SORT', 'SOUL', 'SOUND', 'SOUP', 'SOURCE',
      'SOUTH', 'SOUTHERN', 'SPACE', 'SPANISH', 'SPARE', 'SPARK', 'SPEAK', 'SPEAKER', 'SPECIAL', 'SPECIALIST',
      'SPECIES', 'SPECIFIC', 'SPECIFICALLY', 'SPECIFY', 'SPECTACULAR', 'SPECTRUM', 'SPEECH', 'SPEED', 'SPELL',
      'SPEND', 'SPENDING', 'SPHERE', 'SPILL', 'SPIN', 'SPIRIT', 'SPIRITUAL', 'SPITE', 'SPLIT', 'SPOKESMAN',
      'SPONSOR', 'SPORT', 'SPOT', 'SPREAD', 'SPRING', 'SPY', 'SQUARE', 'SQUEEZE', 'STABILITY', 'STABLE',
      'STAFF', 'STAGE', 'STAIR', 'STAKE', 'STAMP', 'STAND', 'STANDARD', 'STANDING', 'STAR', 'STARE', 'START',
      'STATE', 'STATEMENT', 'STATION', 'STATISTICS', 'STATUS', 'STAY', 'STEADY', 'STEAL', 'STEAM', 'STEEL',
      'STEEP', 'STEER', 'STEM', 'STEP', 'STICK', 'STIFF', 'STILL', 'STIMULATE', 'STIR', 'STOCK', 'STOMACH',
      'STONE', 'STOP', 'STORAGE', 'STORE', 'STORM', 'STORY', 'STRAIGHT', 'STRAIN', 'STRANGE', 'STRANGER',
      'STRATEGIC', 'STRATEGY', 'STREAM', 'STREET', 'STRENGTH', 'STRENGTHEN', 'STRESS', 'STRETCH', 'STRICT',
      'STRICTLY', 'STRIKE', 'STRING', 'STRIP', 'STROKE', 'STRONG', 'STRONGLY', 'STRUCTURE', 'STRUGGLE',
      'STUDENT', 'STUDIO', 'STUDY', 'STUFF', 'STUPID', 'STYLE', 'SUBJECT', 'SUBMIT', 'SUBSEQUENT',
      'SUBSTANCE', 'SUBSTANTIAL', 'SUBTLE', 'SUCCEED', 'SUCCESS', 'SUCCESSFUL', 'SUCCESSFULLY', 'SUCH',
      'SUDDEN', 'SUDDENLY', 'SUFFER', 'SUFFICIENT', 'SUGAR', 'SUGGEST', 'SUGGESTION', 'SUICIDE', 'SUIT',
      'SUMMER', 'SUMMIT', 'SUN', 'SUNDAY', 'SUPER', 'SUPERB', 'SUPERIOR', 'SUPPLY', 'SUPPORT', 'SUPPORTER',
      'SUPPOSE', 'SUPPOSED', 'SUPREME', 'SURE', 'SURELY', 'SURFACE', 'SURGERY', 'SURPRISE', 'SURPRISED',
      'SURPRISING', 'SURPRISINGLY', 'SURROUND', 'SURVEY', 'SURVIVAL', 'SURVIVE', 'SUSPECT', 'SUSPEND',
      'SUSTAIN', 'SWALLOW', 'SWEAR', 'SWEAT', 'SWEEP', 'SWEET', 'SWELL', 'SWIM', 'SWIMMING', 'SWING',
      'SWITCH', 'SYMBOL', 'SYMPATHY', 'SYMPTOM', 'SYSTEM', 'TABLE', 'TACKLE', 'TAIL', 'TAKE', 'TALE',
      'TALENT', 'TALK', 'TALL', 'TANK', 'TAP', 'TAPE', 'TARGET', 'TASK', 'TASTE', 'TAX', 'TEA', 'TEACH',
      'TEACHER', 'TEACHING', 'TEAM', 'TEAR', 'TECHNICAL', 'TECHNIQUE', 'TECHNOLOGY', 'TEENAGER', 'TELEPHONE',
      'TELEVISION', 'TELL', 'TEMPERATURE', 'TEMPLE', 'TEMPORARY', 'TEN', 'TEND', 'TENDENCY', 'TENDER',
      'TENNIS', 'TENSION', 'TENT', 'TERM', 'TERMS', 'TERRIBLE', 'TERRITORY', 'TERROR', 'TERRORIST', 'TEST',
      'TESTIFY', 'TESTIMONY', 'TESTING', 'TEXT', 'THAN', 'THANK', 'THANKS', 'THAT', 'THEATER', 'THEME',
      'THEMSELVES', 'THEN', 'THEORY', 'THERAPY', 'THERE', 'THEREFORE', 'THESE', 'THICK', 'THIEF', 'THIN',
      'THING', 'THINK', 'THINKING', 'THIRD', 'THIRTY', 'THIS', 'THOROUGH', 'THOROUGHLY', 'THOSE', 'THOUGH',
      'THOUGHT', 'THOUSAND', 'THREAT', 'THREATEN', 'THREE', 'THROAT', 'THROUGH', 'THROUGHOUT', 'THROW',
      'THUS', 'TICKET', 'TIE', 'TIGHT', 'TILL', 'TIME', 'TINY', 'TIP', 'TIRE', 'TIRED', 'TISSUE', 'TITLE',
      'TODAY', 'TOE', 'TOGETHER', 'TOILET', 'TOLL', 'TOMATO', 'TOMORROW', 'TONE', 'TONGUE', 'TONIGHT', 'TOO',
      'TOOL', 'TOOTH', 'TOP', 'TOPIC', 'TOTAL', 'TOTALLY', 'TOUCH', 'TOUGH', 'TOUR', 'TOURIST', 'TOURNAMENT',
      'TOWARD', 'TOWARDS', 'TOWER', 'TOWN', 'TOY', 'TRACK', 'TRADE', 'TRADITION', 'TRADITIONAL', 'TRAFFIC',
      'TRAGEDY', 'TRAIL', 'TRAIN', 'TRAINING', 'TRANSFER', 'TRANSFORM', 'TRANSITION', 'TRANSLATE', 'TRAP',
      'TRAVEL', 'TREAT', 'TREATMENT', 'TREATY', 'TREE', 'TREMENDOUS', 'TREND', 'TRIAL', 'TRIBE', 'TRICK',
      'TRIP', 'TROOP', 'TROUBLE', 'TRUCK', 'TRUE', 'TRULY', 'TRUST', 'TRUTH', 'TRY', 'TUBE', 'TUESDAY',
      'TUNE', 'TUNNEL', 'TURN', 'TWELVE', 'TWENTY', 'TWICE', 'TWIN', 'TWO', 'TYPE', 'TYPICAL', 'UGLY',
      'ULTIMATE', 'ULTIMATELY', 'UNABLE', 'UNCLE', 'UNDER', 'UNDERGO', 'UNDERSTAND', 'UNDERSTANDING',
      'UNEMPLOYMENT', 'UNEXPECTED', 'UNFORTUNATELY', 'UNIFORM', 'UNION', 'UNIQUE', 'UNIT', 'UNITE', 'UNITY',
      'UNIVERSE', 'UNIVERSITY', 'UNKNOWN', 'UNLESS', 'UNLIKE', 'UNLIKELY', 'UNTIL', 'UNUSUAL', 'UPON',
      'UPPER', 'UPSET', 'URBAN', 'URGE', 'USE', 'USED', 'USEFUL', 'USER', 'USUAL', 'USUALLY', 'UTILITY',
      'VACATION', 'VALLEY', 'VALUABLE', 'VALUE', 'VARIABLE', 'VARIATION', 'VARIETY', 'VARIOUS', 'VARY',
      'VAST', 'VEGETABLE', 'VEHICLE', 'VENTURE', 'VERSION', 'VERY', 'VESSEL', 'VETERAN', 'VIA', 'VICTIM',
      'VICTORY', 'VIDEO', 'VIEW', 'VIEWER', 'VILLAGE', 'VIOLATE', 'VIOLATION', 'VIOLENCE', 'VIOLENT',
      'VIRTUAL', 'VIRTUALLY', 'VIRTUE', 'VIRUS', 'VISIBLE', 'VISION', 'VISIT', 'VISITOR', 'VISUAL', 'VITAL',
      'VOICE', 'VOLUME', 'VOLUNTEER', 'VOTE', 'VOTER', 'WAGE', 'WAIT', 'WAKE', 'WALK', 'WALL', 'WANDER',
      'WANT', 'WAR', 'WARM', 'WARN', 'WARNING', 'WASH', 'WASTE', 'WATCH', 'WATER', 'WAVE', 'WAY', 'WEAK',
      'WEAKNESS', 'WEALTH', 'WEALTHY', 'WEAPON', 'WEAR', 'WEATHER', 'WEDDING', 'WEDNESDAY', 'WEEK',
      'WEEKEND', 'WEEKLY', 'WEIGH', 'WEIGHT', 'WEIRD', 'WELCOME', 'WELFARE', 'WELL', 'WEST', 'WESTERN',
      'WET', 'WHATEVER', 'WHEAT', 'WHEEL', 'WHENEVER', 'WHEREAS', 'WHETHER', 'WHICH', 'WHILE', 'WHISPER',
      'WHITE', 'WHOLE', 'WHOM', 'WHOSE', 'WIDE', 'WIDELY', 'WIDESPREAD', 'WIFE', 'WILD', 'WILL', 'WILLING',
      'WIN', 'WIND', 'WINDOW', 'WINE', 'WING', 'WINNER', 'WINTER', 'WIRE', 'WISDOM', 'WISE', 'WISH',
      'WITHDRAW', 'WITHIN', 'WITHOUT', 'WITNESS', 'WOMAN', 'WONDER', 'WONDERFUL', 'WOOD', 'WOODEN', 'WOOL',
      'WORD', 'WORK', 'WORKER', 'WORKING', 'WORKSHOP', 'WORLD', 'WORRY', 'WORSE', 'WORSHIP', 'WORST',
      'WORTH', 'WORTHY', 'WOULD', 'WOUND', 'WRAP', 'WRITE', 'WRITER', 'WRITING', 'WRITTEN', 'WRONG',
      'YARD', 'YEAH', 'YEAR', 'YELLOW', 'YES', 'YESTERDAY', 'YET', 'YIELD', 'YOUNG', 'YOUNGSTER', 'YOUR',
      'YOURS', 'YOURSELF', 'YOUTH', 'ZERO', 'ZONE',
    ];

    const suffixes = ['S', 'ED', 'ING', 'ER', 'EST', 'LY', 'NESS', 'MENT', 'TION', 'ABLE', 'IBLE'];
    const prefixes = ['UN', 'RE', 'PRE', 'MIS', 'DIS', 'OVER', 'UNDER', 'OUT', 'UP'];

    words.push(...baseWords);

    for (const baseWord of baseWords.slice(0, 500)) {
      for (const suffix of suffixes) {
        const newWord = baseWord + suffix;
        if (newWord.length >= 2 && newWord.length <= 15) {
          words.push(newWord);
        }
      }
    }

    for (const baseWord of baseWords.slice(0, 200)) {
      for (const prefix of prefixes) {
        const newWord = prefix + baseWord;
        if (newWord.length >= 2 && newWord.length <= 15) {
          words.push(newWord);
        }
      }
    }

    return [...new Set(words)];
  }

  isReady(): boolean {
    return this.isInitialized;
  }

  getWordCount(): number {
    return this.trie.getWordCount();
  }

  validateWord(word: string): WordValidationResult {
    const normalizedWord = word.toUpperCase().trim();

    if (normalizedWord.length < 2) {
      return { isValid: false };
    }

    if (this.enableProfanityFilter && this.isProfanity(normalizedWord)) {
      return { isValid: false };
    }

    const cached = this.cache.getValidation(normalizedWord);
    if (cached !== null) {
      return cached;
    }

    const trieResult = this.trie.search(normalizedWord);
    if (trieResult.found) {
      const result: WordValidationResult = {
        isValid: true,
        definition: trieResult.definition,
        partOfSpeech: trieResult.partOfSpeech,
      };
      this.cache.setValidation(normalizedWord, result);
      return result;
    }

    return { isValid: false };
  }

  async validateWordWithFallback(word: string): Promise<WordValidationResult> {
    const localResult = this.validateWord(word);
    if (localResult.isValid) {
      return localResult;
    }

    if (this.apiEnabled) {
      try {
        const apiResult = await this.fetchFromApi(word);
        if (apiResult.isValid) {
          this.trie.insert(word.toUpperCase(), apiResult.definition, apiResult.partOfSpeech);
          this.cache.setValidation(word.toUpperCase(), apiResult);
          return apiResult;
        }
      } catch (error) {
        console.warn(`API validation failed for word: ${word}`, error);
      }
    }

    return { isValid: false };
  }

  private async fetchFromApi(word: string): Promise<WordValidationResult> {
    const normalizedWord = word.toLowerCase().trim();
    
    const response = await fetch(`${this.apiBaseUrl}/${encodeURIComponent(normalizedWord)}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return { isValid: false };
      }
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    
    if (Array.isArray(data) && data.length > 0) {
      const entry = data[0];
      const meaning = entry.meanings?.[0];
      const definition = meaning?.definitions?.[0]?.definition;
      const partOfSpeech = meaning?.partOfSpeech;

      return {
        isValid: true,
        definition,
        partOfSpeech,
      };
    }

    return { isValid: false };
  }

  async getDefinition(word: string): Promise<string | null> {
    const normalizedWord = word.toUpperCase().trim();

    const cachedDef = this.cache.getDefinition(normalizedWord);
    if (cachedDef !== null) {
      return cachedDef;
    }

    const trieResult = this.trie.search(normalizedWord);
    if (trieResult.found && trieResult.definition) {
      this.cache.setDefinition(normalizedWord, trieResult.definition);
      return trieResult.definition;
    }

    if (this.apiEnabled) {
      try {
        const apiResult = await this.fetchFromApi(word);
        if (apiResult.isValid && apiResult.definition) {
          this.cache.setDefinition(normalizedWord, apiResult.definition);
          return apiResult.definition;
        }
      } catch (error) {
        console.warn(`Failed to fetch definition for: ${word}`, error);
      }
    }

    return null;
  }

  getSuggestionsForPrefix(prefix: string, maxResults: number = 20): string[] {
    return this.trie.getAllWordsWithPrefix(prefix, maxResults);
  }

  getSuggestionsForRack(rack: string, prefix?: string): string[] {
    const availableLetters = rack.toUpperCase().split('');
    const suggestions: string[] = [];
    const searchPrefix = prefix?.toUpperCase() || '';
    
    const candidates = searchPrefix 
      ? this.trie.getAllWordsWithPrefix(searchPrefix, 500)
      : this.getAllShortWords();

    for (const word of candidates) {
      if (this.canFormWordFromLetters(word, availableLetters)) {
        suggestions.push(word);
        if (suggestions.length >= 50) break;
      }
    }

    return suggestions.sort((a, b) => b.length - a.length);
  }

  private getAllShortWords(): string[] {
    const words: string[] = [];
    for (const word of TWO_LETTER_WORDS) {
      words.push(word);
    }
    for (const word of COMMON_WORDS) {
      if (word.length <= 5) {
        words.push(word);
      }
    }
    return words;
  }

  private canFormWordFromLetters(word: string, availableLetters: string[]): boolean {
    const letterCounts = new Map<string, number>();
    let blanks = 0;

    for (const letter of availableLetters) {
      if (letter === '' || letter === ' ' || letter === '_') {
        blanks++;
      } else {
        letterCounts.set(letter, (letterCounts.get(letter) || 0) + 1);
      }
    }

    for (const letter of word) {
      const count = letterCounts.get(letter) || 0;
      if (count > 0) {
        letterCounts.set(letter, count - 1);
      } else if (blanks > 0) {
        blanks--;
      } else {
        return false;
      }
    }

    return true;
  }

  isTwoLetterWord(word: string): boolean {
    return TWO_LETTER_WORDS.has(word.toUpperCase().trim());
  }

  isQWithoutUWord(word: string): boolean {
    return Q_WITHOUT_U_WORDS.has(word.toUpperCase().trim());
  }

  isProfanity(word: string): boolean {
    return PROFANITY_LIST.has(word.toUpperCase().trim());
  }

  isHighValueWord(word: string): boolean {
    return HIGH_VALUE_WORD_LIST.has(word.toUpperCase().trim());
  }

  hasPrefix(prefix: string): boolean {
    return this.trie.startsWith(prefix);
  }

  setApiEnabled(enabled: boolean): void {
    this.apiEnabled = enabled;
  }

  setProfanityFilterEnabled(enabled: boolean): void {
    this.enableProfanityFilter = enabled;
  }

  getCacheStats(): { validationCacheSize: number; definitionCacheSize: number } {
    return this.cache.getStats();
  }

  clearCache(): void {
    this.cache.clear();
  }
}

const dictionaryManager = new DictionaryManager();

export async function initializeDictionary(): Promise<void> {
  await dictionaryManager.initialize();
}

export function isDictionaryReady(): boolean {
  return dictionaryManager.isReady();
}

export function getDictionaryWordCount(): number {
  return dictionaryManager.getWordCount();
}

export function isValidWord(word: string): boolean {
  const result = dictionaryManager.validateWord(word);
  return result.isValid;
}

export async function isValidWordAsync(word: string): Promise<boolean> {
  const result = await dictionaryManager.validateWordWithFallback(word);
  return result.isValid;
}

export function validateWord(word: string): WordValidationResult {
  return dictionaryManager.validateWord(word);
}

export async function validateWordAsync(word: string): Promise<WordValidationResult> {
  return await dictionaryManager.validateWordWithFallback(word);
}

export function validateAllWords(words: string[]): { 
  allValid: boolean; 
  results: Map<string, WordValidationResult>;
  invalidWords: string[];
} {
  const results = new Map<string, WordValidationResult>();
  const invalidWords: string[] = [];
  let allValid = true;

  for (const word of words) {
    const result = dictionaryManager.validateWord(word);
    results.set(word.toUpperCase(), result);
    if (!result.isValid) {
      allValid = false;
      invalidWords.push(word);
    }
  }

  return { allValid, results, invalidWords };
}

export async function validateAllWordsAsync(words: string[]): Promise<{
  allValid: boolean;
  results: Map<string, WordValidationResult>;
  invalidWords: string[];
}> {
  const results = new Map<string, WordValidationResult>();
  const invalidWords: string[] = [];
  let allValid = true;

  const validationPromises = words.map(async (word) => {
    const result = await dictionaryManager.validateWordWithFallback(word);
    return { word, result };
  });

  const validations = await Promise.all(validationPromises);

  for (const { word, result } of validations) {
    results.set(word.toUpperCase(), result);
    if (!result.isValid) {
      allValid = false;
      invalidWords.push(word);
    }
  }

  return { allValid, results, invalidWords };
}

export async function getWordDefinition(word: string): Promise<string | null> {
  return await dictionaryManager.getDefinition(word);
}

export function getSuggestions(prefix: string, rack: string): string[] {
  return dictionaryManager.getSuggestionsForRack(rack, prefix);
}

export function getSuggestionsForPrefix(prefix: string, maxResults?: number): string[] {
  return dictionaryManager.getSuggestionsForPrefix(prefix, maxResults);
}

export function isTwoLetterWord(word: string): boolean {
  return dictionaryManager.isTwoLetterWord(word);
}

export function isQWithoutUWord(word: string): boolean {
  return dictionaryManager.isQWithoutUWord(word);
}

export function isProfanity(word: string): boolean {
  return dictionaryManager.isProfanity(word);
}

export function isHighValueWord(word: string): boolean {
  return dictionaryManager.isHighValueWord(word);
}

export function getTwoLetterWords(): string[] {
  return Array.from(TWO_LETTER_WORDS);
}

export function getQWithoutUWords(): string[] {
  return Array.from(Q_WITHOUT_U_WORDS);
}

export function hasWordsWithPrefix(prefix: string): boolean {
  return dictionaryManager.hasPrefix(prefix);
}

export function isValidPlacement(
  board: BoardSquare[][],
  positions: BoardPosition[]
): { valid: boolean; error?: string; words?: PlacedWord[] } {
  if (positions.length === 0) {
    return { valid: false, error: 'No tiles placed' };
  }

  for (const pos of positions) {
    if (!isValidPosition(pos)) {
      return { valid: false, error: `Invalid position: (${pos.row}, ${pos.col})` };
    }
    
    const square = getSquare(board, pos);
    if (!square || !square.tile) {
      return { valid: false, error: `No tile at position: (${pos.row}, ${pos.col})` };
    }
  }

  const direction = getDirection(positions);
  if (direction === null) {
    return { valid: false, error: 'Tiles must be placed in a straight line' };
  }

  if (!arePositionsContiguous(board, positions, direction)) {
    return { valid: false, error: 'Tiles must be placed without gaps' };
  }

  const isFirstMove = !hasLockedTiles(board);
  
  if (isFirstMove) {
    if (!coversCenter(positions)) {
      return { valid: false, error: 'First word must cover the center square' };
    }
  } else {
    const connectsToExisting = positions.some(pos => 
      hasAdjacentTile(board, pos, true)
    );
    if (!connectsToExisting) {
      return { valid: false, error: 'Word must connect to existing tiles' };
    }
  }

  const formedWords = findAllFormedWords(board, positions);
  
  if (formedWords.length === 0) {
    return { valid: false, error: 'No valid words formed' };
  }

  const wordValidation = checkAllFormedWordsValid(formedWords);
  if (!wordValidation.allValid) {
    return { 
      valid: false, 
      error: `Invalid word(s): ${wordValidation.invalidWords.join(', ')}`,
      words: formedWords
    };
  }

  return { valid: true, words: formedWords };
}

export function checkCrossWords(
  board: BoardSquare[][],
  positions: BoardPosition[]
): {
  valid: boolean;
  crossWords: PlacedWord[];
  invalidCrossWords: string[];
} {
  const direction = getDirection(positions);
  if (direction === null) {
    return { valid: false, crossWords: [], invalidCrossWords: [] };
  }

  const crossDirection: Direction = direction === 'horizontal' ? 'vertical' : 'horizontal';
  const crossWords: PlacedWord[] = [];
  const invalidCrossWords: string[] = [];

  for (const pos of positions) {
    const { tiles, positions: wordPositions } = getWordTilesInDirection(board, pos, crossDirection);
    
    if (tiles.length >= 2) {
      const word = tiles.map(t => t.letter).join('');
      const isValid = isValidWord(word);
      
      crossWords.push({
        word,
        tiles,
        positions: wordPositions,
        direction: crossDirection,
        score: 0,
        isValid,
        wordMultiplier: 1,
        letterMultipliers: tiles.map(() => 1),
      });

      if (!isValid) {
        invalidCrossWords.push(word);
      }
    }
  }

  return {
    valid: invalidCrossWords.length === 0,
    crossWords,
    invalidCrossWords,
  };
}

export function checkAllFormedWordsValid(words: PlacedWord[]): {
  allValid: boolean;
  validWords: string[];
  invalidWords: string[];
} {
  const validWords: string[] = [];
  const invalidWords: string[] = [];

  for (const placedWord of words) {
    const word = placedWord.word;
    if (isValidWord(word)) {
      validWords.push(word);
    } else {
      invalidWords.push(word);
    }
  }

  return {
    allValid: invalidWords.length === 0,
    validWords,
    invalidWords,
  };
}

export function validateMove(
  board: BoardSquare[][],
  positions: BoardPosition[]
): MoveResult {
  const placementResult = isValidPlacement(board, positions);
  
  if (!placementResult.valid || !placementResult.words) {
    return {
      words: [],
      totalScore: 0,
      isBingo: false,
      isValid: false,
      invalidWords: placementResult.error ? [placementResult.error] : [],
      newTilesUsed: positions.length,
    };
  }

  const crossWordsResult = checkCrossWords(board, positions);
  const allWords = [...placementResult.words, ...crossWordsResult.crossWords];
  
  const uniqueWords = allWords.filter((word, index, self) =>
    index === self.findIndex(w => 
      w.word === word.word && 
      w.positions[0]?.row === word.positions[0]?.row && 
      w.positions[0]?.col === word.positions[0]?.col
    )
  );

  const wordValidation = checkAllFormedWordsValid(uniqueWords);
  
  if (!wordValidation.allValid) {
    return {
      words: uniqueWords,
      totalScore: 0,
      isBingo: false,
      isValid: false,
      invalidWords: wordValidation.invalidWords,
      newTilesUsed: positions.length,
    };
  }

  const { totalScore, isBingo } = calculateMoveScore(board, positions);

  const scoredWords = uniqueWords.map(word => ({
    ...word,
    isValid: true,
  }));

  return {
    words: scoredWords,
    totalScore,
    isBingo,
    isValid: true,
    invalidWords: [],
    newTilesUsed: positions.length,
  };
}

export function findValidWordsFromRack(
  rack: Tile[],
  mustUseLetters?: string[]
): string[] {
  const rackLetters = rack.map(t => t.letter).join('');
  const suggestions = dictionaryManager.getSuggestionsForRack(rackLetters);

  if (!mustUseLetters || mustUseLetters.length === 0) {
    return suggestions;
  }

  return suggestions.filter(word => {
    const wordUpper = word.toUpperCase();
    return mustUseLetters.every(letter => 
      wordUpper.includes(letter.toUpperCase())
    );
  });
}

export function getWordInfo(word: string): {
  isValid: boolean;
  isTwoLetter: boolean;
  isQWithoutU: boolean;
  isProfane: boolean;
  isHighValue: boolean;
  length: number;
} {
  const normalizedWord = word.toUpperCase().trim();
  return {
    isValid: isValidWord(normalizedWord),
    isTwoLetter: isTwoLetterWord(normalizedWord),
    isQWithoutU: isQWithoutUWord(normalizedWord),
    isProfane: isProfanity(normalizedWord),
    isHighValue: isHighValueWord(normalizedWord),
    length: normalizedWord.length,
  };
}

export function setDictionaryApiEnabled(enabled: boolean): void {
  dictionaryManager.setApiEnabled(enabled);
}

export function setProfanityFilterEnabled(enabled: boolean): void {
  dictionaryManager.setProfanityFilterEnabled(enabled);
}

export function getDictionaryCacheStats(): { 
  validationCacheSize: number; 
  definitionCacheSize: number 
} {
  return dictionaryManager.getCacheStats();
}

export function clearDictionaryCache(): void {
  dictionaryManager.clearCache();
}

export function validateBoardState(board: BoardSquare[][]): {
  valid: boolean;
  errors: string[];
  wordCount: number;
  invalidWords: string[];
} {
  const errors: string[] = [];
  const invalidWords: string[] = [];
  const foundWords = new Set<string>();

  for (let row = 0; row < BOARD_SIZE; row++) {
    let currentWord = '';
    let wordStart = -1;
    
    for (let col = 0; col <= BOARD_SIZE; col++) {
      const tile = col < BOARD_SIZE ? getTileAt(board, { row, col }) : null;
      
      if (tile) {
        if (currentWord === '') wordStart = col;
        currentWord += tile.letter;
      } else {
        if (currentWord.length >= 2) {
          const wordKey = `H:${row}:${wordStart}:${currentWord}`;
          if (!foundWords.has(wordKey)) {
            foundWords.add(wordKey);
            if (!isValidWord(currentWord)) {
              invalidWords.push(currentWord);
            }
          }
        }
        currentWord = '';
        wordStart = -1;
      }
    }
  }

  for (let col = 0; col < BOARD_SIZE; col++) {
    let currentWord = '';
    let wordStart = -1;
    
    for (let row = 0; row <= BOARD_SIZE; row++) {
      const tile = row < BOARD_SIZE ? getTileAt(board, { row, col }) : null;
      
      if (tile) {
        if (currentWord === '') wordStart = row;
        currentWord += tile.letter;
      } else {
        if (currentWord.length >= 2) {
          const wordKey = `V:${col}:${wordStart}:${currentWord}`;
          if (!foundWords.has(wordKey)) {
            foundWords.add(wordKey);
            if (!isValidWord(currentWord)) {
              invalidWords.push(currentWord);
            }
          }
        }
        currentWord = '';
        wordStart = -1;
      }
    }
  }

  if (invalidWords.length > 0) {
    errors.push(`Invalid words on board: ${invalidWords.join(', ')}`);
  }

  return {
    valid: invalidWords.length === 0,
    errors,
    wordCount: foundWords.size,
    invalidWords: [...new Set(invalidWords)],
  };
}

export function canExtendWord(
  board: BoardSquare[][],
  position: BoardPosition,
  direction: Direction,
  letter: string
): boolean {
  const { tiles } = getWordTilesInDirection(board, position, direction);
  
  let extendedWord = '';
  let addedLetter = false;
  
  if (direction === 'horizontal') {
    const col = position.col;
    let startCol = col;
    while (startCol > 0 && getTileAt(board, { row: position.row, col: startCol - 1 })) {
      startCol--;
    }
    
    for (let c = startCol; c <= col + 1; c++) {
      if (c === position.col && !getTileAt(board, position)) {
        extendedWord += letter;
        addedLetter = true;
      } else {
        const tile = getTileAt(board, { row: position.row, col: c });
        if (tile) {
          extendedWord += tile.letter;
        }
      }
    }
  } else {
    const row = position.row;
    let startRow = row;
    while (startRow > 0 && getTileAt(board, { row: startRow - 1, col: position.col })) {
      startRow--;
    }
    
    for (let r = startRow; r <= row + 1; r++) {
      if (r === position.row && !getTileAt(board, position)) {
        extendedWord += letter;
        addedLetter = true;
      } else {
        const tile = getTileAt(board, { row: r, col: position.col });
        if (tile) {
          extendedWord += tile.letter;
        }
      }
    }
  }

  if (!addedLetter || extendedWord.length < 2) {
    return false;
  }

  return isValidWord(extendedWord);
}

export function getValidLettersForPosition(
  board: BoardSquare[][],
  position: BoardPosition
): string[] {
  const validLetters: string[] = [];
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  for (const letter of alphabet) {
    const horizontalValid = canExtendWord(board, position, 'horizontal', letter);
    const verticalValid = canExtendWord(board, position, 'vertical', letter);
    
    if (horizontalValid || verticalValid) {
      validLetters.push(letter);
    }
  }

  return validLetters;
}

export {
  TWO_LETTER_WORDS,
  Q_WITHOUT_U_WORDS,
  PROFANITY_LIST,
  HIGH_VALUE_WORD_LIST,
  DictionaryManager,
  DictionaryCache,
  Trie,
  TrieNode,
};
