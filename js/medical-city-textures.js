/*
 * MedPulse 3D — Rich Procedural PBR Textures (Albedo + Bump/Normal) & Medical Displays
 */
(function initMedicalCityTextures() {
  'use strict';

  function makeCanvas(w, h, drawFn, repeat = true) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(cv);
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeBumpCanvas(w, h, drawFn, repeat = true) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    drawFn(cv.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(cv);
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    return tex;
  }

  function createTextureLibrary(renderer) {
    const maxAniso = renderer && renderer.capabilities && renderer.capabilities.getMaxAnisotropy
      ? Math.min(4, renderer.capabilities.getMaxAnisotropy())
      : 1;
    function setAniso(tex) {
      if (maxAniso > 1) tex.anisotropy = maxAniso;
      return tex;
    }

    const asphalt = setAniso(makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#1b222c';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        const v = 22 + ((i * 19) % 28);
        ctx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
        ctx.fillRect((i * 73) % w, (i * 137) % h, 2, 2);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(0, 126, w, 3);
    }));
    asphalt.repeat.set(8, 8);

    const asphaltBump = makeBumpCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const v = 95 + ((i * 23) % 70);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect((i * 73) % w, (i * 137) % h, 2, 2);
      }
    });
    asphaltBump.repeat.set(8, 8);

    const concrete = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 480; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.09)';
        ctx.fillRect((i * 53) % w, (i * 97) % h, 3, 3);
      }
      ctx.strokeStyle = 'rgba(51,65,85,0.38)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
    });
    concrete.repeat.set(6, 6);

    const grass = setAniso(makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#1b6a36';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#228544' : (i % 3 === 1 ? '#185d2f' : '#145028');
        ctx.fillRect((i * 61) % w, (i * 89) % h, 3, 5);
      }
    }));
    grass.repeat.set(36, 36);

    const hospitalFloor = setAniso(makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#94a3b8' : '#b8c4d4';
        ctx.fillRect((i * 71) % w, (i * 43) % h, 2, 2);
      }
      ctx.strokeStyle = '#7c8ba1';
      ctx.lineWidth = 2;
      for (let p = 0; p <= w; p += 64) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
      }
    }));
    hospitalFloor.repeat.set(16, 12);

    const hospitalWall = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#dce4ed';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(0, 198, w, 58);
      ctx.fillStyle = '#14b8a6';
      ctx.fillRect(0, 192, w, 6);
    });
    hospitalWall.repeat.set(6, 1);

    const sandstone = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#e8cd9b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#b9833a';
      ctx.lineWidth = 2;
      for (let y = 0; y <= h; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      for (let x = 0; x <= w; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(0, 214, w, 42);
    });
    sandstone.repeat.set(5, 2);

    const sandstoneBump = makeBumpCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d4d4d4';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#555555';
      ctx.lineWidth = 3;
      for (let y = 0; y <= h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      for (let x = 0; x <= w; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    });
    sandstoneBump.repeat.set(5, 2);

    const brick = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(0, 0, w, h);
      for (let row = 0; row < 16; row++) {
        const y = row * 16;
        const offset = (row % 2) * 16;
        for (let col = -1; col < 9; col++) {
          const x = col * 32 + offset;
          ctx.fillStyle = (row + col) % 3 === 0 ? '#9a3412' : '#b45309';
          ctx.fillRect(x + 1, y + 1, 30, 14);
        }
      }
    });
    brick.repeat.set(6, 4);

    const brickBump = makeBumpCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#404040';
      ctx.fillRect(0, 0, w, h);
      for (let row = 0; row < 16; row++) {
        const y = row * 16;
        const offset = (row % 2) * 16;
        for (let col = -1; col < 9; col++) {
          ctx.fillStyle = '#dcdcdc';
          ctx.fillRect(col * 32 + offset + 2, y + 2, 28, 12);
        }
      }
    });
    brickBump.repeat.set(6, 4);

    const roof = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 24) {
        ctx.fillStyle = y % 48 === 0 ? '#9a3412' : '#7f1d1d';
        ctx.fillRect(0, y, w, 20);
      }
    });
    roof.repeat.set(4, 4);

    const helipad = makeCanvas(256, 256, (ctx) => {
      ctx.fillStyle = '#334155'; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(128, 128, 102, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(76, 62, 24, 132); ctx.fillRect(156, 62, 24, 132); ctx.fillRect(100, 114, 56, 26);
    }, false);

    // Bedside Vital Monitor Screen Texture
    const monitorScreen = makeCanvas(256, 160, (ctx) => {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, 256, 160);
      ctx.strokeStyle = 'rgba(16,185,129,0.2)';
      ctx.lineWidth = 1;
      for (let x = 0; x < 256; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 160); ctx.stroke(); }
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(8, 52);
      for (let x = 8; x < 185; x += 44) {
        ctx.lineTo(x + 12, 52); ctx.lineTo(x + 16, 44); ctx.lineTo(x + 20, 52);
        ctx.lineTo(x + 24, 58); ctx.lineTo(x + 28, 18); ctx.lineTo(x + 32, 64);
        ctx.lineTo(x + 36, 52); ctx.lineTo(x + 44, 52);
      }
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(8, 112);
      for (let x = 8; x < 185; x += 40) {
        ctx.quadraticCurveTo(x + 12, 88, x + 22, 112);
        ctx.lineTo(x + 40, 112);
      }
      ctx.stroke();
      ctx.fillStyle = '#34d399'; ctx.font = 'bold 20px monospace'; ctx.fillText('HR 84', 188, 36);
      ctx.fillStyle = '#38bdf8'; ctx.fillText('SpO2 98', 176, 86);
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 15px monospace'; ctx.fillText('118/76', 186, 134);
    }, false);

    const skyNight = makeCanvas(1024, 512, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0.0, '#020617'); grad.addColorStop(0.42, '#0b1736');
      grad.addColorStop(0.55, '#1e293b'); grad.addColorStop(0.75, '#0f172a'); grad.addColorStop(1.0, '#050a14');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    }, false);

    const skyDay = makeCanvas(1024, 512, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0.0, '#1d4ed8'); grad.addColorStop(0.35, '#38bdf8');
      grad.addColorStop(0.54, '#bae6fd'); grad.addColorStop(0.7, '#e0f2fe'); grad.addColorStop(1.0, '#64748b');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    }, false);

    // Load real Wikimedia Commons equirectangular sky photos cleanly onto textures
    function overlayRealSkyPhoto(tex, src) {
      if (typeof Image === 'undefined') return;
      const img = new Image();
      img.onload = () => {
        const cv = tex.image;
        const c2 = cv && cv.getContext ? cv.getContext('2d') : null;
        if (c2) {
          c2.drawImage(img, 0, 0, cv.width, cv.height);
          tex.needsUpdate = true;
        }
      };
      img.src = src;
    }
    overlayRealSkyPhoto(skyNight, 'assets/sky_night.jpg');
    overlayRealSkyPhoto(skyDay, 'assets/sky_day.jpg');

    const doctorCoat = makeCanvas(128, 128, (ctx) => {
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#0284c7'; ctx.fillRect(58, 0, 12, 128);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(18, 64, 28, 28); ctx.fillRect(82, 64, 28, 28);
    }, false);
    const paramedicVest = makeCanvas(128, 128, (ctx) => {
      ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#facc15'; ctx.fillRect(0, 44, 128, 12); ctx.fillRect(0, 86, 128, 12);
    }, false);
    const labCoat = makeCanvas(128, 128, (ctx) => {
      ctx.fillStyle = '#e0f2fe'; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#6366f1'; ctx.fillRect(58, 0, 12, 128);
    }, false);
    const nurseScrubs = makeCanvas(128, 128, (ctx) => {
      ctx.fillStyle = '#0d9488'; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#99f6e4'; ctx.fillRect(54, 0, 20, 26);
    }, false);

    const contactShadow = makeCanvas(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(2, 6, 23, 0.52)');
      g.addColorStop(0.55, 'rgba(2, 6, 23, 0.22)');
      g.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }, false);

    const lib = {
      asphalt, asphaltBump, concrete, grass, hospitalFloor, hospitalWall,
      sandstone, sandstoneBump, brick, brickBump, roof, helipad, monitorScreen,
      contactShadow, skyNight, skyDay, doctorCoat, paramedicVest, labCoat, nurseScrubs
    };
    lib.disposeAll = () => {
      Object.values(lib).forEach((v) => { if (v && v.dispose) v.dispose(); });
    };
    return lib;
  }

  function makeSignboardMesh(titleTop, titleBottom, bgColor, textColor, w, h) {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 128;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = bgColor || '#0369a1';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const topStr = String(titleTop || '');
    const botStr = String(titleBottom || '');

    ctx.fillStyle = textColor || '#ffffff';
    ctx.font = botStr ? 'bold 24px Arial, sans-serif' : 'bold 30px Arial, sans-serif';
    ctx.fillText(topStr, 256, botStr ? 44 : 64, 464);

    if (botStr) {
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 20px Arial, sans-serif';
      ctx.fillText(botStr, 256, 88, 464);
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    return new THREE.Mesh(
      new THREE.BoxGeometry(w || 10, h || 2.2, 0.24),
      new THREE.MeshBasicMaterial({ map: tex })
    );
  }

  window.MedicalCityTextures = {
    createTextureLibrary,
    makeSignboardMesh
  };
})();
