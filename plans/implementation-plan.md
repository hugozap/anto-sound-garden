# Anto Sound Garden - Implementation Plan

## Overview
Interactive sound garden where you plant flowers/trees that produce looping sounds. Sister project to "Anto Drum Box" sharing the same visual design language.

## Architecture

### Files
- `index.html` - Main page with toolbar, garden canvas, controls
- `style.css` - All styles matching Anto Drum Box design language
- `app.js` - Main logic, garden interaction, event handling
- `sounds.js` - Web Audio API sound synthesis for each plant type
- `garden.js` - Canvas rendering and plant management
- `playwright.config.js` - Test configuration (port 3336)
- `test.spec.js` - Playwright tests

### Plant Types
1. Flower (cherry blossom) - bell tone
2. Hibiscus - soft pad
3. Sunflower - pluck sound
4. Tulip - chime
5. Mushroom - bass note

### Features
- Toolbar with 5 plant type buttons
- Click canvas to plant selected type
- Plants loop their sound every 2s (staggered)
- Right-click to remove plants
- Play/Pause toggle
- Clear garden button
- Plants glow/pulse when producing sound
- Animated grass at bottom of canvas

### Design
- Same color palette, fonts, and visual style as Anto Drum Box
- Fredoka font from Google Fonts
- Dark purple gradient background with animated bubbles
- Decorative stars and hearts
- "Hecho con amor para Anto" footer

### Tech
- Vanilla HTML/CSS/JS with ES modules
- Web Audio API for synthesis
- Canvas 2D for garden rendering
- No build tools or dependencies
