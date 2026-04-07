# Anto Sound Garden

An interactive sound garden where you plant flowers and trees that produce looping sounds. Each plant type has its own unique synthesized sound created with the Web Audio API.

Sister project to [Anto Drum Box](https://github.com/hugozap/anto-drum-box).

## How to Play

1. Select a plant type from the toolbar at the top
2. Click anywhere on the garden canvas to plant it
3. Press Play to hear your garden come alive
4. Right-click on a plant to remove it
5. Use "Limpiar" to clear the entire garden

## Plant Types

- Cherry Blossom - bell tone
- Hibiscus - soft pad
- Sunflower - pluck
- Tulip - chime
- Mushroom - bass note

## Running Locally

```bash
npx serve . -l 3336
```

Then open http://localhost:3336

## Running Tests

```bash
npm install
npx playwright install chromium
npx playwright test --reporter=list
```

## Tech Stack

- Vanilla HTML/CSS/JS (ES modules)
- Web Audio API for sound synthesis
- Canvas 2D for garden rendering
- No build tools, no dependencies
