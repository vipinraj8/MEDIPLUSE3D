/*
 * MedPulse 3D — Solid World Geometry, Grounded Patients/NPCs,
 * Full Object Colliders, Camera-Occlusion Meshes & Carryable 3D Equipment
 */
(function initMedicalCityWorld() {
  'use strict';

  function buildWorld(scene, texLib) {
    const worldGroup = new THREE.Group();
    worldGroup.name = 'MedPulseWorld';
    scene.add(worldGroup);

    const colliders = [];
    const solidMeshes = []; // Used by camera raycaster so camera NEVER clips through walls!

    function addBoxCollider(minX, maxX, minZ, maxZ, minY = -2, maxY = 25) {
      colliders.push({ minX, maxX, minZ, maxZ, minY, maxY });
    }

    function checkWallCollision(newX, newZ, currentY, radius = 0.58) {
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (currentY >= c.minY && currentY < c.maxY) {
          if (newX + radius > c.minX && newX - radius < c.maxX &&
              newZ + radius > c.minZ && newZ - radius < c.maxZ) {
            return true;
          }
        }
      }
      return false;
    }

    function pushOutOfColliders(px, pz, currentY, radius = 0.58) {
      let x = px, z = pz;
      for (let pass = 0; pass < 3; pass++) {
        let moved = false;
        for (let i = 0; i < colliders.length; i++) {
          const c = colliders[i];
          if (currentY < c.minY || currentY >= c.maxY) continue;
          if (x + radius > c.minX && x - radius < c.maxX && z + radius > c.minZ && z - radius < c.maxZ) {
            const penLeft = (x + radius) - c.minX;
            const penRight = c.maxX - (x - radius);
            const penTop = (z + radius) - c.minZ;
            const penBot = c.maxZ - (z - radius);
            const minPen = Math.min(penLeft, penRight, penTop, penBot);
            if (minPen === penLeft) x = c.minX - radius - 0.03;
            else if (minPen === penRight) x = c.maxX + radius + 0.03;
            else if (minPen === penTop) z = c.minZ - radius - 0.03;
            else z = c.maxZ + radius + 0.03;
            moved = true;
          }
        }
        if (!moved) break;
      }
      return { x, z };
    }

    const mats = {
      grass: new THREE.MeshLambertMaterial({ map: texLib.grass }),
      road: new THREE.MeshStandardMaterial({ map: texLib.asphalt, bumpMap: texLib.asphaltBump, bumpScale: 0.045, roughness: 0.92 }),
      curb: new THREE.MeshStandardMaterial({ map: texLib.concrete, roughness: 0.88, transparent: false, depthWrite: true }),
      sandstone: new THREE.MeshStandardMaterial({ map: texLib.sandstone, bumpMap: texLib.sandstoneBump, bumpScale: 0.04, roughness: 0.78, transparent: false, depthWrite: true }),
      brick: new THREE.MeshStandardMaterial({ map: texLib.brick, bumpMap: texLib.brickBump, bumpScale: 0.05, roughness: 0.85, transparent: false, depthWrite: true }),
      roof: new THREE.MeshStandardMaterial({ map: texLib.roof, roughness: 0.82, transparent: false, depthWrite: true }),
      helipad: new THREE.MeshStandardMaterial({ map: texLib.helipad, roughness: 0.7 }),
      monitorScreen: new THREE.MeshBasicMaterial({ map: texLib.monitorScreen }),
      hospitalWall: new THREE.MeshStandardMaterial({ map: texLib.hospitalWall, roughness: 0.82, transparent: false, depthWrite: true }),
      hospitalFloor: new THREE.MeshStandardMaterial({ map: texLib.hospitalFloor, roughness: 0.55, transparent: false, depthWrite: true }),
      contactShadow: new THREE.MeshBasicMaterial({ map: texLib.contactShadow, transparent: true, depthWrite: false, opacity: 0.65 }),
      white: new THREE.MeshStandardMaterial({ color: 0xdce4ed, roughness: 0.74, transparent: false, depthWrite: true }),
      cream: new THREE.MeshStandardMaterial({ color: 0xf1e6d4, roughness: 0.85, transparent: false, depthWrite: true }),
      pink: new THREE.MeshStandardMaterial({ color: 0xe7b5a4, roughness: 0.85 }),
      mint: new THREE.MeshStandardMaterial({ color: 0xb8d3c1, roughness: 0.85 }),
      slateBldg: new THREE.MeshLambertMaterial({ color: 0x334155 }),
      terracotta: new THREE.MeshLambertMaterial({ color: 0xb45309 }),
      darkMetal: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.55 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.75 }),
      glass: new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.58 }),
      teal: new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.48 }),
      metroBlue: new THREE.MeshStandardMaterial({ color: 0x164e83, roughness: 0.45 }),
      metroSilver: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.5 }),
      red: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }),
      yellow: new THREE.MeshLambertMaterial({ color: 0xeab308 }),
      wood: new THREE.MeshLambertMaterial({ color: 0x78350f }),
      bedSheet: new THREE.MeshLambertMaterial({ color: 0xe0f2fe }),
      water: new THREE.MeshLambertMaterial({ color: 0x0284c7, transparent: true, opacity: 0.85 }),
      trunk: new THREE.MeshLambertMaterial({ color: 0x5c361e }),
      leaf: new THREE.MeshLambertMaterial({ color: 0x15803d }),
      glowWhite: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
      glowWarm: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
      amberGlow: new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x92400e, emissiveIntensity: 0.5 }),
      redGlow: new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0x9f1239, emissiveIntensity: 0.5 }),
      greenGlow: new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x065f46, emissiveIntensity: 0.6 }),
      cyanGlow: new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.65 })
    };

    // Shared BufferGeometry (draw-call-optimization & memory-reuse per three-agent-skills)
    const sharedBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    sharedBoxGeo.userData = { isSharedResource: true };

    function addBox(parent, w, h, d, mat, x, y, z, shadow = true, occludesCam = false) {
      const m = new THREE.Mesh(sharedBoxGeo, mat);
      m.scale.set(w, h, d);
      m.position.set(x, y, z);
      m.castShadow = shadow;
      m.receiveShadow = true;
      parent.add(m);
      if (occludesCam) solidMeshes.push(m);
      return m;
    }

    // Budget Contact Shadow Positions collected cleanly and rendered in 1 InstancedMesh draw call
    const contactShadowItems = [];
    function queueContactShadow(x, y, z, sx, sz) {
      contactShadowItems.push({ x, y, z, sx, sz });
    }

    // --- 1. REALISTIC SKY DOME & INSTANCED CLOUDS ---
    const skyMat = new THREE.MeshBasicMaterial({ map: texLib.skyNight, side: THREE.BackSide, depthWrite: false });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(340, 24, 16), skyMat);
    scene.add(skyDome);

    const cloudGroup = new THREE.Group();
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.25 });
    const cloudGeo = new THREE.SphereGeometry(9, 8, 6);
    const cloudInst = new THREE.InstancedMesh(cloudGeo, cloudMat, 14);
    const _cloudDummy = new THREE.Object3D();
    for (let i = 0; i < 14; i++) {
      _cloudDummy.scale.set(2.8, 0.55, 1.4);
      _cloudDummy.position.set(-160 + (i * 47) % 320, 74 + (i % 4) * 10, -140 + (i * 61) % 280);
      _cloudDummy.updateMatrix();
      cloudInst.setMatrixAt(i, _cloudDummy.matrix);
    }
    cloudInst.instanceMatrix.needsUpdate = true;
    cloudGroup.add(cloudInst);
    scene.add(cloudGroup);

    // --- 2. REALISTIC HUMAN BUILDER (Shared Geometries & Clean Face/Body) ---
    const markShared = (res) => { res.userData = { isSharedResource: true }; return res; };
    const humanGeos = {
      leg: markShared(new THREE.CylinderGeometry(0.105, 0.082, 0.78, 8)),
      shoe: markShared(new THREE.BoxGeometry(0.16, 0.1, 0.27)),
      pelvis: markShared(new THREE.BoxGeometry(0.46, 0.16, 0.28)),
      torso: markShared(new THREE.BoxGeometry(0.54, 0.62, 0.3)),
      arm: markShared(new THREE.CylinderGeometry(0.072, 0.058, 0.56, 8)),
      hand: markShared(new THREE.SphereGeometry(0.062, 8, 8)),
      neck: markShared(new THREE.CylinderGeometry(0.078, 0.088, 0.14, 8)),
      cranium: markShared(new THREE.SphereGeometry(0.175, 16, 14)),
      ear: markShared(new THREE.SphereGeometry(0.036, 6, 6)),
      eye: markShared(new THREE.SphereGeometry(0.025, 8, 8)),
      iris: markShared(new THREE.SphereGeometry(0.013, 6, 6)),
      brow: markShared(new THREE.BoxGeometry(0.052, 0.013, 0.014)),
      nose: markShared(new THREE.BoxGeometry(0.03, 0.052, 0.04)),
      mouth: markShared(new THREE.BoxGeometry(0.068, 0.017, 0.02)),
      hairCrown: markShared(new THREE.SphereGeometry(0.178, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.42)),
      hairBack: markShared(new THREE.BoxGeometry(0.31, 0.22, 0.16)),
      hairLong: markShared(new THREE.BoxGeometry(0.32, 0.26, 0.12)),
      steth: markShared(new THREE.TorusGeometry(0.14, 0.014, 6, 16, Math.PI * 1.35)),
      cap: markShared(new THREE.BoxGeometry(0.22, 0.07, 0.16)),
      pack: markShared(new THREE.BoxGeometry(0.36, 0.46, 0.18))
    };
    const sharedHumanMats = {
      shoe: markShared(new THREE.MeshLambertMaterial({ color: 0x0f172a })),
      sclera: markShared(new THREE.MeshBasicMaterial({ color: 0xffffff })),
      iris: markShared(new THREE.MeshBasicMaterial({ color: 0x0f172a })),
      mouth: markShared(new THREE.MeshBasicMaterial({ color: 0x7f1d1d })),
      steth: markShared(new THREE.MeshLambertMaterial({ color: 0x1e3a8a }))
    };

    function buildDetailedHuman(opts = {}) {
      const g = new THREE.Group();
      const skinMat = new THREE.MeshLambertMaterial({ color: opts.skin || 0xe5b887 });
      const hairMat = new THREE.MeshLambertMaterial({ color: opts.hair || 0x111827 });
      const pantsMat = new THREE.MeshLambertMaterial({ color: opts.pants || 0x1e293b });
      const shoeMat = sharedHumanMats.shoe;
      const torsoMat = opts.outfitTex
        ? new THREE.MeshStandardMaterial({ map: opts.outfitTex, roughness: 0.78 })
        : new THREE.MeshLambertMaterial({ color: opts.outfitColor || 0xf8fafc });

      const legL = new THREE.Group(); legL.position.set(-0.14, 0.84, 0);
      const lml = new THREE.Mesh(humanGeos.leg, pantsMat); lml.position.y = -0.39; legL.add(lml);
      const sl = new THREE.Mesh(humanGeos.shoe, shoeMat); sl.position.set(0, -0.79, 0.05); legL.add(sl);
      g.add(legL);

      const legR = new THREE.Group(); legR.position.set(0.14, 0.84, 0);
      const lmr = new THREE.Mesh(humanGeos.leg, pantsMat); lmr.position.y = -0.39; legR.add(lmr);
      const sr = new THREE.Mesh(humanGeos.shoe, shoeMat); sr.position.set(0, -0.79, 0.05); legR.add(sr);
      g.add(legR);

      if (opts.lyingOnBed || opts.lyingFlatOnBed) {
        legL.rotation.x = -Math.PI / 2;
        legR.rotation.x = -Math.PI / 2;
      }

      const upperBody = new THREE.Group();
      upperBody.position.set(0, 0.88, 0);
      g.add(upperBody);

      const pelvis = new THREE.Mesh(humanGeos.pelvis, pantsMat);
      pelvis.position.y = 0;
      upperBody.add(pelvis);

      const torso = new THREE.Mesh(humanGeos.torso, torsoMat);
      torso.position.y = 0.36;
      torso.castShadow = true;
      upperBody.add(torso);

      const armMat = opts.armColor ? new THREE.MeshLambertMaterial({ color: opts.armColor }) : torsoMat;

      const armL = new THREE.Group(); armL.position.set(-0.34, 0.62, 0);
      const aml = new THREE.Mesh(humanGeos.arm, armMat); aml.position.y = -0.27; armL.add(aml);
      const hl = new THREE.Mesh(humanGeos.hand, skinMat); hl.position.y = -0.57; armL.add(hl);
      upperBody.add(armL);

      const armR = new THREE.Group(); armR.position.set(0.34, 0.62, 0);
      const amr = new THREE.Mesh(humanGeos.arm, armMat); amr.position.y = -0.27; armR.add(amr);
      const hr = new THREE.Mesh(humanGeos.hand, skinMat); hr.position.y = -0.57; armR.add(hr);
      const handAnchor = new THREE.Group();
      handAnchor.position.set(0, -0.58, 0.06);
      armR.add(handAnchor);
      upperBody.add(armR);

      const neck = new THREE.Mesh(humanGeos.neck, skinMat);
      neck.position.y = 0.72;
      upperBody.add(neck);

      const headGroup = new THREE.Group();
      headGroup.position.set(0, 0.90, 0);
      const cranium = new THREE.Mesh(humanGeos.cranium, skinMat);
      cranium.scale.set(0.92, 1.06, 0.95);
      headGroup.add(cranium);

      const earL = new THREE.Mesh(humanGeos.ear, skinMat); earL.position.set(-0.16, 0, 0); headGroup.add(earL);
      const earR = new THREE.Mesh(humanGeos.ear, skinMat); earR.position.set(0.16, 0, 0); headGroup.add(earR);

      [-0.058, 0.058].forEach((ex) => {
        const eye = new THREE.Mesh(humanGeos.eye, sharedHumanMats.sclera);
        eye.position.set(ex, 0.028, 0.155);
        eye.scale.set(1.1, 0.85, 0.55);
        headGroup.add(eye);
        const iris = new THREE.Mesh(humanGeos.iris, sharedHumanMats.iris);
        iris.position.set(ex, 0.028, 0.168);
        headGroup.add(iris);
        const brow = new THREE.Mesh(humanGeos.brow, hairMat);
        brow.position.set(ex, 0.07, 0.156);
        headGroup.add(brow);
      });

      const nose = new THREE.Mesh(humanGeos.nose, skinMat);
      nose.position.set(0, -0.01, 0.168);
      headGroup.add(nose);

      const mouth = new THREE.Mesh(humanGeos.mouth, sharedHumanMats.mouth);
      mouth.position.set(0, -0.078, 0.16);
      headGroup.add(mouth);

      const hairCrown = new THREE.Mesh(humanGeos.hairCrown, hairMat);
      hairCrown.scale.set(0.95, 0.92, 0.98);
      hairCrown.position.set(0, 0.075, -0.02);
      headGroup.add(hairCrown);

      const hairBack = new THREE.Mesh(humanGeos.hairBack, hairMat);
      hairBack.position.set(0, 0.03, -0.1);
      headGroup.add(hairBack);

      if (opts.isFemale) {
        const hairLong = new THREE.Mesh(humanGeos.hairLong, hairMat);
        hairLong.position.set(0, -0.12, -0.12);
        headGroup.add(hairLong);
      }

      if (opts.hasSteth) {
        const steth = new THREE.Mesh(humanGeos.steth, sharedHumanMats.steth);
        steth.position.set(0, 0.66, 0.01);
        steth.rotation.x = Math.PI / 2;
        steth.rotation.z = -Math.PI * 0.175;
        upperBody.add(steth);
      }
      if (opts.hasCap) {
        const cap = new THREE.Mesh(humanGeos.cap, mats.white);
        cap.position.set(0, 0.21, -0.02);
        headGroup.add(cap);
      }
      if (opts.hasPack) {
        const pack = new THREE.Mesh(humanGeos.pack, mats.red);
        pack.position.set(0, 0.36, -0.24);
        upperBody.add(pack);
      }

      upperBody.add(headGroup);
      if (opts.lyingFlatOnBed) {
        // Recline upper body onto bed pillow so ALL patients lie naturally
        upperBody.rotation.x = -Math.PI / 2.25;
        armL.rotation.z = -0.14;
        armR.rotation.z = 0.14;
        headGroup.rotation.x = 0.22;
      }
      g.userData = { legL, legR, armL, armR, handAnchor, torso, upperBody, headGroup, mouth };
      return g;
    }

    // --- 3. CARRYABLE 3D MEDICAL EQUIPMENT BUILDER ---
    function buildHandEquipment(type) {
      const grp = new THREE.Group();
      if (type === 'none') return grp;
      if (type === 'stethoscope') {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.025, 12), mats.metal);
        disc.rotation.x = Math.PI / 2;
        grp.add(disc);
        const tube = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 12, Math.PI), mats.metroBlue);
        tube.position.set(0, 0.08, 0);
        grp.add(tube);
      } else if (type === 'torch') {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.22, 8), mats.metal);
        body.rotation.x = Math.PI / 2;
        body.position.z = 0.08;
        grp.add(body);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), mats.glowWarm);
        bulb.position.z = 0.2;
        grp.add(bulb);
      } else if (type === 'medkit') {
        addBox(grp, 0.24, 0.18, 0.1, mats.red, 0, -0.04, 0.08, false);
        addBox(grp, 0.1, 0.03, 0.11, mats.white, 0, -0.04, 0.08, false);
        addBox(grp, 0.03, 0.1, 0.11, mats.white, 0, -0.04, 0.08, false);
      } else if (type === 'vial') {
        addBox(grp, 0.18, 0.06, 0.12, mats.white, 0, 0, 0.08, false);
        [-0.04, 0, 0.04].forEach((vx) => {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 8), mats.cyanGlow);
          tube.position.set(vx, 0.06, 0.08);
          grp.add(tube);
        });
      }
      return grp;
    }

    // --- 4. GROUND & ROADS (Clean Z-Separated Layers so Mobile GPUs Have Zero Tile Flicker!) ---
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), mats.grass);
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.06; ground.receiveShadow = true; worldGroup.add(ground);

    const mainAvenue = new THREE.Mesh(new THREE.PlaneGeometry(16, 110), mats.road);
    mainAvenue.rotation.x = -Math.PI / 2; mainAvenue.position.set(0, 0.02, 72); mainAvenue.receiveShadow = true; worldGroup.add(mainAvenue);

    const crossAvenue = new THREE.Mesh(new THREE.PlaneGeometry(260, 14), mats.road);
    crossAvenue.rotation.x = -Math.PI / 2; crossAvenue.position.set(0, 0.025, 30); crossAvenue.receiveShadow = true; worldGroup.add(crossAvenue);

    const northAve = new THREE.Mesh(new THREE.PlaneGeometry(250, 12), mats.road);
    northAve.rotation.x = -Math.PI / 2; northAve.position.set(0, 0.025, 106); northAve.receiveShadow = true; worldGroup.add(northAve);

    const eastBlvd = new THREE.Mesh(new THREE.PlaneGeometry(12, 240), mats.road);
    eastBlvd.rotation.x = -Math.PI / 2; eastBlvd.position.set(118, 0.022, 10); worldGroup.add(eastBlvd);

    const westBlvd = new THREE.Mesh(new THREE.PlaneGeometry(12, 240), mats.road);
    westBlvd.rotation.x = -Math.PI / 2; westBlvd.position.set(-118, 0.022, 10); worldGroup.add(westBlvd);

    // Instanced Road Dashes & Zebra Crosswalks (replaces ~70 individual meshes with 1 draw call!)
    const roadMarks = [];
    for (let z = 36; z <= 122; z += 11) {
      roadMarks.push({ x: 0, y: 0.065, z, sx: 0.24, sz: 4.8 });
    }
    for (let x = -112; x <= 112; x += 12) {
      roadMarks.push({ x, y: 0.065, z: 30, sx: 5.0, sz: 0.24 });
      roadMarks.push({ x, y: 0.065, z: 106, sx: 5.0, sz: 0.24 });
    }
    function queueCrosswalk(cx, cz, horizontal = false) {
      for (let i = -3; i <= 3; i++) {
        roadMarks.push({
          x: cx + (horizontal ? 0 : i * 2.0),
          y: 0.072,
          z: cz + (horizontal ? i * 2.0 : 0),
          sx: horizontal ? 3.2 : 1.1,
          sz: horizontal ? 1.1 : 3.2
        });
      }
    }
    queueCrosswalk(0, 39, false);
    queueCrosswalk(0, 96, false);
    queueCrosswalk(-32, 30, true);
    queueCrosswalk(32, 30, true);

    const roadMarksInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mats.glowWhite, roadMarks.length);
    roadMarksInst.frustumCulled = false;
    const _rmDummy = new THREE.Object3D();
    roadMarks.forEach((rm, idx) => {
      _rmDummy.position.set(rm.x, rm.y, rm.z);
      _rmDummy.rotation.set(-Math.PI / 2, 0, 0);
      _rmDummy.scale.set(rm.sx, rm.sz, 1);
      _rmDummy.updateMatrix();
      roadMarksInst.setMatrixAt(idx, _rmDummy.matrix);
    });
    roadMarksInst.instanceMatrix.needsUpdate = true;
    worldGroup.add(roadMarksInst);

    function createSpeedBreaker(x, z, w, d) {
      addBox(worldGroup, w, 0.18, d, mats.yellow, x, 0.09, z, false, false);
    }
    createSpeedBreaker(0, 85, 16, 1.1);
    createSpeedBreaker(0, 45, 16, 1.1);
    createSpeedBreaker(50, 30, 1.1, 14);
    createSpeedBreaker(-50, 30, 1.1, 14);

    // --- 5. MAIN GATE & FOUNTAIN ---
    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 0, 115);
    addBox(gateGroup, 2.5, 9, 2.5, mats.brick, -8, 4.5, 0, true, true);
    addBox(gateGroup, 2.5, 9, 2.5, mats.brick, 8, 4.5, 0, true, true);
    addBox(gateGroup, 20, 2, 3, mats.sandstone, 0, 9, 0, true, true);
    const boomPivot = new THREE.Group(); boomPivot.position.set(-7, 1.25, 0);
    addBox(boomPivot, 14, 0.25, 0.25, mats.red, 7, 0, 0, false);
    gateGroup.add(boomPivot);
    const gateSign = window.MedicalCityTextures.makeSignboardMesh('APEX GENERAL HOSPITAL', 'VITALIS CITY • 24x7 EMERGENCY 108', '#0369a1', '#ffffff', 19.5, 2.0);
    gateSign.position.set(0, 9.1, 1.6); gateGroup.add(gateSign);
    worldGroup.add(gateGroup);
    addBoxCollider(-105, -9.2, 113.5, 116.5);
    addBoxCollider(9.2, 105, 113.5, 116.5);

    const fountain = new THREE.Group();
    fountain.position.set(0, 0, 60);
    const plazaDeck = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 13.5, 0.09, 28), mats.curb);
    plazaDeck.position.y = 0.045; plazaDeck.receiveShadow = true; fountain.add(plazaDeck);
    const poolRing = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.5, 0.9, 20), mats.curb);
    poolRing.position.y = 0.45; fountain.add(poolRing); solidMeshes.push(poolRing);
    const waterMesh = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, 0.65, 20), mats.water);
    waterMesh.position.y = 0.68; fountain.add(waterMesh);
    const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 3.8, 12), mats.metal);
    emblem.position.y = 2.4; fountain.add(emblem);
    worldGroup.add(fountain);
    addBoxCollider(-7.4, 7.4, 52.6, 67.4);

    // --- 6. APEX GENERAL HOSPITAL (Rooms, Open Stairwell, Walkable Stairs & Occluders) ---
    const hospital = new THREE.Group();
    hospital.position.set(0, 0, -5);
    addBox(hospital, 90, 0.3, 50, mats.hospitalFloor, 0, 0.15, 0, false, true);

    // Upper Floor Slabs (y=7.5 Wards, y=14.5 Surgery OT, y=22.0 Roof/Helipad) split cleanly around 3-Flight Stairwell (local x: 7.5..20.4, z: -16..2)
    function addSlabWithStairwell(yVal, mat) {
      addBox(hospital, 52.5, 0.5, 50, mat, -18.75, yVal, 0, false, true);    // West x:-45..7.5
      addBox(hospital, 24.6, 0.5, 50, mat, 32.7, yVal, 0, false, true);      // East x:20.4..45
      addBox(hospital, 12.9, 0.5, 23.0, mat, 13.95, yVal, 13.5, false, true); // South x:7.5..20.4, z:2..25
      addBox(hospital, 12.9, 0.5, 9.0, mat, 13.95, yVal, -20.5, false, true); // North Landing x:7.5..20.4, z:-25..-16
    }
    addSlabWithStairwell(7.5, mats.hospitalFloor);
    addSlabWithStairwell(14.5, mats.hospitalFloor);
    addSlabWithStairwell(22.0, mats.curb);

    // 3-Flight Stairwell Side Walls (Solid & Opaque), Safety Railings & Guard Colliders
    [7.48, 11.75, 16.02, 20.30].forEach((sx) => {
      addBox(hospital, 0.30, 7.2, 17.5, mats.hospitalWall, sx, 3.6, -7.0, false, true);
      addBox(hospital, 0.30, 7.0, 17.5, mats.hospitalWall, sx, 11.0, -7.0, false, true);
      addBox(hospital, 0.30, 7.2, 17.5, mats.hospitalWall, sx, 18.4, -7.0, false, true);
      addBoxCollider(sx - 0.22, sx + 0.22, -20.5, -3.5, 0, 23.2);
    });
    [7.55, 11.75, 15.95, 20.22].forEach((rx) => {
      addBox(hospital, 0.16, 1.1, 18.0, mats.metal, rx, 8.3, -7.0, false, true);
      addBox(hospital, 0.16, 1.1, 18.0, mats.metal, rx, 15.3, -7.0, false, true);
      addBox(hospital, 0.16, 1.1, 18.0, mats.metal, rx, 22.8, -7.0, false, true);
    });

    // Walkable 3-Flight Hospital Stairs (Sidiyan): Flight 1 (G->1st), Flight 2 (1st->2nd Surgery), Flight 3 (2nd->Helipad)
    const stairStepData = [];
    for (let s = 0; s < 22; s++) {
      const t = (s + 0.5) / 22;
      const wz = -3.0 - t * 17.5; // local z = wz + 5
      stairStepData.push({ lx: 9.6, ly: t * 7.5 - 0.14, lz: wz + 5, w: 3.5 });        // Flight 1: G -> 1st
      stairStepData.push({ lx: 13.9, ly: 7.5 + t * 7.3 - 0.14, lz: wz + 5, w: 3.5 }); // Flight 2: 1st -> 2nd Surgery
      stairStepData.push({ lx: 18.2, ly: 14.8 + t * 7.25 - 0.14, lz: wz + 5, w: 3.5 }); // Flight 3: 2nd -> Roof H
    }
    const stairInst = new THREE.InstancedMesh(sharedBoxGeo, mats.concrete || mats.curb, stairStepData.length);
    stairInst.frustumCulled = false;
    const _stDummy = new THREE.Object3D();
    stairStepData.forEach((st, idx) => {
      _stDummy.position.set(st.lx, st.ly, st.lz);
      _stDummy.rotation.set(0, 0, 0);
      _stDummy.scale.set(st.w, 0.32, 0.95);
      _stDummy.updateMatrix();
      stairInst.setMatrixAt(idx, _stDummy.matrix);
    });
    stairInst.instanceMatrix.needsUpdate = true;
    hospital.add(stairInst);

    const stairSign = window.MedicalCityTextures.makeSignboardMesh('STAIRS (SIDIYAN)', 'G -> 1ST -> 2ND OT -> ROOF', '#0284c7', '#ffffff', 5.2, 0.95);
    stairSign.position.set(13.9, 4.0, 2.2);
    hospital.add(stairSign);
    const stairSignTop = window.MedicalCityTextures.makeSignboardMesh('STAIRS 1ST -> 2ND SURGERY', 'OT FLOOR & ROOF ACCESS', '#0369a1', '#ffffff', 5.0, 0.85);
    stairSignTop.position.set(13.9, 11.4, 2.2);
    hospital.add(stairSignTop);
    const stairSignSurg = window.MedicalCityTextures.makeSignboardMesh('STAIRS 2ND -> HELIPAD (H)', 'FLIGHT 3 TO ROOF', '#7c3aed', '#ffffff', 4.8, 0.85);
    stairSignSurg.position.set(18.2, 18.6, 2.2);
    hospital.add(stairSignSurg);

    function getWalkableSurfaceY(wx, wz, curY) {
      // Flight 1: World x [7.6..11.6], z [-20.8..-2.8] -> 0 to 7.5
      if (wx >= 7.6 && wx <= 11.6 && wz >= -20.8 && wz <= -2.8 && curY < 10.0) {
        const t = Math.max(0, Math.min(1, (-3.0 - wz) / 17.5));
        const candY = t * 7.5;
        if (Math.abs(candY - curY) < 2.6 || (curY >= 4.0 && curY <= 8.5)) return candY;
      }
      // Flight 2: World x [11.9..15.9], z [-20.8..-2.8] -> 7.5 to 14.8
      if (wx >= 11.9 && wx <= 15.9 && wz >= -20.8 && wz <= -2.8 && curY >= 4.2 && curY < 17.5) {
        const t = Math.max(0, Math.min(1, (-3.0 - wz) / 17.5));
        const candY = 7.5 + t * 7.3;
        if (Math.abs(candY - curY) < 2.6) return candY;
      }
      // Flight 3: World x [16.2..20.2], z [-20.8..-2.8] -> 14.8 to 22.05
      if (wx >= 16.2 && wx <= 20.2 && wz >= -20.8 && wz <= -2.8 && curY >= 11.5) {
        const t = Math.max(0, Math.min(1, (-3.0 - wz) / 17.5));
        const candY = 14.8 + t * 7.25;
        if (Math.abs(candY - curY) < 2.6) return candY;
      }
      if (curY >= 19.5 && wx >= -44.5 && wx <= 44.5 && wz >= -29.5 && wz <= 19.5) return 22.05;
      if (curY >= 12.0 && wx >= -44.5 && wx <= 44.5 && wz >= -29.5 && wz <= 19.5) return 14.8;
      if (curY >= 4.2 && wx >= -44.5 && wx <= 44.5 && wz >= -29.5 && wz <= 19.5) return 7.5;
      return 0;
    }

    // Outer & Core Walls (Solid & Opaque up to Roof y=22.0 so NO walls look transparent or cut-off!)
    addBox(hospital, 40, 7.5, 0.8, mats.sandstone, -25, 3.75, 25, true, true);
    addBoxCollider(-45, -5, 19.2, 20.8, 0, 7.5);
    addBox(hospital, 40, 7.5, 0.8, mats.sandstone, 25, 3.75, 25, true, true);
    addBoxCollider(5, 45, 19.2, 20.8, 0, 7.5);
    addBox(hospital, 90, 14.6, 0.8, mats.sandstone, 0, 14.8, 25, true, true);
    addBox(hospital, 14, 0.35, 6, mats.teal, 0, 6.4, 28);
    addBox(hospital, 0.4, 6.4, 0.4, mats.metal, -6.5, 3.2, 30.6);
    addBox(hospital, 0.4, 6.4, 0.4, mats.metal, 6.5, 3.2, 30.6);
    addBoxCollider(-6.9, -6.1, 25.2, 26.0, 0, 7.5);
    addBoxCollider(6.1, 6.9, 25.2, 26.0, 0, 7.5);

    const doorSlideL = addBox(hospital, 2.6, 6, 0.2, mats.glass, -2.5, 3, 25, false);
    const doorSlideR = addBox(hospital, 2.6, 6, 0.2, mats.glass, 2.5, 3, 25, false);

    addBox(hospital, 0.8, 22.0, 50, mats.brick, -45, 11.0, 0, true, true);
    addBoxCollider(-45.8, -44.2, -30, 20, 0, 22.0);
    addBox(hospital, 0.8, 22.0, 50, mats.brick, 45, 11.0, 0, true, true);
    addBoxCollider(44.2, 45.8, -30, 20, 0, 22.0);
    addBox(hospital, 90, 22.0, 0.8, mats.sandstone, 0, 11.0, -25, true, true);
    addBoxCollider(-45, 45, -30.8, -29.2, 0, 22.0);
    // Exterior Perimeter Upper Floor Colliders
    addBoxCollider(-45, 45, 19.2, 20.8, 7.5, 22.0);

    addBox(hospital, 35, 7.3, 0.5, mats.hospitalWall, -25.5, 3.75, 5, true, true);
    addBoxCollider(-43, -8, -0.5, 0.5, 0, 7.5);
    addBox(hospital, 26.5, 7.3, 0.5, mats.hospitalWall, 29.75, 3.75, 5, true, true);
    addBoxCollider(16.5, 43, -0.5, 0.5, 0, 7.5);

    // Interior OPD Room Partitions & Doorway Signboards (Ground Floor West)
    [-32.5, -23.8, -16.8].forEach((wx) => {
      addBox(hospital, 0.35, 7.0, 10.5, mats.hospitalWall, wx, 3.5, 19.2, false, true);
      addBoxCollider(wx - 0.3, wx + 0.3, 8.8, 19.6, 0, 7.3);
    });
    addBox(hospital, 26, 2.0, 0.35, mats.hospitalWall, -29.5, 5.8, 14.0, false, true); // Solid OPD transom (no transparent walls!)
    [
      { t: 'OPD ROOM 2', x: -37, c: '#1d4ed8' },
      { t: 'OPD ROOM 1', x: -28, c: '#0f766e' },
      { t: 'OPD ROOM 3', x: -20, c: '#0369a1' }
    ].forEach((rm) => {
      const s = window.MedicalCityTextures.makeSignboardMesh(rm.t, 'CONSULTATION CABIN', rm.c, '#ffffff', 3.4, 0.8);
      s.position.set(rm.x, 4.9, 14.2); hospital.add(s);
    });

    // Interior ER Trauma Partitions (Ground Floor East)
    [21.5, 30.8].forEach((wx) => {
      addBox(hospital, 0.35, 7.0, 11.5, mats.hospitalWall, wx, 3.5, 18.8, false, true);
      addBoxCollider(wx - 0.3, wx + 0.3, 8.0, 19.6, 0, 7.3);
    });
    const erRoomSign1 = window.MedicalCityTextures.makeSignboardMesh('ER TRAUMA BAY 1', '108 STRETCHER', '#b91c1c', '#ffffff', 3.6, 0.8);
    erRoomSign1.position.set(26, 4.9, 13.0); hospital.add(erRoomSign1);
    const erRoomSign2 = window.MedicalCityTextures.makeSignboardMesh('ER TRAUMA BAY 2', 'EMERGENCY', '#b91c1c', '#ffffff', 3.6, 0.8);
    erRoomSign2.position.set(35, 4.9, 13.0); hospital.add(erRoomSign2);

    // Interior ICU Room & Radiology Room Walls (Solid Opaque Hospital Walls)
    addBox(hospital, 0.35, 7.0, 17.5, mats.hospitalWall, -26.5, 3.5, -16.0, false, true);
    addBoxCollider(-26.8, -26.2, -29.5, -12.0, 0, 7.3);
    addBox(hospital, 0.35, 7.0, 17.5, mats.hospitalWall, -8.5, 3.5, -16.0, false, true);
    addBoxCollider(-8.8, -8.2, -29.5, -12.0, 0, 7.3);
    const icuRmSign = window.MedicalCityTextures.makeSignboardMesh('ICU INTENSIVE CARE', 'VENTILATOR & DEFIB', '#991b1b', '#ffffff', 4.4, 0.9);
    icuRmSign.position.set(-17.5, 4.9, -7.2); hospital.add(icuRmSign);

    addBox(hospital, 0.35, 7.0, 16.5, mats.hospitalWall, 33.0, 3.5, -16.5, false, true);
    addBoxCollider(32.7, 33.3, -29.5, -13.0, 0, 7.3);
    const radRmSign = window.MedicalCityTextures.makeSignboardMesh('RADIOLOGY ROOM', 'DIGITAL X-RAY / CT', '#0369a1', '#ffffff', 4.2, 0.9);
    radRmSign.position.set(39.0, 4.9, -8.2); hospital.add(radRmSign);

    // 1st Floor General Ward & Post-Op Rooms + Signboards
    addBox(hospital, 0.35, 6.5, 18.0, mats.hospitalWall, -23.5, 10.9, -15.5, false, true);
    addBoxCollider(-23.8, -23.2, -29.0, -11.0, 6.5, 14.5);
    addBox(hospital, 0.35, 6.5, 16.0, mats.hospitalWall, -36.5, 10.9, 17.0, false, true);
    addBoxCollider(-36.8, -36.2, 4.0, 19.5, 6.5, 14.5);
    addBox(hospital, 0.35, 6.5, 16.0, mats.hospitalWall, -26.5, 10.9, 17.0, false, true);
    addBoxCollider(-26.8, -26.2, 4.0, 19.5, 6.5, 14.5);
    addBox(hospital, 0.35, 6.5, 18.0, mats.hospitalWall, 23.0, 10.9, -15.5, false, true);
    addBoxCollider(22.7, 23.3, -29.0, -11.0, 6.5, 14.5);
    const wSign1 = window.MedicalCityTextures.makeSignboardMesh('1ST FLR WARD 1', 'MEERA IYER BED', '#0f766e', '#ffffff', 3.8, 0.85);
    wSign1.position.set(-28.0, 12.3, -6.5); hospital.add(wSign1);
    const wSign2 = window.MedicalCityTextures.makeSignboardMesh('1ST FLR WARD 2', 'INPATIENT CARE', '#0f766e', '#ffffff', 3.8, 0.85);
    wSign2.position.set(-19.0, 12.3, -6.5); hospital.add(wSign2);
    const wSign3 = window.MedicalCityTextures.makeSignboardMesh('1ST FLR WARD 3', 'CARDIAC / BP CARE', '#1d4ed8', '#ffffff', 3.8, 0.85);
    wSign3.position.set(-32.0, 12.3, 9.0); hospital.add(wSign3);
    const wSign4 = window.MedicalCityTextures.makeSignboardMesh('1ST FLR WARD 4 & 5', 'INPATIENT SURGICAL CARE', '#7c3aed', '#ffffff', 4.0, 0.85);
    wSign4.position.set(28.0, 12.3, -6.5); hospital.add(wSign4);

    // 2nd Floor Surgery & Operation Theatre Wing (y = 14.8 .. 22.0, Solid Enclosed Walls + Glowing OT Lamp)
    addBox(hospital, 0.4, 7.0, 18.0, mats.hospitalWall, -34.0, 18.3, -15.5, false, true);
    addBoxCollider(-34.3, -33.7, -29.0, -11.0, 14.0, 22.0);
    addBox(hospital, 0.4, 7.0, 18.0, mats.hospitalWall, -14.0, 18.3, -15.5, false, true);
    addBoxCollider(-14.3, -13.7, -29.0, -11.0, 14.0, 22.0);
    addBox(hospital, 7.2, 7.0, 0.4, mats.hospitalWall, -30.4, 18.3, -6.8, false, true);
    addBoxCollider(-34.0, -26.8, -12.1, -11.5, 14.0, 22.0);
    addBox(hospital, 7.2, 7.0, 0.4, mats.hospitalWall, -17.6, 18.3, -6.8, false, true);
    addBoxCollider(-21.2, -14.0, -12.1, -11.5, 14.0, 22.0);
    addBox(hospital, 0.4, 7.0, 18.0, mats.hospitalWall, 23.0, 18.3, -15.5, false, true);
    addBoxCollider(22.7, 23.3, -29.0, -11.0, 14.0, 22.0);
    addBox(hospital, 0.4, 7.0, 16.0, mats.hospitalWall, -26.5, 18.3, 17.0, false, true);
    addBoxCollider(-26.8, -26.2, 4.0, 19.5, 14.0, 22.0);

    // Overhead Shadowless Surgical Lamp & Instrument Tray inside 2nd Floor OT-1 (-24, y=14.8, z=-10 local = -15 world)
    const otMount = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 10), mats.metal);
    otMount.position.set(-24, 20.6, -10.0); hospital.add(otMount);
    const otLampDome = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 0.28, 18), mats.teal);
    otLampDome.position.set(-24, 19.5, -10.0); hospital.add(otLampDome);
    const otLampFace = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.08, 18), mats.glowWhite);
    otLampFace.position.set(-24, 19.34, -10.0); hospital.add(otLampFace);
    addBox(hospital, 2.0, 0.14, 1.1, mats.metal, -27.2, 15.8, -10.0, false); // Surgical Mayo Instrument Table
    addBox(hospital, 0.14, 1.0, 0.14, mats.metal, -27.2, 15.3, -10.0, false);

    const otRmSign = window.MedicalCityTextures.makeSignboardMesh('OPERATION THEATRE (OT-1)', 'SURGERY & ANESTHESIA', '#0f766e', '#fef08a', 5.2, 1.0);
    otRmSign.position.set(-24.0, 19.6, -6.5); hospital.add(otRmSign);
    const postOpSign = window.MedicalCityTextures.makeSignboardMesh('2ND FLR POST-OP BAY', 'ORTHO & SURGICAL RECOVERY', '#1d4ed8', '#ffffff', 4.4, 0.9);
    postOpSign.position.set(28.0, 19.6, -6.5); hospital.add(postOpSign);
    const preOpSign = window.MedicalCityTextures.makeSignboardMesh('2ND FLR PRE-OP HOLDING', 'PRE-ANESTHESIA CHECK', '#0369a1', '#ffffff', 4.4, 0.9);
    preOpSign.position.set(-32.0, 19.6, 9.0); hospital.add(preOpSign);

    addBox(hospital, 10, 1.2, 2.4, mats.brick, 0, 0.6, 14, true, true);
    addBox(hospital, 10.2, 0.12, 2.5, mats.white, 0, 1.26, 14, false);
    addBoxCollider(-5.3, 5.3, 7.6, 10.4, 0, 4);

    // NMC Rule & NExT Guidelines Notice Board + Collider
    const fmgeBoard = new THREE.Group();
    fmgeBoard.position.set(8.5, 0.3, 19);
    addBox(fmgeBoard, 0.18, 2.2, 0.18, mats.darkMetal, -1.6, 1.1, 0, false);
    addBox(fmgeBoard, 0.18, 2.2, 0.18, mats.darkMetal, 1.6, 1.1, 0, false);
    addBox(fmgeBoard, 3.8, 2.0, 0.16, mats.darkMetal, 0, 2.1, 0, false, true);
    const fmgeSign = window.MedicalCityTextures.makeSignboardMesh('NMC RULE & NExT BOARD', 'PRESS [E] TO OPEN', '#1e3a8a', '#ffffff', 3.5, 1.75);
    fmgeSign.position.set(0, 2.1, 0.12); fmgeBoard.add(fmgeSign);
    const fmgeRing = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.05, 8, 24), mats.cyanGlow);
    fmgeRing.rotation.x = Math.PI / 2; fmgeRing.position.set(0, 0.08, 0.9); fmgeBoard.add(fmgeRing);
    hospital.add(fmgeBoard);
    addBoxCollider(6.6, 10.4, 13.7, 14.3, 0, 4);

    [[-24, 14], [0, 14], [24, 14], [-24, -12], [24, -12]].forEach(([lx, lz]) => {
      addBox(hospital, 4.5, 0.08, 1.2, mats.glowWhite, lx, 7.15, lz, false);
    });
    // Visible Hospital Lift / Elevator Shaft + Stainless Steel Doors + G | 1 | 2 OT | H Indicators on All 4 Stops
    addBox(hospital, 8, 25.5, 7, mats.brick, 0, 12.75, -12, true, true);
    [0.25, 7.75, 15.05, 22.15].forEach((ly, fIdx) => {
      addBox(hospital, 3.8, 3.3, 0.25, mats.darkMetal, 0, ly + 1.65, -8.48, false); // Door outer frame
      addBox(hospital, 1.65, 3.05, 0.18, mats.metal, -0.88, ly + 1.55, -8.38, false); // Left brushed steel lift door
      addBox(hospital, 1.65, 3.05, 0.18, mats.metal, 0.88, ly + 1.55, -8.38, false);  // Right brushed steel lift door
      addBox(hospital, 0.08, 3.05, 0.22, mats.darkMetal, 0, ly + 1.55, -8.36, false); // Center door seam
      addBox(hospital, 0.24, 0.55, 0.12, mats.cyanGlow, 2.35, ly + 1.45, -8.4, false); // Lift call button panel
      const liftBadge = window.MedicalCityTextures.makeSignboardMesh('LIFT (G | 1 | 2 OT | H)', fIdx === 3 ? 'PRESS [E] DOWN' : 'PRESS [E] USE LIFT', '#0f766e', '#fde047', 4.4, 0.78);
      liftBadge.position.set(0, ly + 3.65, -8.35);
      hospital.add(liftBadge);
      const liftRing = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.055, 8, 24), mats.cyanGlow);
      liftRing.rotation.x = Math.PI / 2; liftRing.position.set(0, ly + 0.08, -7.1);
      hospital.add(liftRing);
    });
    addBoxCollider(-4.2, 4.2, -19.5, -14.5, 0, 26.0);

    const mainSign = window.MedicalCityTextures.makeSignboardMesh('APEX GENERAL HOSPITAL', 'OPD • EMERGENCY • SURGERY OT • WARDS', '#0f766e', '#ffffff', 28, 2.4);
    mainSign.position.set(0, 9.2, 25.55); hospital.add(mainSign);
    const erSign = window.MedicalCityTextures.makeSignboardMesh('EMERGENCY & TRAUMA', '108 BAY ->', '#b91c1c', '#ffffff', 13, 1.7);
    erSign.position.set(25, 6.2, 25.55); hospital.add(erSign);
    const opdSign = window.MedicalCityTextures.makeSignboardMesh('OUT-PATIENT DEPT', 'OPD ROOMS 1-3', '#1d4ed8', '#ffffff', 13, 1.7);
    opdSign.position.set(-25, 6.2, 25.55); hospital.add(opdSign);

    const helipadDeck = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), mats.helipad);
    helipadDeck.rotation.x = -Math.PI / 2; helipadDeck.position.set(22, 22.3, -4);
    hospital.add(helipadDeck);
    const heli = new THREE.Group(); heli.position.set(22, 22.35, -4);
    addBox(heli, 2.6, 2.0, 5.2, mats.white, 0, 1.4, 0, true, true);
    addBox(heli, 2.65, 0.45, 5.25, mats.red, 0, 1.2, 0, false);
    addBox(heli, 0.55, 0.6, 4.8, mats.white, 0, 1.6, -4.8);
    addBox(heli, 2.2, 0.9, 1.2, mats.glass, 0, 1.6, 2.5, false);
    const heliRotor = new THREE.Group(); heliRotor.position.set(0, 2.75, 0);
    addBox(heliRotor, 9.5, 0.08, 0.32, mats.darkMetal, 0, 0, 0, false);
    addBox(heliRotor, 0.32, 0.08, 9.5, mats.darkMetal, 0, 0, 0, false);
    heli.add(heliRotor);
    hospital.add(heli);
    worldGroup.add(hospital);

    // --- 7. PATHOLOGY LAB (All Walls & Bench Solid + Camera Occlusion) ---
    const pathLab = new THREE.Group();
    pathLab.position.set(75, 0, -12);
    addBox(pathLab, 22, 0.25, 18, mats.hospitalFloor, 0, 0.12, 0, false, true);
    addBox(pathLab, 22, 6.2, 0.6, mats.hospitalWall, 0, 3.1, -9, true, true);
    addBox(pathLab, 0.6, 6.2, 18, mats.hospitalWall, 11, 3.1, 0, true, true);
    addBox(pathLab, 0.6, 6.2, 18, mats.hospitalWall, -11, 3.1, 0, true, true);
    addBox(pathLab, 8, 6.2, 0.6, mats.hospitalWall, -7, 3.1, 9, true, true);
    addBox(pathLab, 8, 6.2, 0.6, mats.hospitalWall, 7, 3.1, 9, true, true);
    addBox(pathLab, 22.8, 0.4, 18.8, mats.teal, 0, 6.3, 0, true, true);
    const labSign = window.MedicalCityTextures.makeSignboardMesh('PATHOLOGY LAB', 'COMPOUND MICROSCOPE', '#6d28d9', '#ffffff', 15, 1.5);
    labSign.position.set(0, 5.2, 9.4); pathLab.add(labSign);
    addBox(pathLab, 5.4, 1.0, 1.8, mats.white, 0, 0.5, -4.5, true, true);
    addBoxCollider(72.1, 77.9, -17.5, -15.5, 0, 4);
    const micro3D = new THREE.Group(); micro3D.position.set(0, 1.05, -4.5);
    addBox(micro3D, 0.55, 0.14, 0.65, mats.darkMetal, 0, 0.07, 0, false);
    addBox(micro3D, 0.16, 0.72, 0.16, mats.metal, 0, 0.44, -0.18, false);
    const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.42, 10), mats.metal);
    eyepiece.position.set(0, 0.85, 0.05); eyepiece.rotation.x = 0.35; micro3D.add(eyepiece);
    const microBenchSign = window.MedicalCityTextures.makeSignboardMesh('COMPOUND MICROSCOPE', 'PRESS [E] TO VERIFY SLIDES', '#5b21b6', '#ffffff', 3.6, 0.85);
    microBenchSign.position.set(0, 2.5, -4.5); pathLab.add(microBenchSign);
    const microRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.07, 8, 24), mats.cyanGlow);
    microRing.rotation.x = Math.PI / 2; microRing.position.set(0, 0.28, -3.0); pathLab.add(microRing);
    // Glowing cyan floor guide strips inside Pathology Lab leading straight to Microscope Bench
    [-0.5, -1.6].forEach((gz) => addBox(pathLab, 1.4, 0.04, 0.35, mats.cyanGlow, 0, 0.26, gz, false));
    [6.5, 3.5, 0.5].forEach((gz) => addBox(pathLab, 0.8, 0.04, 0.5, mats.cyanGlow, 0, 0.26, gz, false));
    pathLab.add(micro3D);
    worldGroup.add(pathLab);
    addBoxCollider(64, 86, -21.5, -20.5);
    addBoxCollider(85.5, 86.5, -21, -3);
    addBoxCollider(63.5, 64.5, -21, -3);
    addBoxCollider(64, 72, -3.5, -2.5);
    addBoxCollider(78, 86, -3.5, -2.5);

    // --- 8. MEDICAL LIBRARY BUILDING ---
    const medCollege = new THREE.Group();
    medCollege.position.set(-75, 0, -12);
    addBox(medCollege, 22, 0.25, 18, mats.hospitalFloor, 0, 0.12, 0, false, true);
    addBox(medCollege, 22, 6.4, 0.6, mats.sandstone, 0, 3.2, -9, true, true);
    addBox(medCollege, 0.6, 6.4, 18, mats.sandstone, -11, 3.2, 0, true, true);
    addBox(medCollege, 0.6, 6.4, 18, mats.sandstone, 11, 3.2, 0, true, true);
    addBox(medCollege, 8, 6.4, 0.6, mats.sandstone, -7, 3.2, 9, true, true);
    addBox(medCollege, 8, 6.4, 0.6, mats.sandstone, 7, 3.2, 9, true, true);
    addBox(medCollege, 22.8, 0.45, 18.8, mats.roof, 0, 6.5, 0, true, true);
    const colSign = window.MedicalCityTextures.makeSignboardMesh('MEDICAL COLLEGE CAMPUS', 'STUDY HALL • BOOKS & QUIZ DESK', '#4338ca', '#ffffff', 15, 1.5);
    colSign.position.set(0, 5.3, 9.4); medCollege.add(colSign);

    addBox(medCollege, 4.6, 2.8, 0.7, mats.wood, -4.5, 1.4, -7.2, true, true);
    addBoxCollider(-82, -77, -19.8, -18.5, 0, 4);
    [0x2563eb, 0x16a34a, 0xdc2626, 0xca8a04, 0x9333ea].forEach((bCol, bi) => {
      addBox(medCollege, 0.65, 0.55, 0.45, new THREE.MeshLambertMaterial({ color: bCol }), -6.0 + bi * 0.75, 2.0, -7.1, false);
    });
    const bookDeskSign = window.MedicalCityTextures.makeSignboardMesh('COLLEGE TEXTBOOKS PDF', 'PRESS [E] TO READ', '#0f766e', '#ffffff', 3.6, 0.75);
    bookDeskSign.position.set(-4.5, 3.2, -6.9); medCollege.add(bookDeskSign);

    addBox(medCollege, 4.0, 1.0, 1.6, mats.wood, 3.5, 0.5, -5.5, true, true);
    addBoxCollider(-73.7, -69.3, -18.5, -16.5, 0, 4);
    addBox(medCollege, 1.4, 0.9, 0.12, mats.cyanGlow, 3.5, 1.5, -5.6, false);
    const quizDeskSign = window.MedicalCityTextures.makeSignboardMesh('COLLEGE STUDY DESK', 'PRESS [E] FOR MCQs & VIVA', '#6d28d9', '#fde047', 3.4, 0.75);
    quizDeskSign.position.set(3.5, 2.55, -5.5); medCollege.add(quizDeskSign);
    const quizRing = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.06, 8, 24), mats.cyanGlow);
    quizRing.rotation.x = Math.PI / 2; quizRing.position.set(3.5, 0.28, -3.5); medCollege.add(quizRing);

    // 3D Anatomy Hall Skeleton Specimen Display (World -81.5, 0, -9.5 => Local -6.5, 0, 2.5)
    const anatomyPedestal = new THREE.Group();
    anatomyPedestal.position.set(-6.5, 0, 2.5);
    addBox(anatomyPedestal, 1.7, 0.9, 1.7, mats.slateDark, 0, 0.45, 0, false, true);
    addBox(anatomyPedestal, 1.82, 0.1, 1.82, mats.cyanGlow, 0, 0.94, 0, false);
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), boneMat); skull.position.set(0, 2.52, 0); anatomyPedestal.add(skull);
    addBox(anatomyPedestal, 0.14, 0.1, 0.14, boneMat, 0, 2.38, 0.05, false);
    addBox(anatomyPedestal, 0.09, 0.72, 0.09, boneMat, 0, 1.98, 0, false);
    [2.24, 2.12, 2.0, 1.88].forEach((ry, ri) => {
      addBox(anatomyPedestal, 0.44 - ri * 0.03, 0.05, 0.22, boneMat, 0, ry, 0, false);
    });
    addBox(anatomyPedestal, 0.42, 0.14, 0.18, boneMat, 0, 1.56, 0, false);
    addBox(anatomyPedestal, 0.08, 0.56, 0.08, boneMat, -0.14, 1.24, 0, false);
    addBox(anatomyPedestal, 0.08, 0.56, 0.08, boneMat, 0.14, 1.24, 0, false);
    addBox(anatomyPedestal, 0.07, 0.54, 0.07, boneMat, -0.32, 1.96, 0, false);
    addBox(anatomyPedestal, 0.07, 0.54, 0.07, boneMat, 0.32, 1.96, 0, false);
    const anatSign = window.MedicalCityTextures.makeSignboardMesh('ANATOMY HALL', '3D SKELETON SPECIMEN [E]', '#0284c7', '#fde047', 3.2, 0.72);
    anatSign.position.set(0, 3.1, 0); anatomyPedestal.add(anatSign);
    const anatRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.07, 8, 24), mats.amberGlow);
    anatRing.rotation.x = Math.PI / 2; anatRing.position.set(0, 0.28, 0); anatomyPedestal.add(anatRing);
    medCollege.add(anatomyPedestal);
    addBoxCollider(-82.5, -80.5, -10.5, -8.5, 0, 3.0);

    worldGroup.add(medCollege);
    addBoxCollider(-86, -64, -21.5, -20.5);
    addBoxCollider(-86.5, -85.5, -21, -3);
    addBoxCollider(-64.5, -63.5, -21, -3);
    addBoxCollider(-86, -78, -3.5, -2.5);
    addBoxCollider(-72, -64, -3.5, -2.5);

    // --- 9. DELHI METRO (BLUE LINE) ELEVATED CORRIDOR & STATION ---
    const metro = new THREE.Group();
    [-135, -108, -81, -54, -27, 27, 54, 81, 108, 135].forEach((x) => {
      addBox(metro, 1.9, 9.8, 1.9, mats.cream, x, 4.9, 72, true, true);
      addBoxCollider(x - 1.1, x + 1.1, 70.9, 73.1);
    });
    addBox(metro, 276, 0.9, 11.5, mats.metroSilver, 0, 10.0, 72, true, true);
    addBox(metro, 276, 0.5, 10.4, mats.metroBlue, 0, 10.65, 72);
    const metroOverSign = window.MedicalCityTextures.makeSignboardMesh('DELHI METRO • BLUE LINE', 'HOSPITAL GATE CORRIDOR -> CENTRAL MED STATION', '#164e83', '#fde047', 22, 1.9);
    metroOverSign.position.set(0, 12.1, 66.0);
    metroOverSign.rotation.y = Math.PI;
    metro.add(metroOverSign);

    const metroTrain = new THREE.Group(); metroTrain.position.set(0, 12.6, 72);
    addBox(metroTrain, 58, 3.0, 3.6, mats.metroSilver, 0, 0, 0);
    addBox(metroTrain, 58.2, 0.52, 3.7, mats.metroBlue, 0, -0.45, 0, false);
    addBox(metroTrain, 0.45, 2.95, 3.65, mats.darkMetal, -14.5, 0, 0, false);
    addBox(metroTrain, 0.45, 2.95, 3.65, mats.darkMetal, 0, 0, 0, false);
    addBox(metroTrain, 0.45, 2.95, 3.65, mats.darkMetal, 14.5, 0, 0, false);
    addBox(metroTrain, 0.35, 0.7, 1.6, mats.glowWarm, -29.1, -0.6, 0, false);
    addBox(metroTrain, 0.35, 0.7, 1.6, mats.glowWarm, 29.1, -0.6, 0, false);
    for (let wx = -25; wx <= 25; wx += 4.6) addBox(metroTrain, 2.6, 1.2, 3.72, mats.glass, wx, 0.3, 0, false);
    metro.add(metroTrain);

    const metroConcourse = new THREE.Group(); metroConcourse.position.set(96, 0, 92);
    addBox(metroConcourse, 22, 6.8, 13, mats.white, 0, 3.4, 0, true, true);
    addBox(metroConcourse, 22.4, 1.1, 13.4, mats.metroBlue, 0, 6.9, 0, true, true);
    addBox(metroConcourse, 9.5, 3.6, 0.2, mats.glass, 0, 2.0, 6.6, false);
    const dmrcSign = window.MedicalCityTextures.makeSignboardMesh('CENTRAL MED METRO STATION', 'BLUE LINE • EAST BOULEVARD', '#164e83', '#ffffff', 18, 1.6);
    dmrcSign.position.set(0, 5.7, 6.7); metroConcourse.add(dmrcSign);
    metro.add(metroConcourse);
    worldGroup.add(metro);
    addBoxCollider(84.5, 107.5, 85, 99);

    // --- 10. PHARMACIES & DENSE CITY BOUNDARY ---
    function addPharmacy(x, z, topText, subText, bg) {
      const p = new THREE.Group(); p.position.set(x, 0, z);
      addBox(p, 11, 4.8, 8, mats.white, 0, 2.4, 0, true, true);
      const s = window.MedicalCityTextures.makeSignboardMesh(topText, subText, bg, '#ffffff', 10.2, 1.15);
      s.position.set(0, 4.0, 4.15); p.add(s);
      worldGroup.add(p);
      addBoxCollider(x - 5.8, x + 5.8, z - 4.3, z + 4.3);
    }
    addPharmacy(-25, 39, 'CAREPLUS PHARMACY', '24x7 MEDICINES', '#15803d');
    addPharmacy(-24, 95, 'MEDLIFE STORE', 'NORTH AVENUE', '#0f766e');

    const cityWinList = [];
    function addCityBuilding(x, z, w, d, h, wallMat, hasCollider = true, castShad = true) {
      const b = new THREE.Group(); b.position.set(x, 0, z);
      const body = addBox(b, w, h, d, wallMat, 0, h / 2, 0, castShad, true);
      const roof = addBox(b, w + 0.6, 0.35, d + 0.6, mats.roof, 0, h + 0.18, 0, false, true);
      body.receiveShadow = castShad; roof.receiveShadow = false;
      const winCount = Math.max(1, Math.floor(w / 6));
      for (let i = 0; i < winCount; i++) {
        cityWinList.push({ x: x - w * 0.3 + i * (w * 0.3), y: h * 0.55, z: z + d / 2 + 0.06 });
      }
      worldGroup.add(b);
      if (hasCollider) addBoxCollider(x - w / 2 - 0.4, x + w / 2 + 0.4, z - d / 2 - 0.4, z + d / 2 + 0.4);
    }

    addCityBuilding(74, 54, 20, 14, 11, mats.cream, true, true);
    addCityBuilding(-74, 62, 16, 12, 6.2, mats.mint, true, true);
    addCityBuilding(-54, 90, 15, 11, 6.5, mats.cream, true, true);
    addCityBuilding(50, 90, 15, 11, 6.5, mats.pink, true, true);

    const perimeterMats = [mats.cream, mats.pink, mats.mint, mats.slateBldg, mats.sandstone, mats.terracotta];
    for (let x = -150; x <= 150; x += 24) {
      const h1 = 10 + ((Math.abs(x) * 7) % 16);
      addCityBuilding(x, -125, 18, 14, h1, perimeterMats[Math.abs(x) % perimeterMats.length], true, false);
      addCityBuilding(x + 10, -152, 20, 16, h1 + 8, mats.slateBldg, false, false);
    }
    for (let x = -150; x <= 150; x += 24) {
      if (Math.abs(x) < 12) continue;
      const h2 = 7 + ((Math.abs(x) * 5) % 12);
      addCityBuilding(x, 132, 18, 13, h2, perimeterMats[(Math.abs(x) + 1) % perimeterMats.length], true, false);
      addCityBuilding(x + 8, 156, 20, 14, h2 + 6, mats.slateBldg, false, false);
    }
    for (let z = -100; z <= 112; z += 24) {
      const hw = 8 + ((Math.abs(z) * 3) % 14);
      addCityBuilding(-142, z, 14, 18, hw, perimeterMats[Math.abs(z) % perimeterMats.length], true, false);
      addCityBuilding(-164, z + 8, 16, 20, hw + 7, mats.slateBldg, false, false);
      addCityBuilding(142, z, 14, 18, hw, perimeterMats[(Math.abs(z) + 2) % perimeterMats.length], true, false);
      addCityBuilding(164, z + 8, 16, 20, hw + 7, mats.slateBldg, false, false);
    }

    // Batch all ~120 city windows into 1 InstancedMesh draw call
    const winInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.8, 1.4), mats.glowWarm, cityWinList.length);
    winInst.frustumCulled = false;
    const _wDummy = new THREE.Object3D();
    cityWinList.forEach((wp, idx) => {
      _wDummy.position.set(wp.x, wp.y, wp.z);
      _wDummy.rotation.set(0, 0, 0);
      _wDummy.scale.set(1, 1, 1);
      _wDummy.updateMatrix();
      winInst.setMatrixAt(idx, _wDummy.matrix);
    });
    winInst.instanceMatrix.needsUpdate = true;
    worldGroup.add(winInst);

    addBox(worldGroup, 260, 2.2, 0.8, mats.brick, 0, 1.1, -110, false, true);
    addBox(worldGroup, 0.8, 2.2, 230, mats.brick, -128, 1.1, 10, false, true);
    addBox(worldGroup, 0.8, 2.2, 230, mats.brick, 128, 1.1, 10, false, true);

    // Instanced Campus Trees — 34 Lush Park & Avenue Trees (2 draw calls total!)
    const treeCoords = [
      [-37, 92, 1.15], [28, 92, 1.1], [72, 95, 1.05], [-68, 88, 1.1],
      [-44, 48, 1.05], [44, 40, 1.0], [44, 78, 1.15], [-44, 75, 1.15],
      [-14, 48, 0.95], [14, 48, 0.95], [-14, 76, 1.0], [14, 76, 1.0],
      [-14, 92, 1.05], [14, 92, 1.05], [-56, 62, 1.2], [-56, 40, 1.1],
      [56, 40, 1.1], [56, 75, 1.2], [-96, 46, 1.25], [-96, 74, 1.2],
      [96, 46, 1.25], [-96, -15, 1.15], [96, -15, 1.15], [-60, -28, 1.1],
      [60, -28, 1.1], [-28, -42, 1.2], [0, -42, 1.25], [28, -42, 1.2],
      [-76, -42, 1.15], [76, -42, 1.15], [-98, 10, 1.1], [100, 10, 1.1],
      [-40, 118, 1.15], [40, 118, 1.15]
    ];
    const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.26, 0.38, 3.2, 7), mats.trunk, treeCoords.length);
    const crownInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(2.2, 1), mats.leaf, treeCoords.length);
    const crownTopInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.45, 1), mats.leaf, treeCoords.length);
    trunkInst.frustumCulled = false; crownInst.frustumCulled = false; crownTopInst.frustumCulled = false;
    crownInst.castShadow = true;
    treeCoords.forEach(([tx, tz, sc], idx) => {
      _wDummy.position.set(tx, 1.6 * sc, tz); _wDummy.scale.setScalar(sc); _wDummy.updateMatrix(); trunkInst.setMatrixAt(idx, _wDummy.matrix);
      _wDummy.position.set(tx, 3.9 * sc, tz); _wDummy.scale.set(sc * 1.08, sc * 0.92, sc * 1.08); _wDummy.updateMatrix(); crownInst.setMatrixAt(idx, _wDummy.matrix);
      _wDummy.position.set(tx + 0.35, 5.2 * sc, tz - 0.25); _wDummy.scale.setScalar(sc); _wDummy.updateMatrix(); crownTopInst.setMatrixAt(idx, _wDummy.matrix);
      addBoxCollider(tx - 0.58, tx + 0.58, tz - 0.58, tz + 0.58);
      queueContactShadow(tx, 0.08, tz, 4.4 * sc, 4.4 * sc);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    crownTopInst.instanceMatrix.needsUpdate = true;
    worldGroup.add(trunkInst);
    worldGroup.add(crownInst);
    worldGroup.add(crownTopInst);
    _wDummy.scale.set(1, 1, 1);

    // Instanced Campus Bushes & Flower Beds (3 draw calls total!)
    const bushCoords = [
      [-10.5, 36, 1.1], [10.5, 36, 1.1], [-10.5, 46, 0.95], [10.5, 46, 0.95],
      [-10.5, 74, 1.0], [10.5, 74, 1.0], [-10.5, 96, 1.1], [10.5, 96, 1.1],
      [-12.5, 50, 0.9], [12.5, 50, 0.9], [-12.5, 70, 0.9], [12.5, 70, 0.9],
      [-66, 0, 1.05], [-84, 0, 1.05], [66, 0, 1.05], [84, 0, 1.05],
      [-20, 22, 0.9], [20, 22, 0.9], [-34, 22, 0.95], [34, 22, 0.95],
      [-16, 111, 1.1], [16, 111, 1.1], [-32, 36, 1.0], [38, 49, 0.95]
    ];
    const bushInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.85, 1), mats.leaf, bushCoords.length);
    bushInst.frustumCulled = false;
    bushCoords.forEach(([bx, bz, bs], idx) => {
      _wDummy.position.set(bx, 0.58 * bs, bz);
      _wDummy.scale.set(bs * 1.25, bs * 0.85, bs * 1.1);
      _wDummy.updateMatrix();
      bushInst.setMatrixAt(idx, _wDummy.matrix);
    });
    bushInst.instanceMatrix.needsUpdate = true;
    worldGroup.add(bushInst);

    const flowerBedSpots = [
      { x: -11, z: 22.5, rx: 4.2, rz: 1.3 }, { x: 11, z: 22.5, rx: 4.2, rz: 1.3 },
      { x: -8.6, z: 54, rx: 1.4, rz: 3.2 }, { x: 8.6, z: 54, rx: 1.4, rz: 3.2 },
      { x: -8.6, z: 66, rx: 1.4, rz: 3.2 }, { x: 8.6, z: 66, rx: 1.4, rz: 3.2 },
      { x: -69, z: -1.5, rx: 3.4, rz: 1.2 }, { x: -81, z: -1.5, rx: 3.4, rz: 1.2 },
      { x: 69, z: -1.5, rx: 3.4, rz: 1.2 }, { x: 81, z: -1.5, rx: 3.4, rz: 1.2 }
    ];
    const bedFrameInst = new THREE.InstancedMesh(sharedBoxGeo, mats.wood, flowerBedSpots.length);
    const flowerTuftInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.24, 0), new THREE.MeshLambertMaterial({ color: 0xf43f5e }), flowerBedSpots.length * 4);
    const marigoldInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.22, 0), new THREE.MeshLambertMaterial({ color: 0xfacc15 }), flowerBedSpots.length * 4);
    bedFrameInst.frustumCulled = false; flowerTuftInst.frustumCulled = false; marigoldInst.frustumCulled = false;
    flowerBedSpots.forEach((fb, fi) => {
      _wDummy.position.set(fb.x, 0.16, fb.z); _wDummy.scale.set(fb.rx, 0.32, fb.rz); _wDummy.updateMatrix();
      bedFrameInst.setMatrixAt(fi, _wDummy.matrix);
      for (let k = 0; k < 4; k++) {
        const ox = fb.rx > fb.rz ? (k - 1.5) * (fb.rx * 0.22) : ((k % 2) - 0.5) * 0.45;
        const oz = fb.rx > fb.rz ? ((k % 2) - 0.5) * 0.45 : (k - 1.5) * (fb.rz * 0.22);
        _wDummy.position.set(fb.x + ox, 0.42, fb.z + oz); _wDummy.scale.setScalar(1); _wDummy.updateMatrix();
        flowerTuftInst.setMatrixAt(fi * 4 + k, _wDummy.matrix);
        _wDummy.position.set(fb.x - ox * 0.7, 0.4, fb.z - oz * 0.7); _wDummy.updateMatrix();
        marigoldInst.setMatrixAt(fi * 4 + k, _wDummy.matrix);
      }
    });
    bedFrameInst.instanceMatrix.needsUpdate = true;
    flowerTuftInst.instanceMatrix.needsUpdate = true;
    marigoldInst.instanceMatrix.needsUpdate = true;
    worldGroup.add(bedFrameInst); worldGroup.add(flowerTuftInst); worldGroup.add(marigoldInst);
    _wDummy.scale.set(1, 1, 1);

    // Instanced Street Lamps (2 draw calls total instead of 12!)
    const lampCoords = [[-10, 88], [10, 88], [-10, 48], [10, 48], [-64, 102], [64, 102]];
    const poleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.15, 7.0, 7), mats.darkMetal, lampCoords.length);
    const bulbInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.18, 0.4), mats.glowWarm, lampCoords.length);
    poleInst.frustumCulled = false; bulbInst.frustumCulled = false;
    lampCoords.forEach(([lx, lz], idx) => {
      _wDummy.position.set(lx, 3.5, lz); _wDummy.updateMatrix(); poleInst.setMatrixAt(idx, _wDummy.matrix);
      _wDummy.position.set(lx + (lx < 0 ? 0.6 : -0.6), 7.0, lz); _wDummy.updateMatrix(); bulbInst.setMatrixAt(idx, _wDummy.matrix);
      addBoxCollider(lx - 0.3, lx + 0.3, lz - 0.3, lz + 0.3);
      queueContactShadow(lx, 0.08, lz, 1.3, 1.3);
    });
    poleInst.instanceMatrix.needsUpdate = true;
    bulbInst.instanceMatrix.needsUpdate = true;
    worldGroup.add(poleInst);
    worldGroup.add(bulbInst);

    // --- 10B. REAL HOSPITAL REFERENCE PROPS (Sittable Benches, Lobby Chairs, Indoor Plants, 108 Bay Canopy) ---
    const sittableSeats = [];
    function addBench(x, y, z, rotY = 0, label = 'Park Bench', isChair = false) {
      const b = new THREE.Group();
      b.position.set(x, y, z);
      b.rotation.y = rotY;
      const w = isChair ? 1.8 : 3.2;
      addBox(b, w, 0.12, 0.68, mats.wood, 0, 0.48, 0, false, true);
      addBox(b, w, 0.52, 0.1, mats.wood, 0, 0.78, -0.28, false, true);
      addBox(b, 0.12, 0.48, 0.56, mats.darkMetal, -w * 0.42, 0.24, 0, false);
      addBox(b, 0.12, 0.48, 0.56, mats.darkMetal, w * 0.42, 0.24, 0, false);
      worldGroup.add(b);
      const isRotated90 = Math.abs(Math.sin(rotY)) > 0.5;
      const hx = isRotated90 ? 0.44 : w * 0.48;
      const hz = isRotated90 ? w * 0.48 : 0.42;
      addBoxCollider(x - hx, x + hx, z - hz, z + hz, y - 0.5, y + 2.5);
      sittableSeats.push({ x, y, z, seatY: y + 0.54, rotY, floor: y > 4 ? 1 : 0, label });
    }
    addBench(-11, 0, 54, Math.PI / 2, 'Courtyard Bench');
    addBench(11, 0, 54, -Math.PI / 2, 'Courtyard Bench');
    addBench(-11, 0, 66, Math.PI / 2, 'Courtyard Bench');
    addBench(11, 0, 66, -Math.PI / 2, 'Courtyard Bench');
    addBench(-10, 0, 17, 0, 'Waiting Chair', true);
    addBench(-7, 0, 17, 0, 'Waiting Chair', true);
    addBench(13, 0, 17, 0, 'Waiting Chair', true);

    // Potted Hospital Plants
    [[-6.5, 0, 18.5], [6.5, 0, 18.5], [-16, 0, 10], [16, 0, 10]].forEach(([px, py, pz]) => {
      const pot = new THREE.Group(); pot.position.set(px, py, pz);
      const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.65, 8), mats.terracotta);
      tub.position.y = 0.32; pot.add(tub);
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 7), mats.leaf);
      bush.position.y = 0.95; pot.add(bush);
      worldGroup.add(pot);
      addBoxCollider(px - 0.45, px + 0.45, pz - 0.45, pz + 0.45, 0, 3);
    });

    // 108 Ambulance Bay Roof Canopy
    const erCanopy = new THREE.Group(); erCanopy.position.set(28, 0, 34);
    addBox(erCanopy, 12, 0.35, 8, mats.red, 0, 5.2, 0, true, true);
    addBox(erCanopy, 0.35, 5.2, 0.35, mats.white, -5.5, 2.6, 3.6, false);
    addBox(erCanopy, 0.35, 5.2, 0.35, mats.white, 5.5, 2.6, 3.6, false);
    const baySign = window.MedicalCityTextures.makeSignboardMesh('108 AMBULANCE BAY', 'DROP TRAUMA PATIENTS HERE', '#b91c1c', '#ffffff', 9.5, 1.3);
    baySign.position.set(0, 5.2, 4.1); erCanopy.add(baySign);
    worldGroup.add(erCanopy);

    // --- 11. WALKING / PATROLLING STORY NPCS + ROAMING HOSPITAL STAFF ---
    const storyNpcs = [];
    const patrolPaths = {
      chief: [{ x: -6, z: 16 }, { x: 4, z: 16 }],
      lib_guide: [{ x: -75, z: -7 }, { x: -75, z: -13 }],
      er_lead: [{ x: 22, z: 22 }, { x: 30, z: 22 }],
      pharma: [{ x: -24, z: 45 }, { x: -28, z: 45 }]
    };
    window.MedicalCityData.STORY_NPCS.forEach((npc) => {
      const human = buildDetailedHuman({
        skin: npc.skin, outfitColor: npc.outfit, pants: npc.pants,
        isFemale: npc.isFemale, hasSteth: npc.id === 'chief' || npc.id === 'cardio'
      });
      human.position.set(npc.x, 0, npc.z);
      const tag = window.MedicalCityTextures.makeSignboardMesh(npc.name, npc.role, '#0f172a', npc.id === 'cardio' ? '#f472b6' : '#38bdf8', 2.4, 0.52);
      tag.position.set(0, 2.25, 0);
      human.add(tag);
      worldGroup.add(human);
      queueContactShadow(npc.x, 0.31, npc.z, 1.3, 1.3);
      storyNpcs.push({
        ...npc, mesh: human, human,
        waypoints: patrolPaths[npc.id] || null,
        wpIdx: 0, speed: 1.4, phase: Math.random() * 6
      });
    });

    // Ambient Roaming Doctors, Nurses & Visitors walking through Hospital Rooms & Courtyard
    const roamingSpecs = [
      { skin: 0xe5b887, outfit: 0xf8fafc, pants: 0x1e293b, isFemale: false, steth: true, y: 0, speed: 2.1, pts: [{ x: -34, z: 4 }, { x: -12, z: 4 }, { x: 4, z: 4 }, { x: -12, z: 4 }] },
      { skin: 0xf1c27d, outfit: 0x0d9488, pants: 0x0f766e, isFemale: true, steth: false, y: 0, speed: 1.9, pts: [{ x: -20, z: -3 }, { x: -6, z: -3 }, { x: 24, z: -3 }, { x: -6, z: -3 }] },
      { skin: 0xd9a066, outfit: 0x0284c7, pants: 0x1e293b, isFemale: false, steth: false, y: 0, speed: 1.7, pts: [{ x: -15, z: 42 }, { x: -15, z: 76 }, { x: 15, z: 76 }, { x: 15, z: 42 }] },
      { skin: 0xc68642, outfit: 0xf43f5e, pants: 0x334155, isFemale: true, steth: false, y: 0, speed: 1.8, pts: [{ x: 16, z: 40 }, { x: 38, z: 40 }, { x: 38, z: 24 }, { x: 16, z: 24 }] },
      { skin: 0xe5b887, outfit: 0x0d9488, pants: 0x0f766e, isFemale: true, steth: false, y: 7.5, speed: 1.7, pts: [{ x: -34, z: -7 }, { x: -10, z: -7 }, { x: -10, z: 8 }, { x: -34, z: 8 }] }
    ];
    const roamingNpcs = roamingSpecs.map((sp, rIdx) => {
      const h = buildDetailedHuman({
        skin: sp.skin, outfitColor: sp.outfit, pants: sp.pants,
        isFemale: sp.isFemale, hasSteth: sp.steth
      });
      h.position.set(sp.pts[0].x, sp.y, sp.pts[0].z);
      worldGroup.add(h);
      return { human: h, pts: sp.pts, y: sp.y, idx: 1, speed: sp.speed, anim: rIdx * 1.4 };
    });

    function updateWalkingNpcs(dt, playerPos, isTalkingToId) {
      for (let i = 0; i < storyNpcs.length; i++) {
        const n = storyNpcs[i];
        const u = n.human.userData;
        if (!n.waypoints || isTalkingToId === n.id) {
          if (u) { u.legL.rotation.x = 0; u.legR.rotation.x = 0; u.armL.rotation.x = 0; u.armR.rotation.x = 0; }
          continue;
        }
        const nearP = Math.hypot(playerPos.x - n.x, playerPos.z - n.z) < 3.6;
        if (nearP) {
          n.human.rotation.y = Math.atan2(playerPos.x - n.x, playerPos.z - n.z);
          if (u) { u.legL.rotation.x = 0; u.legR.rotation.x = 0; u.armL.rotation.x = 0; u.armR.rotation.x = 0; }
          continue;
        }
        const wp = n.waypoints[n.wpIdx];
        const dx = wp.x - n.x, dz = wp.z - n.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.3) {
          n.wpIdx = (n.wpIdx + 1) % n.waypoints.length;
        } else {
          n.x += (dx / dist) * n.speed * dt;
          n.z += (dz / dist) * n.speed * dt;
          n.human.position.set(n.x, 0, n.z);
          n.human.rotation.y = Math.atan2(dx, dz);
          n.phase += dt * 7.5;
          if (u) {
            u.legL.rotation.x = Math.sin(n.phase) * 0.48;
            u.legR.rotation.x = -Math.sin(n.phase) * 0.48;
            u.armL.rotation.x = -Math.sin(n.phase) * 0.36;
            u.armR.rotation.x = Math.sin(n.phase) * 0.36;
          }
        }
      }
      for (let i = 0; i < roamingNpcs.length; i++) {
        const rn = roamingNpcs[i];
        const wp = rn.pts[rn.idx];
        const pos = rn.human.position;
        const dx = wp.x - pos.x, dz = wp.z - pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.4) {
          rn.idx = (rn.idx + 1) % rn.pts.length;
        } else {
          pos.x += (dx / d) * rn.speed * dt;
          pos.z += (dz / d) * rn.speed * dt;
          rn.human.rotation.y = Math.atan2(dx, dz);
          rn.anim += dt * 8.5;
          const u = rn.human.userData;
          if (u) {
            u.legL.rotation.x = Math.sin(rn.anim) * 0.52;
            u.legR.rotation.x = -Math.sin(rn.anim) * 0.52;
            u.armL.rotation.x = -Math.sin(rn.anim) * 0.42;
            u.armR.rotation.x = Math.sin(rn.anim) * 0.42;
            if (u.upperBody) u.upperBody.position.y = 0.88 + Math.abs(Math.sin(rn.anim)) * 0.035;
          }
        }
      }
    }

    // --- 11B. MEDICINE DISPENSARY COUNTER & PATIENT MEDICINE QUEUES (LINE) ---
    const dispDesk = new THREE.Group(); dispDesk.position.set(-10.5, 0, 2.8);
    addBox(dispDesk, 4.4, 1.15, 1.4, mats.teal, 0, 0.58, 0, false, true);
    addBox(dispDesk, 4.5, 0.1, 1.5, mats.white, 0, 1.2, 0, false);
    const dispSign = window.MedicalCityTextures.makeSignboardMesh('MEDICINE COUNTER', 'PHARMACY QUEUE (LINE)', '#15803d', '#ffffff', 4.0, 0.78);
    dispSign.position.set(0, 2.35, 0.2); dispDesk.add(dispSign);
    const pharmacistIndoor = buildDetailedHuman({ skin: 0xf1c27d, outfitColor: 0x10b981, pants: 0x1e293b, isFemale: true });
    pharmacistIndoor.position.set(0, 0.25, -1.1);
    dispDesk.add(pharmacistIndoor);
    worldGroup.add(dispDesk);
    addBoxCollider(-12.8, -8.2, 2.0, 3.6, 0, 4);

    // Queued NPCs standing in neat line at Hospital Medicine Counter + CarePlus Pharmacy
    const queueSpots = [
      // Inside Hospital Medicine Line (facing counter at z=2.8)
      { x: -10.5, z: 4.5, ry: Math.PI, skin: 0xd9a066, col: 0x38bdf8, f: false },
      { x: -10.5, z: 6.0, ry: Math.PI, skin: 0xf1c27d, col: 0xf472b6, f: true },
      { x: -10.5, z: 7.5, ry: Math.PI, skin: 0xc68642, col: 0xfbbf24, f: false },
      // CarePlus Pharmacy Outdoor Line (facing counter at -25, 39)
      { x: -23.0, z: 44.5, ry: Math.PI, skin: 0xe5b887, col: 0x60a5fa, f: false },
      { x: -23.0, z: 46.2, ry: Math.PI, skin: 0xf1c27d, col: 0xa78bfa, f: true },
      { x: -23.0, z: 47.9, ry: Math.PI, skin: 0xd9a066, col: 0x34d399, f: false },
      { x: -23.0, z: 49.6, ry: Math.PI, skin: 0xc68642, col: 0xfb7185, f: true }
    ];
    queueSpots.forEach((qs) => {
      const qh = buildDetailedHuman({ skin: qs.skin, outfitColor: qs.col, pants: 0x334155, isFemale: qs.f });
      qh.position.set(qs.x, qs.z < 20 ? 0.25 : 0, qs.z);
      qh.rotation.y = qs.ry;
      worldGroup.add(qh);
      addBoxCollider(qs.x - 0.32, qs.x + 0.32, qs.z - 0.32, qs.z + 0.32, 0, 3);
    });

    // --- 12. COVID-19 ISOLATION POD + GROUNDED HOSPITAL BEDS & PATIENTS ---
    const covidPod = new THREE.Group();
    covidPod.position.set(42, 0, 56);
    addBox(covidPod, 10, 0.2, 9, mats.hospitalFloor, 0, 0.1, 0, false, true);
    addBox(covidPod, 10.4, 0.35, 9.4, mats.red, 0, 4.4, 0, true, true);
    addBox(covidPod, 0.4, 4.3, 9, mats.hospitalWall, 5.0, 2.2, 0, true, true);
    addBox(covidPod, 10, 4.3, 0.4, mats.hospitalWall, 0, 2.2, -4.5, true, true);
    addBox(covidPod, 10, 4.3, 0.4, mats.hospitalWall, 0, 2.2, 4.5, true, true);
    const covidSign = window.MedicalCityTextures.makeSignboardMesh('COVID-19 ISOLATION WARD', 'N95 PPE • RT-PCR • O2 CARE', '#b91c1c', '#fde047', 8.2, 1.15);
    covidSign.position.set(-4.9, 3.6, 0); covidSign.rotation.y = -Math.PI / 2; covidPod.add(covidSign);
    const covidRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.08, 8, 24), mats.amberGlow);
    covidRing.rotation.x = Math.PI / 2; covidRing.position.set(-1.5, 0.24, 0); covidPod.add(covidRing);
    worldGroup.add(covidPod);
    addBoxCollider(46.7, 47.4, 51.3, 60.7, 0, 5);
    addBoxCollider(36.8, 47.2, 51.2, 51.9, 0, 5);
    addBoxCollider(36.8, 47.2, 60.1, 60.8, 0, 5);

    const patientSpots = [
      { caseId: 1, x: -28, z: 12, y: 0, loc: 'OPD Room 1' },
      { caseId: 2, x: -14, z: 12, y: 0, loc: 'Reception Waiting' },
      { caseId: 3, x: 81.5, z: -10, y: 0, loc: 'Pathology Inpatient Bay' },
      { caseId: 4, x: 26, z: 10, y: 0, loc: 'ER Stretcher 1' },
      { caseId: 5, x: -28, z: -15, y: 7.5, loc: 'Ward Bed 1' },
      { caseId: 6, x: -37, z: 12, y: 0, loc: 'OPD Room 2' },
      { caseId: 7, x: -19, z: -15, y: 7.5, loc: 'Ward Bed 2' },
      { caseId: 8, x: -20, z: 12, y: 0, loc: 'OPD Room 3' },
      { caseId: 9, x: -20, z: -15, y: 0, loc: 'ICU Bed 1' },
      { caseId: 10, x: 35, z: 10, y: 0, loc: 'ER Stretcher 2' },
      { caseId: 11, x: -32, z: 12, y: 7.5, loc: '1st Flr Ward 3' },
      { caseId: 12, x: 28, z: -15, y: 7.5, loc: '1st Flr Ward 4' },
      { caseId: 13, x: 42, z: 56, y: 0, loc: 'COVID-19 Isolation Pod' },
      { caseId: 14, x: 3, z: -3, y: 0, loc: 'Ground ER Fast-Track' },
      { caseId: 15, x: -24, z: -15, y: 14.8, loc: '2nd Flr Surgery OT-1' },
      { caseId: 16, x: 28, z: -15, y: 14.8, loc: '2nd Flr Post-Op Recovery' },
      { caseId: 17, x: -32, z: 12, y: 14.8, loc: '2nd Flr Pre-Op Holding' },
      { caseId: 18, x: 33, z: 12, y: 7.5, loc: '1st Flr Surgical Ward 5' }
    ];

    const worldPatients = [];
    patientSpots.forEach((spot, idx) => {
      const c = window.MedicalCityData.CLINICAL_CASES.find((item) => item.id === spot.caseId);
      if (!c) return;
      const g = new THREE.Group();
      g.position.set(spot.x, spot.y, spot.z);

      // 4 Solid Bed Legs touching y=0 + Frame + Mattress + Side Rails
      [[-0.95, -1.75], [0.95, -1.75], [-0.95, 1.75], [0.95, 1.75]].forEach(([lx, lz]) => {
        addBox(g, 0.14, 0.42, 0.14, mats.metal, lx, 0.21, lz, false);
      });
      addBox(g, 2.1, 0.16, 3.8, mats.metal, 0, 0.45, 0, true, true);
      addBox(g, 2.05, 0.72, 0.1, mats.white, 0, 0.72, -1.88, false); // Headboard
      addBox(g, 2.05, 0.56, 0.1, mats.white, 0, 0.64, 1.88, false);  // Footboard
      addBox(g, 0.08, 0.28, 2.2, mats.metal, -1.02, 0.84, -0.1, false); // Left rail
      addBox(g, 0.08, 0.28, 2.2, mats.metal, 1.02, 0.84, -0.1, false);  // Right rail
      addBox(g, 1.92, 0.24, 3.55, mats.bedSheet, 0, 0.65, 0, false);
      // Soft Pillow under Patient Head
      addBox(g, 1.2, 0.16, 0.65, mats.white, 0, 0.82, -1.28, false);

      // Bedside Medical Machine Reference: ECG Monitor + IV Drip Pole + O2 Cylinder
      addBox(g, 0.62, 0.86, 0.52, mats.cream, 1.48, 0.43, -1.05, false); // Bedside cabinet
      addBox(g, 0.52, 0.42, 0.14, mats.darkMetal, 1.48, 1.07, -1.05, false); // ECG monitor housing
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.34), mats.monitorScreen);
      scr.position.set(1.48, 1.07, -0.97); g.add(scr);
      // IV Drip Stand + Hanging Saline Bottle
      const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.05, 6), mats.metal);
      ivPole.position.set(-1.35, 1.02, -1.25); g.add(ivPole);
      addBox(g, 0.36, 0.05, 0.05, mats.metal, -1.2, 2.02, -1.25, false);
      const ivBag = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 8), mats.glass);
      ivBag.position.set(-1.08, 1.82, -1.25); g.add(ivBag);
      // Medical Oxygen Cylinder (ICU / ER / Ward reference)
      const o2Body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.05, 10), mats.darkMetal);
      o2Body.position.set(1.48, 0.53, -0.35); g.add(o2Body);
      const o2Top = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 10), mats.white);
      o2Top.position.set(1.48, 1.12, -0.35); g.add(o2Top);

      // ALL PATIENTS VISIBLY LYING DOWN ON HOSPITAL BED (Torso reclined on pillow, legs flat on mattress!)
      const skinList = [0xd9a066, 0xf1c27d, 0xc68642, 0xe5b887];
      const human = buildDetailedHuman({
        skin: skinList[idx % skinList.length],
        outfitColor: c.patient.gender === 'Female' ? 0x38bdf8 : 0x60a5fa,
        pants: 0x334155,
        isFemale: c.patient.gender === 'Female',
        lyingFlatOnBed: true
      });
      human.position.set(0, 0.02, -0.35);
      g.add(human);

      const pillMat = null;
      const pill = null;

      const tag = window.MedicalCityTextures.makeSignboardMesh(c.patient.name, spot.loc, '#0f172a', '#38bdf8', 2.2, 0.52);
      tag.position.set(0, 1.25, 1.98);
      g.add(tag);

      worldGroup.add(g);
      // Solid Bed Collider across Ground (0), 1st Floor (7.5), and 2nd Floor Surgery (14.8)!
      const flrNum = spot.y >= 12 ? 2 : (spot.y > 4 ? 1 : 0);
      const floorMin = flrNum === 2 ? 12.5 : (flrNum === 1 ? 5.5 : -1);
      const floorMax = flrNum === 2 ? 21.5 : (flrNum === 1 ? 14 : 5);
      addBoxCollider(spot.x - 1.15, spot.x + 1.15, spot.z - 2.0, spot.z + 2.0, floorMin, floorMax);
      queueContactShadow(spot.x, spot.y + (flrNum > 0 ? 0.27 : 0.32), spot.z, 2.8, 4.4);

      worldPatients.push({
        id: c.id, caseId: c.id,
        name: `${c.patient.name} (${c.patient.age}y ${c.patient.gender[0]})`,
        locName: spot.loc,
        x: spot.x, y: spot.y, z: spot.z,
        floor: flrNum,
        isExamined: false, isRunningAway: false,
        mesh: g, human, pill, pillMat
      });
    });

    // Nurse Stations + Solid Colliders + Clear Visual Signboards & Beacons
    const nurseObservations = [
      { id: 'OBS-01', name: 'Lobby West Monitor', x: -12, z: 10, floor: 0, bp: '118/76 mmHg', pulse: '78 bpm', spo2: '98%', temp: '36.8°C', q: 'Normal resting Adult BP & Heart Rate range kya hota hai?', opts: ['120/80 mmHg & 60–100 bpm', '190/120 mmHg & 20 bpm', '50/30 mmHg & 220 bpm'], ans: 0 },
      { id: 'OBS-02', name: 'Lobby East Monitor', x: 12, z: 10, floor: 0, bp: '124/82 mmHg', pulse: '92 bpm', spo2: '97%', temp: '37.1°C', q: 'Healthy adult me normal SpO2 (Oxygen Saturation) kitni honi chahiye?', opts: ['95% – 100%', '40% – 55%', '65% – 75%'], ans: 0 },
      { id: 'OBS-03', name: 'ICU Critical Monitor', x: -10, z: -12, floor: 0, bp: '104/68 mmHg', pulse: '112 bpm', spo2: '89%', temp: '39.2°C', q: 'SpO2 89% (Hypoxia) dikhne par Nurse ko sabse pehle kya karna chahiye?', opts: ['Supplemental Oxygen start & Dr. ko inform karo', 'Patient ko daudne bolo', 'Monitor band kar do'], ans: 0 }
    ];
    const nurseSurfaces = [
      { id: 'CLN-01', name: 'Lobby Dressing Table', x: -15, z: 16, floor: 0, q: 'Clinical Dressing Table ko sterilize karne ke liye kya use hota hai?', opts: ['70% Isopropyl Alcohol / Disinfectant', 'Normal Mitti / Dhool', 'Cooking Oil'], ans: 0 },
      { id: 'CLN-02', name: 'ER Injection Trolley', x: 15, z: 16, floor: 0, q: 'IV Cannula lagane se pehle kya zaroori hai?', opts: ['Hand hygiene, Gloves & Alcohol Swab', 'Bina dhoye haath', 'Reuse purani needle'], ans: 0 }
    ];
    nurseObservations.forEach((item) => {
      const g = new THREE.Group(); g.position.set(item.x, 0, item.z);
      addBox(g, 1.35, 0.88, 0.16, mats.darkMetal, 0, 1.6, 0, false);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.68), mats.monitorScreen);
      scr.position.set(0, 1.6, 0.09); g.add(scr);
      addBox(g, 0.2, 1.2, 0.2, mats.metal, 0, 0.6, 0, false);
      const sign = window.MedicalCityTextures.makeSignboardMesh(`${item.id} MONITOR`, 'CHECK VITALS [E]', '#92400e', '#fef08a', 2.4, 0.52);
      sign.position.set(0, 2.35, 0); g.add(sign);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.06, 8, 24), mats.amberGlow.clone());
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.08; g.add(ring);
      worldGroup.add(g); item.ring = ring; item.mesh = g;
      addBoxCollider(item.x - 0.7, item.x + 0.7, item.z - 0.5, item.z + 0.5, 0, 4);
    });
    nurseSurfaces.forEach((item) => {
      const g = new THREE.Group(); g.position.set(item.x, 0, item.z);
      addBox(g, 1.7, 0.14, 1.1, mats.white, 0, 0.9, 0, false);
      addBox(g, 0.12, 0.9, 0.12, mats.metal, -0.7, 0.45, -0.4, false);
      addBox(g, 0.12, 0.9, 0.12, mats.metal, 0.7, 0.45, 0.4, false);
      const sign = window.MedicalCityTextures.makeSignboardMesh(`${item.id} TABLE`, 'STERILIZE [E]', '#991b1b', '#ffe4e6', 2.4, 0.52);
      sign.position.set(0, 1.75, 0); g.add(sign);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.06, 8, 24), mats.redGlow.clone());
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.08; g.add(ring);
      worldGroup.add(g); item.ring = ring; item.mesh = g;
      addBoxCollider(item.x - 0.9, item.x + 0.9, item.z - 0.6, item.z + 0.6, 0, 4);
    });

    // Roadside Trauma Pickup Patients (Grounded on Stretcher with Legs!)
    const pickupPatient = new THREE.Group();
    pickupPatient.position.set(-42, 0, 106);
    [[-0.55, -0.9], [0.55, -0.9], [-0.55, 0.9], [0.55, 0.9]].forEach(([lx, lz]) => {
      addBox(pickupPatient, 0.1, 0.5, 0.1, mats.metal, lx, 0.25, lz, false);
    });
    addBox(pickupPatient, 1.4, 0.15, 2.3, mats.metal, 0, 0.52, 0, false);
    addBox(pickupPatient, 1.25, 0.18, 2.1, mats.white, 0, 0.68, 0, false);
    const roadHuman = buildDetailedHuman({ skin: 0xd9a066, outfitColor: 0xdc2626, lyingFlatOnBed: true });
    roadHuman.position.set(0, 0.02, -0.18);
    pickupPatient.add(roadHuman);
    const pickupTag = window.MedicalCityTextures.makeSignboardMesh('TRAUMA PICKUP (108)', 'STABILIZE & TRANSPORT', '#b91c1c', '#ffffff', 3.6, 0.7);
    pickupTag.position.set(0, 2.1, 0); pickupPatient.add(pickupTag);
    worldGroup.add(pickupPatient);

    const metroPatient = pickupPatient.clone();
    metroPatient.position.set(90, 0, 106);
    worldGroup.add(metroPatient);

    const routeMarkers = [[-42, 106], [28, 35], [90, 106]].map(([mx, mz]) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.32, 8, 24), mats.greenGlow);
      m.rotation.x = -Math.PI / 2; m.position.set(mx, 0.32, mz); m.visible = false;
      worldGroup.add(m); return m;
    });

    const gpsBeacon = new THREE.Group();
    gpsBeacon.visible = false;
    worldGroup.add(gpsBeacon);

    // 3D Subtle Ground Cyan Route Line (No yellow floating bubbles!)
    const gpsLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.24, 0), new THREE.Vector3(0, 0.24, 1)]);
    const gpsLineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
    const gpsRouteLine = new THREE.Line(gpsLineGeo, gpsLineMat);
    gpsRouteLine.frustumCulled = false;
    worldGroup.add(gpsRouteLine);

    const gpsRouteDots = new THREE.Group();
    gpsRouteDots.visible = false;
    worldGroup.add(gpsRouteDots);

    function updateGpsRouteLine(px, pz, gx, gz, show) {
      gpsRouteLine.visible = !!show;
      gpsRouteDots.visible = false;
      if (!show) return;
      const posAttr = gpsLineGeo.attributes && gpsLineGeo.attributes.position;
      if (posAttr && typeof posAttr.setXYZ === 'function') {
        posAttr.setXYZ(0, px, 0.24, pz);
        posAttr.setXYZ(1, gx, 0.24, gz);
        posAttr.needsUpdate = true;
      }
    }

    const interactiveStations = {
      reception: { x: 0, z: 14, floor: 0, radius: 4.5 },
      fmgeBoard: { x: 8.5, z: 14, floor: 0, radius: 3.8 },
      elevator: { x: 0, z: -12.2, floor: 'any', radius: 4.5 },
      microscopeBench: { x: 75, z: -15, floor: 0, radius: 4.5 },
      ncertBookshelf: { x: -79.5, z: -17, floor: 0, radius: 4.2 },
      neetTerminal: { x: -71.5, z: -15, floor: 0, radius: 4.2 },
      anatomyHall: { x: -81.5, z: -9.5, floor: 0, radius: 4.2 },
      pharmacyQueue: { x: -10.5, z: 2.8, floor: 0, radius: 4.2 },
      icuMonitor: { x: -15, z: -15, floor: 0, radius: 4.2 },
      radiologyStation: { x: 40, z: -15, floor: 0, radius: 4.2 }
    };

    // Render all queued contact shadows in a single InstancedMesh draw call (lighting-shadows-advanced.md)
    if (contactShadowItems.length > 0) {
      const shInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mats.contactShadow, contactShadowItems.length);
      shInst.frustumCulled = false;
      const _shD = new THREE.Object3D();
      contactShadowItems.forEach((s, idx) => {
        _shD.position.set(s.x, s.y, s.z);
        _shD.rotation.set(-Math.PI / 2, 0, 0);
        _shD.scale.set(s.sx, s.sz, 1);
        _shD.updateMatrix();
        shInst.setMatrixAt(idx, _shD.matrix);
      });
      shInst.instanceMatrix.needsUpdate = true;
      worldGroup.add(shInst);
    }
    worldGroup.updateMatrixWorld(true);

    return {
      worldGroup, skyMat, cloudGroup, colliders, solidMeshes, checkWallCollision, pushOutOfColliders, getWalkableSurfaceY,
      buildDetailedHuman, buildHandEquipment, sittableSeats, updateWalkingNpcs,
      boomPivot, doorSlideL, doorSlideR, heliRotor, metroTrain,
      storyNpcs, roamingNpcs, worldPatients, nurseObservations, nurseSurfaces,
      pickupPatient, metroPatient, routeMarkers, gpsBeacon, anatRing, updateGpsRouteLine, interactiveStations, mats
    };
  }

  window.MedicalCityWorld = { buildWorld };
})();
