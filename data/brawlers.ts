
import { Brawler, BrawlerClass, Rarity } from '../types';

export const BRAWLERS: Brawler[] = [
  {
    id: 'shelly',
    name: 'Shelly',
    rarity: Rarity.COMMON,
    class: BrawlerClass.DAMAGE_DEALER,
    description: 'Shelly is a Damage Dealer who is unlocked at the start of the game. High, bursty damage at close range.',
    hp: 3800,
    maxHp: 3800,
    damage: '300 x 5',
    super: 'Super Shell',
    imageUrl: 'https://picsum.photos/seed/shelly/300/300',
    speed: 3.5,
    range: 150,
    attackPattern: 'spread'
  },
  {
    id: 'colt',
    name: 'Colt',
    rarity: Rarity.COMMON,
    class: BrawlerClass.MARKSMAN,
    description: 'Colt is a Marksman who shoots a long-range burst of bullets.',
    hp: 2800,
    maxHp: 2800,
    damage: '360 x 6',
    super: 'Bullet Storm',
    imageUrl: 'https://picsum.photos/seed/colt/300/300',
    speed: 3.2,
    range: 250,
    attackPattern: 'straight'
  },
  {
    id: 'crow',
    name: 'Crow',
    rarity: Rarity.LEGENDARY,
    class: BrawlerClass.ASSASSIN,
    description: 'Crow fires three poisoned daggers. Extremely fast and annoying.',
    hp: 2400,
    maxHp: 2400,
    damage: '320 x 3',
    super: 'Swoop',
    imageUrl: 'https://picsum.photos/seed/crow/300/300',
    speed: 4.5,
    range: 200,
    attackPattern: 'triple'
  },
  {
    id: 'spike',
    name: 'Spike',
    rarity: Rarity.LEGENDARY,
    class: BrawlerClass.DAMAGE_DEALER,
    description: 'Spike throws cactus grenades that explode into needles.',
    hp: 2400,
    maxHp: 2400,
    damage: '560',
    super: 'Stick Around',
    imageUrl: 'https://picsum.photos/seed/spike/300/300',
    speed: 3.0,
    range: 180,
    attackPattern: 'triple'
  }
];
