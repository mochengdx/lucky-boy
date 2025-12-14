import TWEEN from "@tweenjs/tween.js";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useLotteryTableStore } from "./useLotteryTableStore";
import { AudioController } from "./utils/audio";

const CARD_THEME_COLORS = [
  { border: "#42C2FF", background: "#254E70" },
  { border: "#B762FE", background: "#6A3B9E" },
  { border: "#C1FF72", background: "#709E3B" },
  { border: "#FF85E1", background: "#A14E87" }
];

export function useLotteryTableScene(containerRef: React.RefObject<HTMLDivElement | null>) {
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const tableGroupRef = useRef<THREE.Group | null>(null);
  const cardsRef = useRef<THREE.Mesh[]>([]);
  const animRef = useRef<number | null>(null);
  const homePositionRef = useRef(new THREE.Vector3(0, 200, 2500));
  const gridCenterRef = useRef(new THREE.Vector3(0, 0, 0));

  const { visibleUsers, getCachedTexture, setCachedTexture, config } = useLotteryTableStore();

  // 1. Initialize Scene
  useEffect(() => {
    if (!containerRef.current) return;

    // Setup Scene
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050510, 0.0002);
    sceneRef.current = scene;

    // Setup Camera
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 1, 10000);
    camera.position.z = 2500;
    camera.position.y = 0; // Center Y
    cameraRef.current = camera;

    // Setup Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0x00ffff, 1, 2000);
    pointLight.position.set(500, 500, 500);
    scene.add(pointLight);

    // Table Group
    const tableGroup = new THREE.Group();
    tableGroupRef.current = tableGroup;
    scene.add(tableGroup);

    // Animation Loop
    const animate = (time: number) => {
      animRef.current = requestAnimationFrame(animate);
      TWEEN.update(time);
      renderer.render(scene, camera);
    };
    animRef.current = requestAnimationFrame(animate);

    // Resize Handler
    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = window.innerWidth / window.innerHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", handleResize);
      if (containerRef.current && rendererRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
      }
      renderer.dispose();
    };
  }, [containerRef]);

  // 2. Helper: Create Texture
  function lazyCreateTexture(user: any) {
    const cached = getCachedTexture(user.id);
    if (cached) return cached;

    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 320; // Adjusted for card aspect ratio
    const ctx = canvas.getContext("2d");
    if (!ctx) return new THREE.Texture();

    const theme = CARD_THEME_COLORS[Math.floor(Math.random() * CARD_THEME_COLORS.length)];

    // Background
    ctx.fillStyle = theme.background;
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 4;
    ctx.beginPath();

    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(5, 5, 246, 310, 15);
    } else {
      ctx.rect(5, 5, 246, 310);
    }

    ctx.fill();
    ctx.stroke();

    // Avatar
    // Use config.avatarSize (ratio relative to card width 256 in canvas space)
    // Canvas width is 256.
    const avatarSize = config.avatarSize ? config.avatarSize * 256 : 120;
    const avatarY = 60;
    const avatarX = 128;

    // Draw avatar placeholder circle
    ctx.beginPath();
    ctx.arc(avatarX, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
    ctx.fillStyle = "#000";
    ctx.fill();
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.closePath();

    // Load image async
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = user.avatarUrl;
    img.onload = () => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(avatarX, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, avatarX - avatarSize / 2, avatarY, avatarSize, avatarSize);
      ctx.restore();

      // Update texture
      const tex = getCachedTexture(user.id);
      if (tex) tex.needsUpdate = true;
    };

    // Name
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    const fontSize = config.nicknameFontSize || 32;
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = "center";
    ctx.fillText(user.name, 128, 260);

    // UID
    ctx.fillStyle = theme.border;
    ctx.font = "20px Arial";
    ctx.textAlign = "right";
    ctx.fillText(user.id, 240, 40);

    const texture = new THREE.CanvasTexture(canvas);
    setCachedTexture(user.id, texture);
    return texture;
  }

  // 3. Update Cards (when visibleUsers changes)
  useEffect(() => {
    if (!tableGroupRef.current) return;

    // Filter users based on config.cardCount
    const maxUsers = config.cardCount || visibleUsers.length;

    // Calculate Layout (Cols & Rows) to enforce 16:9 Aspect Ratio
    const targetAspect = 16 / 9;
    let cols: number, rows: number;

    if (config.tableColumns > 0) {
      cols = config.tableColumns;
      // Enforce rectangular shape by flooring the rows
      // This ensures cols * rows <= maxUsers
      rows = Math.floor(maxUsers / cols);
      rows = Math.max(rows, 1);
    } else {
      // Auto-calculate to fit 16:9
      // We want to find a (cols, rows) pair such that:
      // 1. cols * rows <= maxUsers (we truncate excess)
      // 2. cols > rows (rectangular, landscape)
      // 3. We maximize cols * rows (use as many cards as possible)
      // 4. Aspect ratio is close to targetAspect

      let bestCols = 1;
      let bestRows = 1;
      let maxCount = 0;
      let bestAspectDiff = Infinity;

      // Iterate through possible row counts
      // We want rows < cols.
      // Max rows is sqrt(maxUsers).
      const maxPossibleRows = Math.floor(Math.sqrt(maxUsers));

      for (let r = 1; r <= maxPossibleRows + 2; r++) {
        // +2 to be safe
        // We want cols >= r.
        // And cols * r <= maxUsers (strictly, or we can allow slightly less)
        // Let's find the max cols for this r such that cols * r <= maxUsers
        const c = Math.floor(maxUsers / r);

        if (c < r) continue; // Enforce landscape (cols >= rows)

        const count = r * c;
        if (count <= 0) continue;

        const currentAspect = c / r;
        const aspectDiff = Math.abs(currentAspect - targetAspect);

        // Scoring:
        // Primary: Maximize count
        // Secondary: Minimize aspect diff

        if (count > maxCount) {
          maxCount = count;
          bestCols = c;
          bestRows = r;
          bestAspectDiff = aspectDiff;
        } else if (count === maxCount) {
          if (aspectDiff < bestAspectDiff) {
            bestCols = c;
            bestRows = r;
            bestAspectDiff = aspectDiff;
          }
        }
      }

      cols = bestCols;
      rows = bestRows;
    } // Calculate Final Display Count (Must be a full rectangle)
    const displayCount = cols * rows;
    const displayUsers = visibleUsers.slice(0, displayCount);

    // Rebuild cards if count changes significantly or init
    if (cardsRef.current.length !== displayUsers.length) {
      // Clear old
      cardsRef.current.forEach((c) => {
        c.geometry.dispose();
        if ((c.material as THREE.Material).dispose) (c.material as THREE.Material).dispose();
        else if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
      });
      tableGroupRef.current.clear();
      cardsRef.current = [];

      // Calculate Dynamic Layout
      const aspect = window.innerWidth / window.innerHeight;

      const cardW = config.cardWidth;
      const cardH = config.cardHeight;
      const gap = 20;

      const gridWidth = cols * (cardW + gap) - gap;
      const gridHeight = rows * (cardH + gap) - gap;

      // Center the grid
      const startX = -gridWidth / 2 + cardW / 2;
      const startY = gridHeight / 2 - cardH / 2; // Start from top

      // Update Grid Center for camera lookAt
      gridCenterRef.current.set(0, 0, 0);

      // Calculate Scale to Fit at Z=2500 (Fixed Camera Distance)
      const fov = 40;
      const dist = 2500;
      const vFovRad = (fov * Math.PI) / 180;
      const visibleHeight = 2 * Math.tan(vFovRad / 2) * dist;
      const visibleWidth = visibleHeight * aspect;

      const padding = 0.9; // 90% fit
      // Calculate required scale to fit grid into visible area
      const scaleX = (visibleWidth * padding) / gridWidth;
      const scaleY = (visibleHeight * padding) / gridHeight;
      // Use the smaller scale to ensure it fits. Limit max scale to 1 to avoid overly large cards.
      const scale = Math.min(scaleX, scaleY, 1);

      // Apply scale to group
      tableGroupRef.current.scale.set(scale, scale, scale);

      // Set Home Position to fixed Z=2500
      homePositionRef.current.set(0, 0, 2500);

      // Move camera to home
      if (cameraRef.current) {
        new TWEEN.Tween(cameraRef.current.position)
          .to({ x: 0, y: 0, z: 2500 }, 1000)
          .easing(TWEEN.Easing.Cubic.Out)
          .start();
        cameraRef.current.lookAt(0, 0, 0);
      }

      // Create new
      displayUsers.forEach((user, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);

        const x = startX + col * (cardW + gap);
        const y = startY - row * (cardH + gap);
        const z = 0;

        const geometry = new THREE.PlaneGeometry(cardW, cardH);
        const canvas = lazyCreateTexture(user);

        const material = new THREE.MeshBasicMaterial({
          map: canvas,
          side: THREE.DoubleSide,
          transparent: true
        });

        const card = new THREE.Mesh(geometry, material);
        card.position.set(x, y, z);

        card.userData = { id: user.id, data: user, originalPos: new THREE.Vector3(x, y, z) };

        tableGroupRef.current?.add(card);
        cardsRef.current.push(card);
      });
    }
  }, [visibleUsers, config.cardWidth, config.cardHeight, config.cardCount, config.tableColumns]);

  // 4. Animation Control
  const isSpinningRef = useRef(false);
  const stopRequestedRef = useRef(false);
  const timerRef = useRef<any>(null);

  function startSpin() {
    if (cardsRef.current.length === 0) return;
    isSpinningRef.current = true;
    stopRequestedRef.current = false;

    // Reset styles
    cardsRef.current.forEach((c) => {
      (c.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
      c.scale.set(1, 1, 1);
    });

    let lastIndex = -1;

    const runLoop = () => {
      if (!isSpinningRef.current) return;

      // If stop requested, break loop and start deceleration
      if (stopRequestedRef.current) {
        return;
      }

      // 1. Remove last highlight
      if (lastIndex !== -1) {
        const lastCard = cardsRef.current[lastIndex];
        if (lastCard) {
          (lastCard.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
          lastCard.scale.set(1, 1, 1);
        }
      }

      // 2. Pick next random
      let currentIndex;
      do {
        currentIndex = Math.floor(Math.random() * cardsRef.current.length);
      } while (currentIndex === lastIndex && cardsRef.current.length > 1);

      // 3. Highlight
      const currentCard = cardsRef.current[currentIndex];
      if (currentCard) {
        (currentCard.material as THREE.MeshBasicMaterial).color.setHex(0xffff00);
        currentCard.scale.set(1.1, 1.1, 1.1);
        AudioController.playTick();
      }

      lastIndex = currentIndex;
      // Use config.spinSpeedMax as interval (seconds)
      const interval = config.spinSpeedMax ? config.spinSpeedMax * 1000 : 100;
      timerRef.current = setTimeout(runLoop, interval);
    };

    runLoop();
  }

  function stopSpin(onComplete?: (winner: any) => void) {
    if (!isSpinningRef.current) return;
    stopRequestedRef.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);

    // Start deceleration
    let jumpCount = 0;
    const totalJumps = 20; // Jumps to slow down
    const winnerIndex = Math.floor(Math.random() * cardsRef.current.length);

    // Find currently highlighted card index to continue from (approximate)
    let lastIndex = -1;
    cardsRef.current.forEach((c, i) => {
      if ((c.material as THREE.MeshBasicMaterial).color.getHex() === 0xffff00) {
        lastIndex = i;
      }
    });

    function nextDecelJump() {
      // 1. Remove last highlight
      if (lastIndex !== -1) {
        const lastCard = cardsRef.current[lastIndex];
        if (lastCard) {
          (lastCard.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
          lastCard.scale.set(1, 1, 1);
        }
      }

      // 2. Finish
      if (jumpCount >= totalJumps) {
        isSpinningRef.current = false;
        highlightWinner(cardsRef.current[winnerIndex], () => {
          if (onComplete) onComplete(cardsRef.current[winnerIndex].userData.data);
        });
        return;
      }

      // 3. Calculate delay (slow down)
      const t = jumpCount / totalJumps;
      const delay = 100 + 400 * (t * t); // 100ms -> 500ms

      // 4. Pick next
      let currentIndex;
      if (jumpCount === totalJumps - 1) {
        currentIndex = winnerIndex;
      } else {
        do {
          currentIndex = Math.floor(Math.random() * cardsRef.current.length);
        } while (currentIndex === lastIndex && cardsRef.current.length > 1);
      }

      // 5. Highlight
      const currentCard = cardsRef.current[currentIndex];
      if (currentCard) {
        (currentCard.material as THREE.MeshBasicMaterial).color.setHex(0xffff00);
        currentCard.scale.set(1.1, 1.1, 1.1);
        AudioController.playTick();
      }

      lastIndex = currentIndex;
      jumpCount++;

      timerRef.current = setTimeout(nextDecelJump, delay);
    }

    nextDecelJump();
  }

  function highlightWinner(card: THREE.Mesh, onAnimationComplete?: () => void) {
    if (!card || !cameraRef.current) {
      if (onAnimationComplete) onAnimationComplete();
      return;
    }

    // Winner style
    (card.material as THREE.MeshBasicMaterial).color.setHex(0xffd700); // Gold
    card.scale.set(1.2, 1.2, 1.2);
    card.position.z += 50; // Bring forward
    AudioController.playWin();

    // Camera move
    // Get world position of the card
    const worldPos = new THREE.Vector3();
    card.getWorldPosition(worldPos);

    const targetPos = worldPos.clone();
    targetPos.z += 800; // Distance from card

    new TWEEN.Tween(cameraRef.current.position)
      .to(targetPos, 1500)
      .easing(TWEEN.Easing.Exponential.Out)
      .onUpdate(() => {
        cameraRef.current?.lookAt(worldPos);
      })
      .onComplete(() => {
        if (onAnimationComplete) onAnimationComplete();
      })
      .start();
  }

  function resetView() {
    if (!cameraRef.current || !sceneRef.current) return;

    // Reset cards
    cardsRef.current.forEach((c) => {
      (c.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
      c.scale.set(1, 1, 1);
      if (c.userData.originalPos) c.position.copy(c.userData.originalPos);
    });

    new TWEEN.Tween(cameraRef.current.position)
      .to({ x: homePositionRef.current.x, y: homePositionRef.current.y, z: homePositionRef.current.z }, 1500)
      .easing(TWEEN.Easing.Cubic.Out)
      .onUpdate(() => {
        cameraRef.current?.lookAt(gridCenterRef.current);
      })
      .start();
  }

  // 5. Auto Swap / Rotation
  useEffect(() => {
    if (!config.swapInterval || config.swapInterval <= 0) return;
    if (config.swapCount <= 0) return;

    const interval = setInterval(() => {
      // Only swap if IDLE (not spinning)
      if (useLotteryTableStore.getState().state === "IDLE") {
        useLotteryTableStore.getState().rotateUsers(config.swapCount);
      }
    }, config.swapInterval);

    return () => clearInterval(interval);
  }, [config.swapInterval, config.swapCount]);

  return {
    startSpin,
    stopSpin,
    resetView
  };
}
