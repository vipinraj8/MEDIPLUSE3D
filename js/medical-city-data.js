/*
 * MedPulse 3D — Roles, Custom Player Name Support,
 * Fictional Vitalis City Patients, NCERT PDFs & Sequential 10 Levels
 */
(function initMedicalCityData() {
  'use strict';

  const CHARACTER_ROSTER = {
    doctor: {
      id: 'doctor',
      title: 'Resident Doctor',
      short: 'DOCTOR',
      icon: 'MD',
      color: '#38bdf8',
      isFemale: false,
      speedWalk: 3.8,
      speedRun: 5.8,
      specialty: 'OPD Diagnosis, Stethoscope & Cardiac Care'
    },
    paramedic: {
      id: 'paramedic',
      title: '108 Paramedic',
      short: 'PARAMEDIC',
      icon: '108',
      color: '#fb7185',
      isFemale: false,
      speedWalk: 4.1,
      speedRun: 6.3,
      specialty: 'WHO ABCDE Triage & 108 Ambulance / Bike Rescue'
    },
    pathologist: {
      id: 'pathologist',
      title: 'Lab Pathologist',
      short: 'PATHOLOGIST',
      icon: 'LAB',
      color: '#a78bfa',
      isFemale: true,
      speedWalk: 3.7,
      speedRun: 5.6,
      specialty: '100x Oil Microscope, Malaria, Sickle Cell & Gram Stain'
    },
    nurse: {
      id: 'nurse',
      title: 'Senior ICU Nurse',
      short: 'ICU NURSE',
      icon: 'RN',
      color: '#34d399',
      isFemale: true,
      speedWalk: 3.9,
      speedRun: 6.0,
      specialty: 'ICU Defibrillator, Vitals & Sterile Control'
    }
  };

  const STORY_NPCS = [
    { id: 'chief', name: 'Chief Medical Officer', role: 'Hospital Mentor', x: -5, z: 16, skin: 0xd9a066, outfit: 0xf8fafc, pants: 0x1e293b, isFemale: false, line: 'Welcome to Apex General Hospital. Har level me clinical accuracy aur sahi triage zaroori hai!' },
    { id: 'cardio', name: 'Cardiology Specialist', role: 'Partner Story', x: 5, z: 54, skin: 0xf1c27d, outfit: 0xf472b6, pants: 0x1e293b, isFemale: true, line: 'Fountain ke paas thodi der rukoge? Mujhe ek urgent cardiac/asthma case me tumhari help chahiye.' },
    { id: 'lib_guide', name: 'Library Coordinator', role: 'Library Guide', x: -75, z: -8, skin: 0xd9a066, outfit: 0x0284c7, pants: 0x334155, isFemale: false, line: 'Medical Library me Class 11 & 12 ki original Biology PDFs rakhi hain, zaroor check karna.' },
    { id: 'er_lead', name: 'ER Coordinator', role: 'Trauma Bay', x: 24, z: 22, skin: 0xc68642, outfit: 0xeab308, pants: 0x1e293b, isFemale: false, line: '108 Ambulance ready hai! North Avenue par emergency call aayi hai.' },
    { id: 'pharma', name: 'CarePlus Pharmacist', role: 'Pharmacy Desk', x: -25, z: 45, skin: 0xf1c27d, outfit: 0x10b981, pants: 0x1e293b, isFemale: true, line: 'Dengue me kabhi Aspirin ya NSAIDs mat dena, sirf Paracetamol aur ORS safe hai.' }
  ];

  // Unified 10-Mission Story Mode (1st Year Student -> Chief Resident)
  const UNIFIED_MISSIONS = [
    {
      id: 1,
      tier: 1,
      rankLabel: '1st Year Student',
      tierLabel: 'STORY ACT I: MEDICAL STUDENT YEARS',
      code: 'Mission 01',
      shortTitle: "Freshers' Orientation & Anatomy Hall",
      tag: '1st Year Student',
      role: 'doctor',
      isStudentPhase: true,
      reqId: null,
      xpReward: 150,
      cashReward: 1000,
      campusPinId: 'mamc',
      storyText: 'Day one on campus—find your footing in the medical college and learn the human body\'s structure before clinical duty.',
      instructionsText: 'Walk to the Anatomy Hall waypoint (-81.5, -9.5), inspect the 3D skeleton/organ specimen, and log 3 anatomical landmarks.',
      whoYouAre: '{PLAYER} - 1st-Year Medical Student (MAMC Anatomy Campus).',
      whatToDo: 'Walk to the Anatomy Hall (-81.5, -9.5), inspect the 3D skeleton specimen, and log 3 anatomical landmarks.',
      spawn: { x: -75, z: 6, floor: 0 },
      gpsTarget: { x: -81.5, z: -9.5, label: 'MAMC Anatomy Hall (Skeleton)' }
    },
    {
      id: 2,
      tier: 1,
      rankLabel: '2nd Year Para-Clinical',
      tierLabel: 'STORY ACT I: MEDICAL STUDENT YEARS',
      code: 'Mission 02',
      shortTitle: 'Pathology Lab & Blood Smear',
      tag: '2nd Year Para-Clinical',
      role: 'pathologist',
      isStudentPhase: true,
      reqId: 1,
      xpReward: 250,
      cashReward: 1500,
      campusPinId: 'ucms',
      storyText: 'A ward sample arrives with suspected infection; use lab precision to read what the naked eye misses.',
      instructionsText: 'Enter the Pathology Lab (75, -15), open the Microscope tool, scan the slide sample, and confirm the smear finding.',
      whoYouAre: '{PLAYER} - 2nd-Year Para-Clinical Student (UCMS Pathology Lab).',
      whatToDo: 'Enter Pathology Lab (75, -15), use the Compound Microscope, scan the blood smear slide, and verify the finding.',
      spawn: { x: 75, z: 4, floor: 0 },
      gpsTarget: { x: 75, z: -15, label: 'UCMS Pathology Microscope' }
    },
    {
      id: 3,
      tier: 1,
      rankLabel: '2nd Year Pharmacology & Vitals',
      tierLabel: 'STORY ACT I: MEDICAL STUDENT YEARS',
      code: 'Mission 03',
      shortTitle: 'Vitals Station & OPD Triage',
      tag: '2nd Year Vitals',
      role: 'nurse',
      isStudentPhase: true,
      reqId: 2,
      xpReward: 350,
      cashReward: 2000,
      campusPinId: 'safdarjung',
      storyText: 'Crowded OPD queues need accurate baseline readings before any doctor can examine the patient.',
      instructionsText: 'Go to the Vitals Stations (OBS-01, OBS-02, OBS-03), check BP, pulse, and temperature for 3 waiting patients, and record their charts.',
      whoYouAre: '{PLAYER} - 2nd-Year Clinical Posting Student (Safdarjung OPD Vitals).',
      whatToDo: 'Record BP, pulse, and temperature at 3 Glowing Vitals Stations (OBS-01, OBS-02, OBS-03) and save all 3 charts.',
      spawn: { x: 0, z: 20, floor: 0 },
      gpsTarget: { x: -12, z: 10, label: 'Vitals Station OBS-01' }
    },
    {
      id: 4,
      tier: 1,
      rankLabel: '3rd Year Clinical Ward',
      tierLabel: 'STORY ACT I: MEDICAL STUDENT YEARS',
      code: 'Mission 04',
      shortTitle: 'Clinical History & Stethoscope Check',
      tag: '3rd Year Clinical Ward',
      role: 'doctor',
      isStudentPhase: true,
      reqId: 3,
      xpReward: 450,
      cashReward: 2500,
      campusPinId: 'aiims',
      storyText: 'Step onto the ward floor and listen closely to breath and heart sounds to separate routine fever from chest issues.',
      instructionsText: 'Approach the assigned ward/OPD patient (-28, 12), equip the Stethoscope [1], check heart/lung sounds, and select the matching clinical note.',
      whoYouAre: '{PLAYER} - 3rd-Year Clinical Ward Clerk (AIIMS Ward Posting).',
      whatToDo: 'Equip Stethoscope [1], approach the OPD/Ward patient (-28, 12), listen to heart/lung sounds in exam, and record the matching clinical note.',
      spawn: { x: 0, z: 18, floor: 0 },
      gpsTarget: { x: -28, z: 12, label: 'Ward Patient (Stethoscope Check)' }
    },
    {
      id: 5,
      tier: 1,
      rankLabel: 'Final Year & NExT Prep',
      tierLabel: 'STORY ACT I: MEDICAL STUDENT YEARS',
      code: 'Mission 05',
      shortTitle: 'NExT Clinical Case & Ward Rounds',
      tag: 'Final Year & NExT',
      role: 'doctor',
      isStudentPhase: true,
      reqId: 4,
      xpReward: 600,
      cashReward: 3500,
      campusPinId: 'lhmc',
      storyText: 'Senior residents test your clinical reasoning across real ward cases before internship clearance.',
      instructionsText: 'Complete 5 clinical case questions in the Lecture Hall terminal (-71.5, -15) and clear 2 bedside rounds with accurate notes.',
      whoYouAre: '{PLAYER} - Final-Year MBBS Candidate (LHMC Lecture Hall & Rounds).',
      whatToDo: '1) Complete 5 clinical questions at LHMC Lecture Hall (-71.5, -15), 2) Clear 2 bedside/OPD rounds with accurate notes to earn Dr. prefix.',
      spawn: { x: -72, z: 2, floor: 0 },
      gpsTarget: { x: -71.5, z: -15, label: 'LHMC Lecture Hall Terminal' }
    },
    {
      id: 6,
      tier: 2,
      rankLabel: 'Internship',
      tierLabel: 'STORY ACT II: INTERNSHIP TO CHIEF RESIDENT',
      code: 'Mission 06',
      shortTitle: 'Radiology & X-Ray Trauma Desk',
      tag: 'Internship',
      role: 'doctor',
      isStudentPhase: false,
      reqId: 5,
      xpReward: 750,
      cashReward: 4500,
      campusPinId: 'bsamch',
      storyText: 'A patient arrives after a fall with suspected limb injury—verify bone alignment before orthopedic care.',
      instructionsText: 'Visit the X-Ray unit (40, -15), capture the Knee Fracture X-Ray scan, and mark the fracture status for orthopedic care.',
      whoYouAre: '{PLAYER} - Intern Doctor (BSAMCH Radiology & X-Ray Wing).',
      whatToDo: 'Meet the trauma desk at Radiology (40, -15), capture the Knee Fracture X-Ray scan, and approve fracture status.',
      spawn: { x: 26, z: -4, floor: 0 },
      gpsTarget: { x: 40, z: -15, label: 'BSAMCH X-Ray Trauma Unit' }
    },
    {
      id: 7,
      tier: 2,
      rankLabel: 'Internship Emergency',
      tierLabel: 'STORY ACT II: INTERNSHIP TO CHIEF RESIDENT',
      code: 'Mission 07',
      shortTitle: '108 Ambulance Delhi Rescue',
      tag: 'Internship Emergency',
      role: 'paramedic',
      isStudentPhase: false,
      reqId: 6,
      xpReward: 900,
      cashReward: 5500,
      campusPinId: 'safdarjung',
      storyText: 'An emergency call comes in from across Delhi traffic—reach the scene fast and bring the patient to care safely.',
      instructionsText: 'Board the 108 Ambulance [F], follow the GPS route to the pickup marker (-42, 106) before the timer runs out, and drive back to ER Bay (28, 35).',
      whoYouAre: '{PLAYER} - Internship Emergency Officer (108 Rapid Response).',
      whatToDo: 'Board 108 Ambulance [F], stabilize the road-accident patient at (-42, 106) before timer ends, and deliver to ER Bay (28, 35).',
      spawn: { x: 24, z: 35, floor: 0 },
      gpsTarget: { x: -42, z: 106, label: 'Delhi Emergency Pickup' }
    },
    {
      id: 8,
      tier: 2,
      rankLabel: 'Junior Resident',
      tierLabel: 'STORY ACT II: INTERNSHIP TO CHIEF RESIDENT',
      code: 'Mission 08',
      shortTitle: 'ICU Code Blue & Defibrillator',
      tag: 'Junior Resident',
      role: 'nurse',
      isStudentPhase: false,
      reqId: 7,
      xpReward: 1100,
      cashReward: 6500,
      campusPinId: 'rml',
      storyText: 'A sudden rhythm alarm sounds in the ICU—seconds matter to stabilize the patient.',
      instructionsText: 'Reach the ICU bed (-15, -15), open the ICU Defibrillator, follow the VFib rhythm prompt (200J shock), and stabilize Kavya Sharma (-20, -15).',
      whoYouAre: '{PLAYER} - Junior Resident (ABVIMS & Dr. RML Critical Care ICU).',
      whatToDo: '1) Trigger VFib & deliver 200J Shock at ICU Monitor (-15, -15), 2) Stabilize ICU patient Kavya Sharma (-20, -15).',
      spawn: { x: -5, z: -5, floor: 0 },
      gpsTarget: { x: -15, z: -15, label: 'RML ICU Code Blue Monitor' }
    },
    {
      id: 9,
      tier: 2,
      rankLabel: 'Senior Resident',
      tierLabel: 'STORY ACT II: INTERNSHIP TO CHIEF RESIDENT',
      code: 'Mission 09',
      shortTitle: 'Multi-Ward Crisis & Pharmacy Queue',
      tag: 'Senior Resident',
      role: 'doctor',
      isStudentPhase: false,
      reqId: 8,
      xpReward: 1300,
      cashReward: 8000,
      campusPinId: 'esic',
      storyText: 'Peak-hour surge hits OPD, lab, and medicine dispatch at once—keep flow steady without mistakes.',
      instructionsText: 'Clear 2 diagnostic lab slides in Pathology (75, -15), verify prescriptions at the Medicine Queue (-10.5, 2.8), and stabilize 2 ward/OPD patients.',
      whoYouAre: '{PLAYER} - Senior Resident on Floor Command (ESIC Surge Duty).',
      whatToDo: 'Verify 2 Pathology smears (75, -15), clear Medicine Dispatch Queue (-10.5, 2.8), and stabilize 2 patients.',
      spawn: { x: -4, z: 12, floor: 0 },
      gpsTarget: { x: -10.5, z: 2.8, label: 'Medicine Dispatch Queue' }
    },
    {
      id: 10,
      tier: 2,
      rankLabel: 'Chief Resident Milestone',
      tierLabel: 'STORY ACT II: INTERNSHIP TO CHIEF RESIDENT',
      code: 'Mission 10',
      shortTitle: 'Delhi Medical Command & Grand Rounds',
      tag: 'Chief Resident',
      role: 'doctor',
      isStudentPhase: false,
      reqId: 9,
      xpReward: 2000,
      cashReward: 12000,
      campusPinId: 'ndmc',
      storyText: 'Lead a full multi-department case handoff across college and hospital units to earn Chief Resident status.',
      instructionsText: 'Complete 1 vitals station (OBS), 1 lab/imaging check (Microscope or X-Ray), 1 ICU shock stabilization, and submit the capstone discharge summary at Reception (0, 14).',
      whoYouAre: '{PLAYER} - Chief Resident Nominee (NDMC & Delhi Medical Network).',
      whatToDo: 'Clear Vitals + Lab/X-Ray + ICU Defib + submit Capstone Discharge Summary at Reception (0, 14) to unlock NEW WORLD.',
      spawn: { x: 0, z: 18, floor: 0 },
      gpsTarget: { x: 0, z: 14, label: 'Command Desk / Reception' }
    }
  ];

  // Real-world New Delhi Medical Colleges & Hospitals Map Pins (9 Real Institutions)
  const DELHI_CAMPUS_PINS = [
    {
      id: 'aiims',
      name: 'AIIMS New Delhi',
      area: 'Ansari Nagar, South Delhi',
      affiliation: 'INI / Autonomous Institute',
      dept: 'Main Central Teaching Hospital, OPD & Trauma Center',
      missionId: 4,
      mx: 0.45,
      my: 0.72,
      labelPos: 'right',
      worldPos: { x: 0, z: 24, floor: 0 },
      color: '#10b981'
    },
    {
      id: 'safdarjung',
      name: 'VMMC & Safdarjung Hospital',
      area: 'Ring Road, Opposite AIIMS',
      affiliation: 'GGSIPU Delhi',
      dept: 'OPD Vitals Triage & 108 Emergency Wing',
      missionId: 3,
      mx: 0.35,
      my: 0.72,
      labelPos: 'left',
      worldPos: { x: 26, z: 32, floor: 0 },
      color: '#f59e0b'
    },
    {
      id: 'mamc',
      name: 'Maulana Azad Medical College - MAMC',
      area: 'Bahadur Shah Zafar Marg, Central Delhi',
      affiliation: 'University of Delhi',
      dept: 'Anatomy Hall, Specimen Lab & Lok Nayak Wing',
      missionId: 1,
      mx: 0.62,
      my: 0.46,
      labelPos: 'right',
      worldPos: { x: -81.5, z: -9.5, floor: 0 },
      color: '#38bdf8'
    },
    {
      id: 'lhmc',
      name: 'Lady Hardinge Medical College - LHMC',
      area: 'Connaught Place, Central Delhi',
      affiliation: 'University of Delhi',
      dept: 'Clinical Wards, Lecture Hall & NExT Viva Terminal',
      missionId: 5,
      mx: 0.49,
      my: 0.41,
      labelPos: 'top',
      worldPos: { x: -71.5, z: -15, floor: 0 },
      color: '#a78bfa'
    },
    {
      id: 'rml',
      name: 'ABVIMS & Dr. RML Hospital',
      area: 'Baba Kharak Singh Marg, Central Delhi',
      affiliation: 'GGSIPU Delhi',
      dept: 'ICU Code Blue, Defibrillator & Cardiology Unit',
      missionId: 8,
      mx: 0.37,
      my: 0.45,
      labelPos: 'left',
      worldPos: { x: -15, z: -15, floor: 0 },
      color: '#f43f5e'
    },
    {
      id: 'ucms',
      name: 'UCMS & GTB Hospital',
      area: 'Dilshad Garden, East Delhi',
      affiliation: 'University of Delhi',
      dept: 'Community Medicine & Pathology Microscope Lab',
      missionId: 2,
      mx: 0.87,
      my: 0.33,
      labelPos: 'left',
      worldPos: { x: 75, z: -4, floor: 0 },
      color: '#8b5cf6'
    },
    {
      id: 'bsamch',
      name: 'Dr. Baba Saheb Ambedkar Medical College',
      area: 'Rohini Sector 6, North-West Delhi',
      affiliation: 'GGSIPU Delhi',
      dept: 'Radiology, CT & Trauma X-Ray Wing',
      missionId: 6,
      mx: 0.19,
      my: 0.21,
      labelPos: 'right',
      worldPos: { x: 40, z: -15, floor: 0 },
      color: '#22d3ee'
    },
    {
      id: 'esic',
      name: 'ESIC Medical College & Hospital',
      area: 'Okhla / South-East Delhi NCR',
      affiliation: 'ESIC Central Medical University',
      dept: 'Multi-Ward Crisis & Pharmacy Medicine Queue',
      missionId: 9,
      mx: 0.68,
      my: 0.81,
      labelPos: 'right',
      worldPos: { x: -10.5, z: 2.8, floor: 0 },
      color: '#14b8a6'
    },
    {
      id: 'ndmc',
      name: 'NDMC Medical College',
      area: 'Hindu Rao Campus, Malka Ganj (North Delhi)',
      affiliation: 'GGSIPU Delhi',
      dept: 'Grand Rounds Command & Chief Resident Desk',
      missionId: 10,
      mx: 0.51,
      my: 0.23,
      labelPos: 'right',
      worldPos: { x: 0, z: 14, floor: 0 },
      color: '#fbbf24'
    }
  ];

  const NEW_WORLD_ROADMAP = {
    badge: 'UPCOMING EXPANSION - NEW WORLD',
    title: 'MEDPULSE 3D: NEW WORLD (DELHI-NCR MEDICAL DISTRICT)',
    subtitle: 'Next Major Chapter beyond the Starter Delhi Campus',
    features: [
      { title: 'Expanded Delhi-NCR Region', detail: 'Seamless highway corridors linking Starter Campus to Noida Super-Specialty Hub, Gurugram Expressway Trauma City & Aerocity MedEvac Zone.' },
      { title: 'Specialized Surgical & Research Zones', detail: 'Robotic Operating Theatre suites, BSL-3 Genetics & Virology Lab Towers, and Cardiology Cath-Lab procedural suites.' },
      { title: 'New Fleet & Air Ambulance', detail: 'Fly the MedEvac Helicopter from Roof Helipad (H), drive High-Speed Mobile ICU Vans, and dispatch Blood-Bank Couriers.' },
      { title: 'Higher-Tier Specialty Fellowships', detail: 'Cardiothoracic Surgery, Neurosurgery, Critical Care Attending rounds, and Regional Disaster Command missions.' }
    ],
    milestones: [
      { phase: 'Milestone 1', name: 'NCR Expressway & Interconnected Hospital Districts', status: 'In Development' },
      { phase: 'Milestone 2', name: 'Robotic OT, Genetics Bio-Lab & Interactive Cath Lab', status: 'Planned' },
      { phase: 'Milestone 3', name: 'Flyable Air Ambulance Helicopter & Trauma Chain', status: 'Planned' },
      { phase: 'Milestone 4', name: 'Chief Attending & Fellowship Campaign Arc', status: 'Planned' }
    ]
  };

  // 5-Question Practical Viva Clinical Exam (Mission 04)
  const PRACTICAL_VIVA_BANK = [
    { q: 'Viva Q1: Anatomically, which joint & bone is inspected on a Knee AP/Lateral X-Ray for tibial plateau fracture?', opts: ['Femur, Tibia, Fibula head & Patella at knee joint', 'Humerus & Scapula', 'Radius & Ulna', 'Atlas & Axis'], ans: 0, exp: 'Knee radiographs evaluate distal femur, proximal tibia/fibula, and patella.' },
    { q: 'Viva Q2: Under Microscope 100x Oil Immersion, ring-form trophozoites with Haemozoin pigment inside RBCs indicate?', opts: ['Plasmodium Malaria', 'Rhinovirus', 'Scurvy', 'Osteoarthritis'], ans: 0, exp: 'Plasmodium trophozoites form characteristic ring stages inside erythrocytes.' },
    { q: 'Viva Q3: In Nursing Vitals duty, which adult resting SpO2 reading immediately requires supplemental Oxygen?', opts: ['SpO2 88% (Hypoxemia < 90%)', 'SpO2 98%', 'SpO2 99%', 'SpO2 97%'], ans: 0, exp: 'SpO2 below 90-92% indicates acute hypoxemia requiring prompt O2.' },
    { q: 'Viva Q4: In Dengue fever with low platelets (68,000/uL), which pain/fever medication MUST be avoided?', opts: ['Aspirin / Ibuprofen (NSAIDs)', 'Paracetamol', 'Oral Rehydration Solution', 'Clean Water'], ans: 0, exp: 'NSAIDs inhibit platelets and raise bleeding risk in Dengue; give Paracetamol + fluids.' },
    { q: 'Viva Q5: What is the first letter "A" in WHO Trauma Primary Survey (ABCDE)?', opts: ['Airway maintenance with Cervical-spine protection', 'Antibiotic injection', 'Abdominal scan', 'Admission form'], ans: 0, exp: 'Step A always secures a patent airway with C-spine immobilization first.' }
  ];

  const LEVEL_DEFINITIONS = [
    {
      id: 1,
      shortTitle: 'LEVEL 1 • First OPD & Cash Shift',
      tag: 'Doctor',
      role: 'doctor',
      whoYouAre: 'Tum {PLAYER} ho — Apex General Hospital ke Resident Doctor.',
      whatToDo: 'OPD ke 2 patients ki baat suno, sahi ilaj karo, aur patient cash lekar Reception Cash Counter (0, 14) par submit karo!',
      spawn: { x: 0, z: 18, floor: 0 },
      gpsTarget: { x: -28, z: 12, label: 'OPD Patient 1' }
    },
    {
      id: 2,
      shortTitle: 'LEVEL 2 • Nurse Vitals & Sterile Duty',
      tag: 'ICU Nurse',
      role: 'nurse',
      whoYouAre: 'Tum {PLAYER} ho — Senior ICU & Ward Nurse role me.',
      whatToDo: 'Lobby me 3 Glowing Yellow Monitors (OBS-01, OBS-02, OBS-03) par [E] dabakar Vitals + Nursing Question solve karo, aur 2 Red Tables sterilize karo. Complete hote hi Okay dabao!',
      spawn: { x: 0, z: 18, floor: 0 },
      gpsTarget: { x: -12, z: 10, label: 'Lobby West Monitor (OBS-01)' }
    },
    {
      id: 3,
      shortTitle: 'LEVEL 3 • 108 Road Rescue',
      tag: 'Paramedic',
      role: 'paramedic',
      whoYouAre: 'Tum {PLAYER} ho — 108 Rapid Ambulance Paramedic.',
      whatToDo: '108 Ambulance [F] chala kar North Avenue Pickup (-42, 106) se trauma patient ko ABCDE stabilize karke ER lao (Car crash se bachna!).',
      spawn: { x: 24, z: 35, floor: 0 },
      gpsTarget: { x: -42, z: 106, label: 'North Ave Pickup' }
    },
    {
      id: 4,
      shortTitle: 'LEVEL 4 • Heartbeat & Love Story',
      tag: 'Story',
      role: 'doctor',
      whoYouAre: 'Tum {PLAYER} ho — aaj Healing Fountain par Cardiology Partner tumhara wait kar rahi hain.',
      whatToDo: 'Fountain (5, 54) par Cardiology Specialist se milo, Ward Bed 1 case solve karo, aur fountain par story complete karo!',
      spawn: { x: 0, z: 68, floor: 0 },
      gpsTarget: { x: 5, z: 54, label: 'Healing Fountain' }
    },
    {
      id: 5,
      shortTitle: 'LEVEL 5 • Malaria & Dengue Lab',
      tag: 'Pathologist',
      role: 'pathologist',
      whoYouAre: 'Tum {PLAYER} ho — Pathology & Microbiology Lead.',
      whatToDo: 'Seedhe Pathology Lab doorway se andar jaao -> Glowing Cyan Microscope Bench (75, -15) par [E] dabao -> 1) Malaria Verify karo, 2) Dengue Tab par click karke Verify karo -> Level 5 Complete!',
      spawn: { x: 75, z: -0.5, floor: 0 },
      gpsTarget: { x: 75, z: -15, label: 'Microscope Bench (Inside Lab)' }
    },
    {
      id: 6,
      shortTitle: 'LEVEL 6 • COVID-19 Isolation Mode',
      tag: 'COVID Mode',
      role: 'doctor',
      whoYouAre: 'Tum {PLAYER} ho — COVID-19 Isolation & Respiratory Care Officer.',
      whatToDo: '1) COVID-19 Isolation Ward (42, 56) par patient Vikram Chauhan ko N95/Sample Kit se treat karo, 2) Radiology (40, -15) par Chest X-Ray inspect karo!',
      spawn: { x: 26, z: 54, floor: 0 },
      gpsTarget: { x: 42, z: 56, label: 'COVID-19 Isolation Pod' }
    },
    {
      id: 7,
      shortTitle: 'LEVEL 7 • Code Blue ICU Shock',
      tag: 'ICU Nurse + Dr',
      role: 'nurse',
      whoYouAre: 'Tum {PLAYER} ho — Critical Care ICU Nurse (phir Doctor switch!).',
      whatToDo: '1) ICU Defib Monitor (-15, -15) par VFib shock do, 2) Phir [Tab]/Menu se Doctor bankar ICU Bed 1 Pneumonia patient treat karo!',
      spawn: { x: -5, z: -5, floor: 0 },
      gpsTarget: { x: -15, z: -15, label: 'ICU Defib Monitor' }
    },
    {
      id: 8,
      shortTitle: 'LEVEL 8 • 2nd Flr Surgery & OT',
      tag: 'Surgeon',
      role: 'doctor',
      whoYouAre: 'Tum {PLAYER} ho — 2nd Floor Operation Theatre Lead Surgeon.',
      whatToDo: 'Lift (0, -17) ya 3-Floor Sidiyon se 2nd Floor jao -> Surgery OT-1 (-24, -15) me Arjun Kapoor (Acute Appendicitis) ki Surgery & Anesthesia case solve karo!',
      spawn: { x: 0, z: 14, floor: 0 },
      gpsTarget: { x: -24, z: -15, label: '2nd Flr Surgery OT-1' }
    },
    {
      id: 9,
      shortTitle: 'LEVEL 9 • NMC Rules & Helipad (H)',
      tag: 'Doctor',
      role: 'doctor',
      whoYouAre: 'Tum {PLAYER} ho — Apex General Hospital MedEvac Lead.',
      whatToDo: 'Atrium me NMC Rule Notice Board (8.5, 14) check karo aur Lift/Sidiyon se 2nd Floor ke upar Roof Helipad (H) jao!',
      spawn: { x: 0, z: 22, floor: 0 },
      gpsTarget: { x: 8.5, z: 14, label: 'NMC Rule Board' }
    },
    {
      id: 10,
      shortTitle: 'LEVEL 10 • Grand Vitalis Finale',
      tag: 'All 4 Roles',
      role: 'paramedic',
      whoYouAre: 'Tum {PLAYER} ho — [Tab] dabakar sabhi 4 medical roles switch karo!',
      whatToDo: '1) Paramedic: 108 Rescue, 2) Pathologist: Malaria Lab, 3) ICU Nurse: Defib, 4) Doctor: Final Cure!',
      spawn: { x: 24, z: 35, floor: 0 },
      gpsTarget: { x: -42, z: 106, label: 'Phase 1: 108 Pickup' }
    }
  ];

  const NCERT_BIO_BOOKS = [
    {
      id: 'ncert_pdf_12',
      title: 'Class 12 Biology — Official Reference Textbook PDFs',
      badge: 'Biology PDF',
      directChapterPdfs: [
        { label: 'Ch.5: Molecular Basis / Genetics PDF', url: 'https://ncert.nic.in/textbook/pdf/lebo105.pdf' },
        { label: 'Ch.7: Human Health & Disease PDF', url: 'https://ncert.nic.in/textbook/pdf/lebo107.pdf' },
        { label: 'Ch.8: Microbes in Human Welfare PDF', url: 'https://ncert.nic.in/textbook/pdf/lebo108.pdf' }
      ],
      sections: [
        { h: 'Malaria (Plasmodium)', p: 'Female Anopheles vector • Infective stage: Sporozoite • Multiplies in liver then ruptures RBCs releasing Haemozoin -> chills & fever.' },
        { h: 'Typhoid (Salmonella typhi)', p: 'Contaminated food/water -> small intestine -> systemic spread. Sustained 39–40°C fever; Widal test positive.' },
        { h: 'Sickle Cell Anemia', p: 'Autosomal recessive; 6th codon of beta-globin GAG -> GUG (Glu -> Val).' }
      ]
    },
    {
      id: 'ncert_pdf_11',
      title: 'Class 11 Biology — Official Human Physiology PDFs',
      badge: 'Biology PDF',
      directChapterPdfs: [
        { label: 'Breathing & Exchange of Gases PDF', url: 'https://ncert.nic.in/textbook/pdf/kebo114.pdf' },
        { label: 'Body Fluids & Circulation PDF', url: 'https://ncert.nic.in/textbook/pdf/kebo115.pdf' }
      ],
      sections: [
        { h: 'ECG Waves', p: 'P-wave: Atrial depolarization • QRS: Ventricular depolarization (<0.10s) • T-wave: Ventricular repolarization • PR interval: 0.12–0.20s.' },
        { h: 'Respiratory Disorders', p: 'Asthma: Bronchiole inflammation & wheezing • Emphysema: Damaged alveolar walls.' }
      ]
    }
  ];

  const NMC_GUIDELINES = {
    nmcUrl: 'https://www.nmc.org.in/',
    nbemsUrl: 'https://natboard.edu.in/',
    notices: [
      { code: 'NMC NExT Step 1 & Step 2 Framework', date: 'National Medical Commission (NMC)', text: 'NExT Step 1 (Theory CBT before CRMI internship, used for PG seat allocation) & Step 2 (Practical OSCE/OSPE Pass/Fail after internship). NEET-PG / INI-CET remain active during NExT rollout.' },
      { code: '12-Month CRMI Internship Rules', date: 'NMC UG Medical Education Board', text: 'Compulsory rotating medical internship across Medicine, Surgery, Obs/Gyn, Pediatrics, Community Medicine & Emergency Trauma.' },
      { code: 'NMC RMP Rational Prescription Rules', date: 'NMC Ethics & Registration', text: 'Prescribe generic medicines legibly; never prescribe antibiotics for viral upper respiratory colds or NSAIDs (Aspirin/Ibuprofen) in suspected Dengue.' },
      { code: 'Hospital Practical & Triage Rule', date: 'Hospital SOP', text: 'Nurses handle Vitals, Oxygen, Sterilization & Dressing monitoring; clinical diagnosis & prescriptions are performed by licensed Doctors.' }
    ]
  };

  const CLINICAL_CASES = [
    {
      id: 1, title_en: 'Heat Exhaustion & Dehydration', dept: 'OPD - Medicine',
      requiredEquip: 'medkit', stethMode: 'normal', smearType: 'normal', xrayType: 'chest',
      patient: { name: 'Aarav Mehta', age: 34, gender: 'Male', occupation: 'Site Engineer', location: 'OPD Room 1' },
      dialogue: [
        { speaker: 'Doctor', line: 'Namaste Aarav ji, baithiye. Aapko kya dikkat ho rahi hai?' },
        { speaker: 'Aarav Mehta', line: 'Doctor Ji, 44°C dhoop me 6 ghante kaam karne ke baad bahut chakkar aa rahe hain, muh sookh raha hai aur pairon me cramps hain!' },
        { speaker: 'Doctor', line: 'Samajh gaya. Aapka BP aur hydration check karke turant WHO ORS shuru karte hain.' }
      ],
      vitals: { bp: '96/60 mmHg', hr: '114 bpm', rr: '22 /min', temp: '38.8°C', spo2: '98%' },
      lab: 'Urine Sp. Gravity: 1.032. Serum Na+: 147 mEq/L.',
      q1: { prompt_en: 'Q1 (Doctor): What confirms heat exhaustion vs heat stroke?', options_en: ['Fluid intake history & whether sweating continues or stopped', 'Knee cartilage history', 'Cement brand'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): Physical exam for dehydration?', options_en: ['Skin turgor, dry mucosa, BP & core temp', 'Abdominal contrast CT', 'Lumbar MRI'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): First-line management?', options_en: ['Cool shade, active cooling & WHO ORS', 'Loop diuretics', 'Laparotomy', 'Fluid restriction'], ans: 0, explanation_en: 'Shade + WHO ORS restores intravascular volume safely.' },
      nurseQ: [
        { prompt_en: 'Nurse Q1: BP 96/60 aur HR 114 bpm dekh kar pehla nursing step kya hoga?', options_en: ['Cool shade me letakar legs slightly elevate karo & ORS ready rakho', 'Dhoop me bhejo', 'Coffee pilao'], ans: 0 },
        { prompt_en: 'Nurse Q2: Dehydration me Nurse kaun sa Vital Chart closely track karegi?', options_en: ['Input-Output (Urine), Pulse & BP q15min', 'Hair length', 'Tooth color'], ans: 0 },
        { prompt_en: 'Nurse Q3: WHO ORS powder 1 litre kitne clean water me gholna hai?', options_en: ['Exact 1 Litre clean/boiled-cooled drinking water', '100 mL milk', '5 Litre hot oil'], ans: 0, explanation_en: 'Exact 1L dilution ensures safe osmolarity for SGLT-1 absorption.' }
      ]
    },
    {
      id: 2, title_en: 'Iron Deficiency Anemia', dept: 'OPD - Hematology',
      requiredEquip: 'stethoscope', stethMode: 'murmur', smearType: 'anemia', xrayType: 'chest',
      patient: { name: 'Priya Nair', age: 20, gender: 'Female', occupation: 'Bio Student', location: 'Reception Waiting' },
      dialogue: [
        { speaker: 'Doctor', line: 'Hello Priya, kaise ho? Study me fatigue feel ho rahi hai?' },
        { speaker: 'Priya Nair', line: 'Haan Doctor Ji, 2 mahine se bahut kamzori lagti hai, nakhun pale ho gaye hain aur ek floor seedhi chadhne me saans phool jaati hai.' },
        { speaker: 'Doctor', line: 'Chaliye conjunctiva pallor aur Hb report check karte hain.' }
      ],
      vitals: { bp: '108/68 mmHg', hr: '96 bpm', rr: '18 /min', temp: '36.8°C', spo2: '99%' },
      lab: 'Hb: 8.2 g/dL. MCV: 68 fL. Microcytic hypochromic RBCs.',
      q1: { prompt_en: 'Q1 (Doctor): Key history for nutritional anemia?', options_en: ['Iron-rich diet & menstrual blood loss', 'Phone screen time', 'Bus vs metro'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): Classic exam site for pallor?', options_en: ['Lower palpebral conjunctiva, tongue & nail beds', 'Scalp hair thickness', 'Knee reflex'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): Proper medical management?', options_en: ['Oral Ferrous Sulfate + Folic Acid + Vitamin C', 'Aspirin + fluid restriction', 'Insulin pump', 'Stop citrus'], ans: 0, explanation_en: 'Vitamin C enhances ferrous iron absorption to restore Hb.' },
      nurseQ: [
        { prompt_en: 'Nurse Q1: Anemia patient ko Iron tablet kis drink ke saath lene ki salah dogi?', options_en: ['Nimbu pani / Orange juice (Vitamin C)', 'Chai / Coffee ke saath', 'Soda'], ans: 0 },
        { prompt_en: 'Nurse Q2: Pallor check karte waqt Nurse kya observe karti hai?', options_en: ['Lower eyelid conjunctiva & palms pale dikhna', 'Ear lobe size', 'Height'], ans: 0 },
        { prompt_en: 'Nurse Q3: Oral Iron se kaun sa common harmless side-effect patient ko batana zaroori hai?', options_en: ['Dark/blackish stools (normal with oral iron)', 'Blue hair', 'High fever'], ans: 0, explanation_en: 'Counseling prevents patient anxiety over benign dark stools.' }
      ]
    },
    {
      id: 3, title_en: 'Dengue & Thrombocytopenia', dept: 'Pathology & Inpatient',
      requiredEquip: 'vial', stethMode: 'normal', smearType: 'dengue', xrayType: 'chest',
      patient: { name: 'Kabir Verma', age: 28, gender: 'Male', occupation: 'Analyst', location: 'Pathology Counter' },
      dialogue: [
        { speaker: 'Doctor', line: 'Kabir ji, tez bukhar aur body ache kab se hai?' },
        { speaker: 'Kabir Verma', line: '4 din se 103°F bukhar hai, aankhon ke peeche dard aur haddiyon me tootne jaisa dard ho raha hai!' },
        { speaker: 'Doctor', line: 'Yeh Dengue ke symptoms hain — turant NS1 aur Platelet count check karte hain.' }
      ],
      vitals: { bp: '110/74 mmHg', hr: '94 bpm', rr: '18 /min', temp: '39.2°C', spo2: '98%' },
      lab: 'Dengue NS1: Positive. Platelets: 68,000 /µL. HCT: 45%.',
      q1: { prompt_en: 'Q1 (Doctor): Mosquito vector transmitting Dengue?', options_en: ['Aedes aegypti (day-biting in clean stagnant water)', 'Anopheles in forests', 'Housefly'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): Key lab monitoring for plasma leakage?', options_en: ['Serial Platelet count & Hematocrit (HCT)', 'Serum TSH', 'Synovial fluid'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): Safe management & contraindicated drug?', options_en: ['Hydration + Paracetamol ONLY; AVOID Aspirin/Ibuprofen', 'High-dose Aspirin', 'Splenectomy', 'Steroids only'], ans: 0, explanation_en: 'NSAIDs worsen bleeding in thrombocytopenia; use Paracetamol + fluids.' },
      nurseQ: [
        { prompt_en: 'Nurse Q1: Dengue me Platelets 68,000 hone par IM injection kyu avoid karte hain?', options_en: ['Bleeding / hematoma risk due to low platelets', 'Syringe toot jati hai', 'Taste kharab hai'], ans: 0 },
        { prompt_en: 'Nurse Q2: Warning sign jisme Nurse turant ICU call karegi?', options_en: ['Gum/nose bleeding, persistent vomiting or BP drop', 'Mild thirst', 'Good sleep'], ans: 0 },
        { prompt_en: 'Nurse Q3: Fever kam karne ke liye safe sponging & drug?', options_en: ['Tepid sponging + Paracetamol ONLY', 'Aspirin + Ice bath', 'Brufen'], ans: 0, explanation_en: 'NSAIDs cause dangerous GI/mucosal bleeding in Dengue.' }
      ]
    },
    {
      id: 4, title_en: 'Acute Gastroenteritis', dept: 'Emergency Trauma Bay',
      requiredEquip: 'medkit', stethMode: 'normal', smearType: 'normal', xrayType: 'chest',
      patient: { name: 'Rohan Kulkarni', age: 26, gender: 'Male', occupation: 'Courier Rider', location: 'ER Stretcher 1' },
      dialogue: [
        { speaker: 'Doctor', line: 'Rohan, emergency me kab aaye? Kya khaya tha?' },
        { speaker: 'Rohan Kulkarni', line: 'Kal raat bahar street food khaya tha, uske baad 7 baar watery stools aur ulti ho gayi hai!' },
        { speaker: 'Doctor', line: 'Turant WHO ORS aur electrolyte fluids shuru karte hain.' }
      ],
      vitals: { bp: '94/60 mmHg', hr: '112 bpm', rr: '20 /min', temp: '37.5°C', spo2: '98%' },
      lab: 'Na+: 134 mEq/L, K+: 3.2 mEq/L.',
      q1: { prompt_en: 'Q1 (Doctor): Primary route of acute gastroenteritis?', options_en: ['Fecal-oral route via contaminated food/water', 'Pollen inhalation', 'Skin touch'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): Sign confirming dehydration?', options_en: ['Delayed skin pinch recoil (>2s) & sunken eyes', 'Nail growth', 'Hyperactive knee reflex'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): Why does WHO ORS work?', options_en: ['SGLT-1 cotransports Na+, glucose & water + Zinc', 'Distilled water only', 'Zero fluids', 'Surgery'], ans: 0, explanation_en: 'SGLT-1 pulls water osmotically even during diarrhea.' },
      nurseQ: [
        { prompt_en: 'Nurse Q1: Severe vomiting + BP 94/60 me IV drip kaun sa start karogi?', options_en: ['Ringer Lactate (RL) / Normal Saline IV', 'Distilled water IV', 'No fluids'], ans: 0 },
        { prompt_en: 'Nurse Q2: Nursing hygiene protocol after diarrhea care?', options_en: ['Strict handwashing & glove disposal', 'Same gloves reuse', 'No soap'], ans: 0 },
        { prompt_en: 'Nurse Q3: Hydration recover hone ki best nursing sign?', options_en: ['Urine output >= 0.5 mL/kg/hr & stable BP', 'Dry tongue', 'Sunken eyes'], ans: 0, explanation_en: 'Adequate urine output confirms renal perfusion recovery.' }
      ]
    },
    {
      id: 5, title_en: 'Bronchial Asthma Attack', dept: 'Inpatient Ward',
      requiredEquip: 'stethoscope', stethMode: 'asthma', smearType: 'normal', xrayType: 'chest',
      patient: { name: 'Meera Iyer', age: 22, gender: 'Female', occupation: 'Designer', location: 'Ward Bed 1' },
      dialogue: [
        { speaker: 'Doctor', line: 'Meera, aapko saans lene me sudden tightness hui?' },
        { speaker: 'Meera Iyer', line: 'Haan Doctor Ji, dhool aur thandi hawa ke baad seene me tight lag raha hai aur seeti jaisi aawaz aa rahi hai.' },
        { speaker: 'Doctor', line: 'Stethoscope se check karke turant Salbutamol inhaler deta hoon.' }
      ],
      vitals: { bp: '122/80 mmHg', hr: '108 bpm', rr: '26 /min', temp: '37.0°C', spo2: '91%' },
      lab: 'PEFR: 52% predicted. Expiratory polyphonic wheezes.',
      q1: { prompt_en: 'Q1 (Doctor): Airway event in acute asthma?', options_en: ['Mast cell degranulation -> smooth muscle bronchospasm & mucus', 'Rib calcification', 'RBC lysis'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): Classic stethoscope sound?', options_en: ['Musical expiratory wheezing (rhonchi)', 'Metallic click', 'Silence'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): First-line rescue bronchodilator?', options_en: ['Inhaled Salbutamol (β2-agonist) + O2', 'Propranolol', 'Sedatives', 'Antibiotics only'], ans: 0, explanation_en: 'Salbutamol relaxes bronchial smooth muscle rapidly.' },
      nurseQ: [
        { prompt_en: 'Nurse Q1: Saans phoolne (SpO2 91%) me Meera ko bed par kis position me bithaogi?', options_en: ['High Fowler position (upright sitting ~75–90°)', 'Bilkul flat ulta', 'Head down tilt'], ans: 0 },
        { prompt_en: 'Nurse Q2: Nebulizer mask lagane par Nurse kya monitor karegi?', options_en: ['SpO2 rise, RR decrease & pulse rate', 'Hair color', 'Shoe size'], ans: 0 },
        { prompt_en: 'Nurse Q3: Trigger prevent karne ke liye ward me kya karna hai?', options_en: ['Keep bed dust-free & avoid cold draft', 'Spray perfume', 'Open dusty window'], ans: 0, explanation_en: 'High Fowler position maximizes diaphragmatic lung expansion.' }
      ]
    },
    {
      id: 6, title_en: 'Viral Rhinitis Stewardship', dept: 'OPD - ENT',
      requiredEquip: 'torch', stethMode: 'normal', smearType: 'normal', xrayType: 'chest',
      patient: { name: 'Anjali Gupta', age: 24, gender: 'Female', occupation: 'Teacher', location: 'OPD Room 2' },
      dialogue: [
        { speaker: 'Doctor', line: 'Good evening Anjali ji. Bataiye kya problem hai?' },
        { speaker: 'Anjali Gupta', line: '3 din se chheenk aur pani jaisa zukaam hai. Mujhe strong antibiotic likh dijiye!' },
        { speaker: 'Doctor', line: 'Pehle throat check karte hain ki yeh viral hai ya bacterial.' }
      ],
      vitals: { bp: '116/76 mmHg', hr: '74 bpm', rr: '15 /min', temp: '37.3°C', spo2: '99%' },
      lab: 'Rapid Strep Test: Negative.',
      q1: { prompt_en: 'Q1 (Doctor): Pathogen causing common cold?', options_en: ['Rhinoviruses', 'Salmonella typhi', 'Taenia solium'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): Exam finding in viral rhinitis?', options_en: ['Clear watery rhinorrhea without tonsillar pus', 'Nasal necrosis', 'Ear bleed'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): Why avoid antibiotics?', options_en: ['Antibiotics do NOT kill viruses -> steam, saline gargles & rest', 'IV Azithromycin', 'Tracheostomy', 'Chloroquine'], ans: 0, explanation_en: 'Prevent Antimicrobial Resistance (AMR) by not giving antibiotics for viruses.' },
      nurseQ: [
        { prompt_en: 'Nurse Q1: Torch se throat check karne par kya infection control zaroori hai?', options_en: ['Disposable tongue depressor + hand hygiene', 'Same stick reuse', 'No gloves'], ans: 0 },
        { prompt_en: 'Nurse Q2: Viral cold patient ko Nurse kya safe home care samjhayegi?', options_en: ['Steam inhalation, warm saline gargles & rest', 'Daily IV antibiotic', 'Skip water'], ans: 0 },
        { prompt_en: 'Nurse Q3: Droplet spread rokne ke liye kya advise karogi?', options_en: ['Mask & tissue/elbow sneeze hygiene', 'Share handkerchief', 'Crowd meeting'], ans: 0, explanation_en: 'Hand/cough hygiene & avoiding unnecessary antibiotics prevents AMR.' }
      ]
    },
    {
      id: 7, title_en: 'Plasmodium Malaria', dept: 'Inpatient Ward',
      requiredEquip: 'vial', stethMode: 'normal', smearType: 'malaria', xrayType: 'chest',
      patient: { name: 'Siddharth Rao', age: 31, gender: 'Male', occupation: 'Guard', location: 'Ward Bed 2' },
      dialogue: [
        { speaker: 'Doctor', line: 'Siddharth ji, har 48 ghante me thand lagkar tez bukhar aata hai?' },
        { speaker: 'Siddharth Rao', line: 'Ji Doctor Ji, bahut kampkampi ke saath 104°F bukhar chadh jata hai!' },
        { speaker: 'Doctor', line: 'Blood smear par Plasmodium check karke ACT shuru karte hain.' }
      ],
      vitals: { bp: '104/66 mmHg', hr: '110 bpm', rr: '20 /min', temp: '40.0°C', spo2: '97%' },
      lab: 'Giemsa Smear: Ring trophozoites inside RBCs.',
      q1: { prompt_en: 'Q1 (Doctor): Infective stage of Plasmodium to humans?', options_en: ['Sporozoites', 'Gametocytes', 'Merozoites in water'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): Toxin released on RBC rupture causing chills?', options_en: ['Haemozoin', 'Bilirubin', 'Histamine'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): Malignant malaria species & treatment?', options_en: ['Plasmodium falciparum -> ACT therapy', 'P. vivax -> Cough syrup', 'Rhinovirus -> Amoxicillin', 'Insulin'], ans: 0, explanation_en: 'Haemozoin causes cyclic chills; ACT treats P. falciparum.' },
      nurseQ: [
        { prompt_en: 'Nurse Q1: Malaria blood smear ke liye sample kab collect karna best hota hai?', options_en: ['During fever spike (EDTA vial)', 'Only after cure', 'Saliva swab'], ans: 0 },
        { prompt_en: 'Nurse Q2: 104°F tez bukhar + rigors me Nursing comfort measure?', options_en: ['Light blanket during chill -> tepid sponge when sweating', 'Heavy woollen coat in hot stage', 'Zero temp log'], ans: 0 },
        { prompt_en: 'Nurse Q3: Ward me mosquito transmission rokne ke liye kya check karogi?', options_en: ['Bed mosquito net intact & no stagnant water', 'Keep doors open at dusk', 'No net'], ans: 0, explanation_en: 'Proper EDTA smear & fever stage nursing prevents complications.' }
      ]
    },
    {
      id: 8, title_en: 'Enteric (Typhoid) Fever', dept: 'OPD - Medicine',
      requiredEquip: 'vial', stethMode: 'normal', smearType: 'gram_neg', xrayType: 'chest',
      patient: { name: 'Dev Malhotra', age: 29, gender: 'Male', occupation: 'Chef', location: 'OPD Room 3' },
      dialogue: [
        { speaker: 'Doctor', line: 'Dev ji, 7 din se sustained high fever aur pet dard hai?' },
        { speaker: 'Dev Malhotra', line: 'Haan Doctor Ji, 39-40°C bukhar, headache aur constipation hai.' },
        { speaker: 'Doctor', line: 'Widal aur blood culture check karte hain.' }
      ],
      vitals: { bp: '112/72 mmHg', hr: '76 bpm', rr: '18 /min', temp: '39.6°C', spo2: '98%' },
      lab: 'Widal Positive. Gram-negative bacilli (Salmonella typhi).',
      q1: { prompt_en: 'Q1 (Doctor): Entry route of Salmonella typhi?', options_en: ['Contaminated food/water -> small intestine -> blood', 'Aerosol', 'Tick bite'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): Classic test & historical carrier?', options_en: ['Widal Test; Mary Mallon', 'ELISA; Jenner', 'Mantoux; Fleming'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): Appropriate therapy?', options_en: ['Ceftriaxone / Azithromycin + hydration', 'Aspirin overdose', 'Salbutamol', 'Defib'], ans: 0, explanation_en: 'Salmonella typhi responds to culture-guided Ceftriaxone/Azithromycin.' },
      nurseQ: [
        { prompt_en: 'Nurse Q1: Dev Chef hai — Typhoid theek hone tak kya nursing advice dogi?', options_en: ['Avoid cooking for others + strict hand hygiene', 'Cook street food daily', 'Skip medicines early'], ans: 0 },
        { prompt_en: 'Nurse Q2: High fever me step-ladder temperature chart ka kya matlab hai?', options_en: ['4-hourly temp recording to track fever pattern', 'Weight measurement', 'Eye chart'], ans: 0 },
        { prompt_en: 'Nurse Q3: Typhoid recovery diet kaise honi chahiye?', options_en: ['Soft, low-fiber bland diet & clean fluids', 'Spicy fried chili food', 'Dry chips only'], ans: 0, explanation_en: 'Soft bland diet protects inflamed Peyer patches in the intestine.' }
      ]
    },
    {
      id: 9, title_en: 'Acute Bacterial Pneumonia', dept: 'ICU Suite',
      requiredEquip: 'stethoscope', stethMode: 'pneumonia', smearType: 'infection', xrayType: 'pneumonia',
      patient: { name: 'Kavya Sharma', age: 58, gender: 'Female', occupation: 'Librarian', location: 'ICU Bed 1' },
      dialogue: [
        { speaker: 'Doctor', line: 'Kavya ji, aapka SpO2 88% hai! Saans phool rahi hai?' },
        { speaker: 'Kavya Sharma', line: 'Haan beta, 3 din se khansi me rusty balgam aur seene me tez dard hai...' },
        { speaker: 'Doctor', line: 'Turant Oxygen lagaiye aur IV antibiotics shuru kijiye!' }
      ],
      vitals: { bp: '104/68 mmHg', hr: '116 bpm', rr: '28 /min', temp: '39.4°C', spo2: '88%' },
      lab: 'WBC: 18,400 /µL. X-Ray: Right lower lobe consolidation.',
      q1: { prompt_en: 'Q1 (Doctor): Bacteria & lung structure involved?', options_en: ['Streptococcus pneumoniae; Alveoli fill with fluid', 'Rhinovirus; nose', 'Plasmodium; liver'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): Cause of bluish lips & stethoscope finding?', options_en: ['Hypoxemia; inspiratory crackles/rales', 'Melanin', 'High platelets'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): Priority ICU intervention?', options_en: ['Supplemental O2 + IV Antibiotics + hydration', 'ORS only', 'Sleeping pills', 'Surgery'], ans: 0, explanation_en: 'Alveolar fluid blocks O2 exchange; O2 + antibiotics save life.' },
      nurseQ: [
        { prompt_en: 'Nurse Q1: SpO2 88% par ICU Nurse kitne L/min par Oxygen humidified degi?', options_en: ['Start O2 via mask/prongs & target SpO2 >= 94%', 'Turn off O2 cylinder', 'Wait 24 hours'], ans: 0 },
        { prompt_en: 'Nurse Q2: Sputum/balgam nikalne me kaun si nursing care help karti hai?', options_en: ['Semi-Fowler position + hydration + deep breathing', 'Tie tight belt on chest', 'Zero water'], ans: 0 },
        { prompt_en: 'Nurse Q3: IV Antibiotic dene se pehle Nurse kya check karegi?', options_en: ['Drug allergy test/history & correct patient ID', 'Skip name check', 'Mix in tea'], ans: 0, explanation_en: '5 Rights of medication & O2 monitoring are critical in ICU.' }
      ]
    },
    {
      id: 10, title_en: 'Sickle Cell Crisis', dept: 'Emergency & Hematology',
      requiredEquip: 'medkit', stethMode: 'normal', smearType: 'sickle', xrayType: 'chest',
      patient: { name: 'Riya Sen', age: 18, gender: 'Female', occupation: 'Student', location: 'ER Stretcher 2' },
      dialogue: [
        { speaker: 'Doctor', line: 'Riya, dehydration ke baad sudden bone pain crisis hua?' },
        { speaker: 'Riya Sen', line: 'Haan Doctor Ji, paani kam peene se jodon aur haddiyon me bahut tez dard ho raha hai!' },
        { speaker: 'Doctor', line: 'Turant IV hydration aur Oxygen dete hain.' }
      ],
      vitals: { bp: '114/72 mmHg', hr: '104 bpm', rr: '20 /min', temp: '37.6°C', spo2: '94%' },
      lab: 'Hb: 7.9 g/dL. Crescent/sickle-shaped RBCs.',
      q1: { prompt_en: 'Q1 (Doctor): Exact point mutation in Sickle Cell?', options_en: ['GAG -> GUG (Glu -> Val at 6th β-globin position)', 'Trisomy 21', 'Factor VIII'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): Why do RBCs sickle?', options_en: ['Deoxygenated HbS polymerizes under low O2', 'Excess iron', 'Platelets'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): Crisis management?', options_en: ['IV hydration + Oxygen + Analgesia', 'Marathon run', 'Aspirin only', 'Bloodletting'], ans: 0, explanation_en: 'Hydration & O2 reverse HbS polymerization.' },
      nurseQ: [
        { prompt_en: 'Nurse Q1: Pain crisis me sabse zaroori initial nursing orders?', options_en: ['IV fluid hydration, Oxygen & pain score assessment', 'Cold ice pack on painful joints', 'Make patient run'], ans: 0 },
        { prompt_en: 'Nurse Q2: Cold temperature sickling badhata hai — Nurse kya karegi?', options_en: ['Keep patient warm with blanket & warm fluids', 'AC at 16°C', 'Ice water bath'], ans: 0 },
        { prompt_en: 'Nurse Q3: Discharge par kya prevent karne ko kahogi?', options_en: ['Dehydration, extreme cold & high-altitude hypoxia', 'Daily water intake', 'Warm clothes'], ans: 0, explanation_en: 'Warmth, hydration & O2 stop further sickling.' }
      ]
    },
    {
      id: 11, title_en: 'Essential Hypertension Follow-Up', dept: '1st Flr Ward 3',
      requiredEquip: 'stethoscope', stethMode: 'murmur', smearType: 'normal', xrayType: 'chest',
      patient: { name: 'Ramesh Joshi', age: 52, gender: 'Male', occupation: 'Accountant', location: '1st Flr Ward 3' },
      dialogue: [
        { speaker: 'Doctor', line: 'Namaste Ramesh ji, 1st floor ward me aapki BP monitoring kaisi chal rahi hai?' },
        { speaker: 'Ramesh Joshi', line: 'Doctor Ji, subah se sir bhari lag raha hai, BP 156/96 mmHg dikha raha tha.' },
        { speaker: 'Doctor', line: 'Heart sounds check karke antihypertensive plan aur salt restriction adjust karte hain.' }
      ],
      vitals: { bp: '156/96 mmHg', hr: '84 bpm', rr: '18 /min', temp: '36.9°C', spo2: '98%' },
      lab: 'ECG: Left Ventricular Strain. Fasting Glucose: 102 mg/dL.',
      q1: { prompt_en: 'Q1 (Doctor): Normal resting adult BP cutoff per standard guidelines?', options_en: ['Less than 120 / less than 80 mmHg', '160/100 mmHg', '70/40 mmHg'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): First-line lifestyle advice for hypertension?', options_en: ['DASH diet (<5g salt/day), exercise & weight control', 'High-salt pickles daily', 'Zero sleep'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): First-line medication options in uncomplicated hypertension?', options_en: ['ACEi/ARB, CCB (Amlodipine) or Thiazide diuretic', 'High-dose Aspirin', 'Oral Iron', 'Atropine'], ans: 0, explanation_en: 'ACEi/ARB, CCB, or Thiazide diuretics reduce cardiovascular risk.' }
    },
    {
      id: 12, title_en: 'Post-Op Wound & Fever Check', dept: '1st Flr Ward 4',
      requiredEquip: 'torch', stethMode: 'normal', smearType: 'infection', xrayType: 'chest',
      patient: { name: 'Sunita Devi', age: 41, gender: 'Female', occupation: 'Tailor', location: '1st Flr Ward 4' },
      dialogue: [
        { speaker: 'Doctor', line: 'Sunita ji, surgery ke baad 1st floor ward me koi dard ya fever?' },
        { speaker: 'Sunita Devi', line: 'Doctor Ji, patti ke paas thodi laali aur halka sa bukhar mehsoos ho raha hai.' },
        { speaker: 'Doctor', line: 'Torch se surgical dressing site inspect karke sterile care karte hain.' }
      ],
      vitals: { bp: '116/76 mmHg', hr: '94 bpm', rr: '18 /min', temp: '38.1°C', spo2: '98%' },
      lab: 'WBC: 12,800 /µL. Wound swab sent for culture.',
      q1: { prompt_en: 'Q1 (Doctor): Fever threshold in adults is generally defined as?', options_en: ['>= 38.0°C (100.4°F)', '35.0°C', '36.5°C'], ans: 0 },
      q2: { prompt_en: 'Q2 (Doctor): Gold standard biological monitor for CSSD autoclave sterilization?', options_en: ['Geobacillus stearothermophilus spores', 'E. coli broth', 'Blood agar'], ans: 0 },
      q3: { prompt_en: 'Q3 (Doctor): Best immediate wound management?', options_en: ['Sterile saline cleaning, aseptic dressing & culture-guided antibiotic', 'Unsterile tap water', 'NSAID injection only', 'Open dust exposure'], ans: 0, explanation_en: 'Aseptic dressing and culture-guided antibiotics prevent surgical site sepsis.' }
    },
    {
      id: 13, title_en: 'COVID-19 Hypoxemic Pneumonia', dept: 'COVID-19 Isolation Pod',
      requiredEquip: 'vial', stethMode: 'pneumonia', smearType: 'infection', xrayType: 'pneumonia',
      patient: { name: 'Vikram Chauhan', age: 47, gender: 'Male', occupation: 'Store Manager', location: 'COVID-19 Isolation Pod' },
      dialogue: [
        { speaker: 'Doctor', line: 'Namaste Vikram ji, N95 aur PPE check kar liya hai. Aapko dry cough aur saans phool rahi hai?' },
        { speaker: 'Vikram Chauhan', line: 'Haan Doctor Ji, 5 din se bukhar, taste gayab hai aur chalne par SpO2 86% tak gir raha hai!' },
        { speaker: 'Doctor', line: 'Turant RT-PCR confirm karke Oxygen, Awake Proning aur Dexamethasone 6 mg shuru karte hain.' }
      ],
      vitals: { bp: '116/74 mmHg', hr: '106 bpm', rr: '26 /min', temp: '38.7°C', spo2: '86%' },
      lab: 'SARS-CoV-2 RT-PCR: Positive. CRP elevated. Chest X-Ray: Bilateral ground-glass opacities.',
      q1: { prompt_en: 'Q1 (COVID-19): WHO gold-standard confirmatory test & adult severe SpO2 cutoff?', options_en: ['RT-PCR (nasopharyngeal swab); Severe COVID SpO2 < 90% on room air', 'Widal test; SpO2 99%', 'Skin scratch test; SpO2 100%'], ans: 0 },
      q2: { prompt_en: 'Q2 (COVID-19): Recommended non-invasive position & PPE during care?', options_en: ['Awake Proning + N95 respirator, gown, gloves & eye shield', 'Flat supine without mask', 'Only cloth scarf'], ans: 0 },
      q3: { prompt_en: 'Q3 (COVID-19): Evidence-based drug for severe hypoxemic COVID-19 (target SpO2 92–96%)?', options_en: ['Supplemental O2 + Dexamethasone 6 mg/day (up to 10 days)', 'Routine high-dose Aspirin only', 'Oral chloroquine overdose', 'Stop Oxygen'], ans: 0, explanation_en: 'WHO recommends O2 (target 92–96%), awake proning & Dexamethasone 6 mg daily in severe/hypoxemic COVID-19.' }
    },
    {
      id: 14, title_en: 'Acute Ureteric Colic (Renal Stone)', dept: 'Ground OPD / ER Bay',
      requiredEquip: 'stethoscope', stethMode: 'normal', smearType: 'normal', xrayType: 'normal',
      patient: { name: 'Deepak Malhotra', age: 39, gender: 'Male', occupation: 'Metro Engineer', location: 'Ground ER / OPD' },
      dialogue: [
        { speaker: 'Doctor', line: 'Deepak ji, kya pain flank se groin ki taraf radiate ho raha hai?' },
        { speaker: 'Deepak Malhotra', line: 'Ji Doctor, bahut tez colicky dard hai aur urine me halka khoon aur jalan ho rahi hai.' },
        { speaker: 'Doctor', line: 'Non-contrast CT KUB (NCCT) aur parenteral analgesia ke saath medical expulsive therapy check karte hain.' }
      ],
      vitals: { bp: '138/86 mmHg', hr: '98 bpm', rr: '20 /min', temp: '37.1°C', spo2: '98%' },
      lab: 'Urine R/M: Microscopic hematuria (RBC 15-20/HPF). NCCT KUB: 5 mm distal right ureteric calculus.',
      q1: { prompt_en: 'Q1 (Urology): Gold-standard imaging modality for acute suspected urolithiasis?', options_en: ['Non-contrast helical CT KUB (NCCT)', 'Barium swallow', 'MRI Brain'], ans: 0 },
      q2: { prompt_en: 'Q2 (Urology): Classic pain radiation pattern of a distal ureteric stone?', options_en: ['Loin (flank) radiating to groin / ipsilateral testis or labia', 'Jaw to left thumb', 'Occiput to heel'], ans: 0 },
      q3: { prompt_en: 'Q3 (Urology): Medical expulsive therapy (MET) for a 5 mm distal ureteric stone without sepsis?', options_en: ['Pain control + Hydration + Alpha-blocker (Tamsulosin 0.4 mg)', 'Immediate nephrectomy', 'High-dose loop diuretic IV bolus', 'No analgesia'], ans: 0, explanation_en: 'NCCT KUB is gold standard; stones <=5-10 mm in the distal ureter respond well to Tamsulosin (alpha-1 blocker) and analgesia.' }
    },
    {
      id: 15, title_en: 'Acute Appendicitis — Emergency OT-1', dept: '2nd Flr Surgery Room (OT-1)',
      requiredEquip: 'stethoscope', stethMode: 'normal', smearType: 'infection', xrayType: 'normal',
      patient: { name: 'Arjun Kapoor', age: 23, gender: 'Male', occupation: 'B.Tech Student', location: '2nd Floor OT-1 Table' },
      dialogue: [
        { speaker: 'Doctor', line: 'OT-1 prep check! Arjun, dard pehle naabhi ke paas shuru hokar right lower abdomen me shift hua?' },
        { speaker: 'Arjun Kapoor', line: 'Haan Doctor, McBurney point par dabane se tez dard hota hai aur bhook bilkul nahi lag rahi.' },
        { speaker: 'Doctor', line: 'Rovsing sign aur Psoas sign positive hain. Pre-op Ceftriaxone + Metronidazole dekar Laparoscopic Appendectomy shuru karte hain!' }
      ],
      vitals: { bp: '112/72 mmHg', hr: '104 bpm', rr: '20 /min', temp: '38.3°C', spo2: '99%' },
      lab: 'TLC: 15,400 /uL with neutrophilia. USG Abdomen: Non-compressible blind tubular RIF structure (9.2 mm diameter). Alvarado Score: 9/10.',
      q1: { prompt_en: 'Q1 (Surgery OT): Surface anatomical landmark of McBurney point for appendicular tenderness?', options_en: ['Junction of lateral 1/3rd & medial 2/3rd of spinoumbilical line (RIF)', 'Left hypochondrium midclavicular point', 'Subxiphoid midline only'], ans: 0 },
      q2: { prompt_en: 'Q2 (Surgery OT): Classic physical sign where palpation in Left Iliac Fossa causes pain in Right Iliac Fossa?', options_en: ['Rovsing Sign', 'Cullen Sign', 'Murphy Sign'], ans: 0 },
      q3: { prompt_en: 'Q3 (Surgery OT): Definitive operative & prophylactic management for uncomplicated Acute Appendicitis?', options_en: ['Pre-op broad-spectrum IV antibiotics (Ceftriaxone + Metronidazole) + Laparoscopic Appendectomy', 'Oral steroids for 1 month', 'Wait until generalized peritonitis', 'High-fiber laxative enema'], ans: 0, explanation_en: 'McBurney point tenderness, positive Rovsing sign & Alvarado >=7 require surgical Appendectomy with gram-negative/anaerobic antibiotic cover.' }
    },
    {
      id: 16, title_en: 'Femur Fracture Post-Op Recovery', dept: '2nd Flr Post-Op Recovery Bay',
      requiredEquip: 'xray', stethMode: 'pneumonia', smearType: 'normal', xrayType: 'fracture',
      patient: { name: 'Sunita Rawat', age: 35, gender: 'Female', occupation: 'Delhi Traffic Constable', location: '2nd Floor Post-Op Bay' },
      dialogue: [
        { speaker: 'Doctor', line: 'Post-op Day 1 check, Sunita ji — IM nailing ke baad saans aur oxygen saturation check karte hain.' },
        { speaker: 'Sunita Rawat', line: 'Pair ka dard control me hai Doctor, par long-bone fracture ke baad kya danger signs watch karne hain?' },
        { speaker: 'Doctor', line: 'Hum hypoxia, petechial rash, confusion (Fat Embolism Syndrome) aur DVT prophylaxis monitor kar rahe hain.' }
      ],
      vitals: { bp: '118/76 mmHg', hr: '92 bpm', rr: '18 /min', temp: '37.4°C', spo2: '97%' },
      lab: 'Post-op Check X-Ray: Well-aligned Intramedullary interlocking nail in Right Femur shaft.',
      q1: { prompt_en: 'Q1 (Post-Op Ortho): Classic Gurd major triad of Fat Embolism Syndrome after femur fracture/nailing?', options_en: ['Hypoxemia (Respiratory distress) + Neurological confusion + Axillary/conjunctival Petechiae', 'Bradycardia + Polyuria + Jaundice', 'Hypertension + Tinnitus + Goitre'], ans: 0 },
      q2: { prompt_en: 'Q2 (Post-Op Ortho): Recommended pharmacological DVT prophylaxis after major lower-limb orthopedic surgery?', options_en: ['LMWH (Enoxaparin) + early mobilization / mechanical compression', 'Strict bed rest for 30 days with no anticoagulation', 'High-dose Vitamin K'], ans: 0 },
      q3: { prompt_en: 'Q3 (Post-Op Ortho): Primary treatment of Fat Embolism Syndrome (FES)?', options_en: ['Early fracture fixation + Supportive Oxygenation / Ventilation & ICU care', 'Immediate systemic heparin bolus only', 'Oral iron tablets', 'Discharge home immediately'], ans: 0, explanation_en: 'FES presents 24-72h post long-bone fracture with hypoxemia, CNS dysfunction & petechial rash; management is supportive O2/ventilation.' }
    },
    {
      id: 17, title_en: 'Right Inguinal Hernia — Pre-Op Holding', dept: '2nd Flr Pre-Op Holding',
      requiredEquip: 'stethoscope', stethMode: 'normal', smearType: 'normal', xrayType: 'normal',
      patient: { name: 'Rameshwar Yadav', age: 58, gender: 'Male', occupation: 'Warehouse Supervisor', location: '2nd Floor Pre-Op Room' },
      dialogue: [
        { speaker: 'Doctor', line: 'Rameshwar ji, khansne par right groin swelling badhti hai aur letne par wapas chali jaati hai?' },
        { speaker: 'Rameshwar Yadav', line: 'Haan Doctor Saheb, 1 saal se hai. OT se pehle aapne mark karne ko kaha tha.' },
        { speaker: 'Doctor', line: 'Deep ring occlusion test positive hai — Indirect Inguinal Hernia ke liye Lichtenstein Mesh Repair schedule hai.' }
      ],
      vitals: { bp: '128/80 mmHg', hr: '76 bpm', rr: '16 /min', temp: '36.8°C', spo2: '99%' },
      lab: 'Pre-op ECG, CBC, RFT & Coagulation profile within normal limits. NPO since midnight.',
      q1: { prompt_en: 'Q1 (Surgery Pre-Op): Anatomical vessel differentiating Indirect vs Direct Inguinal Hernia?', options_en: ['Inferior Epigastric Vessels (Indirect = Lateral, Direct = Medial in Hesselbach triangle)', 'Femoral Vein only', 'Internal Iliac Artery'], ans: 0 },
      q2: { prompt_en: 'Q2 (Surgery Pre-Op): Most common standard elective surgical repair for adult inguinal hernia?', options_en: ['Lichtenstein Tension-Free Polypropylene Mesh Hernioplasty', 'Bassini suture amputation', 'Appendectomy'], ans: 0 },
      q3: { prompt_en: 'Q3 (Surgery Pre-Op): Immediate management if an inguinal hernia becomes irreducible, tense, red & tender (Strangulated)?', options_en: ['Emergency surgery after IV fluid resuscitation & NPO (No forceful taxis)', 'Apply hot water bottle for 5 days', 'Forceful manual pushing under morphine', 'Send home with belt'], ans: 0, explanation_en: 'Indirect hernias pass lateral to inferior epigastric vessels via deep ring; strangulation is a surgical emergency.' }
    },
    {
      id: 18, title_en: 'Acute Calculous Cholecystitis', dept: '1st Flr Surgical Ward 5',
      requiredEquip: 'stethoscope', stethMode: 'normal', smearType: 'infection', xrayType: 'normal',
      patient: { name: 'Kavita Negi', age: 44, gender: 'Female', occupation: 'Accountant', location: '1st Floor Ward 5' },
      dialogue: [
        { speaker: 'Doctor', line: 'Kavita ji, fatty meal ke baad right upper abdomen me tez dard aur ulti ho rahi hai?' },
        { speaker: 'Kavita Negi', line: 'Haan Doctor, saans andar kheenchne par right rib ke neeche dabate hi dard ruk jaata hai.' },
        { speaker: 'Doctor', line: 'Murphy sign positive hai — USG aur IV fluids + antibiotics ke baad early Laparoscopic Cholecystectomy plan karenge.' }
      ],
      vitals: { bp: '122/78 mmHg', hr: '96 bpm', rr: '19 /min', temp: '38.2°C', spo2: '98%' },
      lab: 'USG Abdomen: Distended gallbladder, multiple gallstones, wall thickness 4.5 mm + positive sonographic Murphy sign.',
      q1: { prompt_en: 'Q1 (Ward Surgery): Inspiratory arrest during deep palpation in Right Upper Quadrant is called?', options_en: ['Murphy Sign', 'Psoas Sign', 'Kehr Sign'], ans: 0 },
      q2: { prompt_en: 'Q2 (Ward Surgery): First-line investigation of choice for suspected gallstones & acute cholecystitis?', options_en: ['Abdominal Ultrasound (USG)', 'Colonoscopy', 'Chest X-Ray only'], ans: 0 },
      q3: { prompt_en: 'Q3 (Ward Surgery): Definitive management of Acute Calculous Cholecystitis?', options_en: ['NPO, IV fluids, analgesics, IV antibiotics & Early Laparoscopic Cholecystectomy', 'High-fat diet stimulation', 'Oral calcium supplements', 'Wait 2 years with gallstones'], ans: 0, explanation_en: 'Murphy sign + USG GB wall thickening (>3 mm) confirms Acute Cholecystitis; early laparoscopic cholecystectomy is gold standard.' }
    }
  ];

  // 100% Verified Basic Nurse Vitals & Sterilization Question Pool (Shuffled every check!)
  const NURSE_VITALS_QUESTIONS = [
    { q: 'Healthy adult me normal resting Blood Pressure kitna hota hai?', opts: ['< 120 / < 80 mmHg', '150 / 100 mmHg', '65 / 40 mmHg'], ans: 0 },
    { q: 'Resting adult Heart Rate (Pulse) ki normal range kya hai?', opts: ['60 – 100 bpm', '25 – 40 bpm', '150 – 190 bpm'], ans: 0 },
    { q: 'Room air par normal SpO2 (Oxygen Saturation) kitni honi chahiye?', opts: ['95% – 100%', '70% – 82%', '45% – 60%'], ans: 0 },
    { q: 'SpO2 < 92% (Hypoxia) dikhne par Nurse ka turant pehla step kya hota hai?', opts: ['Supplemental Oxygen start karke Doctor ko inform karo', 'Pulse oximeter hata do', 'Patient ko seedha flat sula do'], ans: 0 },
    { q: 'Normal resting adult Respiratory Rate kitni breaths/min hoti hai?', opts: ['12 – 20 breaths/min', '2 – 4 breaths/min', '45 – 60 breaths/min'], ans: 0 },
    { q: 'Normal adult oral body temperature range kya hai?', opts: ['36.5°C – 37.5°C (97.7–99.5°F)', '33.0°C – 34.5°C', '39.5°C – 41.0°C'], ans: 0 },
    { q: 'WHO Low-Osmolarity ORS ke 1 packet ko kitne clean water me gholte hain?', opts: ['Exact 1 Litre (245 mOsm/L)', '100 mL doodh', '5 Litre garam pani'], ans: 0 },
    { q: 'Standard gravity Autoclave sterilization ka temperature aur pressure kya hota hai?', opts: ['121°C at 15 psi for 15–30 min', '60°C at 2 psi for 1 min', '0°C freezing'], ans: 0 },
    { q: 'IV Cannula ya Dressing se pehle skin & table surface kis concentration Alcohol se wipe karte hain?', opts: ['70% Isopropyl Alcohol', 'Cooking Mustard Oil', 'Raw Tap Mud'], ans: 0 }
  ];

  // 100% Verified Shuffled Basic Medical Clinical Questions (Mixed into practical hospital play!)
  const BASIC_MEDICAL_QUESTIONS = [
    { prompt_en: 'Basic Clinical Q: AHA Adult CPR compression-to-ventilation ratio & rate?', options_en: ['30:2 at 100–120 compressions/min (depth >= 5 cm)', '5:1 at 40/min', '10:5 at 200/min', 'No chest compressions'], ans: 0, explanation_en: 'AHA guideline: 30:2 ratio, 100–120/min, depth at least 5 cm (2 in) with full recoil.' },
    { prompt_en: 'Basic Clinical Q: Total osmolarity of WHO Low-Osmolarity ORS solution?', options_en: ['245 mOsm/L (2.6g NaCl + 13.5g Glucose + 1.5g KCl + 2.9g Citrate in 1L)', '900 mOsm/L', '50 mOsm/L', '500 mOsm/L'], ans: 0, explanation_en: 'WHO low-osmolarity ORS (245 mOsm/L) optimizes SGLT-1 intestinal water absorption.' },
    { prompt_en: 'Basic Clinical Q: Which drug class MUST BE AVOIDED in Dengue fever due to bleeding risk?', options_en: ['NSAIDs like Aspirin & Ibuprofen (Use Paracetamol only)', 'Oral Paracetamol', 'Oral Rehydration Salts', 'IV Normal Saline'], ans: 0, explanation_en: 'NSAIDs inhibit platelets/COX and worsen hemorrhagic complications in Dengue.' },
    { prompt_en: 'Basic Clinical Q: Normal adult Resting Pulse, RR & Temperature values?', options_en: ['Pulse 60–100 bpm • RR 12–20/min • Temp 36.5–37.5°C', 'Pulse 20–40 bpm • RR 40/min • Temp 41°C', 'Pulse 150/min • RR 4/min • Temp 34°C', 'Pulse 10/min • RR 60/min'], ans: 0, explanation_en: 'Standard resting adult vitals: BP <120/80, HR 60–100, RR 12–20, SpO2 95–100%.' },
    { prompt_en: 'Basic Clinical Q: Dengue vs Malaria mosquito vectors & biting times?', options_en: ['Dengue: Female Aedes (day biter) • Malaria: Female Anopheles (dusk/night)', 'Both spread by Housefly', 'Malaria: Aedes • Dengue: Culex only', 'Tick & Flea'], ans: 0, explanation_en: 'Aedes aegypti bites during daytime in clean stagnant water; Anopheles bites dusk-to-dawn.' },
    { prompt_en: 'Basic Clinical Q: Overdose of Paracetamol (Acetaminophen) primarily damages which organ?', options_en: ['Liver (Hepatotoxicity via NAPQI)', 'Retina only', 'Ear ossicles', 'Hair follicles'], ans: 0, explanation_en: 'Paracetamol overdose causes glutathione depletion and centrilobular hepatic necrosis (antidote: N-acetylcysteine).' }
  ];

  // Separate Medical College & NExT PG Study Mode Bank (100% Theory & Exam Prep!)
  const NEXT_PG_COLLEGE_BANK = {
    nmcExamInfo: [
      { title: 'NExT Step 1 (Theory CBT)', detail: 'Pre-internship MCQ exam testing Problem-Solving & Clinical Application across MBBS subjects; scores proposed for PG seat allocation.' },
      { title: 'NExT Step 2 (Practical OSCE)', detail: 'Post-internship clinical skills, OSCE/OSPE stations & viva evaluation (Pass/Fail).' },
      { title: 'Current Active PG Gateways', detail: 'During NMC NExT rollout deferral, NEET-PG, INI-CET & FMGE remain active per official NMC/NBEMS notices.' }
    ],
    subjects: [
      {
        id: 'anatomy_physio', name: 'Anatomy & Physiology', badge: 'Pre-Clinical',
        pearls: [
          'ECG Waves: P = Atrial depolarization; QRS = Ventricular depolarization (<0.10s); T = Ventricular repolarization; PR interval = 0.12–0.20s.',
          'Normal Resting Adult Vitals: BP <120/80 mmHg, HR 60–100 bpm, RR 12–20/min, SpO2 95–100%, Core Temp 36.5–37.5°C.',
          'Brachial Plexus: Erb point injury (C5-C6) causes Waiter-tip deformity; Klumpke palsy (C8-T1) causes Claw hand.'
        ],
        mcqs: [
          { q: 'ECG me QRS complex kya represent karta hai?', opts: ['Ventricular depolarization', 'Atrial depolarization', 'Ventricular repolarization', 'SA node delay only'], ans: 0, exp: 'QRS complex (<0.10s) shows rapid ventricular depolarization via His-Purkinje system.' },
          { q: 'Healthy adult resting Respiratory Rate aur SpO2 kitni hoti hai?', opts: ['RR 12–20/min & SpO2 95–100%', 'RR 4–6/min & SpO2 70%', 'RR 35–45/min & SpO2 85%', 'RR 2/min & SpO2 50%'], ans: 0, exp: 'Normal resting RR is 12–20 breaths/min and room-air SpO2 is 95–100%.' },
          { q: 'Erb palsy me kaun si nerve roots affect hoti hain?', opts: ['C5 – C6 (Upper Trunk)', 'C8 – T1', 'L4 – L5', 'C1 – C2'], ans: 0, exp: 'Erb-Duchenne palsy affects C5-C6 causing Waiter-tip arm position.' }
        ]
      },
      {
        id: 'biochem_path', name: 'Biochemistry & Pathology', badge: 'Para-Clinical',
        pearls: [
          'Sickle Cell Mutation: Point mutation in beta-globin 6th codon GAG -> GUG (Glutamate replaced by Valine); HbS polymerizes on deoxygenation.',
          'Iron Deficiency Anemia: Microcytic (MCV < 80 fL), hypochromic RBCs, low ferritin, high TIBC.',
          'Malaria Haemozoin: Released during RBC schizont rupture causing periodic chills & high fever.'
        ],
        mcqs: [
          { q: 'Sickle cell anemia me beta-globin gene me kaunsa exact amino acid change hota hai?', opts: ['Glutamate -> Valine (GAG -> GUG at 6th position)', 'Valine -> Glycine', 'Lysine -> Proline', 'Alanine deletion'], ans: 0, exp: 'Single base A->U substitution changes codon 6 GAG (Glu) to GUG (Val).' },
          { q: 'Microcytic hypochromic anemia me MCV aur Ferritin kaise honge?', opts: ['MCV < 80 fL & Low Serum Ferritin', 'MCV > 110 fL & High Ferritin', 'Normal MCV & Low TIBC', 'Macrocytic normochromic'], ans: 0, exp: 'Iron deficiency causes low iron stores (low ferritin), high TIBC, and microcytic (MCV < 80 fL) RBCs.' },
          { q: 'Malaria me cyclic fever & chills RBC rupture par kis toxic pigment se hote hain?', opts: ['Haemozoin', 'Melanin', 'Urobilinogen', 'Myoglobin'], ans: 0, exp: 'Plasmodium digests hemoglobin into toxic haemozoin released when infected RBCs burst.' }
        ]
      },
      {
        id: 'micro_pharma', name: 'Microbiology & Pharmacology', badge: 'Para-Clinical',
        pearls: [
          'Gravity Autoclave: 121°C at 15 psi for 15–30 min; Pre-vacuum: 134°C at 30 psi for 3–4 min; Biological check: Geobacillus stearothermophilus spores.',
          'Dengue Vector & Rx: Aedes aegypti (daytime biter); Paracetamol + fluids safe; AVOID Aspirin/NSAIDs; Paracetamol antidote = N-acetylcysteine.',
          'WHO ORS (245 mOsm/L): 2.6g NaCl + 13.5g Glucose + 1.5g KCl + 2.9g Trisodium citrate in 1 Litre clean water.'
        ],
        mcqs: [
          { q: 'Hospital CSSD autoclave sterilization check karne ka Gold Standard biological indicator?', opts: ['Geobacillus stearothermophilus spores', 'Staphylococcus aureus', 'Candida albicans', 'Vibrio cholerae'], ans: 0, exp: 'Heat-resistant Geobacillus stearothermophilus spores validate 121°C/134°C steam sterilization.' },
          { q: 'Standard Gravity Displacement Autoclave me temperature, pressure & time kya hota hai?', opts: ['121°C, 15 psi, 15–30 minutes', '80°C, 2 psi, 5 min', '100°C boiling 2 min', '40°C at 1 psi'], ans: 0, exp: '121°C (250°F) at 15 psi for 15–30 min reliably sterilizes surgical packs.' },
          { q: 'Paracetamol overdose me Liver toxicity bachane ka specific antidote kaunsa hai?', opts: ['N-Acetylcysteine (NAC)', 'Atropine', 'Naloxone', 'Vitamin K'], ans: 0, exp: 'N-Acetylcysteine replenishes hepatic glutathione to detoxify NAPQI.' },
          { q: 'WHO Low-Osmolarity ORS (1 Litre) ki total osmolarity aur glucose weight?', opts: ['245 mOsm/L • 13.5 g anhydrous glucose', '311 mOsm/L • 50 g sucrose', '120 mOsm/L • 2 g salt', '600 mOsm/L • 100 g glucose'], ans: 0, exp: 'WHO ORS = 245 mOsm/L containing 13.5g glucose, 2.6g NaCl, 1.5g KCl, 2.9g citrate.' }
        ]
      },
      {
        id: 'med_surg_cpr', name: 'Medicine, Surgery & Emergency', badge: 'Clinical',
        pearls: [
          'AHA CPR: Adult ratio 30:2, rate 100–120/min, compression depth >= 5 cm (2 in, max 6 cm), interruptions < 10 sec.',
          'Trauma Primary Survey: ABCDE (Airway + C-spine, Breathing, Circulation, Disability GCS, Exposure).',
          'Acute Asthma Rescue: Short-acting β2-agonist (Salbutamol) + O2; Beta-blockers (Propranolol) contraindicated.'
        ],
        mcqs: [
          { q: 'Adult single-rescuer CPR me AHA compression-to-ventilation ratio & rate kya hai?', opts: ['30:2 at 100–120 compressions/min (depth >= 5 cm)', '15:2 at 60/min', '5:1 at 160/min', '50:5 at 80/min'], ans: 0, exp: 'Adult CPR is 30 compressions : 2 breaths at 100–120/min and >= 5 cm depth.' },
          { q: 'WHO Trauma Primary Survey (ABCDE) me C-spine stabilization kis step par hoti hai?', opts: ['A: Airway with Cervical-spine protection', 'D: Disability', 'E: Exposure only', 'After X-Ray'], ans: 0, exp: 'Step A immediately secures Airway while protecting the Cervical spine.' },
          { q: 'Acute Bronchial Asthma attack me kaun si drug CONTRAINDICATED hai?', opts: ['Non-selective Beta-blocker (e.g. Propranolol)', 'Inhaled Salbutamol', 'Oxygen', 'Hydrocortisone'], ans: 0, exp: 'Beta-blockers block β2 bronchodilation and trigger severe bronchospasm.' },
          { q: 'Community-Acquired Lobar Pneumonia ka sabse common bacterial organism?', opts: ['Streptococcus pneumoniae', 'Rhinovirus', 'Treponema pallidum', 'Giardia lamblia'], ans: 0, exp: 'S. pneumoniae is the leading cause of typical lobar pneumonia with rusty sputum.' }
        ]
      }
    ]
  };

  const MICROSCOPE_SLIDES = [
    { id: 'normal', name: 'Normal Blood Smear', stain: 'Leishman Stain', magDefault: 100, title: 'Normal Peripheral Blood Smear', reference: 'Hb: 13.5-17.5 (M) / 12-16 (F) • Platelets: 1.5-4.5 lakh/µL', desc: 'Uniform biconcave RBCs with 1/3rd central pallor.' },
    { id: 'malaria', name: 'Malaria (Plasmodium)', stain: 'Giemsa Stain', magDefault: 100, title: 'Plasmodium Ring-Form Trophozoites', reference: 'Pathology • Sporozoite • Haemozoin', desc: 'Blue ring trophozoites with red chromatin dots inside RBCs.' },
    { id: 'anemia', name: 'Microcytic Anemia', stain: 'Leishman Stain', magDefault: 100, title: 'Microcytic Hypochromic Anemia', reference: 'Hb < 12 g/dL • MCV < 80 fL', desc: 'Small pale RBCs with wide central pallor.' },
    { id: 'sickle', name: 'Sickle Cell Anemia', stain: 'Wright-Giemsa', magDefault: 100, title: 'Sickle Cell Anemia (Drepanocytes)', reference: 'Hematology • GAG -> GUG (Glu -> Val)', desc: 'Crescent/sickle RBCs under low O2.' },
    { id: 'dengue', name: 'Dengue Platelets', stain: 'Leishman Stain', magDefault: 100, title: 'Thrombocytopenia (Dengue)', reference: 'Platelets < 70,000 /µL', desc: 'Severe paucity of platelets; avoid NSAIDs.' },
    { id: 'infection', name: 'Bacterial Sepsis', stain: 'Leishman Stain', magDefault: 40, title: 'Neutrophilic Leukocytosis', reference: 'WBC > 15,000 /µL', desc: 'Crowded multi-lobed neutrophils.' },
    { id: 'gram_pos', name: 'Gram+ Cocci', stain: 'Gram Stain', magDefault: 100, title: 'Gram-Positive Cocci (Staphylococcus)', reference: 'Thick Peptidoglycan -> Purple', desc: 'Purple spherical cocci in grape-like clusters.' },
    { id: 'gram_neg', name: 'Gram- Bacilli', stain: 'Gram Stain', magDefault: 100, title: 'Gram-Negative Bacilli (Salmonella typhi)', reference: 'Thin Peptidoglycan -> Pink', desc: 'Pink rod bacilli causing Typhoid.' }
  ];

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function shuffleQuestionOptions(qObj) {
    const optsKey = qObj.options_en ? 'options_en' : 'opts';
    const rawOpts = qObj[optsKey] || [];
    const indexed = rawOpts.map((text, idx) => ({ text, isCorrect: idx === qObj.ans }));
    const shuffled = shuffleArray(indexed);
    const copy = Object.assign({}, qObj);
    copy[optsKey] = shuffled.map((x) => x.text);
    copy.ans = shuffled.findIndex((x) => x.isCorrect);
    return copy;
  }

  window.MedicalCityData = {
    CHARACTER_ROSTER,
    STORY_NPCS,
    UNIFIED_MISSIONS,
    DELHI_CAMPUS_PINS,
    NEW_WORLD_ROADMAP,
    PRACTICAL_VIVA_BANK,
    LEVEL_DEFINITIONS,
    NCERT_BIO_BOOKS,
    NMC_GUIDELINES,
    FMGE_NMC_NOTICES: NMC_GUIDELINES,
    CLINICAL_CASES,
    NURSE_VITALS_QUESTIONS,
    BASIC_MEDICAL_QUESTIONS,
    NEXT_PG_COLLEGE_BANK,
    MICROSCOPE_SLIDES,
    shuffleArray,
    shuffleQuestionOptions
  };
})();
