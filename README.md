# Medical City 3D — Open-World Medical & NEET/MBBS Simulation

Medical City 3D is a browser-based, mobile- and desktop-optimized open-world medical simulation built with HTML, CSS, JavaScript, and Three.js r128.

## Key Features

- **GTA-Style Live Character Switching (`Tab` / `CHAR` button):** Switch seamlessly between **Dr. Aarav (Resident Doctor)**, **Paramedic Vikram (108 Emergency)**, **Dr. Meera (Lab Pathologist)**, and **Sister Kavita (Senior ICU Nurse)**.
- **4 Drivable Vehicles with Collision & Driving Physics (`F` / `DRIVE` button):** Drive the **108 ALS Ambulance**, **108 Rapid Response Bike**, **Medical Rapid SUV**, and **Delhi CNG Auto-Rickshaw** with real acceleration, braking, steering, siren priority (`H`), and AABB collision response.
- **Interactive Compound Microscope & Labs:** Inspect 8 textbook-verified slides (*Plasmodium* Malaria, Sickle Cell Anemia, Iron Deficiency Anemia, Dengue Thrombocytopenia, Neutrophilic Leukocytosis, Gram-Positive Cocci, Gram-Negative Bacilli, Normal Blood Smear) with `10x / 40x / 100x Oil` magnification, real optical Focus Knob, Stage Pan, and Lab Quizzes.
- **5 Playable Campaign Levels + Open-World Free Roam:** Doctor Clinical Rounds, Nurse ICU & Infection Control, 108 Golden-Hour Ambulance Rescue (WHO ABCDE), Pathology Microscopy, and Mega Code Blue multi-character finale.
- **Zero-Lag Optimization:** Procedural Canvas PBR textures (no missing SVG 404s), 2-light shader pipeline, throttled minimap & conditional ICU canvas rendering, adaptive FPS governor, and full multi-touch mobile controls.

## Run Locally

```bash
npm start
# or
python -m http.server 8080
```
