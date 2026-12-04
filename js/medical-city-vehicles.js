/*
 * Medical City 3D — Drivable Vehicle Fleet, Physics & AI Traffic
 * Supports GTA-style Enter/Exit [F], velocity/braking/steering physics,
 * AABB collision response, siren lightbars, wheel rotation, and animated Delhi Metro.
 */
(function initMedicalCityVehicles() {
  'use strict';

  function createVehiclesSystem(scene, worldGroup, texLib, checkColliderFn) {
    const vehicles = [];
    const mats = {
      white: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.1 }),
      red: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.12 }),
      teal: new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4, metalness: 0.15 }),
      green: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 }),
      yellow: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.48 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.72 }),
      glass: new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.72 }),
      blueGlow: new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1d4ed8, emissiveIntensity: 0.9 }),
      redGlow: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.9 }),
      headlight: new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
    };

    function addBox(parent, w, h, d, mat, x, y, z) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    function addWheel(parent, radius, width, x, y, z, isFront) {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, z);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 16), mats.dark);
      tire.rotation.z = Math.PI / 2;
      pivot.add(tire);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, width + 0.03, 10), mats.metal);
      hub.rotation.z = Math.PI / 2;
      pivot.add(hub);
      parent.add(pivot);
      return { pivot, tire, isFront: Boolean(isFront), radius };
    }

    // 1. CATS 108 ALS Ambulance
    function buildAmbulance(x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const bodyPivot = new THREE.Group();
      g.add(bodyPivot);

      addBox(bodyPivot, 3.2, 2.3, 4.4, mats.white, 0, 1.8, -0.9); // Rear patient compartment
      addBox(bodyPivot, 3.0, 1.85, 2.2, mats.white, 0, 1.58, 2.2); // Front cab
      addBox(bodyPivot, 3.26, 0.45, 6.62, mats.red, 0, 1.35, 0.05); // Reflective stripe
      addBox(bodyPivot, 2.55, 1.05, 0.1, mats.glass, 0, 1.98, 3.31); // Windscreen
      addBox(bodyPivot, 1.1, 0.25, 0.3, mats.headlight, -0.95, 1.0, 3.32);
      addBox(bodyPivot, 1.1, 0.25, 0.3, mats.headlight, 0.95, 1.0, 3.32);

      // Medical cross on sides
      [-1.63, 1.63].forEach((sx) => {
        addBox(bodyPivot, 0.06, 0.95, 0.28, mats.red, sx, 2.2, -0.9);
        addBox(bodyPivot, 0.06, 0.28, 0.95, mats.red, sx, 2.2, -0.9);
      });

      const beaconBlue = addBox(bodyPivot, 0.85, 0.26, 0.36, mats.blueGlow, 0.65, 3.05, 1.9);
      const beaconRed = addBox(bodyPivot, 0.85, 0.26, 0.36, mats.redGlow, -0.65, 3.05, 1.9);

      const sign = window.MedicalCityTextures.makeSignboardMesh('108 EMERGENCY', 'RAPID ALS AMBULANCE', '#b91c1c', '#ffffff', 3.1, 0.52);
      sign.position.set(0, 2.68, 3.35);
      bodyPivot.add(sign);

      const wheels = [
        addWheel(g, 0.62, 0.36, -1.6, 0.62, 2.15, true),
        addWheel(g, 0.62, 0.36, 1.6, 0.62, 2.15, true),
        addWheel(g, 0.62, 0.36, -1.6, 0.62, -2.05, false),
        addWheel(g, 0.62, 0.36, 1.6, 0.62, -2.05, false)
      ];

      worldGroup.add(g);
      return {
        id: 'ambulance',
        name: '108 ALS Ambulance',
        type: 'ambulance',
        mesh: g,
        bodyPivot,
        wheels,
        beacons: [beaconBlue, beaconRed],
        hasSiren: true,
        sirenOn: false,
        speed: 0,
        maxSpeed: 19,
        reverseSpeed: 8,
        accel: 11,
        brake: 28,
        turnRate: 1.55,
        radius: 2.3,
        steerAngle: 0,
        lean: 0
      };
    }

    // 2. 108 Rapid Response Medical Bike
    function buildMedicalBike(x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const bodyPivot = new THREE.Group();
      g.add(bodyPivot);

      addBox(bodyPivot, 0.55, 0.58, 1.75, mats.red, 0, 0.92, 0); // Frame/tank
      addBox(bodyPivot, 0.52, 0.25, 0.72, mats.dark, 0, 1.15, -0.2); // Seat
      addBox(bodyPivot, 0.72, 0.55, 0.55, mats.white, 0, 1.25, -0.82); // Medkit rear box
      addBox(bodyPivot, 1.05, 0.1, 0.12, mats.metal, 0, 1.42, 0.72); // Handlebars
      addBox(bodyPivot, 0.42, 0.46, 0.16, mats.glass, 0, 1.56, 0.86); // Windscreen
      addBox(bodyPivot, 0.26, 0.2, 0.14, mats.headlight, 0, 1.18, 0.95);
      const beaconRed = addBox(bodyPivot, 0.22, 0.22, 0.22, mats.redGlow, 0, 1.66, -0.82);

      const wheels = [
        addWheel(g, 0.44, 0.2, 0, 0.44, 0.92, true),
        addWheel(g, 0.44, 0.22, 0, 0.44, -0.88, false)
      ];

      worldGroup.add(g);
      return {
        id: 'bike',
        name: '108 Rapid Response Bike',
        type: 'bike',
        mesh: g,
        bodyPivot,
        wheels,
        beacons: [beaconRed],
        hasSiren: true,
        sirenOn: false,
        speed: 0,
        maxSpeed: 22,
        reverseSpeed: 6,
        accel: 13,
        brake: 30,
        turnRate: 1.8,
        radius: 1.2,
        steerAngle: 0,
        lean: 0
      };
    }

    // 3. Medical Director / Trauma SUV
    function buildMedicalSUV(x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const bodyPivot = new THREE.Group();
      g.add(bodyPivot);

      addBox(bodyPivot, 2.45, 1.05, 4.8, mats.white, 0, 1.05, 0);
      addBox(bodyPivot, 2.25, 0.88, 2.8, mats.white, 0, 1.98, -0.35);
      addBox(bodyPivot, 2.48, 0.24, 4.82, mats.teal, 0, 0.95, 0);
      addBox(bodyPivot, 2.02, 0.68, 0.08, mats.glass, 0, 1.95, 1.08);
      addBox(bodyPivot, 0.42, 0.2, 0.12, mats.headlight, -0.82, 1.05, 2.42);
      addBox(bodyPivot, 0.42, 0.2, 0.12, mats.headlight, 0.82, 1.05, 2.42);
      const beaconBlue = addBox(bodyPivot, 0.8, 0.18, 0.28, mats.blueGlow, 0, 2.52, -0.2);

      const wheels = [
        addWheel(g, 0.48, 0.28, -1.25, 0.48, 1.55, true),
        addWheel(g, 0.48, 0.28, 1.25, 0.48, 1.55, true),
        addWheel(g, 0.48, 0.28, -1.25, 0.48, -1.55, false),
        addWheel(g, 0.48, 0.28, 1.25, 0.48, -1.55, false)
      ];

      worldGroup.add(g);
      return {
        id: 'suv',
        name: 'Medical Rapid SUV',
        type: 'suv',
        mesh: g,
        bodyPivot,
        wheels,
        beacons: [beaconBlue],
        hasSiren: true,
        sirenOn: false,
        speed: 0,
        maxSpeed: 20,
        reverseSpeed: 9,
        accel: 12,
        brake: 28,
        turnRate: 1.65,
        radius: 1.9,
        steerAngle: 0,
        lean: 0
      };
    }

    // 4. Delhi CNG Auto-Rickshaw
    function buildAutoRickshaw(x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const bodyPivot = new THREE.Group();
      g.add(bodyPivot);

      addBox(bodyPivot, 1.7, 0.95, 2.7, mats.green, 0, 0.85, 0);
      addBox(bodyPivot, 1.65, 0.85, 2.2, mats.yellow, 0, 1.72, -0.15);
      addBox(bodyPivot, 1.38, 0.65, 0.08, mats.glass, 0, 1.62, 0.98);
      addBox(bodyPivot, 0.34, 0.2, 0.12, mats.headlight, 0, 0.95, 1.38);

      const wheels = [
        addWheel(g, 0.36, 0.2, 0, 0.36, 1.05, true),
        addWheel(g, 0.36, 0.22, -0.88, 0.36, -0.92, false),
        addWheel(g, 0.36, 0.22, 0.88, 0.36, -0.92, false)
      ];

      worldGroup.add(g);
      return {
        id: 'auto',
        name: 'City CNG Auto',
        type: 'auto',
        mesh: g,
        bodyPivot,
        wheels,
        beacons: [],
        hasSiren: false,
        sirenOn: false,
        speed: 0,
        maxSpeed: 16,
        reverseSpeed: 6,
        accel: 10,
        brake: 25,
        turnRate: 1.75,
        radius: 1.4,
        steerAngle: 0,
        lean: 0
      };
    }

    const initialVehicleSpawns = [
      { id: 'ambulance', x: 28, z: 35, ry: 0 },
      { id: 'bike', x: 13, z: 42, ry: 0 },
      { id: 'suv', x: -17, z: 42, ry: 0 },
      { id: 'auto', x: -12, z: 98, ry: 0 }
    ];
    vehicles.push(buildAmbulance(28, 35));
    vehicles.push(buildMedicalBike(13, 42));
    vehicles.push(buildMedicalSUV(-17, 42));
    vehicles.push(buildAutoRickshaw(-12, 98));

    // AI City Traffic (patrolling loop on avenues)
    const trafficCars = [];
    function spawnTrafficCar(colorHex, startX, startZ, dirX, dirZ) {
      const car = new THREE.Group();
      car.position.set(startX, 0, startZ);
      addBox(car, 2.1, 0.85, 4.1, new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 }), 0, 0.78, 0);
      addBox(car, 1.85, 0.68, 2.1, mats.white, 0, 1.52, -0.15);
      addBox(car, 0.35, 0.18, 0.1, mats.headlight, -0.7, 0.78, 2.08);
      addBox(car, 0.35, 0.18, 0.1, mats.headlight, 0.7, 0.78, 2.08);
      addWheel(car, 0.4, 0.22, -1.05, 0.4, 1.3, false);
      addWheel(car, 0.4, 0.22, 1.05, 0.4, 1.3, false);
      addWheel(car, 0.4, 0.22, -1.05, 0.4, -1.3, false);
      addWheel(car, 0.4, 0.22, 1.05, 0.4, -1.3, false);
      worldGroup.add(car);
      trafficCars.push({ mesh: car, dirX, dirZ, speed: 9.5, baseSpeed: 9.5 });
    }
    spawnTrafficCar(0x0284c7, -85, 27, 1, 0);
    spawnTrafficCar(0xf59e0b, 85, 109, -1, 0);

    // Animated Rooftop Helicopter Rotor + Moving Metro reference
    let heliRotor = null;
    let metroTrain = null;

    function registerAnimatedProps(rotor, train) {
      heliRotor = rotor;
      metroTrain = train;
    }

    function updateVehiclePhysics(v, input, dt, activeSirenPriority) {
      const throttle = input.throttle; // -1..1
      const steer = input.steer; // -1..1
      const brakeBtn = input.handbrake;

      if (throttle > 0.05) {
        v.speed += v.accel * throttle * dt;
      } else if (throttle < -0.05) {
        if (v.speed > 1.0) {
          v.speed -= v.brake * 1.2 * dt;
        } else {
          v.speed += v.accel * 0.65 * throttle * dt;
        }
      } else {
        // Rolling drag
        v.speed *= Math.pow(0.18, dt);
        if (Math.abs(v.speed) < 0.08) v.speed = 0;
      }

      if (brakeBtn) {
        v.speed *= Math.pow(0.02, dt);
      }

      v.speed = Math.max(-v.reverseSpeed, Math.min(v.maxSpeed, v.speed));

      // Speed-sensitive steering
      const speedFactor = Math.min(1, Math.abs(v.speed) / 6);
      const revSign = v.speed >= -0.2 ? 1 : -1;
      v.steerAngle = THREE.MathUtils.lerp(v.steerAngle, steer * 0.48, dt * 10);
      v.mesh.rotation.y += steer * v.turnRate * speedFactor * revSign * dt;

      // Movement with axis-separated collider checks so vehicles NEVER pass through buildings!
      const moveDist = v.speed * dt;
      const vx = Math.sin(v.mesh.rotation.y) * moveDist;
      const vz = Math.cos(v.mesh.rotation.y) * moveDist;

      const impactSpeed = Math.abs(v.speed);
      let nx = v.mesh.position.x + vx;
      let nz = v.mesh.position.z + vz;
      let hitWall = false;
      let hitTraffic = false;

      if (Math.abs(nx) > 130 || checkColliderFn(nx, v.mesh.position.z, 0, v.radius)) {
        nx = v.mesh.position.x;
        hitWall = true;
      }
      if (Math.abs(nz) > 130 || checkColliderFn(nx, nz, 0, v.radius)) {
        nz = v.mesh.position.z;
        hitWall = true;
      }

      // Dynamic collision vs moving city traffic cars
      for (let i = 0; i < trafficCars.length; i++) {
        const tc = trafficCars[i];
        if (Math.hypot(nx - tc.mesh.position.x, nz - tc.mesh.position.z) < v.radius + 1.85) {
          hitTraffic = true;
          nx = v.mesh.position.x - vx * 1.4;
          nz = v.mesh.position.z - vz * 1.4;
          v.speed *= -0.4;
          break;
        }
      }

      if (hitWall) {
        v.speed *= -0.35;
      }

      // Speed breaker vertical bump
      let bumpY = 0;
      if ((Math.abs(nx) < 9 && (Math.abs(nz - 85) < 1.1 || Math.abs(nz - 45) < 1.1)) ||
          (Math.abs(nz - 30) < 8 && (Math.abs(nx - 50) < 1.1 || Math.abs(nx + 50) < 1.1))) {
        bumpY = Math.min(0.24, Math.abs(v.speed) * 0.012);
      }

      v.mesh.position.set(nx, bumpY, nz);

      // Bike lean & body suspension pitch
      const targetLean = v.type === 'bike' ? -steer * speedFactor * 0.34 : -steer * speedFactor * 0.05;
      v.lean = THREE.MathUtils.lerp(v.lean, targetLean, dt * 8);
      v.bodyPivot.rotation.z = v.lean;
      v.bodyPivot.rotation.x = THREE.MathUtils.lerp(v.bodyPivot.rotation.x, -throttle * 0.035, dt * 6);

      // Wheel spin & steering visual
      v.wheels.forEach((w) => {
        w.tire.rotation.x += moveDist / w.radius;
        if (w.isFront) w.pivot.rotation.y = v.steerAngle;
      });

      // Siren lightbar animation
      if (v.beacons.length > 0) {
        const t = performance.now() * 0.012;
        v.beacons.forEach((b, idx) => {
          if (v.sirenOn || activeSirenPriority) {
            const on = Math.sin(t + idx * Math.PI) > 0;
            b.material.emissiveIntensity = on ? 1.8 : 0.15;
          } else {
            b.material.emissiveIntensity = 0.25;
          }
        });
      }

      return { hitWall, hitTraffic, impactSpeed, speedKmh: Math.round(Math.abs(v.speed) * 3.2) };
    }

    function resetVehicles() {
      vehicles.forEach((v) => {
        const sp = initialVehicleSpawns.find((s) => s.id === v.id);
        if (sp) v.mesh.position.set(sp.x, 0, sp.z);
        v.mesh.rotation.set(0, sp ? sp.ry : 0, 0);
        v.bodyPivot.rotation.set(0, 0, 0);
        v.speed = 0;
        v.steerAngle = 0;
        v.lean = 0;
        v.sirenOn = false;
      });
      if (trafficCars[0]) trafficCars[0].mesh.position.set(-85, 0, 27);
      if (trafficCars[1]) trafficCars[1].mesh.position.set(85, 0, 109);
    }

    function updateAmbientTraffic(dt, activeVehicle) {
      // Traffic loop along cross & north avenues (yields to sirens & obstacles so zero phantom start crashes!)
      trafficCars.forEach((c) => {
        const sirenNear = activeVehicle && activeVehicle.sirenOn &&
          c.mesh.position.distanceTo(activeVehicle.mesh.position) < 22;
        const obstacleAhead = vehicles.some((v) => {
          const dz = Math.abs(v.mesh.position.z - c.mesh.position.z);
          const dx = (v.mesh.position.x - c.mesh.position.x) * c.dirX;
          return dz < 4.5 && dx > 0 && dx < 9.5;
        });
        const targetSpeed = obstacleAhead ? 0 : (sirenNear ? 1.5 : c.baseSpeed);
        c.speed = THREE.MathUtils.lerp(c.speed, targetSpeed, dt * (obstacleAhead ? 8 : 3));
        c.mesh.position.x += c.dirX * c.speed * dt;
        c.mesh.rotation.y = c.dirX > 0 ? Math.PI / 2 : -Math.PI / 2;
        if (c.mesh.position.x > 118) c.mesh.position.x = -118;
        if (c.mesh.position.x < -118) c.mesh.position.x = 118;
      });

      if (heliRotor) {
        heliRotor.rotation.y += dt * 7.5;
      }

      if (metroTrain) {
        const t = performance.now() * 0.00028;
        metroTrain.position.x = Math.sin(t) * 98;
      }
    }

    function findNearestVehicle(pos, maxDist) {
      let best = null;
      let bestD = maxDist || 5.2;
      vehicles.forEach((v) => {
        const d = Math.hypot(pos.x - v.mesh.position.x, pos.z - v.mesh.position.z);
        if (d < bestD) {
          bestD = d;
          best = v;
        }
      });
      return best;
    }

    return {
      vehicles,
      trafficCars,
      resetVehicles,
      updateVehiclePhysics,
      updateAmbientTraffic,
      findNearestVehicle,
      registerAnimatedProps
    };
  }

  window.MedicalCityVehicles = { createVehiclesSystem };
})();
