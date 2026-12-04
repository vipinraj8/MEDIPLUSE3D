# 🩺 MedPulse 3D — Hospital Practical & Medical College Sim

**Created by [Vipin](https://github.com/vipinbytes) (`@x_vipinraj_x`)**

MedPulse 3D is a mobile- and desktop-ready 3D open-world **Hospital Practical Simulation** + separate **Medical College & NExT PG Study Hub** built with Three.js (`r128`), HTML5 Canvas, and WebGL.

> ⚠️ **Educational Disclaimer:** Created purely for fun and educational simulation purposes only. Do NOT take any real-world medical diagnosis, prescription, or clinical advice from this game.

---

## 📱 Download Android APK / Play on Mobile

### 1. Direct GitHub APK Download (Releases & Actions)
- **GitHub Releases APK (All 10 Levels + Level 6 COVID-19 Mode Included):** Check the [**Releases page**](https://github.com/vipinraj8/MedicalCity/releases) to download `MedPulse3D-debug.apk`.
- **Auto-Build APK on GitHub:** This repository includes [`.github/workflows/build-apk.yml`](.github/workflows/build-apk.yml) (Capacitor + Gradle Android build) which bundles all 10 campaign levels (including **Level 6 COVID-19 Isolation Mode**), **Medical College Study Hub**, and all assets into `MedPulse3D-debug.apk`. Pushing a `v*` tag or running **Actions -> Build Android APK (MedPulse 3D) -> Run workflow** automatically compiles & publishes the APK.

### 2. Local Android APK Build (Optional)
```bash
mkdir -p www && cp index.html manifest.json www/ && cp -r js assets www/
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "MedPulse 3D" "com.vipinbytes.medpulse3d" --web-dir=www
npx cap add android && npx cap sync android
cd android && ./gradlew assembleDebug
```

### 3. Instant Fullscreen Mobile Web App (No APK Needed)
Open the hosted site on Android Chrome -> tap **🏥 HOSPITAL PRACTICAL MODE** (auto-triggers Fullscreen + Landscape lock) or choose **Add to Home Screen** (`manifest.json` fullscreen mode).

---

## 🏥 Two Dedicated Modes

### 1. 🏥 Hospital Practical Mode (10 Progressive Levels + Free Roam)
- **Custom Character Name & Role Rules:** Enter & save your name on the Home screen. Doctor role prefixes `Dr.`; Nurse & Paramedic use normal names.
- **Realistic Nurse vs Doctor Scope:** Patients **refuse clinical diagnosis/treatment from Nurse** (no exam questions on patients in Nurse role!) — Nurses handle **Vitals Monitors (`OBS-01..03`)**, **Sterile Tables (`CLN-01..02`)**, and **ICU Defibrillation** with randomized basic vitals/CSSD questions!
- **Multi-Floor Hospital Interior:** Ground floor OPD Rooms 1–3, ER Trauma Bays 1–2, ICU, Radiology (`X-Ray/CT`), Reception Cash Counter, **Enclosed Stairways (Sidiyan)** with side walls, visible **Stainless Steel Hospital Lift (`G | 1 | H`)**, **1st Floor Inpatient & Post-Op Wards 1–4**, Rooftop Helipad, **Hospital Medicine Counter & CarePlus Pharmacy Queues (Line)**, Pathology Lab, and Medical Library.
- **Shuffled Verified Clinical Questions & Equipment Check:** Match the right carried 3D tool (`Stethoscope`, `MedTorch`, `First-Aid Kit`, `Sample Vial`) and answer shuffled clinical & vital questions checked against standard medical guidelines.
- **4 Drivable Vehicles (`F`):** `108 ALS Ambulance`, `108 Rapid Bike`, `Medical SUV`, `CNG Auto` with yield-aware city traffic and collision physics.
- **Mobile Touch UX:** Semi-transparent virtual joystick, **RUN** toggle button, **E / DRIVE / JUMP / TOOL**, **👁️ Hide** clean fullscreen toggle, compact mobile landscape consultation/story UI, and auto-hiding mission briefing banner.

### 2. 🎓 Medical College Mode (NExT PG & MBBS Study Hub)
- Separated completely from practical hospital gameplay — accessible directly from Home Screen or `☰ Menu -> 🎓 College Study (NExT)`.
- **NMC NExT Framework Rules:** NExT Step 1 (Theory CBT before CRMI) & Step 2 (Practical OSCE), plus active NEET-PG / INI-CET status.
- **Subject Modules + Shuffled NExT PG MCQs:** *Anatomy & Physiology*, *Biochemistry & Pathology*, *Microbiology & Pharmacology*, and *Medicine, Surgery & Emergency* with clinical pearls, instant answer explanations, and **Official Reference Biology PDFs**.

---

## 📸 Screenshots

| Clinical Consultation & Vitals | Compound Microscope Lab (Level 5) |
| :---: | :---: |
| ![Clinical Consultation](screenshots/playtest_clinical_consultation.png) | ![Microscope Lab](screenshots/playtest_microscope_lab.png) |

| 108 Ambulance & Campus | Mobile Touch Layout & Start Flow |
| :---: | :---: |
| ![Driving 108 Ambulance](screenshots/playtest_driving_ambulance.png) | ![Level Start & Mobile View](screenshots/playtest_level3_start.png) |

---

## 💻 Run Locally

```bash
npm start
# or
python -m http.server 8095
```
