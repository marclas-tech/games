import React, { useState, useEffect, useRef } from 'react';
import { Target, Skull, AlertTriangle, Shield, Crosshair, Zap, Radio, Eye, Wind, Volume2, VolumeX } from 'lucide-react';

// Type definitions
interface Person {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  hue: number;
  isSuspicious: boolean;
  isInCrowd: boolean;
  crowdId?: number;
  panicLevel: number;
  camouflage: number;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface ClickEffect {
  x: number;
  y: number;
  success: boolean;
}

interface Scanner {
  x: number;
  y: number;
}

interface TargetPos {
  x: number;
  y: number;
}

interface HighScores {
  easy: number;
  medium: number;
  hard: number;
}

type Difficulty = 'easy' | 'medium' | 'hard';

const CyberHunt = () => {
  const [score, setScore] = useState<number>(0);
  const [missed, setMissed] = useState<number>(0);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [gameStarted, setGameStarted] = useState<boolean>(false);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [activeThreat, setActiveThreat] = useState<number | null>(null);
  const [decoys, setDecoys] = useState<number[]>([]);
  const [scanner, setScanner] = useState<Scanner>({ x: 400, y: 250 });
  const [targetPos, setTargetPos] = useState<TargetPos>({ x: 400, y: 250 });
  const [clickEffect, setClickEffect] = useState<ClickEffect | null>(null);
  const [combo, setCombo] = useState<number>(0);
  const [scanLine, setScanLine] = useState<number>(0);
  const [glitchEffect, setGlitchEffect] = useState<boolean>(false);
  const [staticNoise, setStaticNoise] = useState<boolean>(false);
  const [smokeEffect, setSmokeEffect] = useState<boolean>(false);
  const [radarPulse, setRadarPulse] = useState<boolean>(false);
  const [empActive, setEmpActive] = useState<boolean>(false);
  const [scannerActive, setScannerActive] = useState<boolean>(false);
  const [empCooldown, setEmpCooldown] = useState<boolean>(false);
  const [scannerCooldown, setScannerCooldown] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [crowdPanic, setCrowdPanic] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [screenShake, setScreenShake] = useState<boolean>(false);
  const [highScores, setHighScores] = useState<HighScores>({ easy: 0, medium: 0, hard: 0 });
  const [newHighScore, setNewHighScore] = useState<boolean>(false);
  const [fogEffect, setFogEffect] = useState<boolean>(false);
  const [interference, setInterference] = useState<boolean>(false);
  const [leaderboard, setLeaderboard] = useState<Array<{name: string, score: number, difficulty: string, date: string}>>([]);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [crowdClusters, setCrowdClusters] = useState<Array<{id: number, x: number, y: number, size: number}>>([]);
  const [visualNoise, setVisualNoise] = useState<boolean>(false);
  const [targetCamouflage, setTargetCamouflage] = useState<boolean>(false);
  const comboTimeoutRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Sound effects using Web Audio API
  const playSound = (frequency: number, duration: number, type: string = 'sine') => {
    if (!soundEnabled) return;
    
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      oscillator.frequency.setValueAtTime(frequency, audioContextRef.current.currentTime);
      oscillator.type = type as OscillatorType;
      
      gainNode.gain.setValueAtTime(0.1, audioContextRef.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + duration);
      
      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + duration);
    } catch (error) {
      console.log('Audio not available');
    }
  };

  const playHitSound = () => {
    playSound(800, 0.1, 'square');
    setTimeout(() => playSound(1200, 0.1, 'square'), 50);
  };

  const playMissSound = () => {
    playSound(200, 0.3, 'sawtooth');
  };

  const playEmpSound = () => {
    playSound(100, 0.5, 'sawtooth');
    setTimeout(() => playSound(50, 0.5, 'sawtooth'), 100);
  };

  const playScannerSound = () => {
    playSound(400, 0.2, 'sine');
    setTimeout(() => playSound(600, 0.2, 'sine'), 200);
  };

  const playThreatDetectedSound = () => {
    playSound(300, 0.1, 'square');
    setTimeout(() => playSound(500, 0.1, 'square'), 100);
    setTimeout(() => playSound(700, 0.1, 'square'), 200);
  };

  // Particle system
  const createParticles = (x: number, y: number, color: string, count: number = 8) => {
    const newParticles = Array.from({ length: count }, (_, i) => ({
      id: Date.now() + i,
      x,
      y,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      life: 1,
      color,
      size: Math.random() * 4 + 2
    }));
    setParticles(prev => [...prev, ...newParticles]);
  };

  // Screen shake effect
  const triggerScreenShake = (intensity: number = 5) => {
    setScreenShake(true);
    setTimeout(() => setScreenShake(false), 200);
  };

  // High score and leaderboard management
  useEffect(() => {
    const savedScores = localStorage.getItem('cyberHuntHighScores');
    if (savedScores) {
      setHighScores(JSON.parse(savedScores));
    }
    
    const savedLeaderboard = localStorage.getItem('cyberHuntLeaderboard');
    if (savedLeaderboard) {
      setLeaderboard(JSON.parse(savedLeaderboard));
    }
  }, []);

  const saveHighScore = (difficulty: Difficulty, score: number) => {
    const newScores = { ...highScores };
    if (score > newScores[difficulty]) {
      newScores[difficulty] = score;
      setHighScores(newScores);
      setNewHighScore(true);
      localStorage.setItem('cyberHuntHighScores', JSON.stringify(newScores));
      
      // Add to leaderboard
      const playerName = prompt(`🎉 NEW HIGH SCORE! 🎉\nEnter your name for the leaderboard:`) || 'Anonymous';
      const newEntry = {
        name: playerName,
        score: score,
        difficulty: difficulty,
        date: new Date().toLocaleDateString()
      };
      
      const newLeaderboard = [...leaderboard, newEntry]
        .sort((a, b) => b.score - a.score)
        .slice(0, 10); // Keep top 10
      
      setLeaderboard(newLeaderboard);
      localStorage.setItem('cyberHuntLeaderboard', JSON.stringify(newLeaderboard));
      
      return true;
    }
    return false;
  };

  const difficultySettings = {
    easy: { 
      count: 6,           // Very small crowd - easy to spot
      speed: 1.0, 
      revealTime: 7000, 
      interval: 8000, 
      maxMissed: 6,
      effects: ['radar'],
      timeLimit: null,
      disturbances: 0.05,   // Minimal disturbances
      crowdDensity: 0.3,    // Low crowd density
      camouflageLevel: 0.1, // Minimal camouflage
      clusterCount: 1       // Single small cluster
    },
    medium: { 
      count: 25,          // Moderate crowd with clustering
      speed: 1.8, 
      revealTime: 4500, 
      interval: 5500, 
      maxMissed: 4,
      effects: ['glitch', 'static', 'decoys', 'visualNoise'],
      timeLimit: null,
      disturbances: 0.4,    // Moderate disturbances
      crowdDensity: 0.6,    // Medium crowd density
      camouflageLevel: 0.3, // Some camouflage
      clusterCount: 3       // Multiple clusters
    },
    hard: { 
      count: 60,          // Large dense crowd - very hard to find target
      speed: 2.5, 
      revealTime: 2500, 
      interval: 3500, 
      maxMissed: 2,
      effects: ['smoke', 'panic', 'decoys', 'glitch', 'fog', 'interference', 'visualNoise', 'camouflage'],
      timeLimit: 45,
      disturbances: 0.8,    // Heavy disturbances
      crowdDensity: 0.9,    // High crowd density
      camouflageLevel: 0.7, // Heavy camouflage
      clusterCount: 5       // Many clusters
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setScanLine(prev => (prev + 3) % 500);
    }, 30);
    return () => clearInterval(interval);
  }, []);

  // Particle animation with performance optimization
  useEffect(() => {
    const interval = setInterval(() => {
      setParticles(prev => {
        const updatedParticles = prev.map(particle => ({
          ...particle,
          x: particle.x + particle.vx,
          y: particle.y + particle.vy,
          life: particle.life - 0.02,
          vx: particle.vx * 0.98,
          vy: particle.vy * 0.98
        })).filter(particle => particle.life > 0);
        
        // Limit particle count for performance
        return updatedParticles.length > 100 ? updatedParticles.slice(-100) : updatedParticles;
      });
    }, 16);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!gameStarted || !difficulty) return;
    const settings = difficultySettings[difficulty];

    if (settings.effects.includes('glitch')) {
      const glitchInterval = setInterval(() => {
        setGlitchEffect(true);
        setTimeout(() => setGlitchEffect(false), 300);
      }, 8000 + Math.random() * 4000);
      return () => clearInterval(glitchInterval);
    }

    if (settings.effects.includes('static')) {
      const staticInterval = setInterval(() => {
        setStaticNoise(true);
        setTimeout(() => setStaticNoise(false), 500);
      }, 10000 + Math.random() * 5000);
      return () => clearInterval(staticInterval);
    }

    if (settings.effects.includes('smoke')) {
      const smokeInterval = setInterval(() => {
        setSmokeEffect(true);
        setTimeout(() => setSmokeEffect(false), 3000);
      }, 12000 + Math.random() * 6000);
      return () => clearInterval(smokeInterval);
    }

    if (settings.effects.includes('panic')) {
      const panicInterval = setInterval(() => {
        setCrowdPanic(true);
        setTimeout(() => setCrowdPanic(false), 2000);
      }, 15000 + Math.random() * 10000);
      return () => clearInterval(panicInterval);
    }

    if (settings.effects.includes('fog')) {
      const fogInterval = setInterval(() => {
        setFogEffect(true);
        setTimeout(() => setFogEffect(false), 4000);
      }, 8000 + Math.random() * 6000);
      return () => clearInterval(fogInterval);
    }

    if (settings.effects.includes('interference')) {
      const interferenceInterval = setInterval(() => {
        setInterference(true);
        setTimeout(() => setInterference(false), 1000);
      }, 3000 + Math.random() * 2000);
      return () => clearInterval(interferenceInterval);
    }

    if (settings.effects.includes('visualNoise')) {
      const visualNoiseInterval = setInterval(() => {
        setVisualNoise(true);
        setTimeout(() => setVisualNoise(false), 800);
      }, 2000 + Math.random() * 3000);
      return () => clearInterval(visualNoiseInterval);
    }

    if (settings.effects.includes('camouflage')) {
      const camouflageInterval = setInterval(() => {
        setTargetCamouflage(true);
        setTimeout(() => setTargetCamouflage(false), 2000);
      }, 4000 + Math.random() * 4000);
      return () => clearInterval(camouflageInterval);
    }
  }, [gameStarted, difficulty]);

  useEffect(() => {
    if (!gameStarted || difficulty !== 'easy') return;
    const radarInterval = setInterval(() => {
      setRadarPulse(true);
      setTimeout(() => setRadarPulse(false), 1000);
    }, 5000);
    return () => clearInterval(radarInterval);
  }, [gameStarted, difficulty]);

  useEffect(() => {
    if (!gameStarted || difficulty !== 'hard') return;
    const settings = difficultySettings[difficulty];
    setTimeLeft(settings.timeLimit);

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, difficulty]);

  const initializeGame = (diff: Difficulty) => {
    const settings = difficultySettings[diff];
    
    // Create crowd clusters
    const clusters = Array.from({ length: settings.clusterCount }, (_, i) => ({
      id: i,
      x: Math.random() * 600 + 100,
      y: Math.random() * 300 + 100,
      size: 80 + Math.random() * 120
    }));
    setCrowdClusters(clusters);
    
    // Initialize people with enhanced properties
    const initialPeople = Array.from({ length: settings.count }, (_, i) => {
      // Determine if person should be in a cluster
      const inCluster = Math.random() < settings.crowdDensity;
      let x, y;
      
      if (inCluster && clusters.length > 0) {
        const cluster = clusters[Math.floor(Math.random() * clusters.length)];
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * cluster.size / 2;
        x = cluster.x + Math.cos(angle) * distance;
        y = cluster.y + Math.sin(angle) * distance;
      } else {
        x = Math.random() * 700 + 50;
        y = Math.random() * 400 + 50;
      }
      
      return {
        id: i,
        x: Math.max(20, Math.min(780, x)),
        y: Math.max(20, Math.min(480, y)),
        vx: (Math.random() - 0.5) * settings.speed,
        vy: (Math.random() - 0.5) * settings.speed,
        size: 18 + Math.random() * 6,
        hue: Math.random() * 360,
        isSuspicious: Math.random() > 0.85,
        isInCrowd: inCluster,
        crowdId: inCluster ? Math.floor(Math.random() * clusters.length) : undefined,
        panicLevel: 0,
        camouflage: Math.random() * settings.camouflageLevel
      };
    });
    
    setPeople(initialPeople);
    setDifficulty(diff);
    setGameStarted(true);
    setScore(0);
    setMissed(0);
    setCombo(0);
    setGameOver(false);
    setDecoys([]);
    setCrowdClusters(clusters);
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      setTargetPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    };

    const gameArea = document.getElementById('game-area');
    if (gameArea) {
      gameArea.addEventListener('mousemove', handleMouseMove);
      return () => gameArea.removeEventListener('mousemove', handleMouseMove);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setScanner(prev => {
        const dx = targetPos.x - prev.x;
        const dy = targetPos.y - prev.y;
        const speed = 0.2;
        return {
          x: prev.x + dx * speed,
          y: prev.y + dy * speed
        };
      });
    }, 16);
    return () => clearInterval(interval);
  }, [targetPos]);

  useEffect(() => {
    if (gameOver || !gameStarted) return;

    const interval = setInterval(() => {
      setPeople(prev => prev.map(person => {
        const settings = difficultySettings[difficulty];
        let speedMultiplier = crowdPanic ? 3.0 : 1;
        let panicInfluence = person.panicLevel * 0.5;
        speedMultiplier += panicInfluence;
        
        let newX = person.x + person.vx * speedMultiplier;
        let newY = person.y + person.vy * speedMultiplier;
        let newVx = person.vx;
        let newVy = person.vy;
        let newPanicLevel = person.panicLevel;

        // Boundary collision
        if (newX <= 20 || newX >= 780) {
          newVx = -person.vx * (0.8 + Math.random() * 0.3);
          newX = Math.max(20, Math.min(780, newX));
        }
        if (newY <= 20 || newY >= 480) {
          newVy = -person.vy * (0.8 + Math.random() * 0.3);
          newY = Math.max(20, Math.min(480, newY));
        }

        // Crowd behavior and panic spreading
        let repelX = 0;
        let repelY = 0;
        let attractX = 0;
        let attractY = 0;
        let panicSpread = 0;

        prev.forEach(other => {
          if (other.id !== person.id) {
            const dist = Math.hypot(other.x - newX, other.y - newY);
            
            // Repulsion for close neighbors
            if (dist < (crowdPanic ? 50 : 35)) {
              repelX += (newX - other.x) / dist * (crowdPanic ? 1.2 : 0.4);
              repelY += (newY - other.y) / dist * (crowdPanic ? 1.2 : 0.4);
            }
            
            // Attraction to crowd clusters
            if (person.isInCrowd && other.isInCrowd && person.crowdId === other.crowdId && dist < 100) {
              attractX += (other.x - newX) / dist * 0.1;
              attractY += (other.y - newY) / dist * 0.1;
            }
            
            // Panic spreading
            if (dist < 80 && other.panicLevel > person.panicLevel) {
              panicSpread += (other.panicLevel - person.panicLevel) * 0.1;
            }
          }
        });

        // Apply crowd cluster attraction
        if (person.isInCrowd && person.crowdId !== undefined) {
          const cluster = crowdClusters.find(c => c.id === person.crowdId);
          if (cluster) {
            const clusterDist = Math.hypot(cluster.x - newX, cluster.y - newY);
            if (clusterDist > cluster.size / 2) {
              attractX += (cluster.x - newX) / clusterDist * 0.2;
              attractY += (cluster.y - newY) / clusterDist * 0.2;
            }
          }
        }

        newVx += repelX * 0.1 + attractX * 0.05;
        newVy += repelY * 0.1 + attractY * 0.05;
        newPanicLevel = Math.min(1, Math.max(0, person.panicLevel + panicSpread - 0.02));

        // Speed limiting
        const maxSpeed = settings.speed * speedMultiplier;
        const speed = Math.hypot(newVx, newVy);
        if (speed > maxSpeed) {
          newVx = (newVx / speed) * maxSpeed;
          newVy = (newVy / speed) * maxSpeed;
        }

        // Add some randomness to movement
        newVx += (Math.random() - 0.5) * 0.1;
        newVy += (Math.random() - 0.5) * 0.1;

        return { 
          ...person, 
          x: newX, 
          y: newY, 
          vx: newVx, 
          vy: newVy,
          panicLevel: newPanicLevel,
          hue: (person.hue + (crowdPanic ? 3 : 0.3)) % 360
        };
      }));
    }, 30);

    return () => clearInterval(interval);
  }, [gameOver, gameStarted, difficulty, crowdPanic, crowdClusters]);

  useEffect(() => {
    if (gameOver || people.length === 0 || !difficulty) return;

    const settings = difficultySettings[difficulty];

    const revealThreat = () => {
      const randomPerson = people[Math.floor(Math.random() * people.length)];
      setActiveThreat(randomPerson.id);
      playThreatDetectedSound();

      // Trigger panic in nearby people
      setPeople(prev => prev.map(person => {
        if (person.id === randomPerson.id) return person;
        const dist = Math.hypot(person.x - randomPerson.x, person.y - randomPerson.y);
        if (dist < 100) {
          return { ...person, panicLevel: Math.min(1, person.panicLevel + 0.3) };
        }
        return person;
      }));

      if (settings.effects.includes('decoys') && Math.random() > 0.5) {
        const numDecoys = difficulty === 'hard' ? 3 : difficulty === 'medium' ? 2 : 1;
        const newDecoys = [];
        for (let i = 0; i < numDecoys; i++) {
          const decoyPerson = people[Math.floor(Math.random() * people.length)];
          if (decoyPerson.id !== randomPerson.id && !newDecoys.includes(decoyPerson.id)) {
            newDecoys.push(decoyPerson.id);
          }
        }
        setDecoys(newDecoys);
        setTimeout(() => setDecoys([]), settings.revealTime * 0.7);
      }

      setTimeout(() => {
        setActiveThreat(prev => {
          if (prev === randomPerson.id) {
            setMissed(m => {
              const newMissed = m + 1;
              if (newMissed >= settings.maxMissed) {
                setGameOver(true);
                saveHighScore(difficulty, score);
              }
              return newMissed;
            });
            setCombo(0);
            return null;
          }
          return prev;
        });
        setDecoys([]);
      }, settings.revealTime);
    };

    revealThreat();
    const interval = setInterval(revealThreat, settings.interval);
    return () => clearInterval(interval);
  }, [people.length, gameOver, difficulty]);

  const useEMP = () => {
    if (empCooldown) return;
    setEmpActive(true);
    setGlitchEffect(false);
    setStaticNoise(false);
    setSmokeEffect(false);
    playEmpSound();
    triggerScreenShake(8);
    setTimeout(() => setEmpActive(false), 3000);
    setEmpCooldown(true);
    setTimeout(() => setEmpCooldown(false), 15000);
  };

  const useScanner = () => {
    if (scannerCooldown) return;
    setScannerActive(true);
    playScannerSound();
    setTimeout(() => setScannerActive(false), 2000);
    setScannerCooldown(true);
    setTimeout(() => setScannerCooldown(false), 20000);
  };

  const handlePersonClick = (personId: number, x: number, y: number) => {
    if (gameOver) return;

    const isRealThreat = personId === activeThreat;

    setClickEffect({ x, y, success: isRealThreat });
    setTimeout(() => setClickEffect(null), 400);

    if (isRealThreat) {
      setScore(s => s + 1);
      setCombo(c => c + 1);
      setActiveThreat(null);
      setDecoys([]);
      playHitSound();
      createParticles(x, y, '#22c55e', 12);
      triggerScreenShake(3);
      
      if (comboTimeoutRef.current) clearTimeout(comboTimeoutRef.current);
      comboTimeoutRef.current = setTimeout(() => setCombo(0), 3000);
    } else {
      const settings = difficultySettings[difficulty];
      setMissed(m => {
        const newMissed = m + 1;
        if (newMissed >= settings.maxMissed) {
          setGameOver(true);
          saveHighScore(difficulty, score);
        }
        return newMissed;
      });
      setCombo(0);
      playMissSound();
      createParticles(x, y, '#ef4444', 8);
      triggerScreenShake(5);
    }
  };

  const resetGame = () => {
    setGameStarted(false);
    setDifficulty(null);
    setPeople([]);
    setActiveThreat(null);
    setDecoys([]);
    setGlitchEffect(false);
    setStaticNoise(false);
    setSmokeEffect(false);
    setCrowdPanic(false);
    setEmpActive(false);
    setScannerActive(false);
    setEmpCooldown(false);
    setScannerCooldown(false);
    setTimeLeft(null);
    setNewHighScore(false);
    setParticles([]);
    setFogEffect(false);
    setInterference(false);
    setShowLeaderboard(false);
    setCrowdClusters([]);
    setVisualNoise(false);
    setTargetCamouflage(false);
    
    // Clear any pending timeouts
    if (comboTimeoutRef.current) {
      clearTimeout(comboTimeoutRef.current);
      comboTimeoutRef.current = null;
    }
  };

  if (!gameStarted) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-8">
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl p-8 max-w-6xl w-full border border-cyan-500/30">
          <div className="text-center mb-8">
            <Shield className="mx-auto text-cyan-400 mb-4 animate-pulse" size={80} />
            <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-4">
              CYBER HUNT
            </h1>
            <p className="text-gray-400 text-lg">Advanced Threat Detection System v3.0</p>
          </div>

          <div className="mb-8">
            <p className="text-gray-300 text-center mb-6 text-xl">Select Mission Difficulty</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <button
                onClick={() => initializeGame('easy')}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-8 px-6 rounded-xl transition transform hover:scale-105 shadow-lg border border-green-400/50"
              >
                <div className="text-3xl mb-3">EASY MODE</div>
                <div className="text-sm opacity-90 mb-3">6 Targets • 7s Detection • 6 Misses</div>
                <div className="text-xs opacity-75 mb-4">Sparse crowd • Single cluster • Radar assistance • Clear visuals</div>
                {highScores.easy > 0 && (
                  <div className="text-sm mt-3 text-yellow-300">🏆 High Score: {highScores.easy}</div>
                )}
              </button>

              <button
                onClick={() => initializeGame('medium')}
                className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-500 hover:to-orange-500 text-white font-bold py-8 px-6 rounded-xl transition transform hover:scale-105 shadow-lg border border-yellow-400/50"
              >
                <div className="text-3xl mb-3">MEDIUM MODE</div>
                <div className="text-sm opacity-90 mb-3">25 Targets • 4.5s Detection • 4 Misses</div>
                <div className="text-xs opacity-75 mb-4">Moderate crowd • 3 clusters • Glitches • Visual noise • Decoys</div>
                {highScores.medium > 0 && (
                  <div className="text-sm mt-3 text-yellow-300">🏆 High Score: {highScores.medium}</div>
                )}
              </button>

              <button
                onClick={() => initializeGame('hard')}
                className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white font-bold py-8 px-6 rounded-xl transition transform hover:scale-105 shadow-lg border border-red-400/50"
              >
                <div className="text-3xl mb-3">HARD MODE</div>
                <div className="text-sm opacity-90 mb-3">60 Targets • 2.5s Detection • 2 Misses • 45s Timer</div>
                <div className="text-xs opacity-75 mb-4">Dense crowd • 5 clusters • Heavy camouflage • All disturbances</div>
                {highScores.hard > 0 && (
                  <div className="text-sm mt-3 text-yellow-300">🏆 High Score: {highScores.hard}</div>
                )}
              </button>
            </div>
          </div>
          
          <div className="text-center">
            <button
              onClick={() => setShowLeaderboard(true)}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-4 px-8 rounded-xl transition transform hover:scale-105 shadow-lg border border-purple-400/50 text-lg"
            >
              🏆 LEADERBOARD
            </button>
          </div>
        </div>
      </div>
    );
  }

  const settings = difficultySettings[difficulty];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-8">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl p-8 max-w-5xl border border-cyan-500/30">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 flex items-center gap-3">
              <Shield className="text-cyan-400" size={40} />
              CYBER HUNT
            </h1>
            <div className="text-sm mt-1 font-semibold uppercase text-cyan-400">
              {difficulty} MODE {crowdPanic && '- CROWD PANIC!'}
            </div>
          </div>
          <div className="flex gap-4">
            {difficulty === 'hard' && timeLeft !== null && (
              <div className={`px-6 py-3 rounded-lg shadow-lg border font-bold text-2xl ${
                timeLeft <= 10 
                  ? 'bg-gradient-to-r from-red-600 to-pink-600 border-red-400/50 animate-pulse text-white' 
                  : 'bg-gradient-to-r from-purple-600 to-indigo-600 border-purple-400/50 text-white'
              }`}>
                <div className="text-xs opacity-75">TIME</div>
                <div>{timeLeft}s</div>
              </div>
            )}
            <div className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6 py-3 rounded-lg shadow-lg border border-cyan-400/50">
              <div className="text-xs opacity-75">ELIMINATED</div>
              <div className="text-2xl">{score}</div>
            </div>
            <div className="bg-gradient-to-r from-red-600 to-pink-600 text-white px-6 py-3 rounded-lg shadow-lg border border-red-400/50">
              <div className="text-xs opacity-75">ESCAPED</div>
              <div className="text-2xl">{missed}/{settings.maxMissed}</div>
            </div>
          </div>
        </div>

        <div className="flex gap-4 mb-4">
          <button
            onClick={useEMP}
            disabled={empCooldown}
            className={`flex-1 py-3 px-6 rounded-lg font-bold transition transform hover:scale-105 ${
              empCooldown 
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500 border border-purple-400/50'
            }`}
          >
            <Zap className="inline mr-2" size={20} />
            EMP PULSE {empCooldown && '(15s)'}
          </button>
          <button
            onClick={useScanner}
            disabled={scannerCooldown}
            className={`flex-1 py-3 px-6 rounded-lg font-bold transition transform hover:scale-105 ${
              scannerCooldown 
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:from-blue-500 hover:to-cyan-500 border border-blue-400/50'
            }`}
          >
            <Radio className="inline mr-2" size={20} />
            SCANNER {scannerCooldown && '(20s)'}
          </button>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`py-3 px-4 rounded-lg font-bold transition transform hover:scale-105 ${
              soundEnabled 
                ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-500 hover:to-emerald-500 border border-green-400/50' 
                : 'bg-gradient-to-r from-gray-600 to-gray-700 text-white hover:from-gray-500 hover:to-gray-600 border border-gray-400/50'
            }`}
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
          <button
            onClick={resetGame}
            className="py-3 px-4 rounded-lg font-bold transition transform hover:scale-105 bg-gradient-to-r from-red-600 to-pink-600 text-white hover:from-red-500 hover:to-pink-500 border border-red-400/50"
          >
            EXIT
          </button>
        </div>

        {combo > 1 && (
          <div className="text-center mb-4">
            <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 animate-pulse">
              <Zap className="inline text-yellow-400" size={32} /> COMBO x{combo} <Zap className="inline text-orange-400" size={32} />
            </span>
          </div>
        )}

        <div 
          id="game-area"
          className={`bg-gradient-to-br from-slate-950 to-slate-900 rounded-xl border-2 border-cyan-500/30 relative overflow-hidden shadow-inner cursor-crosshair transition-transform duration-200 ${
            screenShake ? 'animate-pulse' : ''
          }`}
          style={{ 
            width: '800px', 
            height: '500px',
            transform: screenShake ? 'translate(2px, 2px)' : 'translate(0, 0)'
          }}
        >
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'linear-gradient(rgba(6, 182, 212, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(6, 182, 212, 0.3) 1px, transparent 1px)',
            backgroundSize: '50px 50px'
          }} />

          <div 
            className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50 blur-sm"
            style={{ top: `${scanLine}px` }}
          />

          {glitchEffect && !empActive && (
            <div className="absolute inset-0 bg-red-500 opacity-20 animate-pulse pointer-events-none z-30" 
              style={{ mixBlendMode: 'screen' }} />
          )}

          {staticNoise && !empActive && (
            <div className="absolute inset-0 pointer-events-none z-30 opacity-40 bg-gray-700" />
          )}

          {smokeEffect && !empActive && (
            <div className="absolute inset-0 pointer-events-none z-30">
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-800/50 to-transparent opacity-70 blur-2xl" />
              <Wind className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-gray-500 opacity-30 animate-pulse" size={200} />
            </div>
          )}

          {fogEffect && !empActive && (
            <div className="absolute inset-0 pointer-events-none z-30">
              <div className="absolute inset-0 bg-gradient-to-b from-gray-300/20 via-gray-400/30 to-gray-500/40 opacity-60 blur-3xl" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-40 animate-pulse" />
            </div>
          )}

          {interference && !empActive && (
            <div className="absolute inset-0 pointer-events-none z-30">
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-blue-500/10 to-green-500/10 opacity-50 animate-pulse" />
              <div className="absolute inset-0" style={{
                background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,0,0,0.1) 2px, rgba(255,0,0,0.1) 4px)'
              }} />
            </div>
          )}

          {visualNoise && !empActive && (
            <div className="absolute inset-0 pointer-events-none z-30">
              <div className="absolute inset-0 opacity-30">
                {[...Array(50)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 2}s`,
                      animationDuration: `${0.5 + Math.random() * 1}s`
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Crowd Clusters Visualization */}
          {crowdClusters.map(cluster => (
            <div
              key={cluster.id}
              className="absolute pointer-events-none z-5 opacity-20"
              style={{
                left: `${cluster.x - cluster.size/2}px`,
                top: `${cluster.y - cluster.size/2}px`,
                width: `${cluster.size}px`,
                height: `${cluster.size}px`,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 70%)',
                border: '1px dashed rgba(6, 182, 212, 0.3)'
              }}
            />
          ))}

          {radarPulse && difficulty === 'easy' && activeThreat && (
            <div className="absolute inset-0 pointer-events-none z-25">
              {people.filter(p => p.id === activeThreat).map(person => (
                <div
                  key={person.id}
                  className="absolute border-4 border-yellow-400 rounded-full animate-ping opacity-50"
                  style={{
                    left: `${person.x - 40}px`,
                    top: `${person.y - 40}px`,
                    width: '80px',
                    height: '80px',
                  }}
                />
              ))}
            </div>
          )}

          {scannerActive && activeThreat && (
            <div className="absolute inset-0 pointer-events-none z-25">
              {people.filter(p => p.id === activeThreat).map(person => (
                <div
                  key={person.id}
                  className="absolute"
                  style={{
                    left: `${person.x - 50}px`,
                    top: `${person.y - 50}px`,
                  }}
                >
                  <Eye className="text-cyan-400 animate-pulse" size={100} strokeWidth={1} />
                </div>
              ))}
            </div>
          )}

          <div className="absolute inset-0 pointer-events-none">
            {[...Array(30)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-cyan-400 rounded-full animate-pulse"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  opacity: Math.random() * 0.5,
                  animationDelay: `${Math.random() * 2}s`
                }}
              />
            ))}
          </div>

          {people.map(person => {
            const isThreat = activeThreat === person.id;
            const isDecoy = decoys.includes(person.id);
            const isSuspicious = person.isSuspicious && difficulty === 'medium' && !isThreat;
            const isPanicked = person.panicLevel > 0.3;
            const isCamouflaged = targetCamouflage && isThreat && Math.random() < 0.3;

            return (
              <div
                key={person.id}
                onClick={() => handlePersonClick(person.id, person.x, person.y)}
                className={`absolute cursor-pointer transition-all duration-200 ${
                  isThreat ? 'z-20' : 'z-10'
                }`}
                style={{
                  left: `${person.x - person.size/2}px`,
                  top: `${person.y - person.size/2}px`,
                  width: `${person.size}px`,
                  height: `${person.size}px`,
                  transform: isThreat ? 'scale(1.8)' : isDecoy ? 'scale(1.5)' : isPanicked ? 'scale(1.2)' : 'scale(1)',
                  opacity: isCamouflaged ? 0.4 : 1,
                }}
              >
                <div 
                  className="w-full h-full rounded-full relative flex items-center justify-center"
                  style={{
                    background: isThreat
                      ? 'radial-gradient(circle, rgba(239, 68, 68, 1) 0%, rgba(220, 38, 38, 1) 100%)'
                      : isDecoy 
                      ? 'radial-gradient(circle, rgba(251, 146, 60, 1) 0%, rgba(234, 88, 12, 1) 100%)'
                      : isSuspicious
                      ? 'radial-gradient(circle, rgba(234, 179, 8, 1) 0%, rgba(202, 138, 4, 1) 100%)'
                      : isPanicked
                      ? `radial-gradient(circle, hsl(${person.hue}, 80%, 70%) 0%, hsl(${person.hue}, 90%, 50%) 100%)`
                      : `radial-gradient(circle, hsl(${person.hue}, 70%, 60%) 0%, hsl(${person.hue}, 80%, 40%) 100%)`,
                    boxShadow: isThreat
                      ? '0 0 30px 10px rgba(239, 68, 68, 0.8), 0 0 60px 20px rgba(220, 38, 38, 0.4), inset 0 0 10px rgba(0,0,0,0.5)'
                      : isDecoy
                      ? '0 0 25px 8px rgba(251, 146, 60, 0.6), 0 0 50px 15px rgba(234, 88, 12, 0.3), inset 0 0 8px rgba(0,0,0,0.4)'
                      : isSuspicious
                      ? '0 0 15px 5px rgba(234, 179, 8, 0.5)'
                      : isPanicked
                      ? '0 0 15px 5px rgba(255, 255, 255, 0.4), inset 0 0 8px rgba(0,0,0,0.3)'
                      : '0 0 10px 2px rgba(6, 182, 212, 0.3), inset 0 0 5px rgba(0,0,0,0.5)',
                    border: isThreat ? '2px solid #fca5a5' : isDecoy ? '2px solid #fdba74' : isPanicked ? '2px solid rgba(255,255,255,0.6)' : '1px solid rgba(6, 182, 212, 0.5)',
                    filter: isCamouflaged ? 'blur(1px)' : 'none',
                  }}
                >
                  {isThreat && !isCamouflaged && (
                    <>
                      <AlertTriangle className="text-white animate-pulse" size={14} />
                      <div className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping" />
                    </>
                  )}
                  {isDecoy && (
                    <div className="absolute inset-0 rounded-full border-2 border-orange-400 animate-ping opacity-50" />
                  )}
                  {isPanicked && !isThreat && !isDecoy && (
                    <div className="absolute inset-0 rounded-full border-2 border-white animate-pulse opacity-30" />
                  )}
                  {isCamouflaged && (
                    <div className="absolute inset-0 rounded-full border-2 border-gray-400 animate-pulse opacity-20" />
                  )}
                </div>
              </div>
            );
          })}

          <div
            className="absolute pointer-events-none z-30"
            style={{
              left: `${scanner.x}px`,
              top: `${scanner.y}px`,
              transform: 'translate(-50%, -50%)'
            }}
          >
            <Crosshair className="text-cyan-400 opacity-70" size={40} strokeWidth={1.5} />
            <div className="absolute inset-0 border border-cyan-400 rounded-full animate-ping opacity-30" />
          </div>

          {clickEffect && (
            <div
              className="absolute pointer-events-none z-40"
              style={{
                left: `${clickEffect.x}px`,
                top: `${clickEffect.y}px`,
                transform: 'translate(-50%, -50%)'
              }}
            >
              {clickEffect.success ? (
                <Target className="text-green-400 animate-ping" size={48} strokeWidth={3} />
              ) : (
                <div className="text-red-400 animate-ping text-4xl font-bold">×</div>
              )}
            </div>
          )}

          {/* Particle Effects */}
          {particles.map(particle => (
            <div
              key={particle.id}
              className="absolute pointer-events-none z-35"
              style={{
                left: `${particle.x}px`,
                top: `${particle.y}px`,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                backgroundColor: particle.color,
                borderRadius: '50%',
                opacity: particle.life,
                transform: 'translate(-50%, -50%)',
                boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`
              }}
            />
          ))}
        </div>

        <div className="mt-6 text-center">
          <p className="text-lg font-semibold text-cyan-400 mb-2">
            <AlertTriangle className="inline mr-2" size={20} />
            Eliminate hostile targets marked with RED
          </p>
          <p className="text-sm text-gray-400">
            Detection window: {settings.revealTime/1000}s • Maximum escapes: {settings.maxMissed}
          </p>
        </div>

        {gameOver && (
          <div className="absolute inset-0 bg-black/90 flex items-center justify-center rounded-xl">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl p-12 max-w-md border border-cyan-500/30 text-center">
              <Skull className="mx-auto text-red-400 mb-6 animate-pulse" size={80} />
              <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-pink-500 mb-4">
                MISSION FAILED
              </h2>
              {newHighScore && (
                <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 mb-4 animate-pulse">
                  🏆 NEW HIGH SCORE! 🏆
                </div>
              )}
              <div className="space-y-4 mb-8">
                <div className="text-2xl font-bold text-cyan-400">
                  Final Score: {score}
                </div>
                <div className="text-lg text-gray-300">
                  Targets Eliminated: {score}
                </div>
                <div className="text-lg text-gray-300">
                  Targets Escaped: {missed}
                </div>
                {combo > 0 && (
                  <div className="text-lg text-yellow-400">
                    Best Combo: x{combo}
                  </div>
                )}
                <div className="text-lg text-yellow-300">
                  High Score: {highScores[difficulty]}
                </div>
              </div>
              <div className="space-y-3">
                <button
                  onClick={resetGame}
                  className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-4 px-8 rounded-xl transition transform hover:scale-105 shadow-lg border border-cyan-400/50"
                >
                  NEW MISSION
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="w-full bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white font-bold py-3 px-8 rounded-xl transition transform hover:scale-105 shadow-lg border border-gray-400/50"
                >
                  MAIN MENU
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Leaderboard Modal */}
        {showLeaderboard && (
          <div className="absolute inset-0 bg-black/90 flex items-center justify-center rounded-xl z-50">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl p-8 max-w-2xl w-full mx-4 border border-cyan-500/30">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                  🏆 LEADERBOARD
                </h2>
                <button
                  onClick={() => setShowLeaderboard(false)}
                  className="text-gray-400 hover:text-white text-2xl font-bold"
                >
                  ×
                </button>
              </div>
              
              {leaderboard.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-lg mb-2">No scores yet!</div>
                  <div className="text-gray-500 text-sm">Play the game to appear on the leaderboard</div>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {leaderboard.map((entry, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-4 rounded-lg border ${
                        index === 0 
                          ? 'bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border-yellow-400/50' 
                          : index === 1 
                          ? 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 border-gray-400/50'
                          : index === 2
                          ? 'bg-gradient-to-r from-orange-600/20 to-red-600/20 border-orange-400/50'
                          : 'bg-gradient-to-r from-slate-700/20 to-slate-800/20 border-slate-600/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`text-2xl font-bold ${
                          index === 0 ? 'text-yellow-400' : 
                          index === 1 ? 'text-gray-300' : 
                          index === 2 ? 'text-orange-400' : 'text-gray-400'
                        }`}>
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                        </div>
                        <div>
                          <div className="text-white font-bold text-lg">{entry.name}</div>
                          <div className="text-gray-400 text-sm capitalize">{entry.difficulty} Mode</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-cyan-400 font-bold text-xl">{entry.score}</div>
                        <div className="text-gray-500 text-xs">{entry.date}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="mt-6 text-center">
                <button
                  onClick={() => setShowLeaderboard(false)}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3 px-8 rounded-xl transition transform hover:scale-105 shadow-lg border border-cyan-400/50"
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CyberHunt;