# 🏓 Enhanced Pong Game

A modern, feature-rich Pong game with beautiful animations and multiple game modes.

## Features

### Game Modes
- **vs AI**: Play against an intelligent computer opponent
- **2 Players**: Local multiplayer on the same keyboard

### AI Difficulty Levels
- **Easy**: Slow reactions with frequent mistakes
- **Medium**: Moderate speed with some errors
- **Hard**: Fast and accurate AI
- **Extreme**: Near-perfect AI with advanced ball prediction

### Customization
- **Score Limit**: Set winning score from 1-20 points
- **Player Colors**: Choose custom colors for both paddles
- **Pause Feature**: Press SPACE to pause/resume

### Visual Effects
- Particle system with collision effects
- Ball trail animation
- Glowing paddles and ball
- Smooth animations throughout
- Winner celebration particles

## Controls

### Player 1
- **W**: Move up
- **S**: Move down

### Player 2 (2-Player Mode)
- **↑**: Move up
- **↓**: Move down

### General
- **SPACE**: Pause/Resume game

## How to Host

### Option 1: Simple Local Hosting (Python)

1. Open terminal/command prompt in the game folder
2. Run one of these commands:

**Python 3:**
```bash
python -m http.server 8000
```

**Python 2:**
```bash
python -m SimpleHTTPServer 8000
```

3. Open your browser and go to: `http://localhost:8000`

### Option 2: Simple Local Hosting (Node.js)

1. Install `http-server` globally:
```bash
npm install -g http-server
```

2. Run in the game folder:
```bash
http-server
```

3. Open the URL shown in terminal (usually `http://localhost:8080`)

### Option 3: VS Code Live Server

1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

### Option 4: Deploy Online (Free)

#### GitHub Pages
1. Create a GitHub repository
2. Upload all files (index.html, style.css, script.js)
3. Go to Settings → Pages
4. Select main branch and save
5. Your game will be live at: `https://yourusername.github.io/repository-name`

#### Netlify
1. Go to [netlify.com](https://netlify.com)
2. Drag and drop the game folder
3. Your game will be instantly live!

#### Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the game folder
3. Follow the prompts
4. Your game will be deployed!

## File Structure

```
pong-game/
├── index.html      # Main HTML structure
├── style.css       # All styling and animations
├── script.js       # Game logic and interactivity
└── README.md       # This file
```

## Browser Compatibility

Works on all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Game Tips

### Playing Against AI
- **Easy**: Great for beginners, AI makes lots of mistakes
- **Medium**: Good challenge for casual players
- **Hard**: Requires quick reflexes and strategy
- **Extreme**: Nearly unbeatable! Can you score even one point?

### Advanced Techniques
- Hit the ball with the edge of your paddle to change its angle dramatically
- The ball speeds up slightly with each paddle hit
- AI predicts ball trajectory on higher difficulties
- Use sharp angles to confuse the AI

## Customization Ideas

Want to modify the game? Here are some ideas:

### In `script.js`:
- Change `ball.maxSpeed` (line 27) to make the game faster/slower
- Modify `paddle.speed` (line 31) to adjust paddle movement
- Adjust `ball.radius` (line 24) for ball size

### In `style.css`:
- Change background gradients
- Modify animation speeds
- Adjust glow effects
- Change fonts and sizes

## Credits

Created with vanilla JavaScript, HTML5 Canvas, and CSS3.

## License

Free to use and modify for personal and commercial projects.

---

Enjoy the game! 🎮
