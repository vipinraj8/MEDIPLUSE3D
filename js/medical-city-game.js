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
  scene.background = new THREE.Color(0x0b1628);
  scene.fog = new THREE.FogExp2(0x0f1e36, 0.0018);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.4, 380);
  scene.add(camera); // Needed so 1st-person viewmodel child attached to camera renders!

  const isTouchDevice = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isTouchDevice,
    powerPreference: 'high-performance',
    precision: 'highp'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchDevice ? 1.25 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = !isTouchDevice;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x273549, 0.86);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0x93c5fd, 0.80);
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

  // --- PERSISTENCE & CLASSIC CAREER PROGRESSION ---
  function loadCareerProgress() {
    try {
      const raw = JSON.parse(localStorage.getItem('medpulse_career_v1') || localStorage.getItem('medpulse_career_v2') || 'null');
      if (raw && typeof raw === 'object') {
        const comp = Array.isArray(raw.completedLevels) ? raw.completedLevels : (Array.isArray(raw.completedMissionIds) ? raw.completedMissionIds : []);
        const maxL = Math.max(1, Math.min(10, Number(raw.maxUnlockedLevel || raw.maxUnlockedMission || 1)));
        return { maxUnlockedMission: maxL, completedMissionIds: comp, drUnlocked: true };
      }
    } catch (e) {}
    return { maxUnlockedMission: 1, completedMissionIds: [], drUnlocked: true };
  }
  function saveCareerProgress() {
    try {
      localStorage.setItem('medpulse_career_v1', JSON.stringify({
        maxUnlockedLevel: state.maxUnlockedLevel,
        completedLevels: state.completedLevels
      }));
    } catch (e) {}
  }
  function loadSavedCustomName() {
    try {
      const raw = (localStorage.getItem('medpulse_player_name_v1') || '').trim().replace(/^dr\.?\s+/i, '');
      if (!raw || raw.toLowerCase() === 'vipin') return '';
      return raw;
    } catch (e) { return ''; }
  }
  function loadPlayerName() {
    return loadSavedCustomName() || 'Player';
  }
  function savePlayerName(n) {
    try {
      const clean = n.replace(/^dr\.?\s+/i, '').trim();
      if (clean) localStorage.setItem('medpulse_player_name_v1', clean);
    } catch (e) {}
  }
  function loadGameHistory() {
    try { const arr = JSON.parse(localStorage.getItem('medpulse_game_history_v1') || '[]'); return Array.isArray(arr) ? arr : []; } catch (e) { return []; }
  }
  function saveGameHistory(arr) {
    try { localStorage.setItem('medpulse_game_history_v1', JSON.stringify(arr.slice(0, 30))); } catch (e) {}
  }

  const savedCareer = loadCareerProgress();

  // --- GAME STATE ---
  const state = {
    playerName: loadPlayerName(),
    role: 'doctor',
    cameraView: '3rd', // '3rd' | '1st' | 'top'
    equippedTool: 'stethoscope', // 'stethoscope' | 'torch' | 'medkit' | 'vial' | 'none'
    selectedLevel: savedCareer.maxUnlockedMission || 1,
    maxUnlockedLevel: savedCareer.maxUnlockedMission || 1,
    maxUnlockedMission: savedCareer.maxUnlockedMission || 1,
    completedLevels: savedCareer.completedMissionIds.slice(),
    completedMissionIds: savedCareer.completedMissionIds.slice(),
    drUnlocked: savedCareer.drUnlocked,
    gameHistory: loadGameHistory(),
    pendingBriefLevel: null,
    selectedDelhiPinId: 'mamc',
    customWaypoint: null,
    revenue: 3500,
    collectedShiftCash: 0,
    cashSubmitted: false,
    gameOver: false,
    controlsHidden: false,
    showGpsBar: true,
    editLayoutMode: false,
    gameMode: 'career',
    collegeFlags: { booksDone: false, quizDone: false, nmcDone: false },
    inputMode: isTouchDevice ? 'phone' : 'pc',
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
      anatomyDone: false, stethAudited: false, vivaDone: false, orthoCleared: false, kneeXrayViewed: false,
      pharmacyDone: false, dischargeDone: false,
      loveMetPartner: false, loveCaseSolved: false, loveFinaleDone: false,
      icuDefibDone: false, ncertRead: false, fmgeViewed: false, heliFloorDone: false, covidXrayDone: false,
      l10Pickup: false, l10Lab: false, l10Icu: false, l10Doctor: false
    },
    gps: { x: -81.5, z: -9.5, label: 'MAMC Anatomy Hall (Skeleton)' },
    cutscene: { active: false, targetObj: null, lines: [], lineIdx: 0, onDone: null, lookPos: new THREE.Vector3(), camPos: new THREE.Vector3() },
    levelCompleteShown: false,
    rotateCautionDismissed: false
  };

  function getActiveMissionDef() {
    return (data.LEVEL_DEFINITIONS || []).find((m) => m.id === state.selectedLevel) || null;
  }

  // Doctor & Pathologist display "Dr." prefix; Nurse & Paramedic display normal name
  function getDisplayName(roleId = state.role) {
    const clean = (state.playerName || 'Player').replace(/^dr\.?\s+/i, '').trim() || 'Player';
    if (roleId === 'doctor' || roleId === 'pathologist') return `Dr. ${clean}`;
    return clean;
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
    const eqLabels = { stethoscope: 'Stethoscope', torch: 'MedTorch', medkit: 'First-Aid', vial: 'Sample Kit', none: 'Empty Hand' };
    const btn = document.getElementById('btn-cycle-equip');
    if (btn) btn.innerText = eqLabels[state.equippedTool] || 'Equip';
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
    const labelMap = { '3rd': '3rd Person', '1st': '1st Person', 'top': 'Top View' };
    const btn = document.getElementById('btn-cycle-view');
    if (btn) btn.innerText = labelMap[state.cameraView];
    const swView = document.getElementById('sw-view-mode');
    if (swView) swView.checked = state.cameraView === '1st';
    showNotification(`Camera View: ${labelMap[state.cameraView]}`);
  }

  // --- PLAYER NAME CUSTOMIZATION ---
  const nameInput = document.getElementById('input-player-name');
  if (nameInput) nameInput.value = loadSavedCustomName();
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
    if (state.role === 'nurse' || (state.selectedLevel === 3 && state.nurseCheckedIds.length < 3)) {
      const msg = `${c.patient.name}: "Record Vitals (BP, Pulse, Temp) at OBS-01/02/03 first! Patients refuse diagnosis until vitals are recorded."`;
      showNotification('Vitals Not Recorded! Visit OBS-01/02/03 Vitals Stations first (Mission 03).');
      audio.playBuzzer();
      audio.speakCharacterLine(c.patient.name, 'Pehle mere vitals BP aur temperature check karein, uske baad diagnosis karein!', c.patient.gender === 'Female');
      return;
    }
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
          { speaker: 'Cardiology Specialist', line: `Hey {PLAYER}! Fountain ke paas aane ke liye thank you. Tumhare bina yeh shift bilkul adhoori lagti hai.`, isFemale: true },
          { speaker: 'Player', line: 'Tumhare liye toh main ICU se seedha daud kar aaya hoon! Sab theek hai na?', isFemale: false },
          { speaker: 'Cardiology Specialist', line: 'Meri ek asthma patient Meera Iyer Ward Bed 1 (1st Floor) par hai. Chalo use treat karte hain!', isFemale: true }
        ], () => {
          state.levelFlags.loveMetPartner = true;
          updateGPSForLevel(); updateHUD();
          showNotification('Use Elevator (0, -17) to Floor 1 & treat Meera Iyer!');
        });
      } else if (state.levelFlags.loveCaseSolved && !state.levelFlags.loveFinaleDone) {
        audio.playLoveChime();
        startCinematicCutscene(npc, [
          { speaker: 'Cardiology Specialist', line: 'Meera ab bilkul stable hai {PLAYER}! Tum sach me Vitalis City ke best doctor ho.', isFemale: true },
          { speaker: 'Player', line: 'Yeh hospital duty aur zindagi ka har shift main tumhare saath bitana chahta hoon!', isFemale: false },
          { speaker: 'Cardiology Specialist', line: 'Main bhi yahi chahti thi. Dil se thank you, hamara mission complete hua!', isFemale: true }
        ], () => {
          state.levelFlags.loveFinaleDone = true;
          checkCampaignWin();
        });
      } else {
        startCinematicCutscene(npc, [{ speaker: 'Cardiology Specialist', line: 'Meera Iyer 1st Floor Ward Bed 1 par hai — main yahin wait kar rahi hoon.', isFemale: true }]);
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
      badge.innerText = `${getDisplayName(roleId)} - ${char.short}`;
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
  let vehicleEntryGrace = 0;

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
    vehicleEntryGrace = 2.5;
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
    stethoscope: { label: 'Stethoscope', short: 'Stethoscope [1]' },
    torch: { label: 'MedTorch', short: 'MedTorch [2]' },
    medkit: { label: 'First-Aid / IV Kit', short: 'First-Aid / IV Kit [3]' },
    vial: { label: 'Sample Vial Kit', short: 'Sample Vial Kit [4]' }
  };

  function openPatientExam(patient) {
    if (state.role === 'nurse') {
      showNotification('Patients refuse Nurse diagnosis! Vitals Monitors (OBS) check karein ya Role switch karein.');
      return;
    }
    const c = data.CLINICAL_CASES.find((item) => item.id === patient.caseId);
    if (!c) return;
    state.currentStrikes = 0;
    document.getElementById('patient-modal-title').innerText = `${c.patient.name} - ${c.dept}`;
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
          <strong style="color:#38bdf8;">${c.patient.name} (${c.patient.age}y ${c.patient.gender}) - ${c.title_en}</strong>
          <span class="case-badge">${state.role === 'nurse' || state.role === 'paramedic' ? 'NURSE CARE' : 'DOCTOR EXAM'}</span>
        </div>
        <p style="font-size:11.5px;color:#e2e8f0;margin-top:4px;">Patient ko check karne ke liye <strong>Right Equipment</strong> choose karo (3D hand tool bhi switch hoga):</p>
        <div style="font-size:11px;color:#fbbf24;margin-top:3px;">Current Hand Tool: <strong>${curMeta ? curMeta.label : 'Empty Hand'}</strong></div>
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
          fb.innerHTML = `<span style="color:#34d399;">[OK] Sahi Equipment (${EQUIP_META[eqKey].label})! Patient: "Okay ${getDisplayName()}, check kijiye!"</span>`;
          showNotification(`Sahi Equipment: ${EQUIP_META[eqKey].label} - Okay!`);
          setTimeout(() => renderConsultationStep(patient, c, 1), 650);
        } else {
          btn.classList.add('wrong');
          audio.playBuzzer();
          fb.innerHTML = `<span style="color:#fb7185;">[Err] Wrong Equipment! Patient: "Yeh galat hai! Sahi equipment (${EQUIP_META[needId].label}) chahiye!"</span>`;
          showNotification('Wrong Equipment! Sahi equipment select karo.');
        }
      });
      grid.appendChild(btn);
    });
  }

  function renderConsultationStep(patient, c, step) {
    const body = document.getElementById('patient-modal-body');
    const isNurseMode = state.role === 'nurse' || state.role === 'paramedic';
    let rawQ = isNurseMode && c.nurseQ ? c.nurseQ[step - 1] : (step === 1 ? c.q1 : (step === 2 ? c.q2 : c.q3));
    if (step === 1 && state.role === 'doctor' && data.BASIC_MEDICAL_QUESTIONS?.length && Math.random() < 0.35) {
      rawQ = data.BASIC_MEDICAL_QUESTIONS[Math.floor(Math.random() * data.BASIC_MEDICAL_QUESTIONS.length)];
    }
    const qObj = data.shuffleQuestionOptions ? data.shuffleQuestionOptions(rawQ) : rawQ;
    const roleTag = isNurseMode ? 'PARAMEDIC CARE' : 'DOCTOR CONSULTATION';
    body.innerHTML = `
      <div class="dept-card">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
          <strong style="color:#38bdf8;">${c.patient.name} (${c.patient.age}y ${c.patient.gender}) - <span style="color:#fbbf24;">${roleTag}</span></strong>
          <span style="color:${state.currentStrikes === 0 ? '#34d399' : '#fb7185'};font-weight:800;">Strikes: ${state.currentStrikes} / 2</span>
        </div>
        <div class="dept-stat-grid">
          <div class="dept-stat"><div class="dept-stat-label">BP</div><div class="dept-stat-val">${c.vitals.bp}</div></div>
          <div class="dept-stat"><div class="dept-stat-label">HR</div><div class="dept-stat-val">${c.vitals.hr}</div></div>
          <div class="dept-stat"><div class="dept-stat-label">Temp</div><div class="dept-stat-val">${c.vitals.temp}</div></div>
          <div class="dept-stat"><div class="dept-stat-label">SpO2</div><div class="dept-stat-val">${c.vitals.spo2}</div></div>
        </div>
        <div class="exam-tools-row">
          <button class="btn-icon" id="btn-case-steth" style="border-color:#34d399;">Stethoscope (${c.stethMode})</button>
          <button class="btn-icon" id="btn-case-micro" style="border-color:#a78bfa;">Blood Smear</button>
          <button class="btn-icon" id="btn-case-xray" style="border-color:#38bdf8;">X-Ray / CT</button>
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

    document.getElementById('btn-case-steth').addEventListener('click', () => {
      audio.playStethoscope(c.stethMode);
      state.levelFlags.stethAudited = true;
    });
    document.getElementById('btn-case-micro').addEventListener('click', () => lab.openMicroscopeLab(c.smearType));
    document.getElementById('btn-case-xray').addEventListener('click', () => {
      lab.drawXRayScan(c.xrayType);
      document.getElementById('modal-radiology').style.display = 'flex';
      if (state.selectedLevel === 6) {
        state.levelFlags.covidXrayDone = true;
        updateGPSForLevel(); checkCampaignWin();
      }
    });

    const wrap = document.getElementById('exam-opts-wrap');
    qObj.options_en.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn'; btn.innerText = opt;
      btn.addEventListener('click', () => {
        const fb = document.getElementById('exam-fb');
        if (idx === qObj.ans) {
          btn.classList.add('correct'); audio.playCashChime();
          if (step < 3) {
            fb.innerHTML = '<span style="color:#34d399;">[OK] Correct! Next step...</span>';
            setTimeout(() => renderConsultationStep(patient, c, step + 1), 550);
          } else {
            patient.isExamined = true;
            if (patient.pillMat) patient.pillMat.color.setHex(0x10b981);
            if (!state.solvedCaseIds.includes(c.id)) state.solvedCaseIds.push(c.id);
            state.patientsTreated += 1; state.collectedShiftCash += 500; addBonus(500);
            fb.innerHTML = `<div style="padding:8px;background:#065f46;border-radius:6px;"><strong>Treated (+Rs.500 Patient Cash)!</strong> ${c.q3.explanation_en}</div>`;
            if (state.selectedLevel === 1 && state.solvedCaseIds.length >= 2 && !state.cashSubmitted) {
              showNotification('Rs.' + state.collectedShiftCash + ' Cash collect ho gaya! Reception Cash Counter (0, 14) par submit karo!');
            }
            if (state.selectedLevel === 4 && c.id === 5) { state.levelFlags.loveCaseSolved = true; showNotification('Meera treated! Return to Fountain (5, 54)!'); }
            if (state.selectedLevel === 10 && state.levelFlags.l10Icu) state.levelFlags.l10Doctor = true;
            updateGPSForLevel(); checkCampaignWin();
          }
        } else {
          btn.classList.add('wrong'); audio.playBuzzer();
          state.currentStrikes += 1; state.trust = Math.max(20, state.trust - 5);
          if (state.currentStrikes >= 2) {
            patient.isRunningAway = true; state.patientsLost += 1;
            if (patient.pillMat) patient.pillMat.color.setHex(0xf43f5e);
            fb.innerHTML = '<span style="color:#fb7185;">2 Wrong Answers! Patient left!</span>';
            setTimeout(() => { document.getElementById('modal-patient-exam').style.display = 'none'; }, 1200);
          } else {
            fb.innerHTML = '<span style="color:#fbbf24;">Strike 1/2 - Check vitals & lab report!</span>';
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
    titleEl.innerText = 'Medical Biology Reference Library (Original PDFs)';
    let html = `<div class="dept-card" style="border-color:#38bdf8;">
      <strong style="color:#fbbf24;">Official Biology Textbook PDFs (Reference):</strong>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
        <a href="https://ncert.nic.in/textbook.php" target="_blank" rel="noopener noreferrer" class="btn-icon" style="background:#0369a1;text-decoration:none;">Open Official Textbook Portal</a>
        <a href="https://ncert.nic.in/textbook/pdf/lebo107.pdf" target="_blank" rel="noopener noreferrer" class="btn-icon" style="background:#0f766e;text-decoration:none;">Class 12 Human Health PDF</a>
        <a href="https://ncert.nic.in/textbook/pdf/kebo114.pdf" target="_blank" rel="noopener noreferrer" class="btn-icon" style="background:#6d28d9;text-decoration:none;">Class 11 Breathing PDF</a>
      </div>
    </div>`;
    data.NCERT_BIO_BOOKS.forEach((bk) => {
      html += `<div class="dept-card"><span class="case-badge">${bk.badge}</span><h4 style="color:#38bdf8;margin:4px 0;">${bk.title}</h4>`;
      if (bk.directChapterPdfs) html += '<div style="display:flex;flex-wrap:wrap;gap:5px;margin:6px 0;">' + bk.directChapterPdfs.map((p) => `<a href="${p.url}" target="_blank" rel="noopener noreferrer" class="btn-icon" style="font-size:10px;text-decoration:none;">${p.label}</a>`).join('') + '</div>';
      bk.sections.forEach((sec) => { html += `<div style="margin-top:5px;font-size:12px;"><strong style="color:#fbbf24;">${sec.h}:</strong> <span style="color:#e2e8f0;">${sec.p}</span></div>`; });
      html += '</div>';
    });
    body.innerHTML = html; act.innerText = 'Done Reading';
    act.onclick = () => { document.getElementById('modal-dept').style.display = 'none'; checkCampaignWin(); };
    document.getElementById('modal-dept').style.display = 'flex';
  }

  function openFmgeNmcBoardModal() {
    audio.playClick(); state.levelFlags.fmgeViewed = true;
    const f = data.NMC_GUIDELINES || data.FMGE_NMC_NOTICES;
    document.getElementById('dept-modal-title').innerText = 'NMC Rules & NExT Guidelines Board';
    let html = `<div class="dept-card" style="border-color:#38bdf8;"><strong style="color:#38bdf8;">Official NMC & Exam Portals:</strong>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">
        <a href="${f.nmcUrl}" target="_blank" rel="noopener noreferrer" class="btn-icon" style="background:#0369a1;text-decoration:none;">NMC India (nmc.org.in)</a>
        <a href="${f.nbemsUrl}" target="_blank" rel="noopener noreferrer" class="btn-icon" style="background:#6d28d9;text-decoration:none;">NBEMS (natboard.edu.in)</a>
      </div></div>`;
    f.notices.forEach((n) => { html += `<div class="dept-card"><span class="case-badge">${n.date}</span><h4 style="color:#fbbf24;margin:4px 0;">${n.code}</h4><p style="font-size:12px;color:#e2e8f0;">${n.text}</p></div>`; });
    document.getElementById('dept-modal-body').innerHTML = html;
    document.getElementById('btn-dept-action').innerText = 'Confirm NMC Notice';
    document.getElementById('btn-dept-action').onclick = () => { document.getElementById('modal-dept').style.display = 'none'; updateGPSForLevel(); checkCampaignWin(); };
    document.getElementById('modal-dept').style.display = 'flex';
  }

  // --- SEPARATE MEDICAL COLLEGE & NExT PG STUDY MODE (100% Theory & Shuffled MCQs) ---
  let activeCollegeSubjId = 'anatomy_physio';
  function openCollegeStudyModal(subjId) {
    audio.playClick();
    if (subjId) activeCollegeSubjId = subjId;
    const bank = data.NEXT_PG_COLLEGE_BANK;
    const body = document.getElementById('college-study-body');
    if (!bank || !body) return;
    const subj = bank.subjects.find((s) => s.id === activeCollegeSubjId) || bank.subjects[0];
    const mcqs = data.shuffleArray ? data.shuffleArray(subj.mcqs).map((m) => data.shuffleQuestionOptions(m)) : subj.mcqs;

    let html = `
      <div class="dept-card" style="border-color:#38bdf8;background:#0f172a;">
        <strong style="color:#fbbf24;font-size:12px;">NMC Guidelines &amp; Medical Curriculum</strong>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:6px;margin-top:6px;">
          ${bank.nmcExamInfo.map((n) => `<div style="background:#1e293b;padding:6px 8px;border-radius:6px;font-size:11px;"><strong style="color:#38bdf8;">${n.title}:</strong> <span style="color:#cbd5e1;">${n.detail}</span></div>`).join('')}
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;" id="college-subj-tabs">
        ${bank.subjects.map((s) => `<button class="btn-icon" data-college-subj="${s.id}" style="background:${s.id === subj.id ? '#6d28d9' : '#1e293b'};border-color:${s.id === subj.id ? '#c4b5fd' : '#475569'};">${s.name}</button>`).join('')}
      </div>
      <div class="dept-card" style="border-color:#34d399;">
        <span class="case-badge" style="background:#065f46;">${subj.badge} - Study Pearls</span>
        <ul style="margin:6px 0 0 16px;font-size:11.5px;color:#e2e8f0;line-height:1.45;">
          ${subj.pearls.map((p) => `<li style="margin-bottom:3px;">${p}</li>`).join('')}
        </ul>
      </div>
      <div class="dept-card" style="border-color:#a78bfa;">
        <strong style="color:#ddd6fe;">Shuffled College Study MCQs (${subj.name})</strong>
        <div id="college-mcq-list" style="margin-top:8px;display:flex;flex-direction:column;gap:8px;"></div>
      </div>
      <div class="dept-card">
        <strong style="color:#38bdf8;font-size:12px;">Official Reference Biology PDFs</strong>
        <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;">
          ${data.NCERT_BIO_BOOKS.flatMap((b) => b.directChapterPdfs || []).map((p) => `<a href="${p.url}" target="_blank" rel="noopener noreferrer" class="btn-icon" style="font-size:10px;text-decoration:none;">${p.label}</a>`).join('')}
        </div>
      </div>`;
    body.innerHTML = html;

    body.querySelectorAll('[data-college-subj]').forEach((tab) => {
      tab.addEventListener('click', () => openCollegeStudyModal(tab.dataset.collegeSubj));
    });

    const mcqWrap = document.getElementById('college-mcq-list');
    mcqs.forEach((m, mi) => {
      const card = document.createElement('div');
      card.style.cssText = 'background:#0f172a;border:1px solid #334155;border-radius:8px;padding:8px;';
      card.innerHTML = `<div style="font-size:12px;font-weight:700;color:#f8fafc;margin-bottom:6px;">Q${mi + 1}. ${m.q}</div>
        <div class="exam-opts-grid" id="cmcq-opts-${mi}"></div>
        <div id="cmcq-fb-${mi}" style="font-size:11px;margin-top:5px;"></div>`;
      mcqWrap.appendChild(card);
      const oWrap = document.getElementById(`cmcq-opts-${mi}`);
      m.opts.forEach((opt, oi) => {
        const b = document.createElement('button');
        b.className = 'quiz-option-btn';
        b.innerText = opt;
        b.addEventListener('click', () => {
          const fb = document.getElementById(`cmcq-fb-${mi}`);
          if (oi === m.ans) {
            b.classList.add('correct'); audio.playCashChime();
            state.collegeFlags.quizDone = true;
            updateGPSForLevel(); updateHUD();
            fb.innerHTML = `<span style="color:#34d399;">[OK] Correct! ${m.exp}</span>`;
          } else {
            b.classList.add('wrong'); audio.playBuzzer();
            fb.innerHTML = `<span style="color:#fb7185;">[Err] Incorrect. Hint: ${m.exp}</span>`;
          }
        });
        oWrap.appendChild(b);
      });
    });

    document.getElementById('modal-college-study').style.display = 'flex';
  }

  function openNurseStationModal(type, item) {
    const titleEl = document.getElementById('dept-modal-title'), body = document.getElementById('dept-modal-body'), actionBtn = document.getElementById('btn-dept-action');
    const alreadyDone = type === 'observation' ? state.nurseCheckedIds.includes(item.id) : state.nurseCleanedIds.includes(item.id);
    const vitalsPool = data.NURSE_VITALS_QUESTIONS || [];
    const baseQ = (type === 'observation' && vitalsPool.length && Math.random() < 0.65)
      ? vitalsPool[Math.floor(Math.random() * vitalsPool.length)]
      : { q: item.q, opts: item.opts, ans: item.ans };
    const pickedQ = data.shuffleQuestionOptions ? data.shuffleQuestionOptions(baseQ) : baseQ;
    if (type === 'observation') {
      titleEl.innerText = `${item.name} (${item.id}) - Nurse Vitals Check`;
      body.innerHTML = `<div class="dept-card"><div class="dept-stat-grid">
        <div class="dept-stat"><div class="dept-stat-label">BP</div><div class="dept-stat-val">${item.bp}</div></div>
        <div class="dept-stat"><div class="dept-stat-label">Pulse</div><div class="dept-stat-val">${item.pulse}</div></div>
        <div class="dept-stat"><div class="dept-stat-label">SpO2</div><div class="dept-stat-val">${item.spo2}</div></div>
        <div class="dept-stat"><div class="dept-stat-label">Temp</div><div class="dept-stat-val">${item.temp}</div></div>
      </div></div>
      <div class="dept-card" style="border-color:#fbbf24;">
        <div style="font-weight:800;color:#fbbf24;margin-bottom:4px;">Vitals Question (${item.id}):</div>
        <p style="font-size:12px;color:#f8fafc;margin-bottom:6px;">${pickedQ.q}</p>
        <div id="nurse-st-opts" class="exam-opts-grid"></div>
        <div id="nurse-st-fb" style="margin-top:6px;font-size:11.5px;"></div>
      </div>`;
    } else {
      titleEl.innerText = `Sterilize: ${item.name} (${item.id})`;
      body.innerHTML = `<div class="dept-card"><p>Disinfect surface with 70% alcohol wipe &amp; log sterile check.</p></div>
      <div class="dept-card" style="border-color:#fb7185;">
        <div style="font-weight:800;color:#fb7185;margin-bottom:4px;">Nurse Safety Question (${item.id}):</div>
        <p style="font-size:12px;color:#f8fafc;margin-bottom:6px;">${pickedQ.q}</p>
        <div id="nurse-st-opts" class="exam-opts-grid"></div>
        <div id="nurse-st-fb" style="margin-top:6px;font-size:11.5px;"></div>
      </div>`;
    }
    actionBtn.innerText = alreadyDone ? 'Already Completed' : 'Close';
    actionBtn.onclick = () => { document.getElementById('modal-dept').style.display = 'none'; };

    const wrap = document.getElementById('nurse-st-opts');
    if (wrap && pickedQ.opts) {
      pickedQ.opts.forEach((opt, oi) => {
        const b = document.createElement('button');
        b.className = 'quiz-option-btn';
        b.innerText = opt;
        b.addEventListener('click', () => {
          const fb = document.getElementById('nurse-st-fb');
          if (oi === pickedQ.ans) {
            b.classList.add('correct');
            audio.playCashChime();
            if (type === 'observation' && !state.nurseCheckedIds.includes(item.id)) {
              state.nurseCheckedIds.push(item.id);
            } else if (type === 'cleaning' && !state.nurseCleanedIds.includes(item.id)) {
              state.nurseCleanedIds.push(item.id);
            }
            item.ring.material.color.setHex(0x10b981);
            addBonus(250);
            fb.innerHTML = '<span style="color:#34d399;">[OK] Sahi! Station Complete (+Rs.250). Agla glowing station GPS par follow karo!</span>';
            updateGPSForLevel();
            setTimeout(() => {
              document.getElementById('modal-dept').style.display = 'none';
              checkCampaignWin();
            }, 500);
          } else {
            b.classList.add('wrong');
            audio.playBuzzer();
            fb.innerHTML = '<span style="color:#fb7185;">[Err] Galat jawab! Sahi nursing option chuno.</span>';
          }
        });
        wrap.appendChild(b);
      });
    }
    document.getElementById('modal-dept').style.display = 'flex';
  }

  function openTraumaStabilizationModal() {
    document.getElementById('dept-modal-title').innerText = 'WHO ABCDE Trauma Triage';
    document.getElementById('dept-modal-body').innerHTML = `<div class="dept-card"><p style="color:#fb7185;font-weight:700;">Roadside Trauma Patient</p>
      <p style="margin:6px 0;font-size:12px;">Select correct WHO Primary Survey order:</p>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <button class="quiz-option-btn" data-ok="1">A: Airway (C-spine) -> B: Breathing (O2) -> C: Circulation (IV) -> D: Disability (GCS) -> E: Exposure</button>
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
          showNotification('Stabilized! Race back to ER Bay (28, 35)!');
        } else { audio.playBuzzer(); penalizeError('Follow WHO ABCDE order!'); }
      });
    });
    document.getElementById('modal-dept').style.display = 'flex';
  }

  function openElevatorModal() {
    document.getElementById('dept-modal-title').innerText = 'Hospital Stretcher Elevator';
    document.getElementById('dept-modal-body').innerHTML = `<div class="dept-card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;">
      <button class="btn-icon elev-go" data-fl="0">G - Ground (OPD/ER/ICU)</button>
      <button class="btn-icon elev-go" data-fl="1">1 - 1st Flr General Wards</button>
      <button class="btn-icon elev-go" data-fl="2">2 - 2nd Flr Surgery &amp; OT</button>
      <button class="btn-icon elev-go" data-fl="3">H - Roof Helipad</button>
    </div>`;
    document.querySelectorAll('.elev-go').forEach((b) => {
      b.addEventListener('click', () => {
        const fl = Number(b.dataset.fl); audio.playElevatorChime(); state.currentFloor = fl;
        const fy = fl === 0 ? 0 : (fl === 1 ? 7.5 : (fl === 2 ? 14.8 : 22.05));
        playerGroup.position.set(0, fy, -21);
        if (state.selectedLevel === 9 && fl === 3) { state.levelFlags.heliFloorDone = true; checkCampaignWin(); }
        document.getElementById('modal-dept').style.display = 'none'; updateHUD();
        const flLabel = fl === 0 ? 'Ground' : (fl === 1 ? '1st Floor Wards' : (fl === 2 ? '2nd Floor Surgery & OT' : 'Roof Helipad (H)'));
        showNotification(`Elevator arrived: ${flLabel}`);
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
            <strong style="color:#34d399;">[Done] ${h.title}</strong>
            <span style="font-size:10px;color:#94a3b8;">${h.timestamp}</span>
          </div>
          <div style="font-size:12px;color:#e2e8f0;margin-top:4px;">
            Player: <strong>${h.player}</strong> (${h.role}) - Cash Submitted: <strong style="color:#fbbf24;">Rs.${Number(h.cashSubmitted || 0).toLocaleString()}</strong> - Budget: <strong>Rs.${Number(h.revenue || 0).toLocaleString()}</strong>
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

  function syncHomeCareerBadge() {
    renderStartLevelGrid();
  }

  function finishLevelVictory() {
    state.levelCompleteShown = true;
    const l = state.selectedLevel;
    const levels = data.LEVEL_DEFINITIONS || [];
    const def = levels.find((x) => x.id === l);
    if (l >= state.maxUnlockedLevel && l < levels.length) {
      state.maxUnlockedLevel = l + 1;
      state.maxUnlockedMission = state.maxUnlockedLevel;
    }
    if (l >= 1 && !state.completedLevels.includes(l)) {
      state.completedLevels.push(l);
      state.completedMissionIds = state.completedLevels.slice();
    }
    saveCareerProgress();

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
    const nextLvl = l < levels.length ? levels.find((x) => x.id === l + 1) : null;
    document.getElementById('victory-role-title').innerText = `Level ${l} Completed!`;
    document.getElementById('victory-role-desc').innerText = nextLvl
      ? `Badhai ho ${dispName}! Cash Submitted & Level ${l + 1} Unlocked!`
      : `Grand Champion ${dispName}! Aapne sabhi 10 Hospital Levels complete kar liye!`;

    const nextBox = document.getElementById('victory-next-mission-box');
    if (nextBox) {
      if (nextLvl) {
        const nextPlayer = getDisplayName(nextLvl.role);
        nextBox.innerHTML = `<div style="font-size:11px;color:#fbbf24;font-weight:800;">AGLA LEVEL: ${nextLvl.shortTitle}</div>
          <div style="font-size:12px;color:#38bdf8;margin-top:4px;"><strong>Role:</strong> ${nextLvl.whoYouAre.replace(/\{PLAYER\}/g, nextPlayer)}</div>
          <div style="font-size:12px;color:#e2e8f0;margin-top:4px;"><strong>Kya Karna Hai:</strong> ${nextLvl.whatToDo}</div>`;
      } else {
        nextBox.innerHTML = `<div style="font-size:12px;color:#34d399;font-weight:800;">Free Roam Mode ab har vehicle aur hospital floor ke liye open hai!</div>`;
      }
    }
    showNotification(nextLvl ? `Level ${l + 1} Unlocked!` : 'All 10 Levels Cleared!');
    document.getElementById('modal-victory').style.display = 'flex';
    renderStartLevelGrid();
  }

  // --- CLASSIC LEVELS GRID & BRIEFING ---
  function renderStartLevelGrid() {
    const grid = document.getElementById('start-levels-grid'); if (!grid) return;
    grid.innerHTML = '';
    (data.LEVEL_DEFINITIONS || []).forEach((lvl) => {
      const unlocked = lvl.id <= state.maxUnlockedLevel;
      const cleared = state.completedLevels.includes(lvl.id);
      const card = document.createElement('button');
      card.className = 'dept-card';
      card.style.cssText = `text-align:left;margin:0;color:#f8fafc;padding:11px 12px;cursor:${unlocked ? 'pointer' : 'not-allowed'};opacity:${unlocked ? '1' : '0.52'};border-color:${cleared ? '#10b981' : (unlocked ? '#38bdf8' : '#334155')};`;
      if (unlocked) {
        card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong style="color:${cleared ? '#34d399' : '#38bdf8'};font-size:12.5px;">${lvl.shortTitle}</strong>
          <span class="case-badge" style="margin:0;background:${cleared ? '#065f46' : '#0369a1'};">${cleared ? 'Cleared' : 'Play'}</span></div>`;
        card.addEventListener('click', () => openLevelBriefing(lvl));
      } else {
        card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong style="color:#94a3b8;font-size:12.5px;">LEVEL ${lvl.id} - LOCKED</strong>
          <span style="font-size:10px;color:#94a3b8;">Clear Level ${lvl.id - 1}</span></div>`;
        card.addEventListener('click', () => showNotification(`Pehle Level ${lvl.id - 1} complete karo!`));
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
    openHomeLevelSelectScreen();
  });
  document.getElementById('btn-home-delhi-map')?.addEventListener('click', () => {
    renderCityMapModal();
    toggleModal('modal-map');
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
    if (world.gpsBeacon) world.gpsBeacon.visible = false; // Zero yellow floating cones/bubbles
    if (state.gameMode === 'college') {
      if (!state.collegeFlags.booksDone) state.gps = { x: -79.5, z: -17, label: 'Bookshelf & PDF Library [E]' };
      else if (!state.collegeFlags.quizDone) state.gps = { x: -71.5, z: -15, label: 'Study Hub & Exam Desk [E]' };
      else state.gps = { x: 8.5, z: 14, label: 'NMC Rule Guidelines Board [E]' };
      return;
    }
    if (state.customWaypoint) {
      state.gps = { x: state.customWaypoint.x, z: state.customWaypoint.z, label: state.customWaypoint.label };
      return;
    }
    const lvl = state.selectedLevel;
    if (lvl === 1) {
      if (state.solvedCaseIds.length >= 2 && !state.cashSubmitted) {
        state.gps = { x: 0, z: 14, label: 'Cash Submit Counter (Reception)' };
      } else {
        const np = world.worldPatients.find((p) => !p.isExamined && p.floor === 0);
        state.gps = np ? { x: np.x, z: np.z, label: np.name } : { x: 0, z: 14, label: 'Cash Submit Counter (Reception)' };
      }
    } else if (lvl === 2) {
      const nxtObs = world.nurseObservations.find((o) => !state.nurseCheckedIds.includes(o.id));
      const nxtCln = world.nurseSurfaces.find((s) => !state.nurseCleanedIds.includes(s.id));
      if (nxtObs) state.gps = { x: nxtObs.x, z: nxtObs.z, label: `Vitals ${nxtObs.id} (${nxtObs.name})` };
      else if (nxtCln) state.gps = { x: nxtCln.x, z: nxtCln.z, label: `Sterilize ${nxtCln.id} (${nxtCln.name})` };
      else state.gps = { x: 0, z: 14, label: 'All Nurse Tasks Done!' };
    } else if (lvl === 3) {
      state.gps = state.ambulanceMission.patientLoaded
        ? { x: 28, z: 35, label: 'Hospital ER Dropoff (28, 35)' }
        : { x: state.ambulanceMission.pickupCoord[0], z: state.ambulanceMission.pickupCoord[1], label: '108 Trauma Pickup (-42, 106)' };
    } else if (lvl === 4) {
      if (!state.levelFlags.loveMetPartner) state.gps = { x: 5, z: 54, label: 'Dr. Kavya (Fountain)' };
      else if (!state.levelFlags.loveCaseSolved) state.gps = { x: -28, z: -15, label: '1st Flr Ward 1 (Meera)' };
      else state.gps = { x: 5, z: 54, label: 'Return to Fountain (5, 54)' };
    } else if (lvl === 5) {
      state.gps = { x: 75, z: -15, label: 'Glowing Cyan Microscope Bench (Inside Lab)' };
    } else if (lvl === 6) {
      if (!state.solvedCaseIds.includes(13)) state.gps = { x: 42, z: 56, label: 'COVID-19 Isolation Pod (Vikram)' };
      else state.gps = { x: 40, z: -15, label: 'Radiology Chest X-Ray (40, -15)' };
    } else if (lvl === 7) {
      if (!state.levelFlags.icuDefibDone) state.gps = { x: -15, z: -15, label: 'ICU Defib Monitor (-15, -15)' };
      else state.gps = { x: -20, z: -15, label: 'ICU Bed 1 Pneumonia Patient' };
    } else if (lvl === 8) {
      if (state.currentFloor < 2) {
        state.gps = { x: 0, z: -12.2, label: 'Lift / Sidiyon se 2nd Floor OT jao!' };
      } else {
        state.gps = { x: -24, z: -15, label: 'Surgery OT-1 (Arjun Kapoor)' };
      }
    } else if (lvl === 9) {
      if (!state.levelFlags.fmgeViewed) state.gps = { x: 8.5, z: 14, label: 'NMC Rule Board (8.5, 14)' };
      else state.gps = { x: 0, z: -12.2, label: 'Lift/Stairs se Roof Helipad (H)!' };
    } else if (lvl === 10) {
      if (!state.levelFlags.l10Pickup) {
        state.gps = state.ambulanceMission.patientLoaded
          ? { x: 28, z: 35, label: 'Phase 1: ER Dropoff (28, 35)' }
          : { x: state.ambulanceMission.pickupCoord[0], z: state.ambulanceMission.pickupCoord[1], label: 'Phase 1: 108 Pickup (-42, 106)' };
      } else if (!state.levelFlags.l10Lab) state.gps = { x: 75, z: -15, label: 'Phase 2: Malaria Microscope' };
      else if (!state.levelFlags.l10Icu) state.gps = { x: -15, z: -15, label: 'Phase 3: ICU Nurse Defib' };
      else state.gps = { x: -28, z: 12, label: 'Phase 4: Doctor Final Cure' };
    } else {
      state.gps = { x: -28, z: 12, label: 'OPD Room 1 (Free Roam)' };
    }
  }

  function startCampaignLevel(levelNum) {
    state.gameMode = 'career';
    state.selectedLevel = levelNum; state.levelCompleteShown = false;
    state.gameOver = false;
    state.customWaypoint = null;
    state.collectedShiftCash = 0; state.cashSubmitted = false;
    state.solvedCaseIds = []; state.patientsTreated = 0; state.patientsLost = 0;
    state.nurseCheckedIds = []; state.nurseCleanedIds = []; state.verifiedSampleSlides = [];
    if (lab.resetVerifiedSlides) lab.resetVerifiedSlides();
    if (levelNum >= 6) state.drUnlocked = true;
    state.levelFlags = {
      anatomyDone: false, stethAudited: false, vivaDone: false, orthoCleared: false, kneeXrayViewed: false,
      pharmacyDone: false, dischargeDone: false,
      loveMetPartner: false, loveCaseSolved: false, loveFinaleDone: false,
      icuDefibDone: false, ncertRead: false, fmgeViewed: false, heliFloorDone: false, covidXrayDone: false,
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

    const def = (data.LEVEL_DEFINITIONS || []).find((l) => l.id === levelNum);
    if (def) {
      switchCharacter(def.role || 'doctor');
      const fy = def.spawn.floor === 0 ? 0 : (def.spawn.floor === 1 ? 7.5 : (def.spawn.floor === 2 ? 14.8 : 22.05));
      playerGroup.position.set(def.spawn.x, fy, def.spawn.z);
      state.currentFloor = def.spawn.floor;
    } else {
      switchCharacter('doctor');
      playerGroup.position.set(0, 0, 88);
      state.currentFloor = 0;
    }

    if (levelNum === 3 || levelNum === 10) { state.ambulanceMission = { active: true, phase: 'pickup', timer: 130, patientLoaded: false, pickupCoord: [-42, 106] }; world.routeMarkers[0].visible = true; }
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

  function startCollegeStudyMission() {
    state.gameMode = 'college';
    state.selectedLevel = 0;
    state.levelCompleteShown = false;
    state.gameOver = false;
    state.collegeFlags = { booksDone: false, quizDone: false, nmcDone: false };
    if (state.activeVehicle) toggleVehicle();
    if (state.isSitting) standUpFromSeat();
    vehiclesSys.resetVehicles();
    switchCharacter('doctor');
    playerPhysics.moveVelX = 0; playerPhysics.moveVelZ = 0; playerPhysics.velocityY = 0; playerPhysics.isGrounded = true;
    playerGroup.position.set(-75, 0, 4);
    state.currentFloor = 0;
    document.getElementById('home-start-screen').style.display = 'none';
    enterFullscreenAndLandscape();
    pushInGameHistoryGuard();
    lastObjectiveMilestone = '';
    updateGPSForLevel();
    if (world.pushOutOfColliders) {
      const safe = world.pushOutOfColliders(playerGroup.position.x, playerGroup.position.z, 0);
      playerGroup.position.x = safe.x;
      playerGroup.position.z = safe.z;
    }
    const aimYaw = Math.atan2(state.gps.x - playerGroup.position.x, state.gps.z - playerGroup.position.z);
    playerGroup.rotation.y = aimYaw;
    cameraState.yaw = aimYaw + Math.PI;
    updateHUD(); checkMobileOrientation();
    showMissionBrief('college', 5800);
    audio.playReceptionistChime('doctor');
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
    if (state.gameMode === 'college') {
      titleEl.innerText = 'MEDICAL COLLEGE STUDY MISSION';
      bodyEl.innerHTML = `<div style="color:#c4b5fd;font-weight:700;margin-bottom:2px;">${getDisplayName('doctor')} - MBBS &amp; NExT Study Hub</div><div>Bookshelf (-79.5, -17) par Biology PDFs check karo aur Study Hub Desk (-71.5, -15) par MCQs solve karo!</div>`;
    } else {
      const def = (data.LEVEL_DEFINITIONS || []).find((l) => l.id === levelNum);
      if (def) {
        titleEl.innerText = def.shortTitle;
        const who = def.whoYouAre.replace(/\{PLAYER\}/g, getDisplayName(def.role));
        bodyEl.innerHTML = `<div style="color:#38bdf8;font-weight:700;margin-bottom:2px;">${who}</div><div>${def.whatToDo}</div>`;
      } else {
        titleEl.innerText = 'FREE ROAM MODE';
        bodyEl.innerText = 'Explore all Hospital Floors (OPD, Wards, 2nd Flr Surgery OT, Helipad), Vehicles & Delhi Metro freely.';
      }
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
    toggleQuickMenu(false);
    showMissionBrief(state.selectedLevel, 5500);
  });

  function checkCampaignWin() {
    if (state.levelCompleteShown || state.selectedLevel === 0) return;
    let ready = false;
    const l = state.selectedLevel;
    if (l === 1 && state.solvedCaseIds.length >= 2 && state.cashSubmitted) ready = true;
    else if (l === 2 && state.nurseCheckedIds.length >= 3 && state.nurseCleanedIds.length >= 2) ready = true;
    else if (l === 3 && state.ambulanceMission.phase === 'complete') ready = true;
    else if (l === 4 && state.levelFlags.loveFinaleDone) ready = true;
    else if (l === 5 && state.verifiedSampleSlides.length >= 2) ready = true;
    else if (l === 6 && state.solvedCaseIds.includes(13) && state.levelFlags.covidXrayDone) ready = true;
    else if (l === 7 && state.levelFlags.icuDefibDone && state.solvedCaseIds.includes(9)) ready = true;
    else if (l === 8 && state.solvedCaseIds.includes(15)) ready = true;
    else if (l === 9 && state.levelFlags.fmgeViewed && state.levelFlags.heliFloorDone) ready = true;
    else if (l === 10 && state.levelFlags.l10Pickup && state.levelFlags.l10Lab && state.levelFlags.l10Icu && state.levelFlags.l10Doctor) ready = true;
    if (ready) finishLevelVictory();
    updateHUD();
  }

  function updateHUD() {
    const char = data.CHARACTER_ROSTER[state.role];
    const badge = document.getElementById('txt-role-badge');
    const lvlBadge = document.getElementById('txt-level-badge');
    const revBadge = document.getElementById('txt-rev-badge');
    const colHubBtn = document.getElementById('btn-college-hub-hud');
    const dispName = getDisplayName();

    if (badge) {
      badge.innerText = `${dispName} - ${char.short}`;
      badge.style.background = char.color;
      badge.style.color = '#0f172a';
    }
    if (lvlBadge) lvlBadge.innerText = state.gameMode === 'college' ? 'STUDY' : (state.selectedLevel === 0 ? 'FREE ROAM' : `LVL ${state.selectedLevel}`);
    if (revBadge) revBadge.innerText = `Rs.${state.revenue.toLocaleString()}`;
    if (colHubBtn) colHubBtn.style.display = state.gameMode === 'college' ? 'inline-flex' : 'none';
    const flrTxt = state.currentFloor === 0 ? 'G' : (state.currentFloor === 1 ? '1' : (state.currentFloor === 2 ? '2 (OT)' : 'H'));
    document.getElementById('txt-current-floor').innerText = flrTxt;

    const objEl = document.getElementById('level-objectives-text');
    let line = `${dispName} - GPS -> ${state.gps.label}`;
    let milestone = `${state.selectedLevel}|${state.gps.label}`;
    const l = state.selectedLevel;
    if (state.gameMode === 'college') {
      line = `STUDY MODE: Bookshelf [${state.collegeFlags.booksDone ? 'Done' : 'Pending'}] | Study Quiz [${state.collegeFlags.quizDone ? 'Done' : 'Pending'}] | NMC [${state.collegeFlags.nmcDone ? 'Done' : 'Pending'}]`;
      milestone = `col|${state.collegeFlags.booksDone}|${state.collegeFlags.quizDone}|${state.collegeFlags.nmcDone}`;
    } else if (l === 1) {
      line = `Level 1 Doctor: Patients [${Math.min(2, state.solvedCaseIds.length)}/2] | Cash Rs.${state.collectedShiftCash} -> Reception [${state.cashSubmitted ? 'Submitted' : 'Pending'}]`;
      milestone = `1|${state.solvedCaseIds.length}|${state.cashSubmitted}`;
    } else if (l === 2) {
      line = `Level 2 Nurse: Vitals OBS [${state.nurseCheckedIds.length}/3] | Sterile Tables [${state.nurseCleanedIds.length}/2]`;
      milestone = `2|${state.nurseCheckedIds.length}|${state.nurseCleanedIds.length}`;
    } else if (l === 3) {
      line = `Level 3 Rescue: ${state.ambulanceMission.patientLoaded ? 'Deliver to ER Bay (28, 35)' : 'Drive 108 to Pickup (-42, 106)'} (${Math.ceil(state.ambulanceMission.timer)}s)`;
      milestone = `3|${state.ambulanceMission.patientLoaded}|${state.ambulanceMission.phase}`;
    } else if (l === 4) {
      line = `Level 4 Story: Fountain [${state.levelFlags.loveMetPartner ? 'Done' : 'Pending'}] -> Meera Ward 1 [${state.levelFlags.loveCaseSolved ? 'Done' : 'Pending'}] -> Fountain`;
      milestone = `4|${state.levelFlags.loveMetPartner}|${state.levelFlags.loveCaseSolved}|${state.levelFlags.loveFinaleDone}`;
    } else if (l === 5) {
      line = `Level 5 Pathology Lab: Malaria + Dengue Verified [${Math.min(2, state.verifiedSampleSlides.length)}/2]`;
      milestone = `5|${state.verifiedSampleSlides.length}`;
    } else if (l === 6) {
      line = `Level 6 COVID Mode: Vikram Isolation [${state.solvedCaseIds.includes(13) ? 'Done' : 'Pending'}] | Chest X-Ray [${state.levelFlags.covidXrayDone ? 'Done' : 'Pending'}]`;
      milestone = `6|${state.solvedCaseIds.includes(13)}|${state.levelFlags.covidXrayDone}`;
    } else if (l === 7) {
      line = `Level 7 ICU Shock: 200J Defib [${state.levelFlags.icuDefibDone ? 'Done' : 'Pending'}] | ICU Bed 1 [${state.solvedCaseIds.includes(9) ? 'Done' : 'Pending'}]`;
      milestone = `7|${state.levelFlags.icuDefibDone}|${state.solvedCaseIds.includes(9)}`;
    } else if (l === 8) {
      line = `Level 8 2nd Flr Surgery: OT-1 (-24, -15) Arjun Kapoor [${state.solvedCaseIds.includes(15) ? 'Done' : 'Pending'}]`;
      milestone = `8|${state.solvedCaseIds.includes(15)}|${state.currentFloor}`;
    } else if (l === 9) {
      line = `Level 9 NMC & Helipad: NMC Board [${state.levelFlags.fmgeViewed ? 'Done' : 'Pending'}] | Roof (H) [${state.levelFlags.heliFloorDone ? 'Done' : 'Pending'}]`;
      milestone = `9|${state.levelFlags.fmgeViewed}|${state.levelFlags.heliFloorDone}`;
    } else if (l === 10) {
      line = `Level 10 Finale: 108 [${state.levelFlags.l10Pickup ? 'Done' : 'Pending'}] | Lab [${state.levelFlags.l10Lab ? 'Done' : 'Pending'}] | ICU [${state.levelFlags.l10Icu ? 'Done' : 'Pending'}] | Cure [${state.levelFlags.l10Doctor ? 'Done' : 'Pending'}]`;
      milestone = `10|${state.levelFlags.l10Pickup}|${state.levelFlags.l10Lab}|${state.levelFlags.l10Icu}|${state.levelFlags.l10Doctor}`;
    }
    if (objEl) objEl.innerText = line;
    const gpsTxtEl = document.getElementById('bottom-gps-text');
    if (gpsTxtEl) gpsTxtEl.innerText = `${dispName} - GPS -> ${state.gps.label}`;
    if (milestone !== lastObjectiveMilestone) {
      const wasSet = lastObjectiveMilestone !== '';
      lastObjectiveMilestone = milestone;
      if (wasSet && state.selectedLevel !== 0) flashObjectiveHud(4500);
    }
    syncHomeCareerBadge();
  }

  function openAnatomyLabModal() {
    audio.playClick();
    const landmarks = [
      { id: 'lm1', title: '1. Skull & Cranial Vault', detail: 'Calvaria, Foramen Magnum & Temporal Bone (CNS protection)' },
      { id: 'lm2', title: '2. Thoracic Ribcage & Sternum', detail: '12 pairs of ribs + Manubriosternal Angle of Louis (T4-T5)' },
      { id: 'lm3', title: '3. Vertebral Column & Femur', detail: '33 vertebrae weight axis & Acetabulofemoral Hip articulation' }
    ];
    const logged = new Set();
    document.getElementById('dept-modal-title').innerText = 'MAMC Anatomy Hall - 3D Human Skeleton Specimen';
    document.getElementById('dept-modal-body').innerHTML = `
      <div class="dept-card" style="border-color:#38bdf8;">
        <span class="case-badge">Mission 01 - 1st Year Student</span>
        <h4 style="color:#38bdf8;margin:6px 0;">Inspect Specimen &amp; Log 3 Anatomical Landmarks</h4>
        <div id="anat-landmarks-wrap" style="display:flex;flex-direction:column;gap:7px;margin-top:8px;">
          ${landmarks.map((lm) => `<button class="quiz-option-btn anat-lm-btn" data-lm="${lm.id}"><strong>${lm.title}</strong><div style="font-size:11px;color:#94a3b8;">${lm.detail}</div></button>`).join('')}
        </div>
        <div id="anat-lm-status" style="margin-top:8px;font-size:12px;font-weight:700;color:#fbbf24;">Logged Landmarks: 0 / 3 (Tap each landmark above)</div>
      </div>`;
    const act = document.getElementById('btn-dept-action');
    const stEl = document.getElementById('anat-lm-status');
    document.querySelectorAll('.anat-lm-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!logged.has(btn.dataset.lm)) {
          logged.add(btn.dataset.lm);
          btn.classList.add('correct');
          audio.playCashChime();
          if (stEl) {
            stEl.innerText = logged.size >= 3 ? 'Logged Landmarks: 3 / 3 - Click Complete Anatomy Inspection below!' : `Logged Landmarks: ${logged.size} / 3`;
            stEl.style.color = logged.size >= 3 ? '#34d399' : '#fbbf24';
          }
        }
      });
    });
    act.innerText = 'Complete Anatomy Inspection';
    act.onclick = () => {
      if (logged.size < 3) {
        showNotification(`Tap all 3 anatomical landmarks first (${logged.size}/3 logged)!`);
        return;
      }
      state.levelFlags.anatomyDone = true;
      document.getElementById('modal-dept').style.display = 'none';
      audio.playCashChime();
      showNotification('3 Anatomical Landmarks Logged! Mission 01 Complete (+150 XP)');
      checkCampaignWin();
    };
    document.getElementById('modal-dept').style.display = 'flex';
  }

  function openPharmacyQueueModal() {
    audio.playClick();
    document.getElementById('dept-modal-title').innerText = 'Medicine Dispatch & Pharmacy Queue Verification';
    document.getElementById('dept-modal-body').innerHTML = `
      <div class="dept-card" style="border-color:#14b8a6;">
        <span class="case-badge">ESIC Surge Duty - Pharmacy Queue</span>
        <p style="font-size:12px;color:#f8fafc;margin:6px 0;">Verify safe outpatient prescription before clearing the peak-hour Pharmacy queue:</p>
        <div style="display:flex;flex-direction:column;gap:7px;">
          <button class="quiz-option-btn" data-rx="1">Dengue Fever (Platelets 68,000): Issue Paracetamol + WHO ORS; BLOCK Aspirin/NSAIDs</button>
          <button class="quiz-option-btn" data-rx="0">Dengue Fever: Issue High-Dose Aspirin + Ibuprofen IM Injection</button>
        </div>
        <div id="pharmacy-rx-fb" style="margin-top:8px;font-size:12px;font-weight:700;"></div>
      </div>`;
    document.getElementById('btn-dept-action').innerText = 'Close';
    document.getElementById('btn-dept-action').onclick = () => { document.getElementById('modal-dept').style.display = 'none'; };
    document.querySelectorAll('[data-rx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fb = document.getElementById('pharmacy-rx-fb');
        if (btn.dataset.rx === '1') {
          btn.classList.add('correct');
          state.levelFlags.pharmacyDone = true;
          audio.playCashChime();
          addBonus(350);
          if (fb) fb.innerHTML = '<span style="color:#34d399;">[OK] Prescriptions Verified! Pharmacy Queue cleared safely (+Rs.350).</span>';
          setTimeout(() => { document.getElementById('modal-dept').style.display = 'none'; updateGPSForLevel(); checkCampaignWin(); }, 650);
        } else {
          btn.classList.add('wrong');
          audio.playBuzzer();
          if (fb) fb.innerHTML = '<span style="color:#fb7185;">[Err] Unsafe Rx! Avoid NSAIDs/IM injections in Dengue thrombocytopenia.</span>';
        }
      });
    });
    document.getElementById('modal-dept').style.display = 'flex';
  }

  function openPracticalVivaModal() {
    audio.playClick();
    const qs = data.PRACTICAL_VIVA_BANK || [];
    let vivaScore = 0;
    let vivaAnswered = 0;
    document.getElementById('dept-modal-title').innerText = 'LHMC Lecture Hall - 5-Question NExT Clinical Quiz';
    const body = document.getElementById('dept-modal-body');
    body.innerHTML = `<div class="dept-card" style="border-color:#a78bfa;">
      <strong style="color:#ddd6fe;">Final Year NExT Case Quiz (Complete 5 questions — 3/5 passes; also clear 2 Bedside Ward Rounds!)</strong>
      <div id="viva-quiz-wrap" style="display:flex;flex-direction:column;gap:8px;margin-top:8px;"></div>
      <div id="viva-summary" style="margin-top:8px;font-size:12px;font-weight:800;"></div>
    </div>`;
    const wrap = document.getElementById('viva-quiz-wrap');
    qs.forEach((rawQ, qi) => {
      const q = data.shuffleQuestionOptions ? data.shuffleQuestionOptions(rawQ) : rawQ;
      const box = document.createElement('div');
      box.style.cssText = 'background:#0f172a;border:1px solid #334155;border-radius:8px;padding:8px;';
      box.innerHTML = `<div style="font-size:12px;font-weight:700;color:#f8fafc;margin-bottom:6px;">${q.q}</div>
        <div class="exam-opts-grid" id="viva-opts-${qi}"></div>
        <div id="viva-fb-${qi}" style="font-size:11px;margin-top:4px;"></div>`;
      wrap.appendChild(box);
      const oWrap = document.getElementById(`viva-opts-${qi}`);
      let doneThis = false;
      q.opts.forEach((opt, oi) => {
        const b = document.createElement('button');
        b.className = 'quiz-option-btn';
        b.innerText = opt;
        b.addEventListener('click', () => {
          if (doneThis) return;
          doneThis = true;
          vivaAnswered += 1;
          const fb = document.getElementById(`viva-fb-${qi}`);
          if (oi === q.ans) {
            vivaScore += 1;
            b.classList.add('correct');
            audio.playCashChime();
            fb.innerHTML = `<span style="color:#34d399;">[OK] ${q.exp}</span>`;
          } else {
            b.classList.add('wrong');
            audio.playBuzzer();
            fb.innerHTML = `<span style="color:#fb7185;">[Err] Hint: ${q.exp}</span>`;
          }
          const sum = document.getElementById('viva-summary');
          if (sum) sum.innerText = `Answered: ${vivaAnswered}/${qs.length} | Correct: ${vivaScore}/${qs.length}`;
          if (vivaAnswered >= qs.length) {
            if (vivaScore >= 3) {
              state.levelFlags.vivaDone = true;
              if (sum) sum.innerHTML = `<span style="color:#34d399;">PASSED (${vivaScore}/5)! Now clear 2 bedside ward rounds (if not done) to earn Dr. Internship!</span>`;
              setTimeout(() => {
                document.getElementById('modal-dept').style.display = 'none';
                updateGPSForLevel();
                checkCampaignWin();
              }, 900);
            } else {
              if (sum) sum.innerHTML = `<span style="color:#fb7185;">Score ${vivaScore}/5 (Need 3/5). Click Retry Quiz below!</span>`;
            }
          }
        });
        oWrap.appendChild(b);
      });
    });
    const act = document.getElementById('btn-dept-action');
    act.innerText = 'Retry Quiz';
    act.onclick = () => openPracticalVivaModal();
    document.getElementById('modal-dept').style.display = 'flex';
  }

  function handleInteraction() {
    if (state.gameOver) return;
    if (state.cutscene.active) { advanceCutscene(); return; }
    if (state.isSitting) { standUpFromSeat(); return; }
    const t = state.activeTarget; if (!t) return;
    if (t.type === 'patient') startPatientCutscene(t.data);
    else if (t.type === 'anatomy') openAnatomyLabModal();
    else if (t.type === 'pharmacy') openPharmacyQueueModal();
    else if (t.type === 'npc') {
      if (t.data.id === 'cardio') handlePartnerInteraction(t.data);
      else startCinematicCutscene(t.data, [{ speaker: t.data.name, line: t.data.line, isFemale: t.data.isFemale }]);
    } else if (t.type === 'nurse-obs') openNurseStationModal('observation', t.data);
    else if (t.type === 'nurse-clean') openNurseStationModal('cleaning', t.data);
    else if (t.type === 'elevator') openElevatorModal();
    else if (t.type === 'microscope') lab.openMicroscopeLab('malaria');
    else if (t.type === 'ncert') {
      state.collegeFlags.booksDone = true; updateGPSForLevel(); updateHUD();
      openNcertLibraryModal();
    }
    else if (t.type === 'neet') {
      if (state.selectedLevel === 5) openPracticalVivaModal();
      else openCollegeStudyModal();
    }
    else if (t.type === 'fmge') {
      state.collegeFlags.nmcDone = true; updateGPSForLevel(); updateHUD();
      openFmgeNmcBoardModal();
    }
    else if (t.type === 'radiology') {
      const scanType = state.selectedLevel === 6 ? 'knee' : 'pneumonia';
      if (scanType === 'knee') state.levelFlags.kneeXrayViewed = true;
      lab.drawXRayScan(scanType);
      document.getElementById('modal-radiology').style.display = 'flex';
      if (state.selectedLevel === 6 || state.selectedLevel === 10) {
        state.levelFlags.covidXrayDone = true;
        updateGPSForLevel();
      }
    }
    else if (t.type === 'icu') {
      lab.setICURhythm('vfib');
      document.getElementById('modal-icu').style.display = 'flex';
      updateGPSForLevel(); checkCampaignWin();
    } else if (t.type === 'pickup') openTraumaStabilizationModal();
    else if (t.type === 'seat') toggleSit();
    else if (t.type === 'dropoff') {
      world.pickupPatient.visible = true; world.metroPatient.visible = true; world.routeMarkers[1].visible = false;
      state.ambulanceMission.patientLoaded = false; state.ambulanceMission.phase = 'complete';
      if (state.selectedLevel === 10) state.levelFlags.l10Pickup = true;
      addBonus(800);
      updateGPSForLevel(); checkCampaignWin();
    } else if (t.type === 'reception') {
      const cashReady = state.selectedLevel === 1 && state.solvedCaseIds.length >= 2 && state.collectedShiftCash > 0 && !state.cashSubmitted;
      document.getElementById('dept-modal-title').innerText = 'Hospital Reception & Cash Deposit Counter';
      if (cashReady) {
        document.getElementById('dept-modal-body').innerHTML = `<div class="dept-card" style="border-color:#10b981;">
          <strong style="color:#34d399;font-size:15px;">Shift Cash Ready to Deposit: Rs.${state.collectedShiftCash.toLocaleString()}</strong>
          <p style="margin-top:6px;color:#e2e8f0;">2 OPD Patients successfully treated. Reception par cash submit karke Level 1 complete karein!</p>
        </div>`;
        document.getElementById('btn-dept-action').innerText = `Submit Rs.${state.collectedShiftCash.toLocaleString()} Cash`;
        document.getElementById('btn-dept-action').onclick = () => {
          document.getElementById('modal-dept').style.display = 'none';
          state.cashSubmitted = true;
          audio.playCashChime();
          checkCampaignWin();
        };
      } else {
        document.getElementById('dept-modal-body').innerHTML = `<div class="dept-card">
          <p>Token Issued: <strong style="color:#34d399;">MP-${Math.floor(100 + Math.random() * 899)}</strong></p>
          <p style="margin-top:6px;font-size:12px;color:#94a3b8;">Shift Cash Held: Rs.${state.collectedShiftCash.toLocaleString()} ${state.selectedLevel === 1 ? '(Treat 2 OPD patients first, then submit cash here to clear Level 1!)' : ''}</p>
        </div>`;
        document.getElementById('btn-dept-action').innerText = 'OK';
        document.getElementById('btn-dept-action').onclick = () => { document.getElementById('modal-dept').style.display = 'none'; };
      }
      document.getElementById('modal-dept').style.display = 'flex';
    }
  }

  function renderSelectedDelhiPinCard() {
    const card = document.getElementById('delhi-pin-info-card');
    if (!card) return;
    const pins = data.DELHI_CAMPUS_PINS || [];
    const pin = pins.find((p) => p.id === state.selectedDelhiPinId) || pins[0];
    if (!pin) return;
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
        <div>
          <strong style="color:${pin.color};font-size:14px;">${pin.name}</strong>
          <div style="font-size:11px;color:#cbd5e1;">${pin.area} | <span style="color:#94a3b8;">${pin.affiliation}</span></div>
        </div>
        <span class="mission-status-pill st-active">DELHI CAMPUS</span>
      </div>
      <div style="font-size:12px;color:#f1f5f9;"><strong>Department:</strong> ${pin.dept}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
        <button class="btn-icon" id="btn-map-set-gps" style="background:#0284c7;border-color:#38bdf8;">Set GPS Waypoint</button>
        <button class="btn-icon" id="btn-map-fast-travel" style="background:#0f766e;border-color:#14b8a6;">Fast Travel Here</button>
      </div>`;
    document.getElementById('btn-map-set-gps')?.addEventListener('click', () => {
      state.customWaypoint = { x: pin.worldPos.x, z: pin.worldPos.z, label: pin.name };
      updateGPSForLevel();
      updateHUD();
      document.getElementById('modal-map').style.display = 'none';
      showNotification(`GPS Waypoint set to ${pin.name}`);
    });
    document.getElementById('btn-map-fast-travel')?.addEventListener('click', () => {
      if (state.activeVehicle) toggleVehicle();
      const fy = pin.worldPos.floor === 0 ? 0 : (pin.worldPos.floor === 1 ? 7.5 : (pin.worldPos.floor === 2 ? 14.8 : 22.05));
      playerGroup.position.set(pin.worldPos.x, fy, pin.worldPos.z);
      state.currentFloor = pin.worldPos.floor;
      state.customWaypoint = { x: pin.worldPos.x, z: pin.worldPos.z, label: pin.name };
      updateGPSForLevel();
      updateHUD();
      document.getElementById('modal-map').style.display = 'none';
      showNotification(`Arrived at ${pin.name}`);
    });
  }

  let delhiCanvasBound = false;
  function renderCityMapModal() {
    const cv = document.getElementById('delhi-map-canvas');
    const pins = data.DELHI_CAMPUS_PINS || [];
    if (cv) {
      const ctx = cv.getContext('2d');
      const w = cv.width, h = cv.height;
      ctx.fillStyle = '#070e1c';
      ctx.fillRect(0, 0, w, h);

      // Background subtle grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
      for (let gy = 40; gy < h; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }

      // Yamuna River on East Delhi
      ctx.save();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 24;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.72, -10);
      ctx.bezierCurveTo(w * 0.76, h * 0.25, w * 0.71, h * 0.55, w * 0.80, h + 12);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();

      // Ring Road Loop & Arterials
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.ellipse(w * 0.48, h * 0.52, w * 0.29, h * 0.31, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fbbf24';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);

      // Outer West / North-West Highway (Rohini) + East Bridge (GTB / Dilshad Garden)
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(w * 0.21, h * 0.19); ctx.lineTo(w * 0.48, h * 0.40);
      ctx.moveTo(w * 0.48, h * 0.40); ctx.lineTo(w * 0.41, h * 0.72);
      ctx.moveTo(w * 0.48, h * 0.40); ctx.lineTo(w * 0.86, h * 0.32);
      ctx.stroke();

      // AIIMS Flyover & Connaught Place Circles
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(w * 0.48, h * 0.40, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(w * 0.48, h * 0.40, 10, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(w * 0.31, h * 0.72); ctx.lineTo(w * 0.54, h * 0.72); ctx.stroke();

      // Delhi Geography Region Labels
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('ROHINI (NW DELHI)', w * 0.06, h * 0.12);
      ctx.fillText('NORTH CAMPUS', w * 0.45, h * 0.14);
      ctx.fillText('CONNAUGHT PLACE', w * 0.44, h * 0.33);
      ctx.fillText('EAST DELHI', w * 0.81, h * 0.19);
      ctx.fillText('AIIMS FLYOVER', w * 0.37, h * 0.84);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('YAMUNA RIVER', w * 0.73, h * 0.91);

      // Player dot mapped onto Central Delhi Ring Road scale
      const pPos = state.activeVehicle ? state.activeVehicle.mesh.position : playerGroup.position;
      const pMapX = Math.max(24, Math.min(w - 24, w * 0.48 + (pPos.x / 120) * (w * 0.36)));
      const pMapY = Math.max(24, Math.min(h - 24, h * 0.52 + (pPos.z / 120) * (h * 0.34)));

      // Active GPS route line on Delhi Map
      const gPin = pins.find((p) => p.worldPos.x === state.gps.x && p.worldPos.z === state.gps.z);
      const gx = gPin ? gPin.mx * w : Math.max(24, Math.min(w - 24, w * 0.48 + (state.gps.x / 120) * (w * 0.36)));
      const gy = gPin ? gPin.my * h : Math.max(24, Math.min(h - 24, h * 0.52 + (state.gps.z / 120) * (h * 0.34)));
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pMapX, pMapY); ctx.lineTo(gx, gy); ctx.stroke();
      ctx.restore();

      // 7 Interactive College & Hospital Pins
      pins.forEach((p) => {
        const px = p.mx * w;
        const py = p.my * h;
        const isSel = p.id === state.selectedDelhiPinId;
        if (isSel) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(px, py, isSel ? 9 : 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#09111f';
        ctx.lineWidth = 2;
        ctx.stroke();

        const shortName = p.name.split('(')[0].split('-')[0].trim();
        ctx.fillStyle = isSel ? '#fde047' : '#f8fafc';
        ctx.font = isSel ? 'bold 11px sans-serif' : '600 10px sans-serif';
        const lPos = p.labelPos || (px > w * 0.72 ? 'left' : 'right');
        const tw = ctx.measureText(shortName).width;
        const tx = lPos === 'left' ? px - tw - 11 : (lPos === 'top' ? px - tw / 2 : px + 11);
        const ty = lPos === 'top' ? py - 12 : py + 4;
        ctx.fillText(shortName, Math.max(6, Math.min(w - tw - 6, tx)), ty);
      });

      // Live Player marker
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(pMapX, pMapY, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke();

      if (!delhiCanvasBound) {
        delhiCanvasBound = true;
        cv.addEventListener('click', (ev) => {
          const rect = cv.getBoundingClientRect();
          const cx = ((ev.clientX - rect.left) / rect.width) * cv.width;
          const cy = ((ev.clientY - rect.top) / rect.height) * cv.height;
          let best = null, bestD = 34;
          (data.DELHI_CAMPUS_PINS || []).forEach((pin) => {
            const d = Math.hypot(cx - pin.mx * cv.width, cy - pin.my * cv.height);
            if (d < bestD) { bestD = d; best = pin; }
          });
          if (best) {
            state.selectedDelhiPinId = best.id;
            audio.playClick();
            renderCityMapModal();
          }
        });
      }
    }

    renderSelectedDelhiPinCard();

    const grid = document.getElementById('campus-map-grid'); if (!grid) return; grid.innerHTML = '';
    pins.forEach((p) => {
      const chip = document.createElement('div');
      chip.className = 'map-dept-chip';
      chip.style.borderColor = p.id === state.selectedDelhiPinId ? '#38bdf8' : '#334155';
      chip.innerHTML = `<div class="map-chip-title" style="color:${p.color};">${p.name}</div><div class="map-chip-sub">${p.area}</div>`;
      chip.addEventListener('click', () => {
        state.selectedDelhiPinId = p.id;
        renderCityMapModal();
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
    const openModalIds = ['modal-dept', 'modal-patient-exam', 'modal-pathology', 'modal-radiology', 'modal-icu', 'modal-map', 'modal-role', 'modal-settings', 'modal-history', 'modal-trailer', 'modal-college-study'];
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

  // --- MOBILE ROTATE TO LANDSCAPE & PHONE/PC INPUT MODE SWITCHER ---
  const rotateCautionEl = document.getElementById('rotate-caution-overlay');
  const mobileControlsEl = document.getElementById('mobile-controls');
  const pcCardEl = document.getElementById('pc-controls-card');

  function toggleQuickMenu(forceState) {
    const qb = document.getElementById('quick-buttons');
    if (!qb) return;
    const isOpen = qb.style.display === 'flex';
    const nextOpen = typeof forceState === 'boolean' ? forceState : !isOpen;
    qb.style.display = nextOpen ? 'flex' : 'none';
    if (nextOpen) syncMenuSliders();
  }

  function syncMenuSliders() {
    const swNight = document.getElementById('sw-day-night');
    const lblNight = document.getElementById('lbl-day-night');
    if (swNight) swNight.checked = state.isNight;
    if (lblNight) lblNight.innerText = state.isNight ? '(Night)' : '(Day)';
    const swView = document.getElementById('sw-view-mode');
    if (swView) swView.checked = state.cameraView === '1st';
    const swSprint = document.getElementById('sw-auto-sprint');
    if (swSprint) swSprint.checked = !!mobileInput.sprint;
    const swGps = document.getElementById('sw-gps-bar');
    if (swGps) swGps.checked = state.showGpsBar;
    const swMode = document.getElementById('sw-input-mode');
    if (swMode) swMode.checked = state.inputMode === 'phone';
    const swEdit = document.getElementById('sw-edit-layout');
    if (swEdit) swEdit.checked = state.editLayoutMode;
  }

  const CTRL_LAYOUT_KEY = 'medpulse_ctrl_layout_v1';
  const draggableCtrlIds = ['joystick-wrap', 'mobile-foot-actions', 'mobile-drive-actions'];

  function applySavedControlLayout() {
    try {
      const saved = JSON.parse(localStorage.getItem(CTRL_LAYOUT_KEY) || '{}');
      draggableCtrlIds.forEach((id) => {
        const el = document.getElementById(id);
        const pos = saved[id];
        if (!el || !pos || typeof pos.left !== 'number' || typeof pos.top !== 'number') return;
        const maxL = Math.max(20, window.innerWidth - 130);
        const maxT = Math.max(50, window.innerHeight - 130);
        el.style.right = 'auto';
        el.style.bottom = 'auto';
        el.style.left = Math.min(maxL, Math.max(8, pos.left)) + 'px';
        el.style.top = Math.min(maxT, Math.max(46, pos.top)) + 'px';
      });
    } catch (e) {}
  }

  function resetControlLayout() {
    try { localStorage.removeItem(CTRL_LAYOUT_KEY); } catch (e) {}
    draggableCtrlIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.left = '';
      el.style.top = '';
      el.style.right = '';
      el.style.bottom = '';
    });
    showNotification('Touch control positions reset to default.');
  }

  function bindDraggableControls() {
    let dragEl = null, startX = 0, startY = 0, origLeft = 0, origTop = 0;
    draggableCtrlIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        if (!state.editLayoutMode) return;
        e.preventDefault();
        e.stopPropagation();
        const rect = el.getBoundingClientRect();
        dragEl = el;
        startX = e.clientX;
        startY = e.clientY;
        origLeft = rect.left;
        origTop = rect.top;
        el.style.right = 'auto';
        el.style.bottom = 'auto';
        el.style.left = origLeft + 'px';
        el.style.top = origTop + 'px';
      });
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragEl || !state.editLayoutMode) return;
      const w = dragEl.offsetWidth || 120;
      const h = dragEl.offsetHeight || 120;
      const nextL = Math.max(6, Math.min(window.innerWidth - w - 6, origLeft + (e.clientX - startX)));
      const nextT = Math.max(46, Math.min(window.innerHeight - h - 6, origTop + (e.clientY - startY)));
      dragEl.style.left = nextL + 'px';
      dragEl.style.top = nextT + 'px';
    });
    const finishDrag = () => {
      if (!dragEl) return;
      try {
        const cur = JSON.parse(localStorage.getItem(CTRL_LAYOUT_KEY) || '{}');
        cur[dragEl.id] = { left: parseFloat(dragEl.style.left) || 0, top: parseFloat(dragEl.style.top) || 0 };
        localStorage.setItem(CTRL_LAYOUT_KEY, JSON.stringify(cur));
      } catch (e) {}
      dragEl = null;
    };
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
  }

  function setEditLayoutMode(enabled) {
    state.editLayoutMode = !!enabled;
    if (state.editLayoutMode && state.inputMode !== 'phone') {
      state.inputMode = 'phone';
    }
    if (mobileControlsEl) mobileControlsEl.classList.toggle('ctrl-editing', state.editLayoutMode);
    const bar = document.getElementById('edit-layout-bar');
    if (bar) bar.style.display = state.editLayoutMode ? 'flex' : 'none';
    applyInputModeUI();
    syncMenuSliders();
    if (state.editLayoutMode) toggleQuickMenu(false);
  }

  function applyInputModeUI() {
    document.body.classList.toggle('pc-mode', state.inputMode === 'pc');
    document.body.classList.toggle('phone-mode', state.inputMode === 'phone');
    const modeBtn = document.getElementById('btn-toggle-input-mode');
    if (modeBtn) modeBtn.innerText = state.inputMode === 'phone' ? 'Mode: Phone' : 'Mode: PC';
    const chk = document.getElementById('chk-touch-controls');
    if (chk) chk.checked = state.inputMode === 'phone';
    const showControls = !state.controlsHidden;
    if (mobileControlsEl) mobileControlsEl.style.display = (showControls && state.inputMode === 'phone') ? 'block' : 'none';
    if (pcCardEl) pcCardEl.style.display = (showControls && state.inputMode === 'pc') ? 'flex' : 'none';
    const gpsPill = document.getElementById('bottom-gps-pill');
    if (gpsPill) gpsPill.style.display = (!state.controlsHidden && state.showGpsBar) ? 'block' : 'none';
    syncMenuSliders();
  }

  bindDraggableControls();
  applySavedControlLayout();

  function checkMobileOrientation() {
    const homeOpen = document.getElementById('home-start-screen')?.style.display !== 'none';
    const isPortrait = window.innerWidth < window.innerHeight;
    if (isTouchDevice && !homeOpen && isPortrait && !state.rotateCautionDismissed) {
      if (rotateCautionEl) rotateCautionEl.style.display = 'flex';
      if (mobileControlsEl) mobileControlsEl.style.display = 'none';
    } else {
      if (rotateCautionEl) rotateCautionEl.style.display = 'none';
      applyInputModeUI();
    }
  }
  document.getElementById('btn-dismiss-rotate')?.addEventListener('click', () => {
    state.rotateCautionDismissed = true;
    enterFullscreenAndLandscape();
    checkMobileOrientation();
  });
  document.getElementById('btn-toggle-input-mode')?.addEventListener('click', () => {
    state.inputMode = state.inputMode === 'phone' ? 'pc' : 'phone';
    if (state.inputMode === 'pc' && state.editLayoutMode) setEditLayoutMode(false);
    applyInputModeUI();
    showNotification(state.inputMode === 'phone' ? 'Phone Touch Mode Active' : 'PC Keyboard & Mouse Mode Active');
  });
  document.getElementById('btn-fullscreen')?.addEventListener('click', () => {
    enterFullscreenAndLandscape();
    showNotification('Fullscreen & Landscape active!');
  });
  document.getElementById('btn-hide-controls')?.addEventListener('click', () => {
    state.controlsHidden = !state.controlsHidden;
    const hideBtn = document.getElementById('btn-hide-controls');
    if (hideBtn) hideBtn.innerText = state.controlsHidden ? 'Show' : 'Hide';
    const mm = document.getElementById('minimap-wrapper');
    const obj = document.getElementById('level-objectives-hud');
    applyInputModeUI();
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
    if (k === 'tab') { e.preventDefault(); toggleQuickMenu(); }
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
      if (dPanel) dPanel.style.display = 'grid'; if (fPanel) fPanel.style.display = 'none'; if (sHud) sHud.style.display = 'flex';
    } else {
      if (dPanel) dPanel.style.display = 'none'; if (fPanel) fPanel.style.display = 'flex'; if (sHud) sHud.style.display = 'none';
    }
  }

  document.getElementById('m-btn-interact')?.addEventListener('click', handleInteraction);
  const runBtnEl = document.getElementById('m-btn-run');
  function setSprintEnabled(flag) {
    mobileInput.sprint = !!flag;
    if (runBtnEl) {
      runBtnEl.classList.toggle('active', mobileInput.sprint);
      runBtnEl.innerText = mobileInput.sprint ? 'R1 - RUN ON' : 'R1 - RUN';
    }
    syncMenuSliders();
  }
  runBtnEl?.addEventListener('click', () => setSprintEnabled(!mobileInput.sprint));

  function updateHomeAudioIcon() {
    const hb = document.getElementById('btn-home-audio-toggle');
    if (!hb) return;
    hb.innerHTML = state.audioEnabled
      ? '<svg class="ui-svg-lg" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'
      : '<svg class="ui-svg-lg" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  }

  document.getElementById('bottom-gps-pill')?.addEventListener('click', () => showMissionBrief(state.selectedLevel, 5500));
  document.getElementById('btn-home-audio-toggle')?.addEventListener('click', () => {
    state.audioEnabled = !state.audioEnabled;
    audio.enabled = state.audioEnabled;
    if (!state.audioEnabled) audio.stopSiren();
    const chk = document.getElementById('chk-audio'); if (chk) chk.checked = state.audioEnabled;
    updateHomeAudioIcon();
  });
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
      scene.background.setHex(0x0b1628); scene.fog.color.setHex(0x0f1e36); scene.fog.density = 0.0018;
      world.skyMat.map = texLib.skyNight; world.skyMat.needsUpdate = true;
      hemiLight.color.setHex(0x93c5fd); hemiLight.groundColor.setHex(0x273549);
      hemiLight.intensity = 0.86; sunLight.intensity = 0.80; sunLight.color.setHex(0x93c5fd);
      renderer.toneMappingExposure = 0.98;
    } else {
      scene.background.setHex(0x5ea2e0); scene.fog.color.setHex(0x9cc8ee); scene.fog.density = 0.0012;
      world.skyMat.map = texLib.skyDay; world.skyMat.needsUpdate = true;
      hemiLight.color.setHex(0xdbeafe); hemiLight.groundColor.setHex(0x3f4e3c);
      hemiLight.intensity = 0.64; sunLight.intensity = 0.78; sunLight.color.setHex(0xfff4dc);
      renderer.toneMappingExposure = 0.86;
    }
    syncMenuSliders();
  }

  function backToHomeScreen() {
    toggleQuickMenu(false);
    if (state.editLayoutMode) setEditLayoutMode(false);
    if (state.activeVehicle) toggleVehicle();
    audio.stopSiren();
    hideMissionBrief();
    ['modal-dept', 'modal-patient-exam', 'modal-pathology', 'modal-radiology', 'modal-icu', 'modal-map', 'modal-role', 'modal-settings', 'modal-victory', 'modal-gameover', 'modal-college-study', 'modal-history'].forEach((id) => {
      const m = document.getElementById(id);
      if (m) m.style.display = 'none';
    });
    document.getElementById('start-briefing-view').style.display = 'none';
    document.getElementById('start-levels-view').style.display = 'none';
    document.getElementById('home-landing-view').style.display = 'block';
    document.getElementById('home-start-screen').style.display = 'flex';
  }

  document.getElementById('btn-toggle-tools')?.addEventListener('click', () => toggleQuickMenu());

  // Slider Toggles inside List-View Menu
  document.getElementById('sw-day-night')?.addEventListener('change', (e) => {
    if (e.target.checked !== state.isNight) toggleNightShift();
  });
  document.getElementById('sw-view-mode')?.addEventListener('change', (e) => {
    state.cameraView = e.target.checked ? '1st' : '3rd';
    playerGroup.visible = !state.activeVehicle && state.cameraView !== '1st';
    updateEquippedMesh();
    const btn = document.getElementById('btn-cycle-view');
    if (btn) btn.innerText = state.cameraView === '1st' ? '1st Person' : '3rd Person';
    syncMenuSliders();
    showNotification(state.cameraView === '1st' ? 'Camera View: 1st Person' : 'Camera View: 3rd Person');
  });
  document.getElementById('sw-auto-sprint')?.addEventListener('change', (e) => setSprintEnabled(e.target.checked));
  document.getElementById('sw-gps-bar')?.addEventListener('change', (e) => {
    state.showGpsBar = e.target.checked;
    applyInputModeUI();
  });
  document.getElementById('sw-input-mode')?.addEventListener('change', (e) => {
    state.inputMode = e.target.checked ? 'phone' : 'pc';
    if (state.inputMode === 'pc' && state.editLayoutMode) setEditLayoutMode(false);
    applyInputModeUI();
    showNotification(state.inputMode === 'phone' ? 'Phone Touch Mode Active' : 'PC Keyboard & Mouse Mode Active');
  });
  document.getElementById('sw-edit-layout')?.addEventListener('change', (e) => setEditLayoutMode(e.target.checked));
  document.getElementById('btn-reset-ctrl-pos')?.addEventListener('click', () => { resetControlLayout(); });
  document.getElementById('btn-edit-reset')?.addEventListener('click', resetControlLayout);
  document.getElementById('btn-edit-done')?.addEventListener('click', () => setEditLayoutMode(false));

  // Primary Actions inside List-View Menu & Top Dock
  document.getElementById('btn-menu-mission')?.addEventListener('click', () => { toggleQuickMenu(false); showMissionBrief(state.selectedLevel, 7000); });
  document.getElementById('btn-menu-role')?.addEventListener('click', () => { toggleQuickMenu(false); toggleModal('modal-role'); });
  document.getElementById('btn-cycle-view')?.addEventListener('click', cycleCameraView);
  document.getElementById('btn-cycle-equip')?.addEventListener('click', () => cycleEquipment());
  document.getElementById('btn-switch-char-hud')?.addEventListener('click', () => toggleModal('modal-role'));
  document.getElementById('btn-open-pathology')?.addEventListener('click', () => { toggleQuickMenu(false); lab.openMicroscopeLab('normal'); });
  document.getElementById('btn-open-radiology')?.addEventListener('click', () => { toggleQuickMenu(false); lab.drawXRayScan(state.selectedLevel === 6 ? 'knee' : 'chest'); if (state.selectedLevel === 6) state.levelFlags.kneeXrayViewed = true; toggleModal('modal-radiology'); });
  document.getElementById('rad-tab-knee')?.addEventListener('click', () => {
    state.levelFlags.kneeXrayViewed = true;
    const stEl = document.getElementById('rad-ortho-status');
    if (stEl) { stEl.innerText = 'Fracture scan reviewed - ready for cast clearance'; stEl.style.color = '#34d399'; }
  });
  document.getElementById('btn-rad-clear-ortho')?.addEventListener('click', () => {
    if (!state.levelFlags.kneeXrayViewed) {
      lab.drawXRayScan('knee');
      state.levelFlags.kneeXrayViewed = true;
      showNotification('Knee Fracture X-Ray loaded - review fracture line and click Approve again!');
      const stEl = document.getElementById('rad-ortho-status');
      if (stEl) { stEl.innerText = 'Knee Fracture X-Ray inspected - click Approve to clear'; stEl.style.color = '#34d399'; }
      return;
    }
    state.levelFlags.orthoCleared = true;
    audio.playCashChime();
    document.getElementById('modal-radiology').style.display = 'none';
    showNotification('Orthopedic Cast Clearance Approved!');
    checkCampaignWin();
  });
  document.getElementById('btn-icu-defib')?.addEventListener('click', () => {
    const msg = document.getElementById('icu-code-blue-msg')?.innerText || '';
    if (msg.includes('Normal Sinus')) {
      state.levelFlags.icuDefibDone = true;
      if (state.selectedLevel === 10) state.levelFlags.l10Icu = true;
      updateGPSForLevel();
      checkCampaignWin();
    }
  });
  document.getElementById('btn-open-icu-screen')?.addEventListener('click', () => { toggleQuickMenu(false); toggleModal('modal-icu'); });
  document.getElementById('btn-open-ncert')?.addEventListener('click', () => { toggleQuickMenu(false); openNcertLibraryModal(); });
  document.getElementById('btn-open-college')?.addEventListener('click', () => {
    toggleQuickMenu(false);
    if (state.selectedLevel === 5) openPracticalVivaModal();
    else openCollegeStudyModal();
  });
  document.getElementById('btn-college-hub-hud')?.addEventListener('click', () => openCollegeStudyModal());
  document.getElementById('btn-open-college-hero')?.addEventListener('click', () => startCollegeStudyMission());
  document.getElementById('btn-college-reshuffle')?.addEventListener('click', () => openCollegeStudyModal(activeCollegeSubjId));
  document.getElementById('btn-open-fmge')?.addEventListener('click', () => { toggleQuickMenu(false); openFmgeNmcBoardModal(); });
  document.getElementById('btn-open-map')?.addEventListener('click', () => { toggleQuickMenu(false); renderCityMapModal(); toggleModal('modal-map'); });
  document.getElementById('minimap-wrapper')?.addEventListener('click', () => { renderCityMapModal(); toggleModal('modal-map'); });
  document.getElementById('btn-open-settings')?.addEventListener('click', () => { toggleQuickMenu(false); toggleModal('modal-settings'); });
  document.getElementById('btn-home-menu')?.addEventListener('click', () => { toggleQuickMenu(false); openHomeLevelSelectScreen(); });
  document.getElementById('btn-back-to-home')?.addEventListener('click', backToHomeScreen);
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
    ['btn-close-history', 'modal-history'], ['btn-close-history-footer', 'modal-history'],
    ['btn-close-college', 'modal-college-study'], ['btn-close-college-footer', 'modal-college-study']
  ].forEach(([b, m]) => document.getElementById(b)?.addEventListener('click', () => { document.getElementById(m).style.display = 'none'; }));

  document.getElementById('btn-home-history')?.addEventListener('click', () => { renderGameHistoryModal(); toggleModal('modal-history'); });
  document.getElementById('btn-open-history-menu')?.addEventListener('click', () => { toggleQuickMenu(false); renderGameHistoryModal(); toggleModal('modal-history'); });
  document.getElementById('btn-clear-history')?.addEventListener('click', () => {
    state.gameHistory = []; saveGameHistory([]);
    state.completedLevels = []; state.completedMissionIds = [];
    state.maxUnlockedLevel = 1; state.maxUnlockedMission = 1;
    saveCareerProgress();
    renderGameHistoryModal(); renderStartLevelGrid();
    showNotification('Game History & Level Progress reset!');
  });
  document.getElementById('btn-victory-home')?.addEventListener('click', openHomeLevelSelectScreen);
  document.getElementById('btn-gameover-restart')?.addEventListener('click', () => startCampaignLevel(state.selectedLevel));
  document.getElementById('btn-gameover-home')?.addEventListener('click', openHomeLevelSelectScreen);

  document.querySelectorAll('[data-switch-role]').forEach((btn) => btn.addEventListener('click', () => switchCharacter(btn.dataset.switchRole)));
  document.getElementById('btn-victory-restart')?.addEventListener('click', () => {
    document.getElementById('modal-victory').style.display = 'none';
    const levels = data.LEVEL_DEFINITIONS || [];
    const nxt = state.selectedLevel >= 1 && state.selectedLevel < levels.length ? state.selectedLevel + 1 : 0;
    const nxtDef = levels.find((x) => x.id === nxt);
    if (nxtDef) {
      openHomeLevelSelectScreen();
      openLevelBriefing(nxtDef);
    } else {
      startCampaignLevel(0);
    }
  });
  document.getElementById('chk-touch-controls')?.addEventListener('change', (e) => {
    state.inputMode = e.target.checked ? 'phone' : 'pc';
    if (state.inputMode === 'pc' && state.editLayoutMode) setEditLayoutMode(false);
    applyInputModeUI();
  });
  document.getElementById('chk-shadows')?.addEventListener('change', (e) => { renderer.shadowMap.enabled = e.target.checked; });
  document.getElementById('chk-audio')?.addEventListener('change', (e) => {
    state.audioEnabled = e.target.checked; audio.enabled = e.target.checked;
    if (!e.target.checked) audio.stopSiren();
    updateHomeAudioIcon();
  });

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
      if (vehicleEntryGrace > 0) vehicleEntryGrace = Math.max(0, vehicleEntryGrace - dt);
      const v = state.activeVehicle;
      const throttle = (keys.w ? 1 : 0) - (keys.s ? 1 : 0) + (mobileInput.gas ? 1 : 0) - (mobileInput.brake ? 1 : 0) - (Math.abs(mobileInput.moveY) > 0.2 ? mobileInput.moveY : 0);
      const steer = (keys.a ? 1 : 0) - (keys.d ? 1 : 0) - mobileInput.moveX;
      const res = vehiclesSys.updateVehiclePhysics(v, {
        throttle: Math.max(-1, Math.min(1, throttle)),
        steer: Math.max(-1, Math.min(1, steer)),
        handbrake: keys.space
      }, dt, v.sirenOn);
      if (vehicleEntryGrace <= 0 && ((res.hitTraffic && res.impactSpeed > 4.0) || (res.hitWall && res.impactSpeed > 16.5))) {
        triggerGameOver(res.hitTraffic ? 'Dusri gaadi se takkar ho gayi! Collision reset karo.' : 'Tez speed me wall/building se takkar ho gayi!');
      }
      if (speedValEl) speedValEl.innerText = res.speedKmh + ' km/h';
      if (vehNameEl) vehNameEl.innerText = v.name + (v.sirenOn ? ' [SIREN]' : '');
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
          const fy = world.getWalkableSurfaceY ? world.getWalkableSurfaceY(playerGroup.position.x, playerGroup.position.z, playerGroup.position.y) : (state.currentFloor === 0 ? 0 : (state.currentFloor === 1 ? 7.5 : (state.currentFloor === 2 ? 14.8 : 22.05)));
          if (playerGroup.position.y <= fy) { playerGroup.position.y = fy; playerPhysics.velocityY = 0; playerPhysics.isGrounded = true; }
        } else if (world.getWalkableSurfaceY) {
          const targetY = world.getWalkableSurfaceY(playerGroup.position.x, playerGroup.position.z, playerGroup.position.y);
          if (Math.abs(targetY - playerGroup.position.y) > 0.01) {
            playerGroup.position.y = THREE.MathUtils.lerp(playerGroup.position.y, targetY, Math.min(1, dt * 18));
          }
          const newFlr = playerGroup.position.y >= 19.5 ? 3 : (playerGroup.position.y >= 12.2 ? 2 : (playerGroup.position.y >= 4.2 ? 1 : 0));
          if (newFlr !== state.currentFloor) {
            state.currentFloor = newFlr;
            const flrEl = document.getElementById('txt-current-floor');
            if (flrEl) flrEl.innerText = newFlr === 0 ? 'G' : (newFlr === 1 ? '1' : (newFlr === 2 ? '2 (OT)' : 'H'));
            if (state.selectedLevel === 9 && newFlr === 3 && !state.levelFlags.heliFloorDone) {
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
        if (!detected && (state.selectedLevel === 2 || state.selectedLevel === 10 || state.role === 'nurse')) {
          world.nurseObservations.forEach((o) => {
            if (o.floor === state.currentFloor && (state.selectedLevel !== 2 || !state.nurseCheckedIds.includes(o.id)) && Math.hypot(pPos.x - o.x, pPos.z - o.z) < 3.6) detected = { type: 'nurse-obs', data: o, msg: `Check Vitals: ${o.id} [E]` };
          });
          if (!detected) world.nurseSurfaces.forEach((s) => {
            if (s.floor === state.currentFloor && (state.selectedLevel !== 2 || !state.nurseCleanedIds.includes(s.id)) && Math.hypot(pPos.x - s.x, pPos.z - s.z) < 3.6) detected = { type: 'nurse-clean', data: s, msg: `Sterilize: ${s.id} [E]` };
          });
        }
        if (!detected) {
          const st = world.interactiveStations;
          if (state.currentFloor === 0 && st.anatomyHall && Math.hypot(pPos.x - st.anatomyHall.x, pPos.z - st.anatomyHall.z) < st.anatomyHall.radius) detected = { type: 'anatomy', msg: 'Anatomy Hall: 3D Skeleton Specimen [E]' };
          else if (state.currentFloor === 0 && st.pharmacyQueue && Math.hypot(pPos.x - st.pharmacyQueue.x, pPos.z - st.pharmacyQueue.z) < st.pharmacyQueue.radius) detected = { type: 'pharmacy', msg: 'Pharmacy & Medicine Queue [E]' };
          else if (state.currentFloor === 0 && Math.hypot(pPos.x - st.fmgeBoard.x, pPos.z - st.fmgeBoard.z) < st.fmgeBoard.radius) detected = { type: 'fmge', msg: 'NMC Rule Guidelines Board [E]' };
          else if (state.currentFloor === 0 && Math.hypot(pPos.x - st.microscopeBench.x, pPos.z - st.microscopeBench.z) < st.microscopeBench.radius) detected = { type: 'microscope', msg: 'Compound Microscope [E]' };
          else if (state.currentFloor === 0 && Math.hypot(pPos.x - st.ncertBookshelf.x, pPos.z - st.ncertBookshelf.z) < st.ncertBookshelf.radius) detected = { type: 'ncert', msg: 'College Textbooks & Library [E]' };
          else if (state.currentFloor === 0 && Math.hypot(pPos.x - st.neetTerminal.x, pPos.z - st.neetTerminal.z) < st.neetTerminal.radius) detected = { type: 'neet', msg: 'College Study Quiz Desk [E]' };
          else if (state.currentFloor === 0 && Math.hypot(pPos.x - st.icuMonitor.x, pPos.z - st.icuMonitor.z) < st.icuMonitor.radius) detected = { type: 'icu', msg: 'ICU ECG & Defibrillator [E]' };
          else if (state.currentFloor === 0 && Math.hypot(pPos.x - st.radiologyStation.x, pPos.z - st.radiologyStation.z) < st.radiologyStation.radius) detected = { type: 'radiology', msg: 'Radiology X-Ray [E]' };
          else if (Math.hypot(pPos.x - st.elevator.x, pPos.z - st.elevator.z) < st.elevator.radius) detected = { type: 'elevator', msg: 'Hospital Lift (G | 1 | 2 OT | H) [E]' };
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
    if (world.updateGpsRouteLine) {
      const curPos = state.activeVehicle ? state.activeVehicle.mesh.position : playerGroup.position;
      world.updateGpsRouteLine(curPos.x, curPos.z, state.gps.x, state.gps.z, !isMenuOverlayOpen && !state.controlsHidden && (state.selectedLevel !== 0 || !!state.customWaypoint));
    }
    if (frameCounter % 10 === 0) {
      const gpsDistEl = document.getElementById('bottom-gps-dist');
      if (gpsDistEl) {
        const curPos = state.activeVehicle ? state.activeVehicle.mesh.position : playerGroup.position;
        const distM = Math.round(Math.hypot(state.gps.x - curPos.x, state.gps.z - curPos.z));
        gpsDistEl.innerText = (state.selectedLevel === 0 && !state.customWaypoint) ? '' : `[${distM}m]`;
      }
    }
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

  syncHomeCareerBadge();
  renderStartLevelGrid();
  applyInputModeUI();
  updateMobileContextUI();
  updateHUD();
  animate();
})();
