/*
 * MedPulse 3D — Custom Player Name, Anti-Wall-Clip Raycast Camera,
 * 1st/3rd/Overhead Views, Carryable 3D Equipment & Mobile Rotate Caution
 */
(function initMedicalCityGame() {
  'use strict';

  const data = window.MedicalCityData;
  const audio = window.MedicalCityAudio;

  // --- RENDERER, SCENE, CAMERA ---
  const container = document.getElementById('game-container');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050a14);
  scene.fog = new THREE.FogExp2(0x050a14, 0.0022);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 520);
  scene.add(camera); // Needed so 1st-person viewmodel child attached to camera renders!

  const isTouchDevice = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isTouchDevice,
    powerPreference: 'high-performance',
    precision: isTouchDevice ? 'mediump' : 'highp'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchDevice ? 1.25 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.shadowMap.enabled = !isTouchDevice;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.72);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0x7dd3fc, 0.68);
  sunLight.position.set(70, 110, 60);
  sunLight.castShadow = !isTouchDevice;
  const initShadow = isTouchDevice ? 512 : 1024;
  sunLight.shadow.mapSize.set(initShadow, initShadow);
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 260;
  sunLight.shadow.camera.left = -95;
  sunLight.shadow.camera.right = 95;
  sunLight.shadow.camera.top = 95;
  sunLight.shadow.camera.bottom = -95;
  scene.add(sunLight);

  const texLib = window.MedicalCityTextures.createTextureLibrary(renderer);
  const world = window.MedicalCityWorld.buildWorld(scene, texLib);
  const vehiclesSys = window.MedicalCityVehicles.createVehiclesSystem(
    scene, world.worldGroup, texLib, world.checkWallCollision
  );
  vehiclesSys.registerAnimatedProps(world.heliRotor, world.metroTrain);

  // --- PERSISTENCE & GAME HISTORY ---
  function loadUnlockedLevel() {
    try { return Math.max(1, Math.min(10, Number(localStorage.getItem('medpulse_unlocked_level_v1') || '1'))); } catch (e) { return 1; }
  }
  function saveUnlockedLevel(lvl) {
    try { localStorage.setItem('medpulse_unlocked_level_v1', String(lvl)); } catch (e) {}
  }
  function loadPlayerName() {
    try {
      const raw = (localStorage.getItem('medpulse_player_name_v1') || 'Vipin').trim();
      return raw.replace(/^dr\.?\s+/i, '') || 'Vipin';
    } catch (e) { return 'Vipin'; }
  }
  function savePlayerName(n) {
    try { localStorage.setItem('medpulse_player_name_v1', n.replace(/^dr\.?\s+/i, '').trim() || 'Vipin'); } catch (e) {}
  }
  function loadCompletedLevels() {
    try { const arr = JSON.parse(localStorage.getItem('medpulse_completed_levels_v1') || '[]'); return Array.isArray(arr) ? arr : []; } catch (e) { return []; }
  }
  function saveCompletedLevels(arr) {
    try { localStorage.setItem('medpulse_completed_levels_v1', JSON.stringify(arr)); } catch (e) {}
  }
  function loadGameHistory() {
    try { const arr = JSON.parse(localStorage.getItem('medpulse_game_history_v1') || '[]'); return Array.isArray(arr) ? arr : []; } catch (e) { return []; }
  }
  function saveGameHistory(arr) {
    try { localStorage.setItem('medpulse_game_history_v1', JSON.stringify(arr.slice(0, 30))); } catch (e) {}
  }

  // --- GAME STATE ---
  const state = {
    playerName: loadPlayerName(),
    role: 'doctor',
    cameraView: '3rd', // '3rd' | '1st' | 'top'
    equippedTool: 'stethoscope', // 'stethoscope' | 'torch' | 'medkit' | 'vial' | 'none'
    selectedLevel: 1,
    maxUnlockedLevel: loadUnlockedLevel(),
    completedLevels: loadCompletedLevels(),
    gameHistory: loadGameHistory(),
    pendingBriefLevel: null,
    revenue: 3500,
    collectedShiftCash: 0,
    cashSubmitted: false,
    gameOver: false,
    controlsHidden: false,
    xp: 120,
    trust: 96,
    patientsTreated: 0,
    patientsLost: 0,
    currentFloor: 0,
    isNight: true,
    audioEnabled: true,
    graphicsQuality: 'auto',
    activeVehicle: null,
    activeTarget: null,
    isSitting: false,
    sitSeat: null,
    sitReturnPos: { x: 0, y: 0, z: 26 },
    currentStrikes: 0,
    solvedCaseIds: [],
    nurseCheckedIds: [],
    nurseCleanedIds: [],
    verifiedSampleSlides: [],
    ambulanceMission: { active: false, phase: 'idle', timer: 130, patientLoaded: false, pickupCoord: [-42, 106] },
    levelFlags: {
      loveMetPartner: false, loveCaseSolved: false, loveFinaleDone: false,
      icuDefibDone: false, ncertRead: false, fmgeViewed: false, heliFloorDone: false,
      l10Pickup: false, l10Lab: false, l10Icu: false, l10Doctor: false
    },
    gps: { x: -28, z: 12, label: 'OPD Patient' },
    cutscene: { active: false, targetObj: null, lines: [], lineIdx: 0, onDone: null, lookPos: new THREE.Vector3(), camPos: new THREE.Vector3() },
    levelCompleteShown: false,
    rotateCautionDismissed: false
  };

  // Role-aware display name: Doctor gets "Dr. <Name>", Nurse/Paramedic/Pathologist gets normal "<Name>"
  function getDisplayName(roleId = state.role) {
    const clean = (state.playerName || 'Vipin').replace(/^dr\.?\s+/i, '').trim() || 'Vipin';
    return roleId === 'doctor' ? `Dr. ${clean}` : clean;
  }

  // --- PLAYER AVATAR & CARRYABLE EQUIPMENT ---
  const playerGroup = new THREE.Group();
  playerGroup.position.set(0, 0, 18);
  scene.add(playerGroup);
  let playerModel = null;

  // 1st-Person Viewmodel Equipment attached to camera
  const fpViewModel = new THREE.Group();
  fpViewModel.position.set(0.32, -0.28, -0.52);
  fpViewModel.rotation.set(0.15, -0.25, 0);
  camera.add(fpViewModel);

  function disposeObjectTree(root) {
    if (!root) return;
    root.traverse((obj) => {
      if (obj.geometry && !obj.geometry.userData?.isSharedResource) obj.geometry.dispose();
      if (obj.material) {
        const matsArr = Array.isArray(obj.material) ? obj.material : [obj.material];
        matsArr.forEach((m) => { if (m && !m.userData?.isSharedResource) m.dispose(); });
      }
    });
  }

  function clearChildrenDisposing(parent) {
    while (parent.children.length > 0) {
      const child = parent.children[0];
      parent.remove(child);
      disposeObjectTree(child);
    }
  }

  function updateEquippedMesh() {
    if (playerModel && playerModel.userData.handAnchor) {
      const anchor = playerModel.userData.handAnchor;
      clearChildrenDisposing(anchor);
      anchor.add(world.buildHandEquipment(state.equippedTool));
    }
    clearChildrenDisposing(fpViewModel);
    if (state.cameraView === '1st' && !state.activeVehicle && state.equippedTool !== 'none') {
      const m = world.buildHandEquipment(state.equippedTool);
      m.scale.setScalar(1.35);
      fpViewModel.add(m);
    }
    const eqLabels = { stethoscope: '🩺 Stethoscope', torch: '🔦 MedTorch', medkit: '🧰 First-Aid', vial: '🧪 Sample Kit', none: '✋ Empty' };
    const btn = document.getElementById('btn-cycle-equip');
    if (btn) btn.innerText = eqLabels[state.equippedTool] || '🧰 Equip';
  }

  function buildPlayerModel() {
    clearChildrenDisposing(playerGroup);
    const r = state.role;
    const cfg = r === 'doctor'
      ? { skin: 0xe5b887, outfitTex: texLib.doctorCoat, pants: 0x1e293b, armColor: 0xf8fafc, hasSteth: true, isFemale: false }
      : (r === 'paramedic'
      ? { skin: 0xd9a066, outfitTex: texLib.paramedicVest, pants: 0x7f1d1d, armColor: 0xdc2626, hasPack: true, isFemale: false }
      : (r === 'pathologist'
      ? { skin: 0xf1c27d, outfitTex: texLib.labCoat, pants: 0x312e81, armColor: 0xe0f2fe, isFemale: true }
      : { skin: 0xe5b887, outfitTex: texLib.nurseScrubs, pants: 0x0f766e, armColor: 0x0d9488, hasCap: true, isFemale: true }));
    playerModel = world.buildDetailedHuman(cfg);
    playerGroup.add(playerModel);
    updateEquippedMesh();
  }
  buildPlayerModel();

  function cycleEquipment(targetTool) {
    const order = ['stethoscope', 'torch', 'medkit', 'vial', 'none'];
    state.equippedTool = targetTool || order[(order.indexOf(state.equippedTool) + 1) % order.length];
    audio.playClick();
    updateEquippedMesh();
    showNotification(`Carrying: ${state.equippedTool.toUpperCase()}`);
  }

  function cycleCameraView() {
    const order = ['3rd', '1st', 'top'];
    state.cameraView = order[(order.indexOf(state.cameraView) + 1) % order.length];
    playerGroup.visible = !state.activeVehicle && state.cameraView !== '1st';
    updateEquippedMesh();
    const labelMap = { '3rd': '📷 3rd Person', '1st': '👁️ 1st Person', 'top': '🛰️ Top View' };
    const btn = document.getElementById('btn-cycle-view');
    if (btn) btn.innerText = labelMap[state.cameraView];
    showNotification(`Camera View: ${labelMap[state.cameraView]}`);
  }

  // --- PLAYER NAME CUSTOMIZATION ---
  const nameInput = document.getElementById('input-player-name');
  if (nameInput) nameInput.value = state.playerName;
  document.getElementById('btn-save-player-name')?.addEventListener('click', () => {
    const raw = (nameInput?.value || '').trim().replace(/^dr\.?\s+/i, '');
    if (!raw) { showNotification('Please enter a name!'); return; }
    state.playerName = raw;
    if (nameInput) nameInput.value = raw;
    savePlayerName(raw);
    audio.playCashChime();
    updateHUD();
    showNotification(`Saved Name: ${raw} (Doctor: Dr. ${raw})`);
  });

  // --- CONTROLS ---
  const keys = { w: false, a: false, s: false, d: false, shift: false, space: false };
  const mobileInput = { moveX: 0, moveY: 0, gas: false, brake: false, sprint: false };
  const playerPhysics = { velocityY: 0, moveVelX: 0, moveVelZ: 0, isGrounded: true, gravity: -23, jumpForce: 8.8, animCycle: 0 };
  const cameraState = { yaw: 0, pitch: 0.24, distance: 7.5, minDistance: 3.0, maxDistance: 20.0, isDragging: false, prevX: 0, prevY: 0 };
  const camRaycaster = new THREE.Raycaster();
  const camVecDir = new THREE.Vector3();

  function showNotification(msg) {
    const b = document.getElementById('notification-banner');
    if (!b) return;
    b.innerText = msg;
    b.style.display = 'block';
    clearTimeout(showNotification._t);
    showNotification._t = setTimeout(() => { b.style.display = 'none'; }, 2700);
  }

  function addBonus(amount) {
    state.revenue += amount;
    state.xp += Math.round(amount * 0.25);
    updateHUD();
  }

  function penalizeError(msg) {
    state.trust = Math.max(20, state.trust - 4);
    updateHUD();
    showNotification(msg);
  }

  const lab = window.MedicalCityLab.initLabTools({
    showNotification,
    addBonus,
    penalizeError,
    rewardLabVerification: (slideId) => {
      addBonus(350);
      if (!state.verifiedSampleSlides.includes(slideId)) state.verifiedSampleSlides.push(slideId);
      if (state.selectedLevel === 10 && slideId === 'malaria') {
        state.levelFlags.l10Lab = true;
        showNotification('Phase 2 Done! Switch to ICU Nurse [Tab] for Defib!');
      }
      updateGPSForLevel();
      checkCampaignWin();
    }
  });

  // --- GTA-STYLE CINEMATIC CUTSCENE ---
  let cutsceneTypeTimer = null;

  function startCinematicCutscene(targetObj, lines, onDone) {
    if (state.isSitting) standUpFromSeat();
    const tx = targetObj.x, ty = targetObj.y || 0, tz = targetObj.z;
    const isBedPatient = Boolean(targetObj.caseId);
    playerGroup.visible = true;
    if (isBedPatient) {
      // Stand safely beside hospital bed (outside bed collider!) facing lying patient
      playerGroup.position.set(tx - 2.15, ty, tz);
    } else {
      playerGroup.position.set(tx + 1.45, ty, tz + 1.65);
    }
    if (world.pushOutOfColliders) {
      const safe = world.pushOutOfColliders(playerGroup.position.x, playerGroup.position.z, ty);
      playerGroup.position.x = safe.x;
      playerGroup.position.z = safe.z;
    }
    const heroYaw = Math.atan2(tx - playerGroup.position.x, tz - playerGroup.position.z);
    playerGroup.rotation.set(0, heroYaw, 0);

    if (!isBedPatient && targetObj.human) {
      const npcYaw = Math.atan2(playerGroup.position.x - tx, playerGroup.position.z - tz);
      targetObj.human.rotation.set(0, npcYaw, 0);
    }

    state.cutscene = {
      active: true, targetObj, lines, lineIdx: 0, onDone, isHeroSpeaking: false, isBedPatient,
      lookPos: new THREE.Vector3(tx, ty + (isBedPatient ? 1.05 : 1.5), tz),
      camPos: new THREE.Vector3(tx + 1.9, ty + 2.0, tz + 2.4)
    };
    const barH = (window.innerWidth <= 900 || window.innerHeight <= 520) ? '20px' : '46px';
    document.getElementById('cinema-top-bar').style.height = barH;
    document.getElementById('cinema-bottom-bar').style.height = barH;
    document.getElementById('gta-dialogue-overlay').style.display = 'flex';
    document.getElementById('hud-top').style.opacity = '0.15';
    document.getElementById('interact-prompt').style.display = 'none';
    const introBanner = document.getElementById('mission-intro-banner');
    if (introBanner) introBanner.style.display = 'none';
    const objHud = document.getElementById('level-objectives-hud');
    if (objHud) objHud.style.display = 'none';
    renderCutsceneLine();
  }

  function renderCutsceneLine() {
    const cs = state.cutscene;
    if (!cs.active || !cs.lines.length) return;
    const item = cs.lines[cs.lineIdx];
    const speakerEl = document.getElementById('gta-speaker-name');
    const textEl = document.getElementById('gta-dialogue-text');
    const nextBtn = document.getElementById('btn-gta-next');
    const char = data.CHARACTER_ROSTER[state.role];

    const isHero = item.speaker === 'Doctor' || item.speaker === 'Player';
    cs.isHeroSpeaking = isHero;
    speakerEl.innerText = isHero ? `${getDisplayName()} (${char.short})` : item.speaker;
    speakerEl.style.color = isHero ? '#38bdf8' : (item.speaker.includes('Cardiology') ? '#f472b6' : '#fbbf24');
    nextBtn.innerText = cs.lineIdx < cs.lines.length - 1 ? 'Next ▶' : 'Continue →';

    const tx = cs.targetObj.x, ty = cs.targetObj.y || 0, tz = cs.targetObj.z;
    if (cs.isBedPatient) {
      if (isHero) {
        cs.camPos.set(tx + 0.9, ty + 1.95, tz + 1.15);
        cs.lookPos.set(playerGroup.position.x + 0.35, ty + 1.48, playerGroup.position.z);
      } else {
        cs.camPos.set(tx - 1.65, ty + 1.95, tz + 1.25);
        cs.lookPos.set(tx, ty + 0.95, tz - 0.55);
      }
    } else if (isHero) {
      cs.camPos.set(tx - 1.05, ty + 2.0, tz + 2.65);
      cs.lookPos.set(playerGroup.position.x, ty + 1.52, playerGroup.position.z);
    } else {
      cs.camPos.set(tx + 2.0, ty + 2.0, tz + 2.5);
      cs.lookPos.set(tx, ty + 1.52, tz);
    }

    clearInterval(cutsceneTypeTimer);
    let idx = 0; textEl.innerText = '';
    const full = item.line.replace(/\{PLAYER\}/g, getDisplayName());
    cutsceneTypeTimer = setInterval(() => {
      idx += 2; textEl.innerText = full.slice(0, idx);
      if (idx >= full.length) clearInterval(cutsceneTypeTimer);
    }, 18);

    const isFemaleSpeaker = isHero ? char.isFemale : Boolean(item.isFemale ?? cs.targetObj.isFemale);
    audio.speakCharacterLine(speakerEl.innerText, full, isFemaleSpeaker);
  }

  function advanceCutscene() {
    const cs = state.cutscene;
    if (!cs.active) return;
    if (cs.lineIdx < cs.lines.length - 1) { cs.lineIdx += 1; renderCutsceneLine(); }
    else { const cb = cs.onDone; endCutscene(); if (cb) cb(); }
  }

  function endCutscene() {
    clearInterval(cutsceneTypeTimer);
    try { window.speechSynthesis?.cancel(); } catch (e) {}
    state.cutscene.active = false;
    playerGroup.rotation.x = 0;
    playerGroup.rotation.z = 0;
    if (playerModel?.userData) {
      const u = playerModel.userData;
      if (u.mouth) u.mouth.scale.y = 1;
      if (u.headGroup) u.headGroup.rotation.set(0, 0, 0);
      if (u.armL) u.armL.rotation.set(0, 0, 0);
      if (u.armR) u.armR.rotation.set(state.equippedTool !== 'none' ? -0.55 : 0, 0, 0);
    }
    const th = state.cutscene.targetObj?.human?.userData;
    if (th) {
      if (th.mouth) th.mouth.scale.y = 1;
      if (th.armR) th.armR.rotation.x = 0;
    }
    playerGroup.visible = !state.activeVehicle && state.cameraView !== '1st';
    document.getElementById('cinema-top-bar').style.height = '0px';
    document.getElementById('cinema-bottom-bar').style.height = '0px';
    document.getElementById('gta-dialogue-overlay').style.display = 'none';
    document.getElementById('hud-top').style.opacity = '1';
  }

  document.getElementById('btn-gta-next')?.addEventListener('click', advanceCutscene);
  document.getElementById('btn-gta-skip')?.addEventListener('click', () => {
    const cb = state.cutscene.onDone; endCutscene(); if (cb) cb();
  });

  function startPatientCutscene(patient) {
    if (patient.isExamined) { showNotification(`${patient.name} is already treated!`); return; }
    const c = data.CLINICAL_CASES.find((item) => item.id === patient.caseId);
    if (!c) return;
    const isF = c.patient.gender === 'Female';
    const lines = c.dialogue.map((d) => ({
      speaker: d.speaker, line: d.line,
      isFemale: d.speaker === 'Doctor' ? data.CHARACTER_ROSTER[state.role].isFemale : isF
    }));
    startCinematicCutscene(patient, lines, () => openPatientExam(patient));
  }

  // --- LOVE STORY ROUND ---
  function handlePartnerInteraction(npc) {
    if (state.selectedLevel === 4) {
      if (!state.levelFlags.loveMetPartner) {
        audio.playLoveChime();
        startCinematicCutscene(npc, [
          { speaker: 'Cardiology Specialist', line: `Hey {PLAYER}! Fountain ke paas aane ke liye thank you ❤️ Tumhare bina yeh shift bilkul adhoori lagti hai.`, isFemale: true },
          { speaker: 'Player', line: 'Tumhare liye toh main ICU se seedha daud kar aaya hoon! Sab theek hai na?', isFemale: false },
          { speaker: 'Cardiology Specialist', line: 'Meri ek asthma patient Meera Iyer Ward Bed 1 (1st Floor) par hai. Chalo use treat karte hain!', isFemale: true }
        ], () => {
          state.levelFlags.loveMetPartner = true;
          updateGPSForLevel(); updateHUD();
          showNotification('❤️ Use Elevator (0, -17) to Floor 1 & treat Meera Iyer!');
        });
      } else if (state.levelFlags.loveCaseSolved && !state.levelFlags.loveFinaleDone) {
        audio.playLoveChime();
        startCinematicCutscene(npc, [
          { speaker: 'Cardiology Specialist', line: 'Meera ab bilkul stable hai {PLAYER}! Tum sach me Vitalis City ke best doctor ho ❤️', isFemale: true },
          { speaker: 'Player', line: 'Yeh hospital duty aur zindagi ka har shift main tumhare saath bitana chahta hoon!', isFemale: false },
          { speaker: 'Cardiology Specialist', line: 'Main bhi yahi chahti thi ❤️ Dil se thank you, hamara mission complete hua!', isFemale: true }
        ], () => {
          state.levelFlags.loveFinaleDone = true;
          checkCampaignWin();
        });
      } else {
        startCinematicCutscene(npc, [{ speaker: 'Cardiology Specialist', line: 'Meera Iyer 1st Floor Ward Bed 1 par hai — main yahin wait kar rahi hoon ❤️', isFemale: true }]);
      }
    } else {
      audio.playLoveChime();
      startCinematicCutscene(npc, [{ speaker: npc.name, line: npc.line, isFemale: npc.isFemale }]);
    }
  }

  // --- ROLE SWITCHING ---
  function switchCharacter(roleId) {
    if (!data.CHARACTER_ROSTER[roleId]) return;
    audio.playClick();
    state.role = roleId;
    buildPlayerModel();
    const char = data.CHARACTER_ROSTER[roleId];
    const badge = document.getElementById('txt-role-badge');
    if (badge) {
      badge.innerText = `${char.icon} ${getDisplayName(roleId)} • ${char.short}`;
      badge.style.background = char.color;
      badge.style.color = '#0f172a';
    }
    document.getElementById('modal-role').style.display = 'none';
    showNotification(`Role: ${char.title} (${getDisplayName(roleId)})`);
    updateHUD();
  }

  function cycleCharacter() {
    const order = ['doctor', 'paramedic', 'pathologist', 'nurse'];
    switchCharacter(order[(order.indexOf(state.role) + 1) % order.length]);
  }

  // --- VEHICLE ENTER / EXIT ---
  function toggleVehicle() {
    if (state.cutscene.active) return;
    if (state.activeVehicle) {
      const v = state.activeVehicle;
      v.sirenOn = false; audio.stopSiren();
      state.activeVehicle = null;
      playerGroup.visible = state.cameraView !== '1st';
      const exitSpot = world.pushOutOfColliders
        ? world.pushOutOfColliders(v.mesh.position.x + 2.8, v.mesh.position.z, 0)
        : { x: v.mesh.position.x + 2.8, z: v.mesh.position.z };
      playerGroup.position.set(exitSpot.x, 0, exitSpot.z);
      state.currentFloor = 0;
      cameraState.distance = 7.5;
      updateEquippedMesh();
      updateMobileContextUI();
      showNotification(`Exited ${v.name}`);
      return;
    }
    const nearV = vehiclesSys.findNearestVehicle(playerGroup.position, 5.5);
    if (!nearV || state.currentFloor !== 0) { showNotification('Walk near Ambulance, Bike, SUV or Auto and press [F]!'); return; }
    state.activeVehicle = nearV;
    playerGroup.visible = false;
    cameraState.distance = nearV.type === 'bike' ? 9.5 : 13.0;
    cameraState.yaw = nearV.mesh.rotation.y + Math.PI;
    audio.playClick();
    updateEquippedMesh();
    updateMobileContextUI();
    showNotification(`Driving ${nearV.name} • [H] Siren • [F] Exit`);
  }

  function toggleVehicleSiren() {
    const v = state.activeVehicle; if (!v) return;
    if (v.hasSiren) { v.sirenOn = !v.sirenOn; if (v.sirenOn) audio.startSiren(); else audio.stopSiren(); }
    else audio.playHorn();
  }

  // --- PATIENT EXAM (Equipment Selection + Role-Specific Doctor vs Nurse Questions) ---
  const EQUIP_META = {
    stethoscope: { label: '🩺 Stethoscope', short: 'Stethoscope [1]' },
    torch: { label: '🔦 MedTorch', short: 'MedTorch [2]' },
    medkit: { label: '🧰 First-Aid / IV Kit', short: 'First-Aid / IV Kit [3]' },
    vial: { label: '🧪 Sample Vial Kit', short: 'Sample Vial Kit [4]' }
  };

  function openPatientExam(patient) {
    const c = data.CLINICAL_CASES.find((item) => item.id === patient.caseId);
    if (!c) return;
    state.currentStrikes = 0;
    document.getElementById('patient-modal-title').innerText = `${state.role === 'nurse' ? '💉' : '🩺'} ${c.patient.name} • ${c.dept}`;
    renderEquipmentCheckStep(patient, c);
    document.getElementById('modal-patient-exam').style.display = 'flex';
  }

  function renderEquipmentCheckStep(patient, c) {
    const body = document.getElementById('patient-modal-body');
    const needId = c.requiredEquip || 'stethoscope';
    const curMeta = EQUIP_META[state.equippedTool];
    body.innerHTML = `
      <div class="dept-card" style="border-color:#f472b6;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
          <strong style="color:#38bdf8;">${c.patient.name} (${c.patient.age}y ${c.patient.gender}) • ${c.title_en}</strong>
          <span class="case-badge">${state.role === 'nurse' || state.role === 'paramedic' ? 'NURSE CARE' : 'DOCTOR EXAM'}</span>
        </div>
        <p style="font-size:11.5px;color:#e2e8f0;margin-top:4px;">Patient ko check karne ke liye <strong>Right Equipment</strong> choose karo (3D hand tool bhi switch hoga):</p>
        <div style="font-size:11px;color:#fbbf24;margin-top:3px;">Current Hand Tool: <strong>${curMeta ? curMeta.label : '✋ Empty Hand'}</strong></div>
        <div class="equip-pick-grid" id="equip-pick-grid"></div>
        <div id="equip-pick-fb" style="margin-top:7px;font-size:12px;font-weight:700;"></div>
      </div>`;
    const grid = document.getElementById('equip-pick-grid');
    Object.keys(EQUIP_META).forEach((eqKey) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn';
      const isHeld = state.equippedTool === eqKey;
      btn.style.borderColor = isHeld ? '#38bdf8' : '#475569';
      btn.innerHTML = `${EQUIP_META[eqKey].label} ${isHeld ? '<span style="color:#38bdf8;font-size:10px;">(In Hand)</span>' : ''}`;
      btn.addEventListener('click', () => {
        state.equippedTool = eqKey;
        updateEquippedMesh();
        const fb = document.getElementById('equip-pick-fb');
        if (eqKey === needId) {
          btn.classList.add('correct');
          audio.playCashChime();
          fb.innerHTML = `<span style="color:#34d399;">✅ Sahi Equipment (${EQUIP_META[eqKey].label})! Patient: "Okay ${getDisplayName()}, check kijiye!"</span>`;
          showNotification(`✅ Sahi Equipment: ${EQUIP_META[eqKey].label} — Okay!`);
          setTimeout(() => renderConsultationStep(patient, c, 1), 650);
        } else {
          btn.classList.add('wrong');
          audio.playBuzzer();
          fb.innerHTML = `<span style="color:#fb7185;">❌ Wrong Equipment! Patient: "Yeh galat hai! Sahi equipment (${EQUIP_META[needId].label}) chahiye!"</span>`;
          showNotification('❌ Wrong Equipment! Sahi equipment select karo.');
        }
      });
      grid.appendChild(btn);
    });
  }

  function renderConsultationStep(patient, c, step) {
    const body = document.getElementById('patient-modal-body');
    const isNurseMode = state.role === 'nurse' || state.role === 'paramedic';
    const qObj = isNurseMode && c.nurseQ ? c.nurseQ[step - 1] : (step === 1 ? c.q1 : (step === 2 ? c.q2 : c.q3));
    const roleTag = isNurseMode ? '💉 NURSE ASSESSMENT' : '🩺 DOCTOR CONSULTATION';
    body.innerHTML = `
      <div class="dept-card">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
          <strong style="color:#38bdf8;">${c.patient.name} (${c.patient.age}y ${c.patient.gender}) • <span style="color:#fbbf24;">${roleTag}</span></strong>
          <span style="color:${state.currentStrikes === 0 ? '#34d399' : '#fb7185'};font-weight:800;">Strikes: ${state.currentStrikes} / 2</span>
        </div>
        <div class="dept-stat-grid">
          <div class="dept-stat"><div class="dept-stat-label">BP</div><div class="dept-stat-val">${c.vitals.bp}</div></div>
          <div class="dept-stat"><div class="dept-stat-label">HR</div><div class="dept-stat-val">${c.vitals.hr}</div></div>
          <div class="dept-stat"><div class="dept-stat-label">Temp</div><div class="dept-stat-val">${c.vitals.temp}</div></div>
          <div class="dept-stat"><div class="dept-stat-label">SpO2</div><div class="dept-stat-val">${c.vitals.spo2}</div></div>
        </div>
        <div class="exam-tools-row">
          <button class="btn-icon" id="btn-case-steth" style="border-color:#34d399;">🩺 Stethoscope (${c.stethMode})</button>
          <button class="btn-icon" id="btn-case-micro" style="border-color:#a78bfa;">🔬 Blood Smear</button>
          <button class="btn-icon" id="btn-case-xray" style="border-color:#38bdf8;">🩻 X-Ray/CT</button>
        </div>
        <div class="exam-lab-strip">
          <strong style="color:#fbbf24;">Lab:</strong> ${c.lab}
        </div>
      </div>
      <div class="dept-card">
        <div style="color:#38bdf8;font-weight:800;margin-bottom:6px;">Stage ${step}/3: ${qObj.prompt_en}</div>
        <div id="exam-opts-wrap" class="exam-opts-grid"></div>
        <div id="exam-fb" style="margin-top:6px;font-size:11.5px;"></div>
      </div>`;

    document.getElementById('btn-case-steth').addEventListener('click', () => audio.playStethoscope(c.stethMode));
    document.getElementById('btn-case-micro').addEventListener('click', () => lab.openMicroscopeLab(c.smearType));
    document.getElementById('btn-case-xray').addEventListener('click', () => { lab.drawXRayScan(c.xrayType); document.getElementById('modal-radiology').style.display = 'flex'; });

    const wrap = document.getElementById('exam-opts-wrap');
    qObj.options_en.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn'; btn.innerText = opt;
      btn.addEventListener('click', () => {
        const fb = document.getElementById('exam-fb');
        if (idx === qObj.ans) {
          btn.classList.add('correct'); audio.playCashChime();
          if (step < 3) {
            fb.innerHTML = '<span style="color:#34d399;">✅ Correct! Next step...</span>';
            setTimeout(() => renderConsultationStep(patient, c, step + 1), 550);
          } else {
            patient.isExamined = true;
            if (patient.pillMat) patient.pillMat.color.setHex(0x10b981);
            if (!state.solvedCaseIds.includes(c.id)) state.solvedCaseIds.push(c.id);
            state.patientsTreated += 1; state.collectedShiftCash += 500; addBonus(500);
            fb.innerHTML = `<div style="padding:8px;background:#065f46;border-radius:6px;"><strong>✅ Treated (+₹500 Patient Cash)!</strong> ${c.q3.explanation_en}</div>`;
            if (state.selectedLevel === 1 && state.solvedCaseIds.length >= 2 && !state.cashSubmitted) {
              showNotification('💵 ₹' + state.collectedShiftCash + ' Cash collect ho gaya! Reception Cash Counter (0, 14) par submit karo!');
            }
            if (state.selectedLevel === 4 && c.id === 5) { state.levelFlags.loveCaseSolved = true; showNotification('❤️ Meera treated! Return to Fountain (5, 54)!'); }
            if (state.selectedLevel === 10 && state.levelFlags.l10Icu) state.levelFlags.l10Doctor = true;
            updateGPSForLevel(); checkCampaignWin();
          }
        } else {
          btn.classList.add('wrong'); audio.playBuzzer();
          state.currentStrikes += 1; state.trust = Math.max(20, state.trust - 5);
          if (state.currentStrikes >= 2) {
            patient.isRunningAway = true; state.patientsLost += 1;
            if (patient.pillMat) patient.pillMat.color.setHex(0xf43f5e);
            fb.innerHTML = '<span style="color:#fb7185;">🚨 2 Wrong Answers! Patient left!</span>';
            setTimeout(() => { document.getElementById('modal-patient-exam').style.display = 'none'; }, 1200);
          } else {
            fb.innerHTML = '<span style="color:#fbbf24;">⚠️ Strike 1/2 — Check vitals & lab report!</span>';
          }
          updateHUD();
        }
      });
      wrap.appendChild(btn);
    });
  }

  // --- MEDICAL LIBRARY & FMGE ---
  function openNcertLibraryModal() {
    audio.playClick(); state.levelFlags.ncertRead = true;
    const titleEl = document.getElementById('dept-modal-title'), body = document.getElementById('dept-modal-body'), act = document.getElementById('btn-dept-action');
    titleEl.innerText = '📚 Medical Biology Reference Library (Original PDFs)';
    let html = `<div class="dept-card" style="border-color:#38bdf8;">
      <strong style="color:#fbbf24;">Official Biology Textbook PDFs (Reference):</strong>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
        <a href="https://ncert.nic.in/textbook.php" target="_blank" rel="noopener noreferrer" class="btn-icon" style="background:#0369a1;text-decoration:none;">📖 Open Official Textbook Portal ↗</a>
        <a href="https://ncert.nic.in/textbook/pdf/lebo107.pdf" target="_blank" rel="noopener noreferrer" class="btn-icon" style="background:#0f766e;text-decoration:none;">📄 Class 12 Human Health PDF ↗</a>
        <a href="https://ncert.nic.in/textbook/pdf/kebo114.pdf" target="_blank" rel="noopener noreferrer" class="btn-icon" style="background:#6d28d9;text-decoration:none;">📄 Class 11 Breathing PDF ↗</a>
      </div>
    </div>`;
    data.NCERT_BIO_BOOKS.forEach((bk) => {
      html += `<div class="dept-card"><span class="case-badge">${bk.badge}</span><h4 style="color:#38bdf8;margin:4px 0;">${bk.title}</h4>`;
      if (bk.directChapterPdfs) html += '<div style="display:flex;flex-wrap:wrap;gap:5px;margin:6px 0;">' + bk.directChapterPdfs.map((p) => `<a href="${p.url}" target="_blank" rel="noopener noreferrer" class="btn-icon" style="font-size:10px;text-decoration:none;">📄 ${p.label} ↗</a>`).join('') + '</div>';
      bk.sections.forEach((sec) => { html += `<div style="margin-top:5px;font-size:12px;"><strong style="color:#fbbf24;">${sec.h}:</strong> <span style="color:#e2e8f0;">${sec.p}</span></div>`; });
      html += '</div>';
    });
    body.innerHTML = html; act.innerText = 'Done Reading';
    act.onclick = () => { document.getElementById('modal-dept').style.display = 'none'; checkCampaignWin(); };
    document.getElementById('modal-dept').style.display = 'flex';
  }

  function openFmgeNmcBoardModal() {
    audio.playClick(); state.levelFlags.fmgeViewed = true;
    const f = data.FMGE_NMC_NOTICES;
    document.getElementById('dept-modal-title').innerText = '🏛️ FMGE & NMC Official Notice Board';
    let html = `<div class="dept-card" style="border-color:#38bdf8;"><strong style="color:#38bdf8;">Official Portals:</strong>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">
        <a href="${f.nmcUrl}" target="_blank" rel="noopener noreferrer" class="btn-icon" style="background:#0369a1;text-decoration:none;">🏛️ NMC India (nmc.org.in) ↗</a>
        <a href="${f.nbemsUrl}" target="_blank" rel="noopener noreferrer" class="btn-icon" style="background:#6d28d9;text-decoration:none;">📝 NBEMS FMGE (natboard.edu.in) ↗</a>
      </div></div>`;
    f.notices.forEach((n) => { html += `<div class="dept-card"><span class="case-badge">${n.date}</span><h4 style="color:#fbbf24;margin:4px 0;">${n.code}</h4><p style="font-size:12px;color:#e2e8f0;">${n.text}</p></div>`; });
    document.getElementById('dept-modal-body').innerHTML = html;
    document.getElementById('btn-dept-action').innerText = 'Confirm Notice';
    document.getElementById('btn-dept-action').onclick = () => { document.getElementById('modal-dept').style.display = 'none'; updateGPSForLevel(); checkCampaignWin(); };
    document.getElementById('modal-dept').style.display = 'flex';
  }

  function openNurseStationModal(type, item) {
    const titleEl = document.getElementById('dept-modal-title'), body = document.getElementById('dept-modal-body'), actionBtn = document.getElementById('btn-dept-action');
    const alreadyDone = type === 'observation' ? state.nurseCheckedIds.includes(item.id) : state.nurseCleanedIds.includes(item.id);
    if (type === 'observation') {
      titleEl.innerText = `💉 ${item.name} (${item.id}) — Nurse Vitals Check`;
      body.innerHTML = `<div class="dept-card"><div class="dept-stat-grid">
        <div class="dept-stat"><div class="dept-stat-label">BP</div><div class="dept-stat-val">${item.bp}</div></div>
        <div class="dept-stat"><div class="dept-stat-label">Pulse</div><div class="dept-stat-val">${item.pulse}</div></div>
        <div class="dept-stat"><div class="dept-stat-label">SpO2</div><div class="dept-stat-val">${item.spo2}</div></div>
        <div class="dept-stat"><div class="dept-stat-label">Temp</div><div class="dept-stat-val">${item.temp}</div></div>
      </div></div>
      <div class="dept-card" style="border-color:#fbbf24;">
        <div style="font-weight:800;color:#fbbf24;margin-bottom:4px;">💉 Nurse Question (${item.id}):</div>
        <p style="font-size:12px;color:#f8fafc;margin-bottom:6px;">${item.q}</p>
        <div id="nurse-st-opts" class="exam-opts-grid"></div>
        <div id="nurse-st-fb" style="margin-top:6px;font-size:11.5px;"></div>
      </div>`;
    } else {
      titleEl.innerText = `🧴 Sterilize: ${item.name} (${item.id})`;
      body.innerHTML = `<div class="dept-card"><p>Disinfect surface with 70% alcohol wipe &amp; log sterile check.</p></div>
      <div class="dept-card" style="border-color:#fb7185;">
        <div style="font-weight:800;color:#fb7185;margin-bottom:4px;">🧴 Nurse Safety Question (${item.id}):</div>
        <p style="font-size:12px;color:#f8fafc;margin-bottom:6px;">${item.q}</p>
        <div id="nurse-st-opts" class="exam-opts-grid"></div>
        <div id="nurse-st-fb" style="margin-top:6px;font-size:11.5px;"></div>
      </div>`;
    }
    actionBtn.innerText = alreadyDone ? 'Already Completed ✅' : 'Close';
    actionBtn.onclick = () => { document.getElementById('modal-dept').style.display = 'none'; };

    const wrap = document.getElementById('nurse-st-opts');
    if (wrap && item.opts) {
      item.opts.forEach((opt, oi) => {
        const b = document.createElement('button');
        b.className = 'quiz-option-btn';
        b.innerText = opt;
        b.addEventListener('click', () => {
          const fb = document.getElementById('nurse-st-fb');
          if (oi === item.ans) {
            b.classList.add('correct');
            audio.playCashChime();
            if (type === 'observation' && !state.nurseCheckedIds.includes(item.id)) {
              state.nurseCheckedIds.push(item.id);
            } else if (type === 'cleaning' && !state.nurseCleanedIds.includes(item.id)) {
              state.nurseCleanedIds.push(item.id);
            }
            item.ring.material.color.setHex(0x10b981);
            addBonus(250);
            fb.innerHTML = '<span style="color:#34d399;">✅ Sahi! Station Complete (+₹250). Agla glowing station GPS par follow karo!</span>';
            updateGPSForLevel();
            setTimeout(() => {
              document.getElementById('modal-dept').style.display = 'none';
              checkCampaignWin();
            }, 500);
          } else {
            b.classList.add('wrong');
            audio.playBuzzer();
            fb.innerHTML = '<span style="color:#fb7185;">❌ Galat jawab! Sahi nursing option chuno.</span>';
          }
        });
        wrap.appendChild(b);
      });
    }
    document.getElementById('modal-dept').style.display = 'flex';
  }

  function openTraumaStabilizationModal() {
    document.getElementById('dept-modal-title').innerText = '🚑 WHO ABCDE Trauma Triage';
    document.getElementById('dept-modal-body').innerHTML = `<div class="dept-card"><p style="color:#fb7185;font-weight:700;">Roadside Trauma Patient</p>
      <p style="margin:6px 0;font-size:12px;">Select correct WHO Primary Survey order:</p>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <button class="quiz-option-btn" data-ok="1">A: Airway (C-spine) → B: Breathing (O2) → C: Circulation (IV) → D: Disability (GCS) → E: Exposure</button>
        <button class="quiz-option-btn" data-ok="0">Ask insurance details first without checking Airway</button>
      </div></div>`;
    document.getElementById('btn-dept-action').innerText = 'Close';
    document.getElementById('btn-dept-action').onclick = () => { document.getElementById('modal-dept').style.display = 'none'; };
    document.querySelectorAll('#dept-modal-body .quiz-option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.ok === '1') {
          audio.playCashChime(); world.pickupPatient.visible = false; world.metroPatient.visible = false;
          state.ambulanceMission.patientLoaded = true; state.ambulanceMission.phase = 'dropoff';
          world.routeMarkers[0].visible = false; world.routeMarkers[2].visible = false; world.routeMarkers[1].visible = true;
          document.getElementById('modal-dept').style.display = 'none'; updateGPSForLevel();
          showNotification('✅ Stabilized! Race back to ER Bay (28, 35)!');
        } else { audio.playBuzzer(); penalizeError('Follow WHO ABCDE order!'); }
      });
    });
    document.getElementById('modal-dept').style.display = 'flex';
  }

  function openElevatorModal() {
    document.getElementById('dept-modal-title').innerText = '🛗 Hospital Stretcher Elevator';
    document.getElementById('dept-modal-body').innerHTML = `<div class="dept-card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;">
      <button class="btn-icon elev-go" data-fl="0">G • Ground (OPD/ER/ICU)</button>
      <button class="btn-icon elev-go" data-fl="1">1 • General Wards</button>
      <button class="btn-icon elev-go" data-fl="2">H • Roof Helipad</button>
    </div>`;
    document.querySelectorAll('.elev-go').forEach((b) => {
      b.addEventListener('click', () => {
        const fl = Number(b.dataset.fl); audio.playElevatorChime(); state.currentFloor = fl;
        playerGroup.position.set(0, fl === 0 ? 0 : (fl === 1 ? 7.5 : 14.8), -21);
        if (state.selectedLevel === 9 && fl === 2) { state.levelFlags.heliFloorDone = true; checkCampaignWin(); }
        document.getElementById('modal-dept').style.display = 'none'; updateHUD();
      });
    });
    document.getElementById('modal-dept').style.display = 'flex';
  }

  // --- GAME OVER / HISTORY / VICTORY HOME FLOW ---
  function triggerGameOver(reason) {
    if (state.gameOver) return;
    state.gameOver = true;
    if (state.activeVehicle) {
      state.activeVehicle.sirenOn = false;
      state.activeVehicle.speed = 0;
    }
    audio.stopSiren();
    audio.playBuzzer();
    playerPhysics.moveVelX = 0;
    playerPhysics.moveVelZ = 0;
    playerPhysics.velocityY = 0;
    const el = document.getElementById('gameover-reason');
    if (el) el.innerText = reason || 'Vehicle collision! Physics aur mission wapas se restart karein.';
    document.getElementById('modal-gameover').style.display = 'flex';
  }

  function renderGameHistoryModal() {
    const body = document.getElementById('history-list-body');
    if (!body) return;
    if (!state.gameHistory.length) {
      body.innerHTML = '<div class="dept-card"><p style="color:#94a3b8;">Abhi koi mission complete nahi hua hai. Level 1 complete karke Reception par cash submit karein!</p></div>';
    } else {
      body.innerHTML = state.gameHistory.map((h) => `
        <div class="dept-card" style="border-color:#10b981;">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
            <strong style="color:#34d399;">✅ ${h.title}</strong>
            <span style="font-size:10px;color:#94a3b8;">${h.timestamp}</span>
          </div>
          <div style="font-size:12px;color:#e2e8f0;margin-top:4px;">
            Player: <strong>${h.player}</strong> (${h.role}) • Cash Submitted: <strong style="color:#fbbf24;">₹${Number(h.cashSubmitted || 0).toLocaleString()}</strong> • Budget: <strong>₹${Number(h.revenue || 0).toLocaleString()}</strong>
          </div>
        </div>
      `).join('');
    }
  }

  function openHomeLevelSelectScreen() {
    document.getElementById('modal-victory').style.display = 'none';
    document.getElementById('modal-gameover').style.display = 'none';
    document.getElementById('home-landing-view').style.display = 'none';
    document.getElementById('start-briefing-view').style.display = 'none';
    document.getElementById('start-levels-view').style.display = 'block';
    renderStartLevelGrid();
    document.getElementById('home-start-screen').style.display = 'flex';
  }

  function finishLevelVictory() {
    state.levelCompleteShown = true;
    const l = state.selectedLevel;
    const def = data.LEVEL_DEFINITIONS.find((x) => x.id === l);
    if (l >= state.maxUnlockedLevel && l < 10) {
      state.maxUnlockedLevel = l + 1;
      saveUnlockedLevel(state.maxUnlockedLevel);
    }
    if (l >= 1 && !state.completedLevels.includes(l)) {
      state.completedLevels.push(l);
      saveCompletedLevels(state.completedLevels);
    }
    state.gameHistory.unshift({
      level: l,
      title: def ? def.shortTitle : `Level ${l}`,
      player: getDisplayName(def ? def.role : state.role),
      role: data.CHARACTER_ROSTER[def ? def.role : state.role]?.short || state.role,
      cashSubmitted: state.collectedShiftCash,
      revenue: state.revenue,
      timestamp: new Date().toLocaleString()
    });
    saveGameHistory(state.gameHistory);
    audio.playCashChime();
    const dispName = getDisplayName(def ? def.role : state.role);
    const nextLvl = l < 10 ? data.LEVEL_DEFINITIONS.find((x) => x.id === l + 1) : null;
    document.getElementById('victory-role-title').innerText = `Level ${l} Complete!`;
    document.getElementById('victory-role-desc').innerText = l < 10
      ? `Shabaash ${dispName}! Level ${l + 1} unlock ho gaya hai aur Game History save ho gayi hai! Budget: ₹${state.revenue.toLocaleString()}`
      : `Grand Victory ${dispName}! Sabhi 10 levels complete aur saved!`;

    const nextBox = document.getElementById('victory-next-mission-box');
    if (nextBox) {
      if (nextLvl) {
        const nextPlayer = getDisplayName(nextLvl.role);
        nextBox.innerHTML = `<div style="font-size:11px;color:#fbbf24;font-weight:800;">🔓 NEXT MISSION UNLOCKED: ${nextLvl.shortTitle}</div>
          <div style="font-size:12px;color:#38bdf8;margin-top:4px;"><strong>Role:</strong> ${nextLvl.whoYouAre.replace(/\{PLAYER\}/g, nextPlayer)}</div>
          <div style="font-size:12px;color:#e2e8f0;margin-top:4px;"><strong>Kya Karna Hai:</strong> ${nextLvl.whatToDo}</div>`;
      } else {
        nextBox.innerHTML = `<div style="font-size:12px;color:#34d399;font-weight:800;">🎉 All 10 Levels Cleared! Free Roam Mode me campus explore karein ya History dekhein.</div>`;
      }
    }
    showNotification(nextLvl ? `🔓 Level ${l + 1} Unlocked! Next: ${nextLvl.shortTitle}` : '🏆 All 10 Levels Completed!');
    document.getElementById('modal-victory').style.display = 'flex';
    renderStartLevelGrid();
  }

  // --- LOCKED 10-LEVEL GRID & BRIEFING ---
  function renderStartLevelGrid() {
    const grid = document.getElementById('start-levels-grid'); if (!grid) return;
    grid.innerHTML = '';
    data.LEVEL_DEFINITIONS.forEach((lvl) => {
      const unlocked = lvl.id <= state.maxUnlockedLevel;
      const cleared = state.completedLevels.includes(lvl.id);
      const card = document.createElement('button');
      card.className = 'dept-card';
      card.style.cssText = `text-align:left;margin:0;color:#f8fafc;padding:11px 12px;cursor:${unlocked ? 'pointer' : 'not-allowed'};opacity:${unlocked ? '1' : '0.52'};border-color:${cleared ? '#10b981' : (unlocked ? '#38bdf8' : '#334155')};`;
      if (unlocked) {
        card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong style="color:${cleared ? '#34d399' : '#38bdf8'};font-size:13px;">${cleared ? '✅ ' : ''}${lvl.shortTitle}</strong>
          <span class="case-badge" style="margin:0;background:${cleared ? '#065f46' : '#0369a1'};">${cleared ? 'Cleared' : lvl.tag}</span></div>`;
        card.addEventListener('click', () => openLevelBriefing(lvl));
      } else {
        card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong style="color:#94a3b8;font-size:13px;">LEVEL ${lvl.id} • 🔒 LOCKED</strong>
          <span style="font-size:11px;color:#64748b;">Clear Lvl ${lvl.id - 1}</span></div>`;
        card.addEventListener('click', () => showNotification(`Pehle Level ${lvl.id - 1} clear karo!`));
      }
      grid.appendChild(card);
    });
  }

  function openLevelBriefing(lvl) {
    state.pendingBriefLevel = lvl;
    document.getElementById('start-levels-view').style.display = 'none';
    document.getElementById('start-briefing-view').style.display = 'block';
    document.getElementById('brief-level-title').innerText = lvl.shortTitle;
    document.getElementById('brief-who').innerText = lvl.whoYouAre.replace(/\{PLAYER\}/g, getDisplayName(lvl.role));
    document.getElementById('brief-what').innerText = lvl.whatToDo;
  }

  document.getElementById('btn-play-now-hero')?.addEventListener('click', () => {
    audio.playClick();
    enterFullscreenAndLandscape();
    document.getElementById('home-landing-view').style.display = 'none';
    document.getElementById('start-levels-view').style.display = 'block';
    renderStartLevelGrid();
  });
  document.getElementById('btn-levels-back-home')?.addEventListener('click', () => {
    document.getElementById('start-levels-view').style.display = 'none';
    document.getElementById('home-landing-view').style.display = 'block';
  });
  document.getElementById('btn-brief-back')?.addEventListener('click', () => {
    document.getElementById('start-briefing-view').style.display = 'none';
    document.getElementById('start-levels-view').style.display = 'block';
  });
  document.getElementById('btn-brief-start')?.addEventListener('click', () => {
    if (state.pendingBriefLevel) startCampaignLevel(state.pendingBriefLevel.id);
  });
  document.getElementById('btn-start-free-roam')?.addEventListener('click', () => startCampaignLevel(0));

  function updateGPSForLevel() {
    const lvl = state.selectedLevel;
    if (lvl === 1) {
      if (state.solvedCaseIds.length >= 2 && !state.cashSubmitted) {
        state.gps = { x: 0, z: 14, label: 'Cash Counter (Reception)' };
      } else {
        const np = world.worldPatients.find((p) => !p.isExamined);
        if (np) state.gps = { x: np.x, z: np.z, label: np.name };
      }
    }
    else if (lvl === 2) { const t = world.nurseObservations.find((o) => !state.nurseCheckedIds.includes(o.id)) || world.nurseSurfaces.find((s) => !state.nurseCleanedIds.includes(s.id)); if (t) state.gps = { x: t.x, z: t.z, label: t.id }; }
    else if (lvl === 3 || lvl === 6) state.gps = state.ambulanceMission.patientLoaded ? { x: 28, z: 35, label: 'ER Bay Drop' } : { x: state.ambulanceMission.pickupCoord[0], z: state.ambulanceMission.pickupCoord[1], label: 'Pickup' };
    else if (lvl === 4) {
      if (!state.levelFlags.loveMetPartner) state.gps = { x: 5, z: 54, label: 'Healing Fountain ❤️' };
      else if (!state.levelFlags.loveCaseSolved) state.gps = { x: -28, z: -15, label: 'Meera Iyer (Flr 1)' };
      else state.gps = { x: 5, z: 54, label: 'Return to Fountain ❤️' };
    } else if (lvl === 5) state.gps = { x: 75, z: -15, label: 'Pathology Microscope' };
    else if (lvl === 7) state.gps = state.levelFlags.icuDefibDone ? { x: -20, z: -15, label: 'ICU Pneumonia' } : { x: -15, z: -15, label: 'ICU Defib' };
    else if (lvl === 8) state.gps = { x: -79.5, z: -17, label: 'Medical Library' };
    else if (lvl === 9) state.gps = !state.levelFlags.fmgeViewed ? { x: 8.5, z: 14, label: 'FMGE Board' } : { x: 0, z: -17, label: 'Elevator -> H' };
    else if (lvl === 10) {
      if (!state.levelFlags.l10Pickup) state.gps = state.ambulanceMission.patientLoaded ? { x: 28, z: 35, label: 'ER Bay' } : { x: -42, z: 106, label: '108 Pickup' };
      else if (!state.levelFlags.l10Lab) state.gps = { x: 75, z: -15, label: 'Pathology Lab [Tab]' };
      else if (!state.levelFlags.l10Icu) state.gps = { x: -15, z: -15, label: 'ICU Defib [Tab]' };
      else state.gps = { x: -20, z: -15, label: 'Final Exam [Tab]' };
    }
    world.gpsBeacon.position.set(state.gps.x, 4.8, state.gps.z);
    world.gpsBeacon.visible = state.selectedLevel !== 0;
  }

  function startCampaignLevel(levelNum) {
    state.selectedLevel = levelNum; state.levelCompleteShown = false;
    state.gameOver = false;
    state.collectedShiftCash = 0; state.cashSubmitted = false;
    state.solvedCaseIds = []; state.patientsTreated = 0; state.patientsLost = 0;
    state.nurseCheckedIds = []; state.nurseCleanedIds = []; state.verifiedSampleSlides = [];
    if (lab.resetVerifiedSlides) lab.resetVerifiedSlides();
    state.levelFlags = {
      loveMetPartner: false, loveCaseSolved: false, loveFinaleDone: false,
      icuDefibDone: false, ncertRead: false, fmgeViewed: false, heliFloorDone: false,
      l10Pickup: false, l10Lab: false, l10Icu: false, l10Doctor: false
    };
    document.getElementById('modal-gameover').style.display = 'none';
    document.getElementById('modal-victory').style.display = 'none';
    if (state.activeVehicle) toggleVehicle();
    if (state.isSitting) standUpFromSeat();
    vehiclesSys.resetVehicles();
    playerPhysics.moveVelX = 0; playerPhysics.moveVelZ = 0; playerPhysics.velocityY = 0; playerPhysics.isGrounded = true;
    playerGroup.rotation.set(0, 0, 0);
    world.worldPatients.forEach((p) => { p.isExamined = false; p.isRunningAway = false; p.mesh.position.set(p.x, p.y, p.z); if (p.pillMat) p.pillMat.color.setHex(0xf59e0b); });
    world.nurseObservations.forEach((o) => o.ring.material.color.setHex(0xf59e0b));
    world.nurseSurfaces.forEach((s) => s.ring.material.color.setHex(0xf43f5e));
    world.pickupPatient.visible = true; world.metroPatient.visible = true;
    world.routeMarkers.forEach((m) => { m.visible = false; });

    const def = data.LEVEL_DEFINITIONS.find((l) => l.id === levelNum);
    if (def) {
      switchCharacter(def.role);
      const fy = def.spawn.floor === 0 ? 0 : (def.spawn.floor === 1 ? 7.5 : 14.8);
      playerGroup.position.set(def.spawn.x, fy, def.spawn.z);
      state.currentFloor = def.spawn.floor;
    } else {
      switchCharacter('doctor');
      playerGroup.position.set(0, 0, 88);
      state.currentFloor = 0;
    }

    if (levelNum === 3 || levelNum === 10) { state.ambulanceMission = { active: true, phase: 'pickup', timer: 130, patientLoaded: false, pickupCoord: [-42, 106] }; world.routeMarkers[0].visible = true; }
    else if (levelNum === 6) { state.ambulanceMission = { active: true, phase: 'pickup', timer: 130, patientLoaded: false, pickupCoord: [90, 106] }; world.routeMarkers[2].visible = true; }
    else state.ambulanceMission = { active: false, phase: 'idle', timer: 0, patientLoaded: false, pickupCoord: [-42, 106] };

    document.getElementById('home-start-screen').style.display = 'none';
    enterFullscreenAndLandscape();
    pushInGameHistoryGuard();
    lastObjectiveMilestone = '';
    updateGPSForLevel();
    if (world.pushOutOfColliders) {
      const safe = world.pushOutOfColliders(playerGroup.position.x, playerGroup.position.z, playerGroup.position.y);
      playerGroup.position.x = safe.x;
      playerGroup.position.z = safe.z;
    }
    const aimYaw = Math.atan2(state.gps.x - playerGroup.position.x, state.gps.z - playerGroup.position.z);
    playerGroup.rotation.y = aimYaw;
    cameraState.yaw = aimYaw + Math.PI;
    updateHUD(); checkMobileOrientation();
    showMissionBrief(levelNum, 5800);
    audio.playReceptionistChime(state.role);
  }

  let missionIntroTimer = null;
  let objectiveHudTimer = null;
  let lastObjectiveMilestone = '';

  function hideMissionBrief() {
    clearTimeout(missionIntroTimer);
    const b = document.getElementById('mission-intro-banner');
    if (b) b.style.display = 'none';
  }

  function flashObjectiveHud(durationMs = 4500) {
    const objEl = document.getElementById('level-objectives-hud');
    if (!objEl || state.controlsHidden || state.cutscene.active) return;
    objEl.style.display = 'block';
    clearTimeout(objectiveHudTimer);
    objectiveHudTimer = setTimeout(() => {
      const cur = document.getElementById('level-objectives-hud');
      if (cur) cur.style.display = 'none';
    }, durationMs);
  }

  function showMissionBrief(levelNum, durationMs = 5800) {
    const banner = document.getElementById('mission-intro-banner');
    const titleEl = document.getElementById('mission-intro-title-txt');
    const bodyEl = document.getElementById('mission-intro-body');
    if (!banner || !titleEl || !bodyEl) return;
    const def = data.LEVEL_DEFINITIONS.find((l) => l.id === levelNum);
    if (def) {
      titleEl.innerText = `🎯 ${def.shortTitle}`;
      const who = def.whoYouAre.replace(/\{PLAYER\}/g, getDisplayName(def.role));
      bodyEl.innerHTML = `<div style="color:#38bdf8;font-weight:700;margin-bottom:2px;">${who}</div><div>${def.whatToDo}</div>`;
    } else {
      titleEl.innerText = '🏥 FREE ROAM MODE';
      bodyEl.innerText = 'Hospital, Pathology Lab, Library, ICU, Metro aur Vehicles freely explore karo! Patients par [E] dabakar treat karein.';
    }
    if (!state.controlsHidden && !state.cutscene.active) {
      banner.style.display = 'flex';
      flashObjectiveHud(durationMs);
    }
    clearTimeout(missionIntroTimer);
    missionIntroTimer = setTimeout(hideMissionBrief, durationMs);
  }

  document.getElementById('mission-intro-banner')?.addEventListener('click', hideMissionBrief);
  document.getElementById('txt-level-badge')?.addEventListener('click', () => {
    const b = document.getElementById('mission-intro-banner');
    if (b && b.style.display === 'flex') hideMissionBrief();
    else showMissionBrief(state.selectedLevel, 5500);
  });
  document.getElementById('btn-menu-mission')?.addEventListener('click', () => {
    const qb = document.getElementById('quick-buttons');
    if (qb) qb.style.display = 'none';
    showMissionBrief(state.selectedLevel, 5500);
  });

  function checkCampaignWin() {
    if (state.levelCompleteShown || state.selectedLevel === 0) return;
    let ready = false;
    const l = state.selectedLevel;
    if (l === 1 && state.solvedCaseIds.length >= 2 && state.cashSubmitted) ready = true;
    else if (l === 2 && state.nurseCheckedIds.length >= 3 && state.nurseCleanedIds.length >= 2) ready = true;
    else if ((l === 3 || l === 6) && state.ambulanceMission.phase === 'complete') ready = true;
    else if (l === 4 && state.levelFlags.loveFinaleDone) ready = true;
    else if (l === 5 && ['malaria', 'dengue'].every((id) => state.verifiedSampleSlides.includes(id))) ready = true;
    else if (l === 7 && state.levelFlags.icuDefibDone && state.solvedCaseIds.includes(9)) ready = true;
    else if (l === 8 && state.levelFlags.ncertRead) ready = true;
    else if (l === 9 && state.levelFlags.fmgeViewed && state.levelFlags.heliFloorDone) ready = true;
    else if (l === 10 && state.levelFlags.l10Pickup && state.levelFlags.l10Lab && state.levelFlags.l10Icu && state.levelFlags.l10Doctor) ready = true;
    if (ready) finishLevelVictory();
    updateHUD();
  }

  function updateHUD() {
    const char = data.CHARACTER_ROSTER[state.role];
    const badge = document.getElementById('txt-role-badge');
    const dispName = getDisplayName();
    if (badge) badge.innerText = `${char.icon} ${dispName} • ${char.short}`;
    document.getElementById('txt-level-badge').innerText = state.selectedLevel === 0 ? 'FREE' : `LVL ${state.selectedLevel}`;
    document.getElementById('txt-rev-badge').innerText = '₹' + state.revenue.toLocaleString();
    document.getElementById('txt-current-floor').innerText = state.currentFloor === 0 ? 'G' : (state.currentFloor === 1 ? '1' : 'H');

    const objEl = document.getElementById('level-objectives-text');
    let line = `${dispName} • GPS → ${state.gps.label}`;
    let milestone = `${state.selectedLevel}|${state.gps.label}`;
    if (state.selectedLevel === 1) {
      line = state.solvedCaseIds.length >= 2 && !state.cashSubmitted
        ? `Step 2/2: Reception Counter (0, 14) [E] par ₹${state.collectedShiftCash} Cash submit karo → Level 2 unlock!`
        : `Step 1/2: OPD Patients ${state.solvedCaseIds.length}/2 (OPD Rooms) • Phir Cash Counter par submit karo`;
      milestone = `1|${state.solvedCaseIds.length}|${state.cashSubmitted}`;
    }
    else if (state.selectedLevel === 2) {
      const nextObs = world.nurseObservations.find((o) => !state.nurseCheckedIds.includes(o.id));
      const nextCln = world.nurseSurfaces.find((s) => !state.nurseCleanedIds.includes(s.id));
      const nxtTxt = nextObs ? `Next: ${nextObs.id} (${nextObs.name})` : (nextCln ? `Next: ${nextCln.id} (${nextCln.name})` : 'Done!');
      line = `${dispName} • Vitals ${state.nurseCheckedIds.length}/3 • Tables ${state.nurseCleanedIds.length}/2 • ${nxtTxt}`;
      milestone = `2|${state.nurseCheckedIds.length}|${state.nurseCleanedIds.length}`;
    }
    else if (state.selectedLevel === 3 || state.selectedLevel === 6) {
      line = `${state.ambulanceMission.patientLoaded ? 'Drop at ER Bay (28, 35)' : 'Rescue Patient'} • ⏱ ${Math.ceil(state.ambulanceMission.timer)}s`;
      milestone = `${state.selectedLevel}|${state.ambulanceMission.patientLoaded}|${state.ambulanceMission.phase}`;
    }
    else if (state.selectedLevel === 4) {
      line = !state.levelFlags.loveMetPartner ? '❤️ Step 1: Meet Partner at Fountain' : (!state.levelFlags.loveCaseSolved ? '❤️ Step 2: Stairs/Elevator -> 1st Flr Ward (Meera)' : '❤️ Step 3: Return to Fountain');
      milestone = `4|${state.levelFlags.loveMetPartner}|${state.levelFlags.loveCaseSolved}|${state.levelFlags.loveFinaleDone}`;
    }
    else if (state.selectedLevel === 5) {
      const hasMal = state.verifiedSampleSlides.includes('malaria');
      const hasDen = state.verifiedSampleSlides.includes('dengue');
      line = `Pathology Lab -> Microscope [E] par Malaria ${hasMal ? '✅' : '⏳'} & Dengue ${hasDen ? '✅' : '⏳'} (Focus ~55 -> Verify dabao!)`;
      milestone = `5|${hasMal}|${hasDen}`;
    }
    else if (state.selectedLevel === 7) {
      line = `ICU Defib ${state.levelFlags.icuDefibDone ? '✅' : '⏳'} • ICU Patient ${state.solvedCaseIds.includes(9) ? '✅' : '⏳'}`;
      milestone = `7|${state.levelFlags.icuDefibDone}|${state.solvedCaseIds.includes(9)}`;
    }
    else if (state.selectedLevel === 8) line = 'Medical Library (-79.5, -17) me Books PDF open karo';
    else if (state.selectedLevel === 9) {
      line = `FMGE Board ${state.levelFlags.fmgeViewed ? '✅' : '⏳'} • Stairs/Elevator se Helipad H jao`;
      milestone = `9|${state.levelFlags.fmgeViewed}|${state.levelFlags.heliFloorDone}`;
    }
    else if (state.selectedLevel === 10) {
      line = `108 ${state.levelFlags.l10Pickup ? '✅' : '⏳'} • Lab ${state.levelFlags.l10Lab ? '✅' : '⏳'} • ICU ${state.levelFlags.l10Icu ? '✅' : '⏳'} • Doc ${state.levelFlags.l10Doctor ? '✅' : '⏳'}`;
      milestone = `10|${state.levelFlags.l10Pickup}|${state.levelFlags.l10Lab}|${state.levelFlags.l10Icu}|${state.levelFlags.l10Doctor}`;
    }
    if (objEl) objEl.innerText = line;
    if (milestone !== lastObjectiveMilestone) {
      const wasSet = lastObjectiveMilestone !== '';
      lastObjectiveMilestone = milestone;
      if (wasSet && state.selectedLevel !== 0) flashObjectiveHud(4500);
    }
  }

  function handleInteraction() {
    if (state.gameOver) return;
    if (state.cutscene.active) { advanceCutscene(); return; }
    if (state.isSitting) { standUpFromSeat(); return; }
    const t = state.activeTarget; if (!t) return;
    if (t.type === 'patient') startPatientCutscene(t.data);
    else if (t.type === 'npc') {
      if (t.data.id === 'cardio') handlePartnerInteraction(t.data);
      else startCinematicCutscene(t.data, [{ speaker: t.data.name, line: t.data.line, isFemale: t.data.isFemale }]);
    } else if (t.type === 'nurse-obs') openNurseStationModal('observation', t.data);
    else if (t.type === 'nurse-clean') openNurseStationModal('cleaning', t.data);
    else if (t.type === 'elevator') openElevatorModal();
    else if (t.type === 'microscope') lab.openMicroscopeLab('malaria');
    else if (t.type === 'ncert' || t.type === 'neet') openNcertLibraryModal();
    else if (t.type === 'fmge') openFmgeNmcBoardModal();
    else if (t.type === 'radiology') { lab.drawXRayScan('pneumonia'); document.getElementById('modal-radiology').style.display = 'flex'; }
    else if (t.type === 'icu') {
      lab.setICURhythm('vfib'); state.levelFlags.icuDefibDone = true;
      if (state.selectedLevel === 10) state.levelFlags.l10Icu = true;
      document.getElementById('modal-icu').style.display = 'flex';
      updateGPSForLevel(); checkCampaignWin();
    } else if (t.type === 'pickup') openTraumaStabilizationModal();
    else if (t.type === 'seat') toggleSit();
    else if (t.type === 'dropoff') {
      world.pickupPatient.visible = true; world.metroPatient.visible = true; world.routeMarkers[1].visible = false;
      state.ambulanceMission.patientLoaded = false; state.ambulanceMission.phase = 'complete';
      addBonus(800); if (state.selectedLevel === 10) state.levelFlags.l10Pickup = true;
      updateGPSForLevel(); checkCampaignWin();
    } else if (t.type === 'reception') {
      const canSubmitCash = state.selectedLevel === 1 && state.solvedCaseIds.length >= 2 && !state.cashSubmitted;
      document.getElementById('dept-modal-title').innerText = '🏥 Apex General Hospital Cash & Reception Counter';
      if (canSubmitCash) {
        document.getElementById('dept-modal-body').innerHTML = `<div class="dept-card" style="border-color:#10b981;">
          <strong style="color:#34d399;font-size:15px;">💵 Patient Cash Collected: ₹${state.collectedShiftCash.toLocaleString()}</strong>
          <p style="margin-top:6px;color:#e2e8f0;">2 OPD Patients treated! Counter par cash submit karke Level 1 complete karein aur Level 2 unlock karein.</p>
        </div>`;
        document.getElementById('btn-dept-action').innerText = `💵 Submit ₹${state.collectedShiftCash} Cash`;
        document.getElementById('btn-dept-action').onclick = () => {
          document.getElementById('modal-dept').style.display = 'none';
          state.cashSubmitted = true;
          audio.playCashChime();
          showNotification('✅ Cash Submitted at Reception Counter!');
          checkCampaignWin();
        };
      } else {
        document.getElementById('dept-modal-body').innerHTML = `<div class="dept-card">
          <p>Token Issued: <strong style="color:#34d399;">MP-${Math.floor(100 + Math.random() * 899)}</strong></p>
          <p style="margin-top:6px;font-size:12px;color:#94a3b8;">Shift Cash Held: ₹${state.collectedShiftCash.toLocaleString()} ${state.selectedLevel === 1 ? '(Treat 2 OPD patients first, then submit cash here!)' : ''}</p>
        </div>`;
        document.getElementById('btn-dept-action').innerText = 'OK';
        document.getElementById('btn-dept-action').onclick = () => { document.getElementById('modal-dept').style.display = 'none'; };
      }
      document.getElementById('modal-dept').style.display = 'flex';
    }
  }

  function renderCityMapModal() {
    const cv = document.getElementById('delhi-map-canvas');
    if (cv) {
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#0b172a'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = '#334155'; ctx.fillRect(0, 118, cv.width, 16); ctx.fillRect(0, 200, cv.width, 14); ctx.fillRect(242, 0, 16, cv.height);
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(260, 165); ctx.lineTo(500, 165); ctx.stroke();
      const drawPin = (x, y, label, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 11px Arial'; ctx.fillText(label, x + 10, y + 4); };
      drawPin(250, 72, 'Apex General Hospital', '#10b981');
      drawPin(110, 72, 'Medical Library', '#fbbf24');
      drawPin(385, 72, 'Pathology Lab', '#a78bfa');
      drawPin(405, 178, 'Central Med Metro (Blue Line)', '#38bdf8');
      drawPin(155, 206, 'North Ave Pickup', '#fb7185');
    }
    const grid = document.getElementById('campus-map-grid'); if (!grid) return; grid.innerHTML = '';
    [
      { name: 'OPD Wing (Hospital)', x: -28, z: 14, floor: 0 },
      { name: 'Healing Fountain ❤️', x: 0, z: 54, floor: 0 },
      { name: 'FMGE / NMC Board', x: 8.5, z: 16, floor: 0 },
      { name: 'Emergency & 108 Bay', x: 26, z: 32, floor: 0 },
      { name: 'Pathology Microscope Lab', x: 75, z: -4, floor: 0 },
      { name: 'Medical Library', x: -75, z: -4, floor: 0 },
      { name: 'Central Med Metro', x: 92, z: 102, floor: 0 },
      { name: '1st Floor Wards', x: -25, z: -12, floor: 1 },
      { name: 'Roof Helipad (H)', x: 18, z: -6, floor: 2 }
    ].forEach((z) => {
      const chip = document.createElement('div'); chip.className = 'map-dept-chip';
      chip.innerHTML = `<div class="map-chip-title">${z.name}</div><div class="map-chip-sub">Fast Travel ⚡</div>`;
      chip.addEventListener('click', () => {
        if (state.activeVehicle) toggleVehicle();
        playerGroup.position.set(z.x, z.floor === 0 ? 0 : (z.floor === 1 ? 7.5 : 14.8), z.z);
        state.currentFloor = z.floor; document.getElementById('modal-map').style.display = 'none'; updateHUD();
      });
      grid.appendChild(chip);
    });
  }

  // --- MP4 TRAILER PLAYER ---
  function openTrailerModal() {
    const mod = document.getElementById('modal-trailer');
    const vid = document.getElementById('trailer-video');
    if (!mod) return;
    mod.style.display = 'flex';
    if (vid) { vid.currentTime = 0; vid.play().catch(() => {}); }
  }
  document.getElementById('btn-watch-trailer')?.addEventListener('click', openTrailerModal);
  document.getElementById('btn-close-trailer')?.addEventListener('click', () => { document.getElementById('trailer-video')?.pause(); document.getElementById('modal-trailer').style.display = 'none'; });
  document.getElementById('btn-close-trailer-footer')?.addEventListener('click', () => { document.getElementById('trailer-video')?.pause(); document.getElementById('modal-trailer').style.display = 'none'; });

  // --- FULLSCREEN + LANDSCAPE ROTATION + ANDROID/MOBILE BACK GUARD ---
  function enterFullscreenAndLandscape() {
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
    if (req && !document.fullscreenElement && !document.webkitFullscreenElement) {
      try {
        const p = req.call(el);
        if (p && p.then) {
          p.then(() => {
            if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
          }).catch(() => {});
        }
      } catch (e) {}
    } else if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock('landscape').catch(() => {});
    }
  }

  let historyGuardPushed = false;
  function pushInGameHistoryGuard() {
    if (!historyGuardPushed && window.history && window.history.pushState) {
      try { window.history.pushState({ medpulsePlay: true }, ''); historyGuardPushed = true; } catch (e) {}
    }
  }
  window.addEventListener('popstate', () => {
    historyGuardPushed = false;
    const openModalIds = ['modal-dept', 'modal-patient-exam', 'modal-pathology', 'modal-radiology', 'modal-icu', 'modal-map', 'modal-role', 'modal-settings', 'modal-history', 'modal-trailer'];
    const anyModal = openModalIds.find((id) => {
      const m = document.getElementById(id);
      return m && m.style.display === 'flex';
    });
    if (anyModal) {
      document.getElementById(anyModal).style.display = 'none';
      if (anyModal === 'modal-trailer') document.getElementById('trailer-video')?.pause();
      pushInGameHistoryGuard();
      return;
    }
    const homeEl = document.getElementById('home-start-screen');
    if (homeEl && homeEl.style.display === 'none') {
      openHomeLevelSelectScreen();
      pushInGameHistoryGuard();
      showNotification('Home Menu par aa gaye • Dubara Back dabane par site exit hogi.');
    }
  });

  // --- MOBILE ROTATE TO LANDSCAPE CAUTION BEFORE CONTROLS ---
  const rotateCautionEl = document.getElementById('rotate-caution-overlay');
  const mobileControlsEl = document.getElementById('mobile-controls');

  function checkMobileOrientation() {
    const homeOpen = document.getElementById('home-start-screen')?.style.display !== 'none';
    const isPortrait = window.innerWidth < window.innerHeight;
    if (isTouchDevice && !homeOpen && isPortrait && !state.rotateCautionDismissed) {
      if (rotateCautionEl) rotateCautionEl.style.display = 'flex';
      if (mobileControlsEl) mobileControlsEl.style.display = 'none';
    } else {
      if (rotateCautionEl) rotateCautionEl.style.display = 'none';
      if (mobileControlsEl && !state.controlsHidden) {
        const chk = document.getElementById('chk-touch-controls');
        mobileControlsEl.style.display = (isTouchDevice || chk?.checked) ? 'block' : 'none';
      }
    }
  }
  document.getElementById('btn-dismiss-rotate')?.addEventListener('click', () => {
    state.rotateCautionDismissed = true;
    enterFullscreenAndLandscape();
    checkMobileOrientation();
  });
  document.getElementById('btn-fullscreen')?.addEventListener('click', () => {
    enterFullscreenAndLandscape();
    showNotification('Fullscreen & Landscape active!');
  });
  document.getElementById('btn-hide-controls')?.addEventListener('click', () => {
    state.controlsHidden = !state.controlsHidden;
    const hideBtn = document.getElementById('btn-hide-controls');
    if (hideBtn) hideBtn.innerText = state.controlsHidden ? '👁️ Show' : '👁️ Hide';
    const mm = document.getElementById('minimap-wrapper');
    const obj = document.getElementById('level-objectives-hud');
    if (mobileControlsEl) mobileControlsEl.style.display = state.controlsHidden ? 'none' : ((isTouchDevice || document.getElementById('chk-touch-controls')?.checked) ? 'block' : 'none');
    if (mm) mm.style.display = state.controlsHidden ? 'none' : 'block';
    if (state.controlsHidden) {
      hideMissionBrief();
      if (obj) obj.style.display = 'none';
    } else {
      flashObjectiveHud(3800);
    }
  });

  // --- SIT / STAND PHYSICS ---
  function standUpFromSeat() {
    if (!state.isSitting) return;
    state.isSitting = false;
    state.sitSeat = null;
    playerGroup.position.set(state.sitReturnPos.x, state.sitReturnPos.y, state.sitReturnPos.z);
    playerGroup.rotation.x = 0;
    playerGroup.rotation.z = 0;
    if (playerModel?.userData) {
      playerModel.userData.legL.rotation.x = 0;
      playerModel.userData.legR.rotation.x = 0;
      if (playerModel.userData.upperBody) playerModel.userData.upperBody.rotation.x = 0;
    }
  }

  function toggleSit() {
    if (state.activeVehicle || state.cutscene.active) return;
    if (state.isSitting) { standUpFromSeat(); showNotification('Stood up'); return; }
    let best = null, bestDist = 3.6;
    world.sittableSeats.forEach((s) => {
      if (s.floor === state.currentFloor) {
        const d = Math.hypot(playerGroup.position.x - s.x, playerGroup.position.z - s.z);
        if (d < bestDist) { bestDist = d; best = s; }
      }
    });
    if (!best) { showNotification('Bench/Chair ke paas aao baithne ke liye [C]'); return; }
    state.sitReturnPos = { x: playerGroup.position.x, y: playerGroup.position.y, z: playerGroup.position.z };
    state.isSitting = true;
    state.sitSeat = best;
    playerGroup.position.set(best.x, best.seatY - 0.84, best.z);
    playerGroup.rotation.set(0, best.rotY, 0);
    if (playerModel?.userData) {
      playerModel.userData.legL.rotation.x = -Math.PI / 2;
      playerModel.userData.legR.rotation.x = -Math.PI / 2;
      if (playerModel.userData.upperBody) playerModel.userData.upperBody.rotation.x = -0.06;
    }
    audio.playClick();
    showNotification(`Sitting on ${best.label} • Move or [C] to Stand`);
  }

  // --- INPUT EVENTS ---
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') keys.w = true;
    if (k === 'a' || k === 'arrowleft') keys.a = true;
    if (k === 's' || k === 'arrowdown') keys.s = true;
    if (k === 'd' || k === 'arrowright') keys.d = true;
    if (e.shiftKey) keys.shift = true;
    if (k === ' ') {
      keys.space = true;
      if (state.gameOver) return;
      if (state.cutscene.active) { advanceCutscene(); return; }
      if (state.isSitting) { standUpFromSeat(); return; }
      if (!state.activeVehicle && playerPhysics.isGrounded) { playerPhysics.velocityY = playerPhysics.jumpForce; playerPhysics.isGrounded = false; }
    }
    if (k === 'e') handleInteraction();
    if (k === 'c') toggleSit();
    if (k === 'f') toggleVehicle();
    if (k === 'h') toggleVehicleSiren();
    if (k === 'v') cycleCameraView();
    if (k === 'q') cycleEquipment();
    if (k === '1') cycleEquipment('stethoscope');
    if (k === '2') cycleEquipment('torch');
    if (k === '3') cycleEquipment('medkit');
    if (k === '4') cycleEquipment('vial');
    if (k === 'tab') { e.preventDefault(); cycleCharacter(); }
    if (k === 'm') { renderCityMapModal(); toggleModal('modal-map'); }
    if (k === 'n') toggleNightShift();
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') keys.w = false;
    if (k === 'a' || k === 'arrowleft') keys.a = false;
    if (k === 's' || k === 'arrowdown') keys.s = false;
    if (k === 'd' || k === 'arrowright') keys.d = false;
    if (!e.shiftKey) keys.shift = false;
    if (k === ' ') keys.space = false;
  });

  window.addEventListener('mousedown', (e) => {
    if (e.target === renderer.domElement) { cameraState.isDragging = true; cameraState.prevX = e.clientX; cameraState.prevY = e.clientY; }
  });
  window.addEventListener('mousemove', (e) => {
    if (!cameraState.isDragging) return;
    cameraState.yaw -= (e.clientX - cameraState.prevX) * 0.0055;
    const minP = state.cameraView === '1st' ? -0.65 : -0.1;
    cameraState.pitch = Math.max(minP, Math.min(1.1, cameraState.pitch + (e.clientY - cameraState.prevY) * 0.0045));
    cameraState.prevX = e.clientX; cameraState.prevY = e.clientY;
  });
  window.addEventListener('mouseup', () => { cameraState.isDragging = false; });
  window.addEventListener('wheel', (e) => {
    cameraState.distance = Math.max(cameraState.minDistance, Math.min(cameraState.maxDistance, cameraState.distance + e.deltaY * 0.01));
  }, { passive: true });

  // Mobile Touch Joystick & Look
  const joystickZone = document.getElementById('joystick-zone'), joystickKnob = document.getElementById('joystick-knob');
  let joyId = null, lookId = null, joyOrigin = { x: 0, y: 0 }, lookPrev = { x: 0, y: 0 };

  joystickZone?.addEventListener('touchstart', (e) => {
    e.preventDefault(); const t = e.changedTouches[0]; joyId = t.identifier;
    const r = joystickZone.getBoundingClientRect(); joyOrigin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, { passive: false });
  window.addEventListener('touchstart', (e) => {
    if (e.target !== renderer.domElement) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier !== joyId && lookId === null && t.clientX > window.innerWidth * 0.35) { lookId = t.identifier; lookPrev = { x: t.clientX, y: t.clientY }; }
    }
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === joyId) {
        const dx = t.clientX - joyOrigin.x, dy = t.clientY - joyOrigin.y;
        const dist = Math.min(44, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx);
        mobileInput.moveX = (Math.cos(ang) * dist) / 44; mobileInput.moveY = (Math.sin(ang) * dist) / 44;
        if (joystickKnob) joystickKnob.style.transform = `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px)`;
      } else if (t.identifier === lookId) {
        cameraState.yaw -= (t.clientX - lookPrev.x) * 0.007;
        cameraState.pitch = Math.max(-0.5, Math.min(1.1, cameraState.pitch + (t.clientY - lookPrev.y) * 0.0055));
        lookPrev = { x: t.clientX, y: t.clientY };
      }
    }
  }, { passive: true });
  window.addEventListener('touchend', (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === joyId) { joyId = null; mobileInput.moveX = 0; mobileInput.moveY = 0; if (joystickKnob) joystickKnob.style.transform = 'translate(0,0)'; }
      if (t.identifier === lookId) lookId = null;
    }
  });

  function updateMobileContextUI() {
    const dPanel = document.getElementById('mobile-drive-actions'), fPanel = document.getElementById('mobile-foot-actions'), sHud = document.getElementById('vehicle-hud');
    if (state.activeVehicle) {
      if (dPanel) dPanel.style.display = 'flex'; if (fPanel) fPanel.style.display = 'none'; if (sHud) sHud.style.display = 'flex';
    } else {
      if (dPanel) dPanel.style.display = 'none'; if (fPanel) fPanel.style.display = 'flex'; if (sHud) sHud.style.display = 'none';
    }
  }

  document.getElementById('m-btn-interact')?.addEventListener('click', handleInteraction);
  document.getElementById('m-btn-vehicle')?.addEventListener('click', toggleVehicle);
  document.getElementById('m-btn-exit-veh')?.addEventListener('click', toggleVehicle);
  document.getElementById('m-btn-siren')?.addEventListener('click', toggleVehicleSiren);
  document.getElementById('m-btn-equip')?.addEventListener('click', () => cycleEquipment());
  document.getElementById('m-btn-jump')?.addEventListener('click', () => {
    if (!state.activeVehicle && playerPhysics.isGrounded) { playerPhysics.velocityY = playerPhysics.jumpForce; playerPhysics.isGrounded = false; }
  });
  function bindHold(id, prop) {
    const el = document.getElementById(id); if (!el) return;
    el.addEventListener('touchstart', (e) => { e.preventDefault(); mobileInput[prop] = true; }, { passive: false });
    el.addEventListener('touchend', () => { mobileInput[prop] = false; });
  }
  bindHold('m-btn-gas', 'gas'); bindHold('m-btn-brake', 'brake');

  // --- MENU / MODALS ---
  function toggleModal(id) { audio.playClick(); const el = document.getElementById(id); if (el) el.style.display = el.style.display === 'flex' ? 'none' : 'flex'; }
  function toggleNightShift() {
    state.isNight = !state.isNight;
    if (state.isNight) {
      scene.background.setHex(0x050a14); scene.fog.color.setHex(0x050a14); scene.fog.density = 0.0022;
      world.skyMat.map = texLib.skyNight; world.skyMat.needsUpdate = true;
      hemiLight.color.setHex(0x93c5fd); hemiLight.groundColor.setHex(0x1e293b);
      hemiLight.intensity = 0.72; sunLight.intensity = 0.68; sunLight.color.setHex(0x7dd3fc);
      renderer.toneMappingExposure = 0.94;
    } else {
      scene.background.setHex(0x6ba7d8); scene.fog.color.setHex(0xa8ccf0); scene.fog.density = 0.0014;
      world.skyMat.map = texLib.skyDay; world.skyMat.needsUpdate = true;
      hemiLight.color.setHex(0xbfdbfe); hemiLight.groundColor.setHex(0x334155);
      hemiLight.intensity = 0.50; sunLight.intensity = 0.62; sunLight.color.setHex(0xfff1d6);
      renderer.toneMappingExposure = 0.80;
    }
  }

  document.getElementById('btn-toggle-tools')?.addEventListener('click', () => {
    const qb = document.getElementById('quick-buttons'); if (qb) qb.style.display = qb.style.display === 'none' ? 'flex' : 'none';
  });
  document.getElementById('btn-menu-view')?.addEventListener('click', cycleCameraView);
  document.getElementById('btn-menu-role')?.addEventListener('click', () => toggleModal('modal-role'));
  document.getElementById('btn-cycle-view')?.addEventListener('click', cycleCameraView);
  document.getElementById('btn-cycle-equip')?.addEventListener('click', () => cycleEquipment());
  document.getElementById('btn-switch-char-hud')?.addEventListener('click', () => toggleModal('modal-role'));
  document.getElementById('btn-open-pathology')?.addEventListener('click', () => lab.openMicroscopeLab('normal'));
  document.getElementById('btn-open-radiology')?.addEventListener('click', () => { lab.drawXRayScan('chest'); toggleModal('modal-radiology'); });
  document.getElementById('btn-open-icu-screen')?.addEventListener('click', () => toggleModal('modal-icu'));
  document.getElementById('btn-open-ncert')?.addEventListener('click', openNcertLibraryModal);
  document.getElementById('btn-open-fmge')?.addEventListener('click', openFmgeNmcBoardModal);
  document.getElementById('btn-open-map')?.addEventListener('click', () => { renderCityMapModal(); toggleModal('modal-map'); });
  document.getElementById('minimap-wrapper')?.addEventListener('click', () => { renderCityMapModal(); toggleModal('modal-map'); });
  document.getElementById('btn-open-settings')?.addEventListener('click', () => toggleModal('modal-settings'));
  document.getElementById('btn-toggle-time')?.addEventListener('click', toggleNightShift);
  document.getElementById('btn-home-menu')?.addEventListener('click', () => {
    document.getElementById('start-briefing-view').style.display = 'none';
    document.getElementById('home-landing-view').style.display = 'none';
    document.getElementById('start-levels-view').style.display = 'block';
    renderStartLevelGrid(); document.getElementById('home-start-screen').style.display = 'flex';
  });
  document.getElementById('interact-prompt')?.addEventListener('click', handleInteraction);

  [
    ['btn-close-dept', 'modal-dept'], ['btn-dept-cancel', 'modal-dept'],
    ['btn-close-exam', 'modal-patient-exam'], ['btn-close-exam-footer', 'modal-patient-exam'],
    ['btn-close-pathology', 'modal-pathology'], ['btn-close-pathology-footer', 'modal-pathology'],
    ['btn-close-rad', 'modal-radiology'], ['btn-close-rad-footer', 'modal-radiology'],
    ['btn-close-icu', 'modal-icu'], ['btn-close-icu-footer', 'modal-icu'],
    ['btn-close-map', 'modal-map'], ['btn-close-map-footer', 'modal-map'],
    ['btn-close-role', 'modal-role'], ['btn-close-role-footer', 'modal-role'],
    ['btn-close-settings', 'modal-settings'], ['btn-close-settings-footer', 'modal-settings'],
    ['btn-close-history', 'modal-history'], ['btn-close-history-footer', 'modal-history']
  ].forEach(([b, m]) => document.getElementById(b)?.addEventListener('click', () => { document.getElementById(m).style.display = 'none'; }));

  document.getElementById('btn-home-history')?.addEventListener('click', () => { renderGameHistoryModal(); toggleModal('modal-history'); });
  document.getElementById('btn-open-history-menu')?.addEventListener('click', () => { renderGameHistoryModal(); toggleModal('modal-history'); });
  document.getElementById('btn-clear-history')?.addEventListener('click', () => {
    state.gameHistory = []; saveGameHistory([]);
    state.completedLevels = []; saveCompletedLevels([]);
    state.maxUnlockedLevel = 1; saveUnlockedLevel(1);
    renderGameHistoryModal(); renderStartLevelGrid();
    showNotification('Game History & Level Progress reset!');
  });
  document.getElementById('btn-victory-home')?.addEventListener('click', openHomeLevelSelectScreen);
  document.getElementById('btn-gameover-restart')?.addEventListener('click', () => startCampaignLevel(state.selectedLevel));
  document.getElementById('btn-gameover-home')?.addEventListener('click', openHomeLevelSelectScreen);

  document.querySelectorAll('[data-switch-role]').forEach((btn) => btn.addEventListener('click', () => switchCharacter(btn.dataset.switchRole)));
  document.getElementById('btn-victory-restart')?.addEventListener('click', () => {
    document.getElementById('modal-victory').style.display = 'none';
    const nxt = state.selectedLevel >= 1 && state.selectedLevel < 10 ? state.selectedLevel + 1 : 0;
    if (nxt > 0) {
      const def = data.LEVEL_DEFINITIONS.find((l) => l.id === nxt);
      if (def) { document.getElementById('home-landing-view').style.display = 'none'; openLevelBriefing(def); document.getElementById('home-start-screen').style.display = 'flex'; return; }
    }
    startCampaignLevel(0);
  });
  document.getElementById('chk-touch-controls')?.addEventListener('change', (e) => { if (mobileControlsEl) mobileControlsEl.style.display = e.target.checked ? 'block' : 'none'; });
  document.getElementById('chk-shadows')?.addEventListener('change', (e) => { renderer.shadowMap.enabled = e.target.checked; });
  document.getElementById('chk-audio')?.addEventListener('change', (e) => { state.audioEnabled = e.target.checked; audio.enabled = e.target.checked; if (!e.target.checked) audio.stopSiren(); });

  // --- COLLISION HELPER FOR VEHICLES ON FOOT ---
  function hitsParkedVehicle(nx, nz, cx, cz, y) {
    if (y > 2.2) return false;
    for (let i = 0; i < vehiclesSys.vehicles.length; i++) {
      const v = vehiclesSys.vehicles[i];
      const newDist = Math.hypot(nx - v.mesh.position.x, nz - v.mesh.position.z);
      if (newDist < v.radius + 0.45) {
        const curDist = Math.hypot(cx - v.mesh.position.x, cz - v.mesh.position.z);
        if (newDist < curDist) return true; // Block walking into vehicle, never block escaping!
      }
    }
    return false;
  }

  // --- RAYCAST CAMERA ANTI-WALL-CLIP ---
  function applyCameraWithWallOcclusion(anchorPos, yaw, pitch, desiredDist) {
    const dx = Math.sin(yaw) * Math.cos(pitch);
    const dy = Math.sin(pitch);
    const dz = Math.cos(yaw) * Math.cos(pitch);
    camVecDir.set(dx, dy, dz).normalize();

    camRaycaster.set(anchorPos, camVecDir);
    camRaycaster.far = desiredDist + 0.4;
    const hits = camRaycaster.intersectObjects(world.solidMeshes, false);
    const finalDist = hits.length > 0 ? Math.max(0.85, hits[0].distance - 0.35) : desiredDist;

    camera.position.set(
      anchorPos.x + camVecDir.x * finalDist,
      Math.max(0.75, anchorPos.y + camVecDir.y * finalDist),
      anchorPos.z + camVecDir.z * finalDist
    );
    camera.lookAt(anchorPos);
  }

  // --- MINIMAP ---
  const miniCanvas = document.getElementById('minimap-canvas');
  const miniCtx = miniCanvas ? miniCanvas.getContext('2d') : null;
  let frameCounter = 0;

  function drawMinimap() {
    if (!miniCtx) return;
    const pos = state.activeVehicle ? state.activeVehicle.mesh.position : playerGroup.position;
    miniCtx.clearRect(0, 0, 160, 160);
    miniCtx.fillStyle = '#0f172a'; miniCtx.beginPath(); miniCtx.arc(80, 80, 78, 0, Math.PI * 2); miniCtx.fill();
    const scale = 0.52;
    miniCtx.fillStyle = 'rgba(56,189,248,0.22)';
    miniCtx.fillRect(80 + (-45 - pos.x) * scale, 80 + (-30 - pos.z) * scale, 90 * scale, 50 * scale);
    if (state.selectedLevel !== 0) {
      const gx = (state.gps.x - pos.x) * scale, gz = (state.gps.z - pos.z) * scale;
      const dist = Math.hypot(gx, gz), clamp = dist > 68 ? 68 / dist : 1;
      miniCtx.fillStyle = '#facc15'; miniCtx.beginPath(); miniCtx.arc(80 + gx * clamp, 80 + gz * clamp, 5.5, 0, Math.PI * 2); miniCtx.fill();
    }
    miniCtx.save(); miniCtx.translate(80, 80); miniCtx.rotate(-cameraState.yaw);
    miniCtx.fillStyle = '#38bdf8'; miniCtx.beginPath(); miniCtx.moveTo(0, -7); miniCtx.lineTo(5, 5); miniCtx.lineTo(0, 2); miniCtx.lineTo(-5, 5); miniCtx.closePath(); miniCtx.fill();
    miniCtx.restore();
  }

  // --- MAIN LOOP (Zero Per-Frame Vector Allocations + WebGL Context Recovery) ---
  const clock = new THREE.Clock();
  const speedValEl = document.getElementById('veh-speed-val'), vehNameEl = document.getElementById('veh-name-val');
  const promptEl = document.getElementById('interact-prompt'), promptMsg = document.getElementById('txt-prompt-msg');
  const perfStatsEl = document.getElementById('perf-stats-line');
  const _vForward = new THREE.Vector3();
  const _vRight = new THREE.Vector3();
  const _vMoveDir = new THREE.Vector3();
  const _vCamAnchor = new THREE.Vector3();
  const _vCamLook = new THREE.Vector3();
  const _vVehLook = new THREE.Vector3();
  let fpsTimer = 0, fpsFrames = 0, downgraded = false, contextLost = false, animReqId = 0;

  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
    cancelAnimationFrame(animReqId);
    showNotification('WebGL context paused — recovering...');
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    animate();
    showNotification('3D Graphics restored!');
  });

  function animate() {
    if (contextLost) return;
    animReqId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.08);
    frameCounter++;

    fpsTimer += dt; fpsFrames++;
    if (fpsTimer >= 1.5) {
      const fpsNow = Math.round(fpsFrames / fpsTimer);
      if (fpsNow < 32 && !downgraded && state.graphicsQuality === 'auto') {
        downgraded = true; renderer.setPixelRatio(1); renderer.shadowMap.enabled = false;
      }
      if (perfStatsEl) {
        const info = renderer.info;
        perfStatsEl.innerText = `FPS: ${fpsNow} • Draw Calls: ${info.render.calls} • Tris: ${info.render.triangles.toLocaleString()} • Geos: ${info.memory.geometries}`;
      }
      fpsTimer = 0; fpsFrames = 0;
    }

    world.cloudGroup.rotation.y += dt * 0.008;
    world.gpsBeacon.rotation.y += dt * 2.5;
    world.gpsBeacon.position.y = 4.8 + Math.sin(frameCounter * 0.07) * 0.45;

    if (state.ambulanceMission.active && state.ambulanceMission.phase !== 'complete') {
      state.ambulanceMission.timer = Math.max(0, state.ambulanceMission.timer - dt);
      if (frameCounter % 30 === 0) updateHUD();
    }

    if (state.gameOver) {
      renderer.render(scene, camera);
      return;
    }

    if (state.cutscene.active) {
      camera.position.lerp(state.cutscene.camPos, dt * 4.5);
      camera.lookAt(state.cutscene.lookPos);
      // Keep speaker upright (NEVER tilted!) and animate natural talking gestures & lip sync
      playerGroup.rotation.x = 0;
      playerGroup.rotation.z = 0;
      const hu = playerModel?.userData;
      const tu = state.cutscene.targetObj?.human?.userData;
      const talkWave = Math.sin(frameCounter * 0.24);
      const mouthWave = 1 + Math.abs(Math.sin(frameCounter * 0.36)) * 1.9;
      if (state.cutscene.isHeroSpeaking) {
        if (hu?.mouth) hu.mouth.scale.y = mouthWave;
        if (hu?.headGroup) hu.headGroup.rotation.set(Math.sin(frameCounter * 0.11) * 0.06, Math.sin(frameCounter * 0.08) * 0.08, 0);
        if (hu?.armR) hu.armR.rotation.x = -0.35 + talkWave * 0.16;
        if (hu?.armL) hu.armL.rotation.x = talkWave * 0.08;
        if (tu?.mouth) tu.mouth.scale.y = 1;
        if (tu?.headGroup && !state.cutscene.isBedPatient) tu.headGroup.rotation.x = Math.sin(frameCounter * 0.06) * 0.05;
      } else {
        if (hu?.mouth) hu.mouth.scale.y = 1;
        if (hu?.headGroup) hu.headGroup.rotation.set(Math.sin(frameCounter * 0.06) * 0.04, 0, 0);
        if (hu?.armR) hu.armR.rotation.x = state.equippedTool !== 'none' ? -0.45 : 0;
        if (tu?.mouth) tu.mouth.scale.y = mouthWave;
        if (tu?.headGroup) tu.headGroup.rotation.x = (state.cutscene.isBedPatient ? 0.22 : 0) + Math.sin(frameCounter * 0.1) * 0.06;
        if (tu?.armR && !state.cutscene.isBedPatient) tu.armR.rotation.x = -0.3 + talkWave * 0.15;
      }
    } else if (state.activeVehicle) {
      const v = state.activeVehicle;
      const throttle = (keys.w ? 1 : 0) - (keys.s ? 1 : 0) + (mobileInput.gas ? 1 : 0) - (mobileInput.brake ? 1 : 0) - (Math.abs(mobileInput.moveY) > 0.2 ? mobileInput.moveY : 0);
      const steer = (keys.a ? 1 : 0) - (keys.d ? 1 : 0) - mobileInput.moveX;
      const res = vehiclesSys.updateVehiclePhysics(v, {
        throttle: Math.max(-1, Math.min(1, throttle)),
        steer: Math.max(-1, Math.min(1, steer)),
        handbrake: keys.space
      }, dt, v.sirenOn);
      if (res.hitTraffic || (res.hitWall && res.impactSpeed > 16.5)) {
        triggerGameOver(res.hitTraffic ? 'Dusri gaadi se takkar ho gayi! Collision reset karo.' : 'Tez speed me wall/building se takkar ho gayi!');
      }
      if (speedValEl) speedValEl.innerText = res.speedKmh + ' km/h';
      if (vehNameEl) vehNameEl.innerText = v.name + (v.sirenOn ? ' 🚨' : '');
      if (!cameraState.isDragging && Math.abs(v.speed) > 2.5) {
        let diff = (v.mesh.rotation.y + Math.PI) - cameraState.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
        cameraState.yaw += diff * dt * 1.8;
      }
      const tp = v.mesh.position;
      if (state.cameraView === '1st') {
        camera.position.set(tp.x, tp.y + 2.15, tp.z);
        _vVehLook.set(tp.x + Math.sin(v.mesh.rotation.y) * 10, tp.y + 2.0, tp.z + Math.cos(v.mesh.rotation.y) * 10);
        camera.lookAt(_vVehLook);
      } else {
        const pitch = state.cameraView === 'top' ? 0.85 : cameraState.pitch;
        const dist = state.cameraView === 'top' ? 18 : cameraState.distance;
        _vCamAnchor.set(tp.x, tp.y + 2.2, tp.z);
        applyCameraWithWallOcclusion(_vCamAnchor, cameraState.yaw, pitch, dist);
      }
    } else {
      let mx = (keys.d ? 1 : 0) - (keys.a ? 1 : 0) + mobileInput.moveX;
      let mz = (keys.s ? 1 : 0) - (keys.w ? 1 : 0) + mobileInput.moveY;
      const len = Math.hypot(mx, mz);
      const char = data.CHARACTER_ROSTER[state.role];
      const sprinting = keys.shift || mobileInput.sprint;
      const ud = playerModel?.userData;

      if (state.isSitting && len > 0.25) standUpFromSeat();

      if (!state.isSitting) {
        if (world.pushOutOfColliders && world.checkWallCollision(playerGroup.position.x, playerGroup.position.z, playerGroup.position.y)) {
          const safe = world.pushOutOfColliders(playerGroup.position.x, playerGroup.position.z, playerGroup.position.y);
          playerGroup.position.x = safe.x;
          playerGroup.position.z = safe.z;
        }
        let targetVx = 0, targetVz = 0;
        if (len > 0.12) {
          const nx = mx / len, nz = mz / len;
          _vForward.set(-Math.sin(cameraState.yaw), 0, -Math.cos(cameraState.yaw));
          _vRight.set(Math.cos(cameraState.yaw), 0, -Math.sin(cameraState.yaw));
          _vMoveDir.set(0, 0, 0).addScaledVector(_vForward, -nz).addScaledVector(_vRight, nx).normalize();
          const moveRatio = Math.min(1, len);
          const spd = sprinting ? char.speedRun : char.speedWalk * (0.38 + 0.62 * moveRatio);
          targetVx = _vMoveDir.x * spd;
          targetVz = _vMoveDir.z * spd;
          const wantYaw = Math.atan2(_vMoveDir.x, _vMoveDir.z);
          let diff = wantYaw - playerGroup.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          playerGroup.rotation.y += diff * Math.min(1, dt * 9.5);
        }
        playerPhysics.moveVelX = THREE.MathUtils.lerp(playerPhysics.moveVelX, targetVx, Math.min(1, dt * 11));
        playerPhysics.moveVelZ = THREE.MathUtils.lerp(playerPhysics.moveVelZ, targetVz, Math.min(1, dt * 11));

        const speedNow = Math.hypot(playerPhysics.moveVelX, playerPhysics.moveVelZ);
        if (speedNow > 0.12) {
          const minXBound = state.currentFloor > 0 ? -43.5 : -125;
          const maxXBound = state.currentFloor > 0 ? 43.5 : 125;
          const minZBound = state.currentFloor > 0 ? -29.2 : -125;
          const maxZBound = state.currentFloor > 0 ? 19.2 : 125;
          const curX = playerGroup.position.x;
          const curZ = playerGroup.position.z;
          const curY = playerGroup.position.y;
          const nextX = curX + playerPhysics.moveVelX * dt;
          const nextZ = curZ + playerPhysics.moveVelZ * dt;
          if (nextX > minXBound && nextX < maxXBound && !world.checkWallCollision(nextX, curZ, curY) && !hitsParkedVehicle(nextX, curZ, curX, curZ, curY)) {
            playerGroup.position.x = nextX;
          }
          if (nextZ > minZBound && nextZ < maxZBound && !world.checkWallCollision(playerGroup.position.x, nextZ, curY) && !hitsParkedVehicle(playerGroup.position.x, nextZ, playerGroup.position.x, curZ, curY)) {
            playerGroup.position.z = nextZ;
          }
          playerPhysics.animCycle += dt * (sprinting ? 14 : 8.5);
          if (ud) {
            ud.legL.rotation.x = Math.sin(playerPhysics.animCycle) * 0.55;
            ud.legR.rotation.x = -Math.sin(playerPhysics.animCycle) * 0.55;
            ud.armL.rotation.x = -Math.sin(playerPhysics.animCycle) * 0.42;
            ud.armR.rotation.x = state.equippedTool !== 'none' ? -0.55 : Math.sin(playerPhysics.animCycle) * 0.42;
            if (ud.upperBody) ud.upperBody.position.y = 0.88 + Math.abs(Math.sin(playerPhysics.animCycle)) * 0.04;
          }
        } else if (ud) {
          ud.legL.rotation.x = THREE.MathUtils.lerp(ud.legL.rotation.x, 0, dt * 10);
          ud.legR.rotation.x = THREE.MathUtils.lerp(ud.legR.rotation.x, 0, dt * 10);
          ud.armL.rotation.x = THREE.MathUtils.lerp(ud.armL.rotation.x, 0, dt * 10);
          ud.armR.rotation.x = THREE.MathUtils.lerp(ud.armR.rotation.x, state.equippedTool !== 'none' ? -0.55 : 0, dt * 10);
          if (ud.upperBody) ud.upperBody.position.y = 0.88 + Math.sin(frameCounter * 0.05) * 0.012;
        }
        playerGroup.rotation.x = 0;
        playerGroup.rotation.z = 0;

        if (!playerPhysics.isGrounded) {
          playerPhysics.velocityY += playerPhysics.gravity * dt;
          playerGroup.position.y += playerPhysics.velocityY * dt;
          const fy = world.getWalkableSurfaceY ? world.getWalkableSurfaceY(playerGroup.position.x, playerGroup.position.z, playerGroup.position.y) : (state.currentFloor === 0 ? 0 : (state.currentFloor === 1 ? 7.5 : 14.8));
          if (playerGroup.position.y <= fy) { playerGroup.position.y = fy; playerPhysics.velocityY = 0; playerPhysics.isGrounded = true; }
        } else if (world.getWalkableSurfaceY) {
          const targetY = world.getWalkableSurfaceY(playerGroup.position.x, playerGroup.position.z, playerGroup.position.y);
          if (Math.abs(targetY - playerGroup.position.y) > 0.01) {
            playerGroup.position.y = THREE.MathUtils.lerp(playerGroup.position.y, targetY, Math.min(1, dt * 18));
          }
          const newFlr = playerGroup.position.y >= 12.2 ? 2 : (playerGroup.position.y >= 4.2 ? 1 : 0);
          if (newFlr !== state.currentFloor) {
            state.currentFloor = newFlr;
            const flrEl = document.getElementById('txt-current-floor');
            if (flrEl) flrEl.innerText = newFlr === 0 ? 'G' : (newFlr === 1 ? '1' : 'H');
            if (state.selectedLevel === 9 && newFlr === 2 && !state.levelFlags.heliFloorDone) {
              state.levelFlags.heliFloorDone = true;
              checkCampaignWin();
            }
          }
        }
      } else if (ud) {
        if (ud.headGroup) ud.headGroup.rotation.y = Math.sin(frameCounter * 0.03) * 0.12;
        if (ud.upperBody) ud.upperBody.position.y = 0.88 + Math.sin(frameCounter * 0.05) * 0.01;
      }

      if (state.cameraView === '1st') {
        camera.position.set(playerGroup.position.x, playerGroup.position.y + 1.68, playerGroup.position.z);
        _vCamLook.set(
          camera.position.x - Math.sin(cameraState.yaw) * Math.cos(cameraState.pitch) * 6,
          camera.position.y - Math.sin(cameraState.pitch) * 6,
          camera.position.z - Math.cos(cameraState.yaw) * Math.cos(cameraState.pitch) * 6
        );
        camera.lookAt(_vCamLook);
      } else {
        const pitch = state.cameraView === 'top' ? 0.92 : cameraState.pitch;
        const dist = state.cameraView === 'top' ? 16 : cameraState.distance;
        _vCamAnchor.set(playerGroup.position.x, playerGroup.position.y + 1.65, playerGroup.position.z);
        applyCameraWithWallOcclusion(_vCamAnchor, cameraState.yaw, pitch, dist);
      }
    }

    vehiclesSys.updateAmbientTraffic(dt, state.activeVehicle);
    if (world.updateWalkingNpcs) {
      const talkId = state.cutscene.active && state.cutscene.targetObj ? state.cutscene.targetObj.id : null;
      world.updateWalkingNpcs(dt, playerGroup.position, talkId);
    }
    const isMenuOverlayOpen = document.getElementById('home-start-screen')?.style.display !== 'none';
    if (!isMenuOverlayOpen && !state.activeVehicle && !state.cutscene.active && state.currentFloor === 0 && vehiclesSys.trafficCars) {
      for (let ti = 0; ti < vehiclesSys.trafficCars.length; ti++) {
        const tc = vehiclesSys.trafficCars[ti];
        if (tc.speed > 4.5 && Math.hypot(playerGroup.position.x - tc.mesh.position.x, playerGroup.position.z - tc.mesh.position.z) < 2.25) {
          triggerGameOver('Road par chalti car se takkar ho gayi!');
          break;
        }
      }
    }
    const pPos = state.activeVehicle ? state.activeVehicle.mesh.position : playerGroup.position;
    world.boomPivot.rotation.z = THREE.MathUtils.lerp(world.boomPivot.rotation.z, Math.hypot(pPos.x, pPos.z - 115) < 11 ? Math.PI / 2.3 : 0, dt * 4);
    world.doorSlideL.position.x = THREE.MathUtils.lerp(world.doorSlideL.position.x, Math.hypot(pPos.x, pPos.z - 20) < 7 ? -5.2 : -2.5, dt * 4);
    world.doorSlideR.position.x = THREE.MathUtils.lerp(world.doorSlideR.position.x, Math.hypot(pPos.x, pPos.z - 20) < 7 ? 5.2 : 2.5, dt * 4);

    let detected = null;
    if (!state.cutscene.active) {
      if (state.activeVehicle) {
        if (state.ambulanceMission.active) {
          const [px, pz] = state.ambulanceMission.pickupCoord;
          if (state.ambulanceMission.phase === 'pickup' && Math.hypot(pPos.x - px, pPos.z - pz) < 8.5) detected = { type: 'pickup', msg: 'Trauma Pickup • [E] ABCDE Triage' };
          else if (state.ambulanceMission.phase === 'dropoff' && Math.hypot(pPos.x - 28, pPos.z - 35) < 8.5) detected = { type: 'dropoff', msg: 'Emergency Bay • [E] Unload' };
        }
      } else {
        let bestP = null, bestD = 4.2;
        world.worldPatients.forEach((p, pidx) => {
          if (p.isRunningAway && p.mesh) { p.z += dt * 12; p.mesh.position.z = p.z; }
          if (p.pill) p.pill.rotation.y += dt * 2.2;
          // Realistic subtle breathing chest motion for lying patients
          if (p.human?.userData?.torso) {
            const br = 0.5 + 0.5 * Math.sin(frameCounter * 0.06 + pidx * 1.1);
            p.human.userData.torso.scale.set(1 + br * 0.025, 1, 1 + br * 0.04);
          }
          if (p.floor === state.currentFloor && !p.isExamined && !p.isRunningAway) {
            const d = Math.hypot(pPos.x - p.x, pPos.z - p.z);
            if (d < bestD) { bestD = d; bestP = p; }
          }
        });
        if (bestP) detected = { type: 'patient', data: bestP, msg: `Talk to ${bestP.name} [E]` };
        else {
          let bestNpc = null, bestNd = 4.0;
          world.storyNpcs.forEach((n) => {
            if (state.currentFloor === 0) {
              const d = Math.hypot(pPos.x - n.x, pPos.z - n.z);
              if (d < bestNd) { bestNd = d; bestNpc = n; }
            }
          });
          if (bestNpc) detected = { type: 'npc', data: bestNpc, msg: `Talk to ${bestNpc.name} [E]` };
        }
        if (!detected && state.selectedLevel === 2) {
          world.nurseObservations.forEach((o) => {
            if (o.floor === state.currentFloor && !state.nurseCheckedIds.includes(o.id) && Math.hypot(pPos.x - o.x, pPos.z - o.z) < 3.6) detected = { type: 'nurse-obs', data: o, msg: `Check Vitals: ${o.id} [E]` };
          });
          if (!detected) world.nurseSurfaces.forEach((s) => {
            if (s.floor === state.currentFloor && !state.nurseCleanedIds.includes(s.id) && Math.hypot(pPos.x - s.x, pPos.z - s.z) < 3.6) detected = { type: 'nurse-clean', data: s, msg: `Sterilize: ${s.id} [E]` };
          });
        }
        if (!detected) {
          const st = world.interactiveStations;
          if (state.currentFloor === 0 && Math.hypot(pPos.x - st.fmgeBoard.x, pPos.z - st.fmgeBoard.z) < st.fmgeBoard.radius) detected = { type: 'fmge', msg: 'FMGE / NMC Notice Board [E]' };
          else if (state.currentFloor === 0 && Math.hypot(pPos.x - st.microscopeBench.x, pPos.z - st.microscopeBench.z) < st.microscopeBench.radius) detected = { type: 'microscope', msg: 'Compound Microscope [E]' };
          else if (state.currentFloor === 0 && Math.hypot(pPos.x - st.ncertBookshelf.x, pPos.z - st.ncertBookshelf.z) < st.ncertBookshelf.radius) detected = { type: 'ncert', msg: 'Open Medical Library Books [E]' };
          else if (state.currentFloor === 0 && Math.hypot(pPos.x - st.icuMonitor.x, pPos.z - st.icuMonitor.z) < st.icuMonitor.radius) detected = { type: 'icu', msg: 'ICU ECG & Defibrillator [E]' };
          else if (state.currentFloor === 0 && Math.hypot(pPos.x - st.radiologyStation.x, pPos.z - st.radiologyStation.z) < st.radiologyStation.radius) detected = { type: 'radiology', msg: 'Radiology X-Ray [E]' };
          else if (Math.hypot(pPos.x - st.elevator.x, pPos.z - st.elevator.z) < st.elevator.radius) detected = { type: 'elevator', msg: 'Hospital Elevator [E]' };
          else if (state.currentFloor === 0 && Math.hypot(pPos.x - st.reception.x, pPos.z - st.reception.z) < st.reception.radius) detected = { type: 'reception', msg: 'Reception Desk [E]' };
          else if (state.currentFloor === 0 && state.ambulanceMission.active && state.ambulanceMission.phase === 'pickup' &&
              Math.hypot(pPos.x - state.ambulanceMission.pickupCoord[0], pPos.z - state.ambulanceMission.pickupCoord[1]) < 5.0) detected = { type: 'pickup', msg: 'WHO ABCDE Triage [E]' };
          else if (!state.isSitting) {
            const nearSeat = world.sittableSeats.find((s) => s.floor === state.currentFloor && Math.hypot(pPos.x - s.x, pPos.z - s.z) < 3.4);
            if (nearSeat) detected = { type: 'seat', msg: `Sit on ${nearSeat.label} [C]` };
          }
        }
      }
    }

    state.activeTarget = detected;
    if (detected && !state.cutscene.active) { promptEl.style.display = 'flex'; promptMsg.innerText = detected.msg; }
    else promptEl.style.display = 'none';

    lab.renderICUMonitorFrame();
    if (frameCounter % 4 === 0) drawMinimap();
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    checkMobileOrientation();
  });
  window.addEventListener('orientationchange', checkMobileOrientation);

  renderStartLevelGrid();
  updateMobileContextUI();
  updateHUD();
  animate();
})();
