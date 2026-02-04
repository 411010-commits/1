
import React, { useEffect, useRef, useState } from 'react';
import { Brawler, Projectile } from '../types';
import { BRAWLERS } from '../data/brawlers';

interface Bot {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  id: number;
  lastShot: number;
  speed: number;
  respawnTimer: number;
}

interface Obstacle {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const BattleArena: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nudgeIntervalRef = useRef<number | null>(null);
  const [selectedBrawler, setSelectedBrawler] = useState<Brawler>(BRAWLERS[1]); // Default to Colt
  const [gameRunning, setGameRunning] = useState(false);
  const [victory, setVictory] = useState(false);
  const [gems, setGems] = useState(0);
  const [kills, setKills] = useState(0);
  const [hp, setHp] = useState(100);
  const [ammo, setAmmo] = useState(3);
  const [superCharge, setSuperCharge] = useState(0);

  // Map Dimensions
  const MAP_WIDTH = 1000;
  const MAP_HEIGHT = 750;
  const WIN_GEMS = 20;

  const playerRef = useRef({ x: 500, y: 375, radius: 26 });
  const botsRef = useRef<Bot[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const gemsRef = useRef<{x: number, y: number, angle: number}[]>([]);
  const keysRef = useRef<{[key: string]: boolean}>({});
  const superEffectRef = useRef<{x: number, y: number, radius: number, active: boolean}>({x: 0, y: 0, radius: 0, active: false});
  
  // Minimal Obstacles
  const obstaclesRef = useRef<Obstacle[]>([
    { x: 150, y: 150, w: 120, h: 100 },
    { x: 730, y: 150, w: 120, h: 100 },
    { x: 150, y: 500, w: 120, h: 100 },
    { x: 730, y: 500, w: 120, h: 100 },
  ]);

  const MAX_BOTS = 4;
  const RESPAWN_TIME_FRAMES = 420; 

  const checkObstacleCollision = (x: number, y: number, radius: number) => {
    for (const obs of obstaclesRef.current) {
      const closestX = Math.max(obs.x, Math.min(x, obs.x + obs.w));
      const closestY = Math.max(obs.y, Math.min(y, obs.y + obs.h));
      const distance = Math.hypot(x - closestX, y - closestY);
      if (distance < radius) return true;
    }
    return false;
  };

  const drawStylizedCharacter = (
    ctx: CanvasRenderingContext2D, 
    x: number, 
    y: number, 
    isBot: boolean,
    scale: number = 1
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Squash and Stretch movement effect
    const bounce = Math.sin(Date.now() / 120);
    const squash = 1 + bounce * 0.05;
    const stretch = 1 - bounce * 0.05;
    ctx.scale(squash, stretch);

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    
    // Face - Bean shape for that classic Western Cartoon look
    ctx.fillStyle = isBot ? '#ff7675' : '#ffda79'; 
    ctx.beginPath();
    // Squashed bean-like head
    ctx.ellipse(0, 0, 28, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair/Hat - Bold silhouettes
    const primaryColor = isBot ? '#c0392b' : '#2980b9'; 
    ctx.fillStyle = primaryColor;
    
    if (!isBot) {
      // Classic "Spiky/Puffy" Cartoon hair
      ctx.beginPath();
      ctx.moveTo(-30, -10);
      ctx.lineTo(-35, -35);
      ctx.lineTo(-10, -30);
      ctx.lineTo(0, -50);
      ctx.lineTo(10, -30);
      ctx.lineTo(35, -35);
      ctx.lineTo(30, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Angular Bot visor/cap
      ctx.beginPath();
      ctx.rect(-30, -28, 60, 18);
      ctx.fill();
      ctx.stroke();
    }

    // Eyes - Large White Ovals with simple black dots (Pupils)
    const eyeY = -4;
    const eyeX = 12;
    
    const drawEye = (ex: number) => {
      // Big White Sclera
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Black Pupil - Dot style
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(ex + (isBot ? -2 : 2), eyeY + 2, 4, 0, Math.PI * 2);
      ctx.fill();
    };

    drawEye(-eyeX);
    drawEye(eyeX);

    // Mouth - Expressive Cartoon Grin
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (!isBot) {
      // Smirk
      ctx.moveTo(-8, 10);
      ctx.quadraticCurveTo(5, 18, 12, 8);
    } else {
      // Flat or angry line
      ctx.moveTo(-10, 12);
      ctx.lineTo(10, 12);
    }
    ctx.stroke();

    ctx.restore();
  };

  const triggerSuper = () => {
    if (superCharge < 100) return;
    setSuperCharge(0);
    const p = playerRef.current;
    superEffectRef.current = { x: p.x, y: p.y, radius: 50, active: true };
    
    botsRef.current.forEach(bot => {
      if (bot.hp <= 0) return;
      const dist = Math.hypot(bot.x - p.x, bot.y - p.y);
      if (dist < 320) {
        bot.hp -= 1800; 
      }
    });
  };

  const nudgePlayer = (dx: number, dy: number, stepScale: number = 1) => {
    if (!gameRunning) return;
    const p = playerRef.current;
    const speed = selectedBrawler.speed * 1.35 * stepScale;
    const stepX = dx * speed;
    const stepY = dy * speed;
    const nextX = p.x + stepX;
    const nextY = p.y + stepY;

    if (!checkObstacleCollision(nextX, p.y, p.radius)) p.x = nextX;
    if (!checkObstacleCollision(p.x, nextY, p.radius)) p.y = nextY;

    p.x = Math.max(p.radius, Math.min(MAP_WIDTH - p.radius, p.x));
    p.y = Math.max(p.radius, Math.min(MAP_HEIGHT - p.radius, p.y));
  };

  const startNudge = (dx: number, dy: number) => {
    if (nudgeIntervalRef.current !== null) {
      window.clearInterval(nudgeIntervalRef.current);
    }
    nudgePlayer(dx, dy, 2);
    nudgeIntervalRef.current = window.setInterval(() => {
      nudgePlayer(dx, dy, 2);
    }, 60);
  };

  const stopNudge = () => {
    if (nudgeIntervalRef.current !== null) {
      window.clearInterval(nudgeIntervalRef.current);
      nudgeIntervalRef.current = null;
    }
  };

  useEffect(() => {
    if (!gameRunning) {
      stopNudge();
    }
    return () => {
      stopNudge();
    };
  }, [gameRunning]);

  const startGame = () => {
    playerRef.current = { x: 500, y: 375, radius: 26 };
    botsRef.current = Array.from({ length: MAX_BOTS }).map((_, i) => ({
      x: Math.random() < 0.5 ? 100 : 900,
      y: Math.random() * 650 + 50,
      hp: 1000,
      maxHp: 1000,
      id: i,
      lastShot: 0,
      speed: 1.0 + Math.random() * 0.4,
      respawnTimer: 0
    }));
    projectilesRef.current = [];
    gemsRef.current = [];
    setGems(0);
    setKills(0);
    setHp(100);
    setAmmo(3);
    setSuperCharge(0);
    setVictory(false);
    setGameRunning(true);
  };

  const shoot = (fromX: number, fromY: number, targetX: number, targetY: number, owner: 'player' | 'bot') => {
    if (owner === 'player' && ammo < 1) return;
    
    const angle = Math.atan2(targetY - fromY, targetX - fromX);
    const createProj = (angleOffset: number = 0) => ({
      x: fromX,
      y: fromY,
      vx: Math.cos(angle + angleOffset) * (owner === 'player' ? 14 : 5),
      vy: Math.sin(angle + angleOffset) * (owner === 'player' ? 14 : 5),
      radius: owner === 'player' ? 12 : 9,
      color: owner === 'player' ? '#f1c40f' : '#e74c3c', 
      ownerId: owner,
      damage: owner === 'player' ? 380 : 12,
      life: 90
    });

    if (owner === 'player') {
      setAmmo(prev => prev - 1);
      if (selectedBrawler.attackPattern === 'spread') {
        projectilesRef.current.push(createProj(-0.25), createProj(0), createProj(0.25));
      } else if (selectedBrawler.attackPattern === 'triple') {
        projectilesRef.current.push(createProj(-0.12), createProj(0), createProj(0.12));
      } else {
        projectilesRef.current.push(createProj(0));
      }
    } else {
      projectilesRef.current.push(createProj(0));
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.code === 'Space' && gameRunning) triggerSuper();
    };
    const handleKeyUp = (e: KeyboardEvent) => keysRef.current[e.code] = false;
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let frameId: number;
    const render = (time: number) => {
      if (!gameRunning) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const p = playerRef.current;
      const speed = selectedBrawler.speed * 1.35;
      let nextX = p.x;
      let nextY = p.y;

      if (keysRef.current['KeyW']) nextY -= speed;
      if (keysRef.current['KeyS']) nextY += speed;
      if (keysRef.current['KeyA']) nextX -= speed;
      if (keysRef.current['KeyD']) nextX += speed;

      if (!checkObstacleCollision(nextX, p.y, p.radius)) p.x = nextX;
      if (!checkObstacleCollision(p.x, nextY, p.radius)) p.y = nextY;

      p.x = Math.max(p.radius, Math.min(MAP_WIDTH - p.radius, p.x));
      p.y = Math.max(p.radius, Math.min(MAP_HEIGHT - p.radius, p.y));

      if (gems >= WIN_GEMS) {
        setVictory(true);
        setGameRunning(false);
      }

      if (superEffectRef.current.active) {
        superEffectRef.current.radius += 20;
        if (superEffectRef.current.radius > 350) {
          superEffectRef.current.active = false;
        }
      }

      botsRef.current.forEach(bot => {
        if (bot.hp <= 0) {
          if (bot.respawnTimer === 0) {
            setKills(k => k + 1);
            bot.respawnTimer = RESPAWN_TIME_FRAMES;
          } else if (bot.respawnTimer > 1) {
            bot.respawnTimer--;
          } else {
            bot.hp = bot.maxHp;
            bot.respawnTimer = 0;
            const side = Math.floor(Math.random() * 4);
            if (side === 0) { bot.x = 100; bot.y = Math.random() * MAP_HEIGHT; }
            else if (side === 1) { bot.x = MAP_WIDTH - 100; bot.y = Math.random() * MAP_HEIGHT; }
            else if (side === 2) { bot.x = Math.random() * MAP_WIDTH; bot.y = 100; }
            else { bot.x = Math.random() * MAP_WIDTH; bot.y = MAP_HEIGHT - 100; }
          }
          return;
        }

        const distToPlayer = Math.hypot(p.x - bot.x, p.y - bot.y);
        if (distToPlayer > 250) {
          const angle = Math.atan2(p.y - bot.y, p.x - bot.x);
          const bx = bot.x + Math.cos(angle) * bot.speed;
          const by = bot.y + Math.sin(angle) * bot.speed;
          if (!checkObstacleCollision(bx, by, 22)) {
            bot.x = bx;
            bot.y = by;
          }
        }

        if (distToPlayer < 500 && time - bot.lastShot > 2500) {
          shoot(bot.x, bot.y, p.x, p.y, 'bot');
          bot.lastShot = time;
        }
      });

      projectilesRef.current.forEach((proj) => {
        proj.x += proj.vx;
        proj.y += proj.vy;
        proj.life--;

        if (checkObstacleCollision(proj.x, proj.y, proj.radius)) {
          proj.life = 0;
        }

        if (proj.ownerId === 'player') {
          botsRef.current.forEach(bot => {
            if (bot.hp <= 0) return;
            if (Math.hypot(proj.x - bot.x, proj.y - bot.y) < 32) {
              bot.hp -= proj.damage;
              proj.life = 0;
              setSuperCharge(prev => Math.min(100, prev + 4));
            }
          });
        } else {
          if (Math.hypot(proj.x - p.x, proj.y - p.y) < p.radius) {
            setHp(prev => {
              const newHp = prev - proj.damage / 8;
              if (newHp <= 0) { setGameRunning(false); return 0; }
              return newHp;
            });
            proj.life = 0;
          }
        }
      });
      projectilesRef.current = projectilesRef.current.filter(p => p.life > 0);

      if (Math.random() < 0.008 && gemsRef.current.length < 12) {
        const gx = Math.random() * (MAP_WIDTH - 200) + 100;
        const gy = Math.random() * (MAP_HEIGHT - 200) + 100;
        if (!checkObstacleCollision(gx, gy, 24)) {
          gemsRef.current.push({ x: gx, y: gy, angle: 0 });
        }
      }
      gemsRef.current = gemsRef.current.filter(gem => {
        gem.angle += 0.08; 
        if (Math.hypot(p.x - gem.x, p.y - gem.y) < 45) {
          setGems(g => g + 1);
          setSuperCharge(prev => Math.min(100, prev + 7));
          return false;
        }
        return true;
      });

      setAmmo(prev => Math.min(3, prev + 0.022));

      // Background - Vibrant "Pop" Green
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#27ae60'; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Dynamic Grid
      ctx.strokeStyle = 'rgba(0,0,0,0.05)';
      ctx.lineWidth = 2;
      for(let i=0; i<MAP_WIDTH; i+=100) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, MAP_HEIGHT); ctx.stroke(); }
      for(let i=0; i<MAP_HEIGHT; i+=100) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(MAP_WIDTH, i); ctx.stroke(); }

      // Cartoon Obstacles - Bolder with thick outlines
      obstaclesRef.current.forEach(obs => {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 6;
        ctx.fillStyle = '#1e8449';
        
        // Draw sharp jagged "Cartoon Bush"
        ctx.beginPath();
        const centerX = obs.x + obs.w/2;
        const centerY = obs.y + obs.h/2;
        for(let a=0; a<Math.PI*2; a+=0.4) {
          const r = 50 + Math.sin(a*3) * 15;
          ctx.lineTo(centerX + Math.cos(a)*r, centerY + Math.sin(a)*r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Highlight
        ctx.fillStyle = '#2ecc71';
        ctx.beginPath();
        ctx.arc(centerX - 15, centerY - 15, 10, 0, Math.PI*2);
        ctx.fill();
      });

      if (superEffectRef.current.active) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(superEffectRef.current.x, superEffectRef.current.y, superEffectRef.current.radius, 0, Math.PI * 2);
        const grad = ctx.createRadialGradient(
          superEffectRef.current.x, superEffectRef.current.y, superEffectRef.current.radius * 0.2,
          superEffectRef.current.x, superEffectRef.current.y, superEffectRef.current.radius
        );
        grad.addColorStop(0, 'rgba(241, 196, 15, 0.9)');
        grad.addColorStop(1, 'rgba(241, 196, 15, 0)');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }

      // Gems (Big Bold Stars)
      gemsRef.current.forEach(gem => {
        ctx.save();
        ctx.translate(gem.x, gem.y);
        ctx.rotate(gem.angle);
        ctx.fillStyle = '#f1c40f';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for(let i=0; i<5; i++) {
          ctx.lineTo(Math.cos((18 + i * 72) * Math.PI / 180) * 22, Math.sin((18 + i * 72) * Math.PI / 180) * 22);
          ctx.lineTo(Math.cos((54 + i * 72) * Math.PI / 180) * 12, Math.sin((54 + i * 72) * Math.PI / 180) * 12);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      botsRef.current.forEach(bot => {
        if (bot.hp <= 0) return;
        drawStylizedCharacter(ctx, bot.x, bot.y, true);
        // Bold Health Bar
        ctx.fillStyle = '#000';
        ctx.fillRect(bot.x - 30, bot.y - 65, 60, 10);
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(bot.x - 30, bot.y - 65, (bot.hp / bot.maxHp) * 60, 10);
      });

      drawStylizedCharacter(ctx, p.x, p.y, false, 1 + Math.sin(time / 200) * 0.05);

      projectilesRef.current.forEach(proj => {
        ctx.fillStyle = proj.color;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.beginPath(); 
        ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2); 
        ctx.fill();
        ctx.stroke();
      });

      frameId = requestAnimationFrame(render);
    };

    render(0);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(frameId);
    };
  }, [gameRunning, selectedBrawler, gems]);

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {!gameRunning ? (
        <div className="text-center space-y-8 animate-in fade-in duration-500 bg-slate-900/95 p-16 rounded-[60px] border-8 border-slate-800 shadow-2xl relative">
          <h2 className={`text-9xl font-brawl uppercase italic tracking-tighter ${victory ? 'text-yellow-400' : hp <= 0 ? 'text-red-500' : 'text-white'}`}>
            {victory ? 'VICTORY!' : hp <= 0 ? 'GAME OVER' : 'BRAWL!'}
          </h2>
          
          <div className="flex flex-wrap justify-center gap-6 max-w-4xl">
            {BRAWLERS.map(b => (
              <div 
                key={b.id}
                onClick={() => setSelectedBrawler(b)}
                className={`cursor-pointer p-1 rounded-[30px] border-4 transition-all ${selectedBrawler.id === b.id ? 'border-yellow-400 scale-110' : 'border-slate-800 opacity-50'}`}
              >
                <img src={b.imageUrl} className="w-24 h-24 rounded-[26px] object-cover" />
              </div>
            ))}
          </div>
          
          <button 
            onClick={startGame}
            className="brawl-gradient brawl-button px-24 py-8 rounded-full text-slate-900 font-brawl text-5xl uppercase shadow-[0_12px_0_#9a3412]"
          >
            START
          </button>
        </div>
      ) : (
        <div className="w-full max-w-[1200px] flex flex-col items-end gap-4">
          <div className="flex w-full items-start gap-6 max-h-[75dvh]">
            <div className="relative flex-1 aspect-[4/3] max-h-[75dvh] bg-[#1a1a1a] rounded-[60px] overflow-hidden border-[16px] border-slate-800 shadow-2xl">
            <div className="absolute top-8 left-10 flex gap-4 pointer-events-none z-10">
               <div className="bg-yellow-500 px-6 py-3 rounded-xl text-black font-brawl border-4 border-black flex items-center gap-3 shadow-xl">
                  <span>🌟</span> {gems} / {WIN_GEMS}
               </div>
               <div className="bg-white px-6 py-3 rounded-xl text-black font-black border-4 border-black shadow-xl">
                  HP: {Math.ceil(hp)}%
               </div>
            </div>

            <canvas 
              ref={canvasRef} 
              width={1000} 
              height={750} 
              className="w-full h-full cursor-crosshair"
              onClick={(e) => {
                const rect = canvasRef.current?.getBoundingClientRect();
                if (rect) {
                  const x = (e.clientX - rect.left) * (1000 / rect.width);
                  const y = (e.clientY - rect.top) * (750 / rect.height);
                  shoot(playerRef.current.x, playerRef.current.y, x, y, 'player');
                }
              }}
            />

            <button 
              onClick={() => setGameRunning(false)}
              className="absolute top-8 right-8 bg-black text-white w-14 h-14 rounded-xl font-black text-2xl z-20 flex items-center justify-center shadow-lg border-4 border-slate-700"
            >
              QUIT
            </button>
            </div>

            <div className="flex flex-col items-center justify-start gap-6 bg-[#141414] border-[10px] border-slate-800 rounded-[40px] p-6 shadow-2xl max-h-[75dvh]">
              <div className="bg-black/80 p-4 rounded-xl flex gap-3 border-4 border-black">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-12 h-4 bg-slate-900 border-2 border-slate-700 rounded-sm overflow-hidden">
                    <div className="h-full bg-yellow-400" style={{ width: `${Math.max(0, Math.min(100, (ammo - i) * 100))}%` }} />
                  </div>
                ))}
              </div>
              
              <button 
                onClick={(e) => { e.stopPropagation(); triggerSuper(); }}
                className={`w-32 h-32 rounded-full flex items-center justify-center border-[10px] transition-all pointer-events-auto cursor-pointer ${superCharge >= 100 ? 'bg-red-600 border-black scale-110 shadow-[0_12px_0_#000]' : 'bg-slate-800 border-slate-700 opacity-60'}`}
              >
                <span className="text-6xl">{superCharge >= 100 ? '⚡' : '✖'}</span>
              </button>

              <div className="text-center opacity-30 pointer-events-none select-none">
                <h2 className="font-brawl text-xl text-white uppercase tracking-tighter">Brawl Master AI</h2>
                <p className="text-[9px] font-bold uppercase tracking-[0.5em] mt-1">Competitive Edge Edition</p>
              </div>

              <div
                className="flex flex-col items-center gap-2 touch-none select-none"
                onContextMenu={(e) => e.preventDefault()}
              >
                <button
                  type="button"
                  onPointerDown={(e) => { e.preventDefault(); startNudge(0, -1); }}
                  onPointerUp={stopNudge}
                  onPointerLeave={stopNudge}
                  onPointerCancel={stopNudge}
                  onContextMenu={(e) => e.preventDefault()}
                  className="w-14 h-14 rounded-2xl bg-slate-900 border-4 border-black text-white text-2xl shadow-[0_6px_0_#000] active:translate-y-1"
                  aria-label="Move up"
                >
                  ↑
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onPointerDown={(e) => { e.preventDefault(); startNudge(-1, 0); }}
                    onPointerUp={stopNudge}
                    onPointerLeave={stopNudge}
                    onPointerCancel={stopNudge}
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-14 h-14 rounded-2xl bg-slate-900 border-4 border-black text-white text-2xl shadow-[0_6px_0_#000] active:translate-y-1"
                    aria-label="Move left"
                  >
                    ←
                  </button>
                  <div className="w-12 h-12 rounded-xl bg-slate-950 border-4 border-black" aria-hidden="true" />
                  <button
                    type="button"
                    onPointerDown={(e) => { e.preventDefault(); startNudge(1, 0); }}
                    onPointerUp={stopNudge}
                    onPointerLeave={stopNudge}
                    onPointerCancel={stopNudge}
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-14 h-14 rounded-2xl bg-slate-900 border-4 border-black text-white text-2xl shadow-[0_6px_0_#000] active:translate-y-1"
                    aria-label="Move right"
                  >
                    →
                  </button>
                </div>
                <button
                  type="button"
                  onPointerDown={(e) => { e.preventDefault(); startNudge(0, 1); }}
                  onPointerUp={stopNudge}
                  onPointerLeave={stopNudge}
                  onPointerCancel={stopNudge}
                  onContextMenu={(e) => e.preventDefault()}
                  className="w-14 h-14 rounded-2xl bg-slate-900 border-4 border-black text-white text-2xl shadow-[0_6px_0_#000] active:translate-y-1"
                  aria-label="Move down"
                >
                  ↓
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
