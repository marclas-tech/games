# 🎯 Cyber Hunt - Advanced Threat Detection System

A cyberpunk-themed target elimination game built with React, TypeScript, and Tailwind CSS. Test your reflexes and tactical skills in this high-tech surveillance simulation!

## 🚀 Features

### 🎮 Gameplay
- **Three Difficulty Levels**: Easy, Medium, and Hard modes with increasing complexity
- **Dynamic Target System**: Moving targets with realistic physics and collision detection
- **Special Effects**: Screen glitches, static noise, smoke effects, and crowd panic
- **Power-ups**: EMP Pulse and Scanner abilities with cooldown mechanics
- **Combo System**: Chain eliminations for higher scores

### 🎨 Visual Effects
- **Particle System**: Dynamic particle effects on hits and misses
- **Screen Shake**: Immersive feedback for actions
- **Glowing Effects**: Cyberpunk-style neon glows and animations
- **Real-time Scanning**: Animated crosshair and scanning lines

### 🔊 Audio
- **Web Audio API**: Procedural sound effects for all actions
- **Sound Toggle**: Enable/disable audio with visual indicator
- **Dynamic Audio**: Different sounds for hits, misses, and special abilities

### 🏆 Scoring System
- **High Score Tracking**: Persistent high scores for each difficulty
- **Local Storage**: Scores saved automatically in browser
- **New High Score Celebration**: Special effects when achieving new records

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Open in Browser**
   - The game will automatically open at `http://localhost:3000`
   - Or manually navigate to the provided URL

### Build for Production

```bash
npm run build
npm run preview
```

## 🎯 How to Play

### Objective
Eliminate hostile targets (marked in RED) before they escape. Avoid clicking on innocent civilians or decoy targets.

### Controls
- **Mouse**: Move crosshair and click to eliminate targets
- **EMP Pulse**: Clears all visual effects (15s cooldown)
- **Scanner**: Highlights the real threat (20s cooldown)
- **Sound Toggle**: Enable/disable audio effects

### Difficulty Modes

#### 🟢 Easy Mode
- 15 targets
- 6-second detection window
- 5 allowed misses
- Radar pulse assistance
- Clear visuals

#### 🟡 Medium Mode
- 25 targets
- 4-second detection window
- 4 allowed misses
- Screen glitches and static noise
- Decoy holograms

#### 🔴 Hard Mode
- 35 targets
- 3-second detection window
- 3 allowed misses
- 60-second time limit
- Heavy distortion effects
- Crowd panic events
- Multiple decoy targets

### Scoring
- **Hit**: +1 point, extends combo
- **Miss**: Resets combo, counts as escape
- **Combo**: Chain hits for bonus points
- **High Score**: Best score per difficulty saved locally

## 🎨 Technical Features

### Performance Optimizations
- Efficient particle system with automatic cleanup
- Optimized rendering with React hooks
- Memory leak prevention with proper cleanup
- Smooth 60fps animations

### Responsive Design
- Adaptive layout for different screen sizes
- Touch-friendly controls for mobile devices
- Optimized for both desktop and mobile play

### Browser Compatibility
- Modern browsers with ES2020 support
- Web Audio API for sound effects
- Local Storage for high score persistence

## 🎵 Audio System

The game uses the Web Audio API to generate procedural sound effects:
- **Hit Sound**: High-frequency square wave burst
- **Miss Sound**: Low-frequency sawtooth wave
- **EMP Sound**: Deep bass sweep
- **Scanner Sound**: Rising sine wave tones
- **Threat Detection**: Ascending square wave sequence

## 🏗️ Project Structure

```
cyber-hunt-game/
├── src/
│   ├── main.tsx          # React entry point
│   └── index.css         # Global styles and Tailwind imports
├── sheriff_murderer_game.tsx  # Main game component
├── index.html            # HTML template
├── package.json          # Dependencies and scripts
├── vite.config.ts        # Vite configuration
├── tailwind.config.js    # Tailwind CSS configuration
├── tsconfig.json         # TypeScript configuration
└── README.md            # This file
```

## 🎮 Game Mechanics

### Target Behavior
- **Movement**: Realistic physics with velocity and collision
- **Crowd Dynamics**: Targets avoid each other and react to panic
- **Threat Marking**: Random selection with visual indicators
- **Decoy System**: False targets to increase difficulty

### Special Effects
- **Glitch**: Red screen overlay with pulsing effect
- **Static**: Gray noise overlay
- **Smoke**: Blurred overlay with wind animation
- **Panic**: Increased movement speed and color changes

### Power-ups
- **EMP Pulse**: Clears all visual effects for 3 seconds
- **Scanner**: Shows eye icon over real threat for 2 seconds

## 🚀 Future Enhancements

Potential features for future versions:
- Multiplayer mode
- Additional difficulty levels
- Customizable themes
- Achievement system
- Leaderboards
- Mobile app version

## 🐛 Troubleshooting

### Common Issues

**Game won't start:**
- Ensure all dependencies are installed: `npm install`
- Check browser console for errors
- Verify Node.js version (16+ required)

**Audio not working:**
- Click anywhere on the page to enable audio context
- Check browser audio permissions
- Try toggling sound on/off

**Performance issues:**
- Close other browser tabs
- Reduce browser zoom level
- Disable browser extensions

## 📄 License

This project is licensed under the MIT License - see the package.json file for details.

## 🤝 Contributing

Feel free to submit issues, feature requests, or pull requests to improve the game!

---

**Enjoy hunting threats in the cyberpunk future! 🎯⚡**
