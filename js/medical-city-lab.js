/*
 * Medical City 3D — Interactive Pathology Microscope, Radiology Lightbox,
 * ICU ECG/Defibrillator Monitor, Stethoscope & NEET Quiz Terminal
 */
(function initMedicalCityLab() {
  'use strict';

  function initLabTools(gameApi) {
    const data = window.MedicalCityData;
    const audio = window.MedicalCityAudio;

    // --- 1. COMPOUND MICROSCOPE SIMULATOR ---
    const microCanvas = document.getElementById('microscope-canvas');
    const mctx = microCanvas ? microCanvas.getContext('2d') : null;
    const labState = {
      slideId: 'normal',
      mag: 100,
      focus: 55,
      brightness: 95,
      panX: 0,
      panY: 0,
      verifiedSlides: []
    };

    function drawMicroscopeSlide() {
      if (!mctx) return;
      const slide = data.MICROSCOPE_SLIDES.find((s) => s.id === labState.slideId) || data.MICROSCOPE_SLIDES[0];
      const W = microCanvas.width;
      const H = microCanvas.height;
      const cx = W / 2;
      const cy = H / 2;
      const radius = 114;

      mctx.clearRect(0, 0, W, H);
      mctx.fillStyle = '#050a14';
      mctx.fillRect(0, 0, W, H);

      mctx.save();
      mctx.beginPath();
      mctx.arc(cx, cy, radius, 0, Math.PI * 2);
      mctx.clip();

      // Optical focus blur & brightness
      const focusError = Math.abs(labState.focus - 55);
      const blurPx = Math.max(0, (focusError - 4) * 0.14);
      mctx.filter = `blur(${blurPx.toFixed(1)}px) brightness(${labState.brightness}%)`;

      // Slide stain background
      const isGram = slide.id === 'gram_pos' || slide.id === 'gram_neg';
      mctx.fillStyle = isGram ? '#f8fafc' : '#fce7f3';
      mctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      const scale = labState.mag === 10 ? 0.52 : (labState.mag === 40 ? 0.78 : 1.08);
      mctx.translate(cx + labState.panX, cy + labState.panY);
      mctx.scale(scale, scale);

      if (slide.id === 'gram_pos') {
        // Purple Staphylococcus clusters
        const clusters = [[-60, -40], [10, -25], [55, 25], [-35, 50], [20, 60]];
        clusters.forEach(([bx, by], ci) => {
          for (let k = 0; k < 10; k++) {
            const ox = Math.cos(k * 1.4 + ci) * (8 + (k % 3) * 5);
            const oy = Math.sin(k * 1.7 + ci) * (8 + (k % 2) * 6);
            mctx.fillStyle = '#6d28d9';
            mctx.beginPath();
            mctx.arc(bx + ox, by + oy, 5.2, 0, Math.PI * 2);
            mctx.fill();
          }
        });
      } else if (slide.id === 'gram_neg') {
        // Pink rod-shaped bacilli (Salmonella / E. coli)
        for (let i = 0; i < 24; i++) {
          const rx = -95 + ((i * 47) % 190);
          const ry = -85 + ((i * 59) % 170);
          mctx.save();
          mctx.translate(rx, ry);
          mctx.rotate((i * 0.85) % Math.PI);
          mctx.fillStyle = '#e11d48';
          mctx.beginPath();
          mctx.roundRect ? mctx.roundRect(-10, -3.5, 20, 7, 3.5) : mctx.fillRect(-10, -3.5, 20, 7);
          mctx.fill();
          mctx.restore();
        }
      } else {
        // Erythrocytes (RBCs)
        const rbcCount = slide.id === 'anemia' ? 32 : 44;
        const baseR = slide.id === 'anemia' ? 7 : 9.5;
        for (let i = 0; i < rbcCount; i++) {
          const rx = -105 + ((i * 41) % 210);
          const ry = -95 + ((i * 53) % 190);

          if (slide.id === 'sickle' && i % 3 === 0) {
            // Crescent / Sickle shaped RBC
            mctx.save();
            mctx.translate(rx, ry);
            mctx.rotate(i * 0.7);
            mctx.fillStyle = '#e11d48';
            mctx.beginPath();
            mctx.arc(0, 0, 12, 0.25, Math.PI - 0.25);
            mctx.quadraticCurveTo(0, 2, -11, 2);
            mctx.fill();
            mctx.restore();
            continue;
          }

          mctx.fillStyle = slide.id === 'anemia' ? '#fb7185' : '#f43f5e';
          mctx.beginPath();
          mctx.arc(rx, ry, baseR, 0, Math.PI * 2);
          mctx.fill();

          // Central pallor
          mctx.fillStyle = '#fce7f3';
          mctx.beginPath();
          const pallor = slide.id === 'anemia' ? baseR * 0.72 : baseR * 0.34;
          mctx.arc(rx, ry, pallor, 0, Math.PI * 2);
          mctx.fill();

          // Malaria ring-form trophozoite inside infected RBCs
          if (slide.id === 'malaria' && i % 4 === 0) {
            mctx.strokeStyle = '#1d4ed8';
            mctx.lineWidth = 1.6;
            mctx.beginPath();
            mctx.arc(rx + 1, ry + 1, 4.3, 0, Math.PI * 2);
            mctx.stroke();
            mctx.fillStyle = '#be123c';
            mctx.beginPath();
            mctx.arc(rx + 4.5, ry - 1.5, 1.8, 0, Math.PI * 2);
            mctx.fill();
          }
        }

        // Platelets
        const pltCount = slide.id === 'dengue' ? 2 : 22;
        mctx.fillStyle = '#7c3aed';
        for (let p = 0; p < pltCount; p++) {
          const px = -98 + ((p * 37) % 196);
          const py = -88 + ((p * 47) % 176);
          mctx.beginPath();
          mctx.arc(px, py, 2.1, 0, Math.PI * 2);
          mctx.fill();
        }

        // Neutrophils (WBCs)
        const wbcCount = slide.id === 'infection' ? 7 : 2;
        for (let w = 0; w < wbcCount; w++) {
          const wx = -70 + w * 26;
          const wy = ((w % 2) * 65) - 32;
          mctx.fillStyle = '#a5b4fc';
          mctx.beginPath();
          mctx.arc(wx, wy, 14, 0, Math.PI * 2);
          mctx.fill();
          mctx.fillStyle = '#312e81';
          mctx.beginPath();
          mctx.arc(wx - 5, wy - 3, 4.5, 0, Math.PI * 2);
          mctx.arc(wx + 4, wy - 2, 4.5, 0, Math.PI * 2);
          mctx.arc(wx, wy + 5, 4.5, 0, Math.PI * 2);
          mctx.fill();
        }
      }

      mctx.filter = 'none';
      mctx.restore();

      // Eyepiece reticle & scale bar
      mctx.strokeStyle = '#38bdf8';
      mctx.lineWidth = 4;
      mctx.beginPath();
      mctx.arc(cx, cy, radius, 0, Math.PI * 2);
      mctx.stroke();

      mctx.strokeStyle = 'rgba(15,23,42,0.35)';
      mctx.lineWidth = 1;
      mctx.beginPath();
      mctx.moveTo(cx - 18, cy); mctx.lineTo(cx + 18, cy);
      mctx.moveTo(cx, cy - 18); mctx.lineTo(cx, cy + 18);
      mctx.stroke();

      mctx.fillStyle = '#94a3b8';
      mctx.font = 'bold 12px monospace';
      mctx.fillText(`${labState.mag}x • ${slide.stain}`, 14, 22);
      mctx.fillText(`Focus: ${focusError <= 5 ? 'SHARP' : 'BLURRY'}`, 14, 40);

      // Update text & quiz panel
      const titleEl = document.getElementById('lab-smear-title');
      const descEl = document.getElementById('lab-smear-desc');
      const refEl = document.getElementById('lab-smear-ref');
      if (titleEl) titleEl.innerText = slide.title;
      if (descEl) descEl.innerText = slide.desc;
      if (refEl) refEl.innerText = slide.reference;
      renderMicroscopeQuiz(slide);
    }

    function renderMicroscopeQuiz(slide) {
      const box = document.getElementById('lab-quiz-box');
      if (!box) return;
      const done = labState.verifiedSlides.includes(slide.id);
      const hasMal = labState.verifiedSlides.includes('malaria');
      const hasDen = labState.verifiedSlides.includes('dengue');
      const isSharp = Math.abs(labState.focus - 55) <= 16;
      const bothDone = hasMal && hasDen;
      box.innerHTML = `<div style="font-weight:800;color:#fbbf24;margin-bottom:4px;">🔬 Level 5 Goal: Verify Malaria &amp; Dengue Slides</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:11px;margin-bottom:6px;">
          <span style="padding:3px 7px;border-radius:6px;background:${hasMal ? '#065f46' : '#1e293b'};border:1px solid ${hasMal ? '#10b981' : '#475569'};">1) Malaria: ${hasMal ? '✅ Verified' : '⏳ Click Verify'}</span>
          <span style="padding:3px 7px;border-radius:6px;background:${hasDen ? '#065f46' : '#1e293b'};border:1px solid ${hasDen ? '#10b981' : '#475569'};">2) Dengue: ${hasDen ? '✅ Verified' : '⏳ Load & Verify'}</span>
        </div>`;

      const row = document.createElement('div');
      row.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;';

      if (!isSharp) {
        const fixBtn = document.createElement('button');
        fixBtn.className = 'btn-icon';
        fixBtn.style.cssText = 'flex:1;justify-content:center;padding:8px;background:#b45309;border-color:#fbbf24;font-size:12px;';
        fixBtn.innerText = '🎯 Auto-Focus Sharp (55)';
        fixBtn.addEventListener('click', () => {
          labState.focus = 55;
          const sl = document.getElementById('micro-focus-slider');
          if (sl) sl.value = '55';
          drawMicroscopeSlide();
        });
        row.appendChild(fixBtn);
      }

      const btn = document.createElement('button');
      btn.className = 'btn-icon';
      btn.style.cssText = 'flex:2;justify-content:center;padding:9px;background:' + (done ? '#065f46' : '#0284c7') + ';border-color:#38bdf8;font-size:12.5px;';
      btn.innerText = done ? `✅ ${slide.name} Verified!` : `🔬 Verify ${slide.name} Report`;
      btn.addEventListener('click', () => {
        if (!isSharp) {
          audio.playBuzzer();
          gameApi.showNotification('⚠️ Focus blurry hai! "Auto-Focus Sharp" dabao ya slider ~55 rakho.');
          return;
        }
        audio.playCashChime();
        if (!labState.verifiedSlides.includes(slide.id)) {
          labState.verifiedSlides.push(slide.id);
          gameApi.rewardLabVerification(slide.id);
        }
        const malNow = labState.verifiedSlides.includes('malaria');
        const denNow = labState.verifiedSlides.includes('dengue');
        if (malNow && !denNow) {
          gameApi.showNotification('✅ Malaria Done! Ab "Next: Load Dengue" dabao!');
        } else if (malNow && denNow) {
          gameApi.showNotification('✅ Both Malaria & Dengue Verified! Lab Complete!');
          setTimeout(() => {
            const modal = document.getElementById('modal-pathology');
            if (modal) modal.style.display = 'none';
          }, 650);
        } else {
          gameApi.showNotification(`✅ Pathology Verified: ${slide.name}!`);
        }
        renderMicroscopeQuiz(slide);
      });
      row.appendChild(btn);

      if (!bothDone && slide.id !== 'dengue' && hasMal) {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn-icon';
        nextBtn.style.cssText = 'flex:1.5;justify-content:center;padding:9px;background:#7c3aed;border-color:#c4b5fd;font-size:12px;';
        nextBtn.innerText = '➡️ Next: Load Dengue Slide';
        nextBtn.addEventListener('click', () => {
          const denSlide = data.MICROSCOPE_SLIDES.find((s) => s.id === 'dengue');
          labState.slideId = 'dengue';
          if (denSlide) labState.mag = denSlide.magDefault;
          drawMicroscopeSlide();
        });
        row.appendChild(nextBtn);
      } else if (!bothDone && slide.id !== 'malaria' && !hasMal) {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn-icon';
        nextBtn.style.cssText = 'flex:1.5;justify-content:center;padding:9px;background:#7c3aed;border-color:#c4b5fd;font-size:12px;';
        nextBtn.innerText = '➡️ Load Malaria Slide';
        nextBtn.addEventListener('click', () => {
          const malSlide = data.MICROSCOPE_SLIDES.find((s) => s.id === 'malaria');
          labState.slideId = 'malaria';
          if (malSlide) labState.mag = malSlide.magDefault;
          drawMicroscopeSlide();
        });
        row.appendChild(nextBtn);
      }
      box.appendChild(row);
    }

    function openMicroscopeLab(slideId) {
      if (slideId) labState.slideId = slideId;
      labState.panX = 0;
      labState.panY = 0;
      drawMicroscopeSlide();
      document.getElementById('modal-pathology').style.display = 'flex';
    }

    // Bind Microscope controls
    const tabsWrap = document.getElementById('microscope-slide-tabs');
    if (tabsWrap) {
      tabsWrap.innerHTML = '';
      data.MICROSCOPE_SLIDES.forEach((s) => {
        const btn = document.createElement('button');
        btn.className = 'btn-icon';
        btn.innerText = s.name;
        btn.addEventListener('click', () => {
          labState.slideId = s.id;
          labState.mag = s.magDefault;
          drawMicroscopeSlide();
        });
        tabsWrap.appendChild(btn);
      });
    }

    const focusSlider = document.getElementById('micro-focus-slider');
    if (focusSlider) {
      focusSlider.addEventListener('input', (e) => {
        labState.focus = Number(e.target.value);
        drawMicroscopeSlide();
      });
    }
    const lightSlider = document.getElementById('micro-light-slider');
    if (lightSlider) {
      lightSlider.addEventListener('input', (e) => {
        labState.brightness = Number(e.target.value);
        drawMicroscopeSlide();
      });
    }
    document.querySelectorAll('.micro-mag-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        labState.mag = Number(btn.dataset.mag);
        drawMicroscopeSlide();
      });
    });

    // Stage drag inside eyepiece
    if (microCanvas) {
      let dragging = false, sx = 0, sy = 0;
      microCanvas.addEventListener('pointerdown', (e) => { dragging = true; sx = e.clientX; sy = e.clientY; });
      window.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        labState.panX = Math.max(-55, Math.min(55, labState.panX + (e.clientX - sx)));
        labState.panY = Math.max(-55, Math.min(55, labState.panY + (e.clientY - sy)));
        sx = e.clientX; sy = e.clientY;
        drawMicroscopeSlide();
      });
      window.addEventListener('pointerup', () => { dragging = false; });
    }

    // --- 2. RADIOLOGY LIGHTBOX (Real Sourced Medical Radiographs & CT) ---
    const xrayCanvas = document.getElementById('xray-canvas');
    const xctx = xrayCanvas ? xrayCanvas.getContext('2d') : null;
    const realScanSources = {
      chest: {
        src: 'assets/xray_chest.jpg',
        title: 'Chest Radiograph (Real PA X-Ray): Normal View',
        notes: 'Real CC0 radiograph: Clear bilateral lung fields, sharp costophrenic angles, normal cardiothoracic ratio (<0.5).'
      },
      pneumonia: {
        src: 'assets/xray_pneumonia.jpg',
        title: 'Chest X-Ray (Real Clinical Case): Lobar Pneumonia Consolidation',
        notes: 'Real CC0 radiograph: Right lower/middle zone dense airspace consolidation opacity (red arrow) seen in S. pneumoniae infection.'
      },
      brain: {
        src: 'assets/ct_brain.jpg',
        title: 'Brain CT (Real Axial Scan): Acute Epidural Hematoma',
        notes: 'Real Wikimedia CT: Biconvex (lens-shaped) hyperdense bleed bounded by cranial sutures from middle meningeal artery injury.'
      },
      knee: {
        src: 'assets/xray_knee.jpg',
        title: 'Knee Radiograph (Real Lateral X-Ray): Normal Joint',
        notes: 'Real CC0 radiograph: Preserved tibiofemoral joint space, intact patella, smooth cortex with no fracture line.'
      }
    };
    const scanImgCache = {};
    let activeScanType = 'chest';
    if (typeof Image !== 'undefined') {
      Object.keys(realScanSources).forEach((k) => {
        const im = new Image();
        im.onload = () => { if (activeScanType === k) drawXRayScan(k); };
        im.src = realScanSources[k].src;
        scanImgCache[k] = im;
      });
    }

    function drawXRayScan(type = 'chest') {
      activeScanType = type;
      const meta = realScanSources[type] || realScanSources.chest;
      const tEl = document.getElementById('rad-scan-title');
      const nEl = document.getElementById('rad-scan-notes');
      if (tEl) tEl.innerText = meta.title;
      if (nEl) nEl.innerText = meta.notes;

      if (!xctx) return;
      const W = xrayCanvas.width, H = xrayCanvas.height;
      xctx.fillStyle = '#050a14';
      xctx.fillRect(0, 0, W, H);

      const im = scanImgCache[type];
      if (im && im.complete && im.naturalWidth > 0) {
        const scale = Math.min((W - 24) / im.naturalWidth, (H - 16) / im.naturalHeight);
        const dw = im.naturalWidth * scale;
        const dh = im.naturalHeight * scale;
        xctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
        xctx.fillStyle = 'rgba(56,189,248,0.85)';
        xctx.font = 'bold 11px monospace';
        xctx.fillText('REAL CLINICAL DICOM VIEW', 12, 18);
      } else {
        xctx.fillStyle = '#38bdf8';
        xctx.font = 'bold 14px Arial';
        xctx.fillText('Loading Real Medical Scan...', 160, 128);
      }
    }

    // --- 3. LIVE ICU ECG MONITOR + DEFIBRILLATOR (Runs ONLY when modal open!) ---
    const icuCanvas = document.getElementById('icu-monitor-canvas');
    const ictx = icuCanvas ? icuCanvas.getContext('2d') : null;
    const icuState = { ecgX: 0, rhythm: 'sinus' };

    function renderICUMonitorFrame() {
      const modal = document.getElementById('modal-icu');
      if (!ictx || !modal || modal.style.display !== 'flex') return;

      ictx.fillStyle = 'rgba(2, 6, 23, 0.14)';
      ictx.fillRect(0, 0, 600, 180);

      ictx.strokeStyle = 'rgba(5, 150, 105, 0.16)';
      ictx.lineWidth = 1;
      for (let x = 0; x < 600; x += 30) {
        ictx.beginPath(); ictx.moveTo(x, 0); ictx.lineTo(x, 180); ictx.stroke();
      }
      for (let y = 0; y < 180; y += 30) {
        ictx.beginPath(); ictx.moveTo(0, y); ictx.lineTo(600, y); ictx.stroke();
      }

      let waveY = 92;
      if (icuState.rhythm === 'vfib') {
        waveY = 90 + Math.sin(icuState.ecgX * 0.35) * 34 + Math.cos(icuState.ecgX * 0.72) * 18;
        ictx.fillStyle = '#f43f5e';
      } else {
        const cycle = icuState.ecgX % 96;
        if (cycle >= 18 && cycle < 26) waveY = 82; // P wave
        else if (cycle === 38) waveY = 102; // Q
        else if (cycle === 41) waveY = 26; // R peak
        else if (cycle === 44) waveY = 112; // S
        else if (cycle >= 56 && cycle < 68) waveY = 78; // T wave
        ictx.fillStyle = '#34d399';
      }
      ictx.fillRect(icuState.ecgX, waveY, 3, 3);
      icuState.ecgX = (icuState.ecgX + 2.5) % 600;
    }

    function setICURhythm(mode) {
      icuState.rhythm = mode;
      const hrEl = document.getElementById('icu-hr-val');
      const spo2El = document.getElementById('icu-spo2-val');
      const alertEl = document.getElementById('icu-code-blue-msg');
      if (mode === 'vfib') {
        if (hrEl) hrEl.innerText = 'VFib (CHAOTIC)';
        if (spo2El) spo2El.innerText = '72 %';
        if (alertEl) alertEl.innerText = '⚠️ CODE BLUE: Ventricular Fibrillation! Deliver 200J Biphasic Defibrillation Shock!';
      } else {
        if (hrEl) hrEl.innerText = '76 bpm (NSR)';
        if (spo2El) spo2El.innerText = '99 %';
        if (alertEl) alertEl.innerText = 'Normal Sinus Rhythm • PR: 160 ms (0.16s) • QRS: 80 ms (<0.10s)';
      }
    }

    const btnVf = document.getElementById('btn-icu-simulate-vf');
    if (btnVf) btnVf.addEventListener('click', () => { audio.playBuzzer(); setICURhythm('vfib'); });
    const btnShock = document.getElementById('btn-icu-defib');
    if (btnShock) {
      btnShock.addEventListener('click', () => {
        audio.playDefibShock();
        if (icuState.rhythm === 'vfib') {
          setICURhythm('sinus');
          gameApi.showNotification('⚡ 200J Shock Delivered! Normal Sinus Rhythm Restored (+₹400)');
          gameApi.addBonus(400);
        } else {
          gameApi.penalizeError('Do NOT shock Normal Sinus Rhythm! Check ECG before defibrillating.');
        }
      });
    }

    // --- 4. NEET / MBBS LIBRARY TERMINAL ---
    function openNeetQuizModal() {
      const bank = data.NEET_QUIZ_BANK;
      const body = document.getElementById('dept-modal-body');
      document.getElementById('dept-modal-title').innerText = '📚 NEET & MBBS 1st Year Rapid Terminal';
      let html = '<div class="dept-card"><p style="color:#7dd3fc;margin-bottom:10px;">Review Pathology, ECG Intervals & WHO ABCDE Guidelines:</p>';
      bank.forEach((item, qi) => {
        html += `<div style="margin-bottom:12px;padding:10px;background:#0f172a;border-radius:8px;">
          <strong style="color:#fbbf24;">Q${qi + 1}. ${item.q}</strong>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
            ${item.opts.map((o, oi) => `<button class="quiz-option-btn neet-ans-btn" data-q="${qi}" data-o="${oi}" style="padding:7px 10px;font-size:12px;">${o}</button>`).join('')}
          </div>
          <div id="neet-fb-${qi}" style="font-size:11px;margin-top:6px;"></div>
        </div>`;
      });
      html += '</div>';
      body.innerHTML = html;
      body.querySelectorAll('.neet-ans-btn').forEach((b) => {
        b.addEventListener('click', () => {
          const qi = Number(b.dataset.q);
          const oi = Number(b.dataset.o);
          const item = bank[qi];
          const fb = document.getElementById(`neet-fb-${qi}`);
          if (oi === item.ans) {
            audio.playCashChime();
            b.classList.add('correct');
            fb.innerHTML = `<span style="color:#34d399;">✅ Correct! ${item.explain}</span>`;
            gameApi.addBonus(150);
          } else {
            audio.playBuzzer();
            b.classList.add('wrong');
            fb.innerHTML = `<span style="color:#fb7185;">❌ Review Clinical/MBBS note and try again.</span>`;
          }
        });
      });
      document.getElementById('modal-dept').style.display = 'flex';
    }

    // Bind Radiology Tabs
    document.getElementById('rad-tab-chest')?.addEventListener('click', () => drawXRayScan('chest'));
    document.getElementById('rad-tab-pneumo')?.addEventListener('click', () => drawXRayScan('pneumonia'));
    document.getElementById('rad-tab-brain')?.addEventListener('click', () => drawXRayScan('brain'));
    document.getElementById('rad-tab-knee')?.addEventListener('click', () => drawXRayScan('knee'));

    return {
      openMicroscopeLab,
      drawMicroscopeSlide,
      drawXRayScan,
      renderICUMonitorFrame,
      setICURhythm,
      openNeetQuizModal,
      resetVerifiedSlides: () => { labState.verifiedSlides = []; },
      getVerifiedSlides: () => labState.verifiedSlides.slice()
    };
  }

  window.MedicalCityLab = { initLabTools };
})();
