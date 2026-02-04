
export enum BrawlerClass {
  TANK = 'Tank',
  DAMAGE_DEALER = 'Damage Dealer',
  ASSASSIN = 'Assassin',
  MARKSMAN = 'Marksman',
  ARTILLERY = 'Artillery',
  SUPPORT = 'Support',
  CONTROLLER = 'Controller'
}

export enum Rarity {
  COMMON = 'Common',
  RARE = 'Rare',
  SUPER_RARE = 'Super Rare',
  EPIC = 'Epic',
  MYTHIC = 'Mythic',
  LEGENDARY = 'Legendary'
}

export interface Brawler {
  id: string;
  name: string;
  rarity: Rarity;
  class: BrawlerClass;
  description: string;
  hp: number;
  maxHp: number;
  damage: string;
  super: string;
  imageUrl: string;
  // Game Stats
  speed: number;
  range: number;
  attackPattern: 'spread' | 'straight' | 'triple';
}

export interface StrategyResponse {
  strengths: string[];
  weaknesses: string[];
  bestModes: string[];
  tips: string[];
  counters: string[];
}

export interface GameObject {
  x: number;
  y: number;
  radius: number;
  color: string;
}

export interface Projectile extends GameObject {
  vx: number;
  vy: number;
  ownerId: string;
  damage: number;
  life: number;
}
