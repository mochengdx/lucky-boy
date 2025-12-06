# Lucky Boy

**Lucky Boy** is a project containing interactive 3D components, primarily focusing on lottery and visualization tools.

## Packages

### PlanetStar (`@lucky-boy/planet-star`)

A specialized 3D lottery component featuring a rotating planet of user cards.

- **Location**: `packages/planet-star`
- **Key Tech**: React, Three.js, Zustand
- **Features**:
  - 3D Visualization of user cards on a sphere
  - Lottery Logic (Start, Stop, Winner Selection)
  - Screen Recording & Screenshot tools
  - Async Data Loading

## Development

### Installation

```bash
pnpm install
```

### Running Apps

To run the example/demo app (now under `apps`), use:

```bash
pnpm dev:apps
```

### Building

```bash
pnpm build:core
```
