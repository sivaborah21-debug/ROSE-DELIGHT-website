const totalFrames = 240;
const images = [];
let loadedCount = 0;
let isAppReady = false;

// DOM Elements
const preloader = document.getElementById('preloader');
const progressRing = document.getElementById('progress-ring');
const loaderPct = document.getElementById('loader-pct');
const loaderStatusText = document.getElementById('loader-status-text');

const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');

// Scroll rendering state
let targetFrame = 0;
let currentFrame = 0;
let lastRenderedFrame = -1;

// Preloader Progress Ring Constants
const ringRadius = 54;
const ringCircumference = 2 * Math.PI * ringRadius;

// Loading status messages
const statusMessages = [
  { limit: 30, text: "Selecting rare organic Damask roses..." },
  { limit: 80, text: "Gently distilling rose essences..." },
  { limit: 140, text: "Chambering fresh dairy cream..." },
  { limit: 200, text: "Double-pasteurizing for velvet smoothness..." },
  { limit: 240, text: "Perfecting sensory delight details..." }
];

function updatePreloader(percent) {
  loaderPct.textContent = `${percent}%`;
  
  const offset = ringCircumference - (percent / 100) * ringCircumference;
  progressRing.style.strokeDashoffset = offset;

  const matchedMessage = statusMessages.find(m => loadedCount <= m.limit);
  if (matchedMessage) {
    loaderStatusText.textContent = matchedMessage.text;
  }
}

// Preload Images
function preloadImages() {
  for (let i = 1; i <= totalFrames; i++) {
    const img = new Image();
    const paddedIndex = String(i).padStart(3, '0');
    img.src = `ezgif-frame-${paddedIndex}.jpg`;
    
    img.onload = () => {
      loadedCount++;
      const percent = Math.round((loadedCount / totalFrames) * 100);
      updatePreloader(percent);
      
      if (loadedCount === totalFrames) {
        setTimeout(initApp, 600); // Premium brief transition delay
      }
    };

    img.onerror = () => {
      loadedCount++;
      const percent = Math.round((loadedCount / totalFrames) * 100);
      updatePreloader(percent);
      if (loadedCount === totalFrames) {
        setTimeout(initApp, 600);
      }
    };

    images.push(img);
  }
}

// Fit image into canvas with cover logic (preserving aspect ratio)
function drawImageCover(ctx, img) {
  const canvasW = canvas.width;
  const canvasH = canvas.height;
  const imgW = img.width;
  const imgH = img.height;

  // Calculate scaling factor to "cover" the viewport
  const scale = Math.max(canvasW / imgW, canvasH / imgH);
  
  const nw = imgW * scale;
  const nh = imgH * scale;

  // Center the image cropping bounds
  const cx = (canvasW - nw) / 2;
  const cy = (canvasH - nh) / 2;

  ctx.clearRect(0, 0, canvasW, canvasH);
  ctx.drawImage(img, cx, cy, nw, nh);
}

// Resize canvas to fill viewport high resolution
function handleResize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;

  // Redraw current frame immediately on resize
  if (isAppReady && images[Math.round(currentFrame)]) {
    drawImageCover(ctx, images[Math.round(currentFrame)]);
  }
}

// Initialize Application once preloaded
function initApp() {
  isAppReady = true;
  preloader.classList.add('loaded');
  
  // Size canvas
  handleResize();
  window.addEventListener('resize', handleResize);

  // Set initial frame draw
  drawImageCover(ctx, images[0]);

  // Start continuous loop for lerped animations
  requestAnimationFrame(tick);
}

// The main loop running at 60fps
function tick() {
  if (!isAppReady) return;

  // Butter smooth Linear Interpolation (Lerp)
  const diff = targetFrame - currentFrame;
  currentFrame += diff * 0.15;

  // Only draw if the rounded frame index actually changed to maximize battery/GPU life
  const frameToRender = Math.min(totalFrames - 1, Math.max(0, Math.round(currentFrame)));
  if (frameToRender !== lastRenderedFrame) {
    const img = images[frameToRender];
    if (img && img.complete) {
      drawImageCover(ctx, img);
      lastRenderedFrame = frameToRender;
    }
  }

  requestAnimationFrame(tick);
}

// Scroll updates target frame
window.addEventListener('scroll', () => {
  if (!isAppReady) return;

  const scrollTop = window.scrollY;
  
  // The scroll spacer height (400vh) in pixels defines where the animation reaches its final frame
  const animationDuration = 4 * window.innerHeight;
  
  // Calculate scroll fraction between 0.0 and 1.0 of the animation duration
  const scrollFraction = Math.min(1.0, Math.max(0.0, scrollTop / animationDuration));
  
  // Scale to total frame range
  targetFrame = Math.min(totalFrames - 1, Math.max(0, Math.floor(scrollFraction * totalFrames)));
});

// Start loading assets immediately
preloadImages();
