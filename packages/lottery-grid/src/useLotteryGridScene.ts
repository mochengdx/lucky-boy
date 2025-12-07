import TWEEN from "@tweenjs/tween.js";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { User } from "./types";
import { useLotteryGridStore } from "./useLotteryGridStore";

// Helper to create a card texture
const createCardTexture = (
  user: User,
  width: number,
  height: number,
  scale: number,
  avatarSize: number,
  fontSize: number
): THREE.CanvasTexture => {
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Background
    ctx.fillStyle = "rgba(0, 20, 40, 0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border
    ctx.strokeStyle = "rgba(0, 150, 255, 0.5)";
    ctx.lineWidth = 4 * scale;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);

    // Avatar placeholder (circle)
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2 - 20 * scale;
    const radius = 40 * scale * avatarSize;

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#333";
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2 * scale;
    ctx.stroke();

    // Name
    ctx.fillStyle = "#fff";
    ctx.font = `bold ${fontSize * scale}px Arial`;
    ctx.textAlign = "center";
    ctx.fillText(user.name, centerX, centerY + radius + 40 * scale);

    // Load image if available
    if (user.avatarUrl) {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = user.avatarUrl;
      img.onload = () => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, centerX - radius, centerY - radius, radius * 2, radius * 2);
        ctx.restore();
        // We need to update the texture if we were returning it, but here we are creating it synchronously.
        // In a real app, we'd handle async loading or use a texture loader.
        // For simplicity, we just draw the placeholder first.
        // To make it update, we'd need to keep a reference to the texture and set needsUpdate = true.
      };
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
};

export const useLotteryGridScene = (containerRef: React.RefObject<HTMLDivElement>) => {
  const { state, setState, config, allUsers, setVisibleUsers, setCurrentWinner, getCachedTexture, setCachedTexture } =
    useLotteryGridStore();

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cardsRef = useRef<THREE.Group | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isInitializedRef = useRef(false);
  const stateRef = useRef(state);

  // Sync state to ref for animation loop
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Initialize Scene
  useEffect(() => {
    if (!containerRef.current || isInitializedRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    if (width === 0 || height === 0) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 1, 5000);
    camera.position.z = 1500;
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
    dirLight.position.set(0, 0, 1000);
    scene.add(dirLight);

    // Cards Group
    const cardsGroup = new THREE.Group();
    scene.add(cardsGroup);
    cardsRef.current = cardsGroup;

    // Animation Loop
    const animate = (time: number) => {
      animationFrameRef.current = requestAnimationFrame(animate);
      TWEEN.update(time);

      if (stateRef.current === "SPINNING" && cardsRef.current) {
        // Simple idle animation or spin effect
        // For grid, maybe we just move the camera or wave the cards?
        // Let's do a subtle wave
        cardsRef.current.children.forEach((card, i) => {
          const offset = i * 0.1;
          card.position.z = Math.sin(time * 0.002 + offset) * 20;
        });
      }

      renderer.render(scene, camera);
    };
    animate(0);

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    isInitializedRef.current = true;

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (rendererRef.current && containerRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
      }
      renderer.dispose();
      isInitializedRef.current = false;
    };
  }, [containerRef]);

  // Create/Update Cards based on Users
  useEffect(() => {
    if (!cardsRef.current || allUsers.length === 0) return;

    // Clear existing
    while (cardsRef.current.children.length > 0) {
      const child = cardsRef.current.children[0];
      cardsRef.current.remove(child);
      if (child instanceof THREE.Mesh) {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
          else child.material.dispose();
        }
      }
    }

    const { gridColumns, gridGapX, gridGapY, cardWidth, cardHeight } = config;
    const total = allUsers.length;

    // Calculate grid layout
    // Center the grid
    const cols = gridColumns;
    const rows = Math.ceil(total / cols);

    const totalWidth = cols * cardWidth + (cols - 1) * gridGapX;
    const totalHeight = rows * cardHeight + (rows - 1) * gridGapY;

    const startX = -totalWidth / 2 + cardWidth / 2;
    const startY = totalHeight / 2 - cardHeight / 2;

    const geometry = new THREE.PlaneGeometry(cardWidth, cardHeight);

    allUsers.forEach((user, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);

      const x = startX + col * (cardWidth + gridGapX);
      const y = startY - row * (cardHeight + gridGapY);
      const z = 0;

      // Material
      // In a real app, we should use a texture atlas or instanced mesh for performance with many cards.
      // For < 500 cards, individual meshes are okay-ish but texture creation is heavy.
      // We'll use a simple color material for now to verify layout, or a shared texture if possible.
      // Let's generate a simple texture.

      let texture = getCachedTexture(user.id);
      if (!texture) {
        texture = createCardTexture(
          user,
          cardWidth,
          cardHeight,
          config.cardScale,
          config.avatarSize,
          config.nicknameFontSize
        );
        setCachedTexture(user.id, texture);
      }

      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide
      });

      const card = new THREE.Mesh(geometry, material);
      card.position.set(x, y, z);
      card.userData = { id: user.id, originalPos: { x, y, z } };

      cardsRef.current?.add(card);
    });

    setVisibleUsers(allUsers);
  }, [allUsers, config.gridColumns, config.gridGapX, config.gridGapY, config.cardWidth, config.cardHeight]);

  // Lottery Logic
  const startLottery = (withCountdown = true) => {
    if (state !== "IDLE" && state !== "PAUSED") return;

    if (withCountdown) {
      setState("COUNTDOWN");
      // Simple countdown logic would go here or in the component
      setTimeout(() => {
        setState("SPINNING");
        // Start spin animation
        startSpinAnimation();
      }, 3000);
    } else {
      setState("SPINNING");
      startSpinAnimation();
    }
  };

  const startSpinAnimation = () => {
    // Move camera or cards rapidly
    if (!cameraRef.current) return;

    // Example: Zoom out and tilt
    new TWEEN.Tween(cameraRef.current.position)
      .to({ z: 2000, y: -500 }, 1000)
      .easing(TWEEN.Easing.Quadratic.Out)
      .start();
  };

  const stopLottery = () => {
    if (state !== "SPINNING") return;
    setState("STOPPING");

    // Pick a winner
    const winnerIndex = Math.floor(Math.random() * allUsers.length);
    const winner = allUsers[winnerIndex];

    // Animate to winner
    if (cardsRef.current && cameraRef.current) {
      const card = cardsRef.current.children[winnerIndex];
      if (card) {
        // Fly camera to card
        const targetPos = card.position.clone();
        targetPos.z += 400; // Offset camera in front of card

        new TWEEN.Tween(cameraRef.current.position)
          .to({ x: targetPos.x, y: targetPos.y, z: targetPos.z }, 2000)
          .easing(TWEEN.Easing.Cubic.Out)
          .onComplete(() => {
            setCurrentWinner(winner);
            setState("RESULT");
          })
          .start();

        // Highlight card
        // (card.material as THREE.MeshBasicMaterial).color.setHex(0xffff00);
      }
    }
  };

  const resetView = (callback?: () => void) => {
    if (!cameraRef.current) return;

    new TWEEN.Tween(cameraRef.current.position)
      .to({ x: 0, y: 0, z: 1500 }, 1500)
      .easing(TWEEN.Easing.Quadratic.Out)
      .onComplete(() => {
        if (callback) callback();
      })
      .start();
  };

  return {
    startLottery,
    stopLottery,
    resetView
  };
};
