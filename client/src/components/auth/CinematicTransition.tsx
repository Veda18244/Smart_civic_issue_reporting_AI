import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface CinematicTransitionProps {
  onComplete: () => void;
  title?: string;
  subtitle?: string;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

const CinematicTransition: React.FC<CinematicTransitionProps> = ({ onComplete, title = "Authenticating", subtitle = "Secure AI Link Established" }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phaseText, setPhaseText] = useState(title);
  const [subText, setSubText] = useState(subtitle);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    let animationFrameId: number;
    let particles: FloatingParticle[] = [];

    // Pre-create floating particles to enhance the atmosphere
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -Math.random() * 0.8 - 0.2, // Drifting upwards
        size: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.5 + 0.1,
        color: i % 2 === 0 ? 'rgba(56, 189, 248, ' : 'rgba(139, 92, 246, ' // Blue and Purple glow
      });
    }

    const logoImg = new Image();
    logoImg.crossOrigin = "anonymous";
    logoImg.onload = () => {
      console.log("Transition logo loaded successfully.");
    };
    logoImg.onerror = (e) => {
      console.error("Transition logo failed to load:", e);
    };
    logoImg.src = '/logo.jpg';

    const startTime = Date.now();
    let hasTriggeredComplete = false;

    const animate = () => {
      const elapsed = Date.now() - startTime;

      // 1. Clear with Matte black background
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, width, height);

      // Update Phase HUD texts
      if (elapsed > 1400 && elapsed < 2500) {
        setPhaseText("Decrypting Secure Key");
        setSubText("Access Authorization Granted");
      } else if (elapsed >= 2500) {
        setPhaseText("Entering Dashboard");
        setSubText("Welcome to CivicAI Platform");
      }

      // 2. Render & update floating background particles
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around screen edges
        if (p.y < 0) {
          p.y = height;
          p.x = Math.random() * width;
        }
        if (p.x < 0 || p.x > width) {
          p.vx = -p.vx;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color + p.alpha + ')';
        ctx.fill();
      });

      // 3. Render Center Logo Graphic (Safe, CORS-independent drawImage)
      if (logoImg.complete && logoImg.naturalWidth !== 0) {
        const logoSize = Math.min(280, width * 0.5);
        const centerX = width / 2;
        const centerY = height / 2 - 40;

        ctx.save();

        let scale = 1.0;
        let alpha = 1.0;
        let bloom = 0;

        if (elapsed < 1400) {
          // Phase 1: Smooth spring-like scale in & fade in
          const progress = Math.min(1, elapsed / 1400);
          const eased = 1 - Math.pow(1 - progress, 3); // Cubic ease out
          scale = 0.8 + eased * 0.2;
          alpha = progress;
        } else if (elapsed >= 1400 && elapsed < 2400) {
          // Phase 2: Shimmer and Glow
          scale = 1.0;
          alpha = 1.0;
          bloom = 15; // Soft glow
        } else if (elapsed >= 2400 && elapsed < 2700) {
          // Phase 3: Peak supernova bloom flare
          const progress = (elapsed - 2400) / 300;
          scale = 1.0 + progress * 0.05;
          alpha = 1.0;
          bloom = 15 + progress * 25; // Massive neon flare
        } else if (elapsed >= 2700) {
          // Phase 4: Shrink and dissolve into particles
          const progress = Math.min(1, (elapsed - 2700) / 800);
          scale = 1.05 - progress * 0.2;
          alpha = 1.0 - progress;
          bloom = (1 - progress) * 40;

          // Spawn extra bright particles on the center screen during explosion
          if (Math.random() < 0.25 && progress < 0.8) {
            particles.push({
              x: centerX + (Math.random() - 0.5) * logoSize * 0.6,
              y: centerY + (Math.random() - 0.5) * logoSize * 0.6,
              vx: (Math.random() - 0.5) * 3,
              vy: (Math.random() - 0.8) * 3 - 0.5,
              size: Math.random() * 2 + 1,
              alpha: 1.0,
              color: Math.random() > 0.5 ? 'rgba(56, 189, 248, ' : 'rgba(2, 132, 199, '
            });
          }
        }

        // Apply scale, alpha, and neon bloom shadows
        ctx.translate(centerX, centerY);
        ctx.scale(scale, scale);
        ctx.globalAlpha = alpha;

        if (bloom > 0) {
          ctx.shadowBlur = bloom;
          ctx.shadowColor = '#0284c7'; // Electric Cyan-Blue bloom
        }

        // Draw centered logo
        ctx.drawImage(logoImg, -logoSize / 2, -logoSize / 2, logoSize, logoSize);
        ctx.restore();

        // 4. Shimmer linear sweep effect across the logo
        if (elapsed >= 1200 && elapsed < 2400 && alpha > 0) {
          const shimmerProgress = (elapsed - 1200) / 1200;
          const sweepX = centerX - logoSize + (shimmerProgress * logoSize * 2);

          ctx.save();
          // Create diagonal clipping region for shimmer bar
          ctx.beginPath();
          ctx.rect(centerX - logoSize / 2, centerY - logoSize / 2, logoSize, logoSize);
          ctx.clip();

          // Draw the shimmer glow bar
          const grad = ctx.createLinearGradient(sweepX - 50, centerY, sweepX + 50, centerY);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.45)');
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

          ctx.fillStyle = grad;
          ctx.fillRect(centerX - logoSize / 2, centerY - logoSize / 2, logoSize, logoSize);
          ctx.restore();
        }
      }

      // 5. Expanding holographic pulse ring
      if (elapsed > 1700 && elapsed < 2500) {
        const pulseElapsed = elapsed - 1700;
        const pulseRadius = (pulseElapsed / 800) * (width * 0.45);
        const pulseAlpha = 1 - (pulseElapsed / 800);

        ctx.beginPath();
        ctx.arc(width / 2, height / 2 - 40, pulseRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(139, 92, 246, ${pulseAlpha * 0.2})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Transition termination check
      if (elapsed >= 3500) {
        if (!hasTriggeredComplete) {
          hasTriggeredComplete = true;
          onComplete();
        }
        return;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-[#090d16] flex flex-col justify-between select-none overflow-hidden">
      
      {/* Canvas graphics rendering panel */}
      <canvas ref={canvasRef} className="absolute inset-0 block" />

      {/* Dynamic Status Text HUD */}
      <div className="absolute bottom-16 left-0 right-0 z-10 flex flex-col items-center gap-2">
        <motion.div
          key={phaseText}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4 }}
          className="text-center"
        >
          <span className="text-white font-extrabold text-lg tracking-wider block uppercase">
            {phaseText}
          </span>
          <span className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase block mt-1">
            {subText}
          </span>
        </motion.div>

        {/* Minimalist modern progress bar slider */}
        <div className="w-48 h-0.5 bg-white/5 border border-white/5 rounded-full overflow-hidden mt-4">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 3.3, ease: 'easeInOut' }}
            className="h-full bg-gradient-to-r from-brand-blue-500 to-brand-green-500"
          />
        </div>
      </div>

    </div>
  );
};

export default CinematicTransition;
