// Everything the player sees, drawn on one canvas with no assets: the
// autumn sky, the barn and trees scrolling past, the turkey, the farmer on
// its tail, the ovens and knives, the HUD, and the title / pause / end
// screens. Screens: title, play, paused, over.
import {
  ESCAPE_DISTANCE_M,
  FARMER,
  GROUND_Y,
  OB_BALE,
  OB_FENCE,
  OB_KNIFE,
  OB_OVEN,
  OB_PUMPKIN,
  PLAYER,
  STAGE_NAMES,
  VIEW_H,
  VIEW_W,
} from './config.js';
import { KIND_CORN, KIND_FEATHER, KIND_OBSTACLE, KIND_PIE } from './world.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

const LEAF_COLORS = ['#d97b2f', '#e8a13c', '#b85c28', '#c9842a'];

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSky(stage, time) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    if (stage === 0) {
      g.addColorStop(0, '#f7b267');
      g.addColorStop(0.55, '#f4845f');
      g.addColorStop(1, '#e76f51');
    } else if (stage === 1) {
      g.addColorStop(0, '#e9a05b');
      g.addColorStop(0.55, '#d96f4e');
      g.addColorStop(1, '#a44a3f');
    } else {
      g.addColorStop(0, '#7fb069');
      g.addColorStop(0.55, '#a3b86b');
      g.addColorStop(1, '#5d8a66');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Low autumn sun.
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(1080, 130, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,243,176,0.25)';
    ctx.beginPath();
    ctx.arc(1080, 130, 78, 0, Math.PI * 2);
    ctx.fill();
    // Clouds drift slowly.
    ctx.fillStyle = 'rgba(255,244,214,0.85)';
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 340 + time * 12) % 1500) - 110;
      const cy = 70 + i * 42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 44, cy + 6, 48, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawDistant(scrollX, stage) {
    // Barn, silo and trees on the horizon, scrolling at a third of the speed.
    const off = (scrollX * 0.33) % 1280;
    ctx.fillStyle = stage === 2 ? '#3e6b4f' : '#8a5a3b';
    for (let i = -1; i < 2; i += 1) {
      const bx = i * 1280 - off + 120;
      // Barn.
      ctx.fillStyle = stage === 2 ? '#2f5240' : '#9c3d2e';
      ctx.fillRect(bx, 430, 190, 130);
      ctx.beginPath();
      ctx.moveTo(bx - 12, 432);
      ctx.lineTo(bx + 95, 372);
      ctx.lineTo(bx + 202, 432);
      ctx.closePath();
      ctx.fillStyle = stage === 2 ? '#243d31' : '#7e2f23';
      ctx.fill();
      ctx.fillStyle = '#f4e3c1';
      ctx.fillRect(bx + 78, 500, 34, 60);
      // Silo.
      ctx.fillStyle = stage === 2 ? '#4a6b5a' : '#b8b0a4';
      ctx.beginPath();
      ctx.ellipse(bx + 250, 470, 34, 90, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(bx + 216, 470, 68, 90);
      // Trees.
      for (let k = 0; k < 5; k += 1) {
        const tx = bx + 340 + k * 130;
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(tx - 5, 500, 10, 60);
        ctx.fillStyle = stage === 2 ? '#2e7d46' : '#c96f2e';
        ctx.beginPath();
        ctx.arc(tx, 480, 42, 0, Math.PI * 2);
        ctx.arc(tx - 30, 505, 30, 0, Math.PI * 2);
        ctx.arc(tx + 30, 505, 30, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Fence posts, scrolling at half speed.
    const foff = (scrollX * 0.5) % 90;
    ctx.fillStyle = '#7a5230';
    for (let x = -foff; x < VIEW_W + 90; x += 90) {
      ctx.fillRect(x, 528, 8, 52);
      ctx.fillRect(x - 4, 522, 16, 8);
    }
    ctx.fillRect(0, 540, VIEW_W, 6);
    ctx.fillRect(0, 562, VIEW_W, 6);
  }

  function drawGround(scrollX, stage) {
    const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
    g.addColorStop(0, stage === 2 ? '#5c8a4d' : '#a9713f');
    g.addColorStop(1, stage === 2 ? '#3c5f34' : '#7d4f27');
    ctx.fillStyle = g;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = stage === 2 ? '#4a7340' : '#8a5a2e';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 8);
    // Grass tufts and pebbles scrolling with the world.
    const off = scrollX % 140;
    ctx.fillStyle = stage === 2 ? '#6fa055' : '#c98f4e';
    for (let x = -off; x < VIEW_W + 140; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 34);
      ctx.lineTo(x + 6, GROUND_Y + 18);
      ctx.lineTo(x + 12, GROUND_Y + 34);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 70, GROUND_Y + 78, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLeaves(leaves) {
    for (const leaf of leaves) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(Math.sin(leaf.ph) * 0.6);
      ctx.fillStyle = LEAF_COLORS[Math.floor(leaf.ph) % LEAF_COLORS.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.s, leaf.s * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawTurkey(x, y, phase, sliding, blink, scale) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(x + PLAYER.width / 2, y + PLAYER.height);
    ctx.scale(s, s);
    if (blink) ctx.globalAlpha = 0.35;
    const legSwing = Math.sin(phase) * 10;
    // Legs.
    ctx.strokeStyle = '#e8a13c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -8);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    if (!sliding) {
      // Tail fan.
      for (let i = -2; i <= 2; i += 1) {
        ctx.save();
        ctx.rotate((i * 0.32) - 0.5);
        ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#6b4423';
        ctx.beginPath();
        ctx.ellipse(-26, -26, 9, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d97b2f';
        ctx.beginPath();
        ctx.ellipse(-26, -44, 4, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Body.
      ctx.fillStyle = '#7a4a21';
      ctx.beginPath();
      ctx.ellipse(0, -26, 26, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#93582a';
      ctx.beginPath();
      ctx.ellipse(0, -22, 20, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      // Wing.
      ctx.fillStyle = '#5d3a1a';
      ctx.beginPath();
      ctx.ellipse(-4, -26, 13, 9, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // Neck + head.
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(14, -52, 10, 30);
      ctx.fillStyle = '#c98a5a';
      ctx.beginPath();
      ctx.arc(20, -56, 11, 0, Math.PI * 2);
      ctx.fill();
      // Beak + wattle.
      ctx.fillStyle = '#e8a13c';
      ctx.beginPath();
      ctx.moveTo(28, -58);
      ctx.lineTo(40, -54);
      ctx.lineTo(28, -51);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d64541';
      ctx.beginPath();
      ctx.ellipse(24, -46, 4, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Eye, wide with panic.
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(22, -59, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(23, -59, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Sliding low: body flat, legs tucked, tail tucked.
      ctx.fillStyle = '#7a4a21';
      ctx.beginPath();
      ctx.ellipse(0, -14, 30, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c98a5a';
      ctx.beginPath();
      ctx.arc(26, -22, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a13c';
      ctx.beginPath();
      ctx.moveTo(33, -24);
      ctx.lineTo(44, -20);
      ctx.lineTo(33, -17);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d64541';
      ctx.beginPath();
      ctx.ellipse(29, -13, 3, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(28, -25, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFarmer(x, y, phase) {
    ctx.save();
    ctx.translate(x + FARMER.width / 2, y + FARMER.height);
    const legSwing = Math.sin(phase * 1.15) * 12;
    // Legs.
    ctx.strokeStyle = '#3b4a6b';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -34);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(10, -34);
    ctx.lineTo(10 - legSwing, 0);
    ctx.stroke();
    // Overalls.
    ctx.fillStyle = '#3b4a6b';
    ctx.fillRect(-16, -72, 32, 40);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-16, -72, 32, 12);
    // Shirt arms reaching forward.
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(10, -64);
    ctx.lineTo(34, -52);
    ctx.moveTo(8, -56);
    ctx.lineTo(30, -40);
    ctx.stroke();
    // Head + straw hat.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(0, -82, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath();
    ctx.ellipse(0, -90, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-12, -106, 24, 16);
    // Angry eyes + moustache.
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(-5, -84, 2, 0, Math.PI * 2);
    ctx.arc(5, -84, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, -89);
    ctx.lineTo(-1, -87);
    ctx.moveTo(9, -89);
    ctx.lineTo(1, -87);
    ctx.stroke();
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-8, -76, 16, 4);
    // Pitchfork in hand.
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(34, -52);
    ctx.lineTo(52, -96);
    ctx.stroke();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(52 + i * 5, -96);
      ctx.lineTo(52 + i * 7, -112);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawObstacle(e, time) {
    if (e.sub === OB_BALE) {
      ctx.fillStyle = '#d9a441';
      roundRect(e.x, e.y, e.width, e.height, 8);
      ctx.fill();
      ctx.strokeStyle = '#a87c2a';
      ctx.lineWidth = 3;
      for (let i = 1; i <= 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(e.x + 6, e.y + i * 15);
        ctx.lineTo(e.x + e.width - 6, e.y + i * 15);
        ctx.stroke();
      }
    } else if (e.sub === OB_FENCE) {
      ctx.fillStyle = '#7a5230';
      ctx.fillRect(e.x, e.y, 8, e.height);
      ctx.fillRect(e.x + e.width - 8, e.y, 8, e.height);
      ctx.fillRect(e.x, e.y + 14, e.width, 8);
      ctx.fillRect(e.x, e.y + 44, e.width, 8);
      ctx.fillRect(e.x, e.y + 74, e.width, 8);
    } else if (e.sub === OB_OVEN) {
      ctx.fillStyle = '#2b2b30';
      roundRect(e.x, e.y, e.width, e.height, 6);
      ctx.fill();
      ctx.fillStyle = '#1a1a1e';
      ctx.fillRect(e.x + 14, e.y + 18, e.width - 28, 56);
      // Fire glow in the oven window.
      const flick = 0.7 + Math.sin(time * 9 + e.x) * 0.3;
      ctx.fillStyle = `rgba(255,${Math.floor(120 + 60 * flick)},30,${0.75 + 0.25 * flick})`;
      ctx.beginPath();
      ctx.moveTo(e.x + 24, e.y + 68);
      ctx.lineTo(e.x + 34, e.y + 34);
      ctx.lineTo(e.x + 46, e.y + 58);
      ctx.lineTo(e.x + 58, e.y + 30);
      ctx.lineTo(e.x + 70, e.y + 58);
      ctx.lineTo(e.x + 82, e.y + 36);
      ctx.lineTo(e.x + 94, e.y + 68);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#555';
      ctx.fillRect(e.x + 14, e.y + 84, e.width - 28, 6);
      ctx.fillStyle = '#c0c0c0';
      ctx.beginPath();
      ctx.arc(e.x + e.width - 18, e.y + 100, 5, 0, Math.PI * 2);
      ctx.fill();
      // Chimney smoke.
      ctx.fillStyle = 'rgba(200,200,200,0.5)';
      ctx.beginPath();
      ctx.arc(e.x + 22, e.y - 14 - Math.sin(time * 2) * 4, 9, 0, Math.PI * 2);
      ctx.arc(e.x + 30, e.y - 30, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b2b30';
      ctx.fillRect(e.x + 12, e.y - 8, 20, 10);
    } else if (e.sub === OB_KNIFE) {
      // A carving knife swinging from a beam.
      const swingX = Math.sin(e.swing) * 46;
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(e.x + 15, 0);
      ctx.lineTo(e.x + 15 + swingX, GROUND_Y - 150);
      ctx.stroke();
      ctx.save();
      ctx.translate(e.x + 15 + swingX, GROUND_Y - 150);
      ctx.rotate(Math.sin(e.swing) * 0.5);
      // Blade.
      ctx.fillStyle = '#dfe3e6';
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.lineTo(4, 96);
      ctx.lineTo(-2, 112);
      ctx.lineTo(-7, 96);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9aa0a3';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, 100);
      ctx.stroke();
      // Handle.
      ctx.fillStyle = '#4a2c14';
      roundRect(-8, -26, 16, 28, 4);
      ctx.fill();
      ctx.restore();
      // Warning beam.
      ctx.fillStyle = 'rgba(214,69,65,0.9)';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', e.x + 15 + swingX, GROUND_Y - 168);
    } else if (e.sub === OB_PUMPKIN) {
      ctx.fillStyle = '#d97b2f';
      ctx.beginPath();
      ctx.ellipse(e.x + 20, e.y + 24, 20, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(e.x + 44, e.y + 24, 20, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b85c28';
      ctx.beginPath();
      ctx.ellipse(e.x + 32, e.y + 24, 8, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d8a3c';
      ctx.fillRect(e.x + 28, e.y - 4, 8, 10);
    }
  }

  function drawPickup(e, time) {
    const bob = Math.sin(time * 4 + e.x * 0.05) * 4;
    if (e.kind === KIND_CORN) {
      ctx.save();
      ctx.translate(e.x + 17, e.y + 17 + bob);
      ctx.rotate(-0.5);
      ctx.fillStyle = '#f2c230';
      roundRect(-8, -14, 16, 28, 8);
      ctx.fill();
      ctx.fillStyle = '#d9a41f';
      for (let r = -1; r <= 1; r += 1) {
        ctx.fillRect(-6, r * 8 - 1, 12, 2);
      }
      ctx.fillStyle = '#5d8a3c';
      ctx.beginPath();
      ctx.moveTo(-4, 14);
      ctx.lineTo(4, 14);
      ctx.lineTo(0, 24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (e.kind === KIND_PIE) {
      ctx.save();
      ctx.translate(e.x + 17, e.y + 17 + bob);
      ctx.fillStyle = '#e8e0d0';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 16, 0, Math.PI * 1.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c96f2e';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 13, 0, Math.PI * 1.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-3, -4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.kind === KIND_FEATHER) {
      ctx.save();
      ctx.translate(e.x + 17, e.y + 17 + bob);
      ctx.rotate(Math.sin(time * 3) * 0.3);
      ctx.fillStyle = '#e8a13c';
      ctx.beginPath();
      ctx.ellipse(0, -4, 7, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d64541';
      ctx.beginPath();
      ctx.ellipse(0, -12, 3, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a5a2b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(0, 18);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawHud(state, best) {
    ctx.fillStyle = 'rgba(20,12,8,0.55)';
    roundRect(16, 14, 560, 54, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(state.score)}`, 32, 48);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`${Math.floor(state.distanceM)} m`, 250, 48);
    // Lives as hearts.
    for (let i = 0; i < 3; i += 1) {
      const hx = 400 + i * 34;
      const hy = 41;
      ctx.fillStyle = i < state.lives ? '#e84545' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(hx - 5, hy - 3, 7, 0, Math.PI * 2);
      ctx.arc(hx + 5, hy - 3, 7, 0, Math.PI * 2);
      ctx.moveTo(hx - 11, hy);
      ctx.lineTo(hx, hy + 11);
      ctx.lineTo(hx + 11, hy);
      ctx.closePath();
      ctx.fill();
    }
    // Stage + progress to the forest.
    ctx.fillStyle = 'rgba(20,12,8,0.55)';
    roundRect(VIEW_W - 316, 14, 300, 54, 12);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(STAGE_NAMES[state.stage], VIEW_W - 32, 38);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(VIEW_W - 284, 50, 236, 6);
    ctx.fillStyle = '#7fb069';
    ctx.fillRect(VIEW_W - 284, 50, 236 * Math.min(1, state.distanceM / ESCAPE_DISTANCE_M), 6);
    ctx.fillStyle = '#fff';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Best ${best}`, 32, 92);
    ctx.textAlign = 'right';
    ctx.fillText(`Escape at ${ESCAPE_DISTANCE_M} m`, VIEW_W - 32, 92);
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = 'rgba(24,14,8,0.82)';
    roundRect(x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = '#e8a13c';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(30,10,5,0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(290, 110, 700, 470);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TURKEY RUN', 640, 200);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('Escape Thanksgiving!', 640, 248);
    // A big turkey on the title.
    drawTurkey(560, 330, 1.2, false, false, 1.9);
    ctx.fillStyle = '#f4e3c1';
    ctx.font = '20px sans-serif';
    ctx.fillText('The farmer is coming for dinner — run for the forest!', 640, 480);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText('SPACE / ↑ / CLICK — jump      ↓ — slide under knives', 640, 516);
    ctx.fillText('Grab corn (+50), pie (+100), feathers (+150)', 640, 544);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Press SPACE or click to run!', 640, 576 - 8);
    if (best > 0) {
      ctx.fillStyle = '#f4e3c1';
      ctx.font = '18px sans-serif';
      ctx.fillText(`Best score: ${best}`, 640, 556 + 44);
    }
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(30,10,5,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(440, 250, 400, 180);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 320);
    ctx.font = '20px sans-serif';
    ctx.fillText('P or SPACE to keep running', 640, 360);
    ctx.fillText('M to mute', 640, 390);
  }

  function drawOver(state, best) {
    ctx.fillStyle = state.escaped ? 'rgba(20,50,25,0.5)' : 'rgba(50,10,5,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(330, 120, 620, 470);
    if (state.escaped) {
      ctx.fillStyle = '#7fb069';
      ctx.font = 'bold 58px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ESCAPED!', 640, 205);
      ctx.fillStyle = '#fff';
      ctx.font = '24px sans-serif';
      ctx.fillText('You made it to the forest — no Thanksgiving', 640, 245);
      ctx.fillText('dinner for you this year, turkey!', 640, 273);
      drawTurkey(560, 330, 0.6, false, false, 1.35);
    } else {
      ctx.fillStyle = '#e84545';
      ctx.font = 'bold 58px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CAUGHT!', 640, 205);
      ctx.fillStyle = '#fff';
      ctx.font = '24px sans-serif';
      ctx.fillText('The farmer got you… the oven was already warm.', 640, 245);
      ctx.fillText('The forest was so close!', 640, 273);
      // Farmer holding the turkey.
      drawFarmer(500, 400, 0.4);
      drawTurkey(640, 420, 0.4, false, false, 1);
    }
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Score ${Math.floor(state.score)}   •   Distance ${Math.floor(state.distanceM)} m`, 640, 520);
    ctx.fillStyle = '#f4e3c1';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Best ${Math.max(best, Math.floor(state.score))}`, 640, 548);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Press SPACE or click to run again', 640, 574);
  }

  function draw(state, screen, best) {
    const time = state.time;
    drawSky(state.stage, time);
    drawDistant(state.scrollX, state.stage);
    drawGround(state.scrollX, state.stage);
    drawLeaves(state.leaves);
    // Farmer: visible when the gap is small enough to see him.
    const farmerX = state.turkey.x - state.farmerGap - FARMER.width;
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED || (screen === SCREEN_OVER && state.caught)) {
      if (farmerX > -FARMER.width - 40) drawFarmer(farmerX, GROUND_Y - FARMER.height, state.turkey.runPhase);
    }
    for (const e of state.pool) {
      if (!e.active) continue;
      if (e.kind === KIND_OBSTACLE) drawObstacle(e, time);
      else drawPickup(e, time);
    }
    // The turkey, blinking while invulnerable after a hit.
    const blink = state.invulnT > 0 && Math.floor(time * 12) % 2 === 0;
    if (screen !== SCREEN_TITLE || true) {
      drawTurkey(state.turkey.x, state.turkey.y, state.turkey.runPhase, state.turkey.sliding, blink, false);
    }
    // Danger vignette when the farmer is close.
    if (state.farmerGap < 120 && screen === SCREEN_PLAY) {
      const a = (120 - state.farmerGap) / 120;
      const g = ctx.createLinearGradient(0, 0, 260, 0);
      g.addColorStop(0, `rgba(214,69,65,${0.45 * a})`);
      g.addColorStop(1, 'rgba(214,69,65,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 260, VIEW_H);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('HE’S RIGHT BEHIND YOU!', 24, 140);
    }
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw, fit };
}
