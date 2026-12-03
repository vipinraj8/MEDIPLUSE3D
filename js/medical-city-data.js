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
      icon: '🩺',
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
      icon: '🚑',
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
      icon: '🔬',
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
      icon: '💉',
      color: '#34d399',
      isFemale: true,
      speedWalk: 3.9,
      speedRun: 6.0,
      specialty: 'ICU Defibrillator, Vitals & Sterile Control'
    }
  };

  const STORY_NPCS = [
    { id: 'chief', name: 'Chief Medical Officer', role: 'Hospital Mentor', x: -5, z: 16, skin: 0xd9a066, outfit: 0xf8fafc, pants: 0x1e293b, isFemale: false, line: 'Welcome to Apex General Hospital. Har level me clinical accuracy aur sahi triage zaroori hai!' },
    { id: 'cardio', name: 'Cardiology Specialist', role: 'Partner Story', x: 5, z: 54, skin: 0xf1c27d, outfit: 0xf472b6, pants: 0x1e293b, isFemale: true, line: 'Fountain ke paas thodi der rukoge? Mujhe ek urgent cardiac/asthma case me tumhari help chahiye ❤️' },
    { id: 'lib_guide', name: 'Library Coordinator', role: 'Library Guide', x: -75, z: -8, skin: 0xd9a066, outfit: 0x0284c7, pants: 0x334155, isFemale: false, line: 'Medical Library me Class 11 & 12 ki original Biology PDFs rakhi hain, zaroor check karna.' },
    { id: 'er_lead', name: 'ER Coordinator', role: 'Trauma Bay', x: 24, z: 22, skin: 0xc68642, outfit: 0xeab308, pants: 0x1e293b, isFemale: false, line: '108 Ambulance ready hai! North Avenue par emergency call aayi hai.' },
    { id: 'pharma', name: 'CarePlus Pharmacist', role: 'Pharmacy Desk', x: -25, z: 45, skin: 0xf1c27d, outfit: 0x10b981, pants: 0x1e293b, isFemale: true, line: 'Dengue me kabhi Aspirin ya NSAIDs mat dena, sirf Paracetamol aur ORS safe hai.' }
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
      tag: 'Story ❤️',
      role: 'doctor',
      whoYouAre: 'Tum {PLAYER} ho — aaj Healing Fountain par Cardiology Partner tumhara wait kar rahi hain ❤️',
      whatToDo: 'Fountain (5, 54) par Cardiology Specialist se milo, Ward Bed 1 case solve karo, aur fountain par story complete karo!',
      spawn: { x: 0, z: 68, floor: 0 },
      gpsTarget: { x: 5, z: 54, label: 'Healing Fountain ❤️' }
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
      shortTitle: 'LEVEL 6 • Metro Gate Bike Rescue',
      tag: 'Paramedic',
      role: 'paramedic',
      whoYouAre: 'Tum {PLAYER} ho — 108 Rapid Response Bike Rider.',
      whatToDo: 'Rapid Bike [F] se Central Med Metro Station (90, 106) ke bahar patient ko rescue karke ER pahunchao.',
      spawn: { x: 10, z: 42, floor: 0 },
      gpsTarget: { x: 90, z: 106, label: 'Central Med Metro' }
    },
    {
      id: 7,
      shortTitle: 'LEVEL 7 • Code Blue ICU Shock',
      tag: 'ICU Nurse',
      role: 'nurse',
      whoYouAre: 'Tum {PLAYER} ho — Critical Care ICU Lead.',
      whatToDo: 'ICU Defib Monitor (-15, -15) par VFib shock do aur Pneumonia patient (ICU Bed 1) ka ilaj karo.',
      spawn: { x: -5, z: -5, floor: 0 },
      gpsTarget: { x: -15, z: -15, label: 'ICU Defib Monitor' }
    },
    {
      id: 8,
      shortTitle: 'LEVEL 8 • Medical Library Study',
      tag: 'Doctor',
      role: 'doctor',
      whoYouAre: 'Tum {PLAYER} ho — Medical Library Researcher.',
      whatToDo: 'Medical Library (-79.5, -17) me Biology Textbook PDFs check karke study complete karo.',
      spawn: { x: -75, z: 4, floor: 0 },
      gpsTarget: { x: -79.5, z: -17, label: 'Medical Library' }
    },
    {
      id: 9,
      shortTitle: 'LEVEL 9 • FMGE & Helipad Airlift',
      tag: 'Doctor',
      role: 'doctor',
      whoYouAre: 'Tum {PLAYER} ho — Apex General Hospital MedEvac Lead.',
      whatToDo: 'Atrium me FMGE/NMC Notice Board (8.5, 14) check karo aur Elevator se Roof Helipad (H) jao!',
      spawn: { x: 0, z: 22, floor: 0 },
      gpsTarget: { x: 8.5, z: 14, label: 'FMGE / NMC Board' }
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

  const FMGE_NMC_NOTICES = {
    nmcUrl: 'https://www.nmc.org.in/',
    nbemsUrl: 'https://natboard.edu.in/',
    notices: [
      { code: 'FMGE / NExT Rule', date: 'NBEMS / NMC Bulletin', text: 'FMGE Screening requires 150/300 (50%) marks under NMC guidelines for medical practice registration.' },
      { code: '12-Month CRMI Internship', date: 'NMC UG Board', text: 'Compulsory rotating internship across Medicine, Surgery, Obs/Gyn, Pediatrics & Emergency Trauma.' },
      { code: 'Generic Prescription Ethics', date: 'NMC RMP Regs', text: 'Always prescribe rational generic drugs; no antibiotics for viral colds and no NSAIDs in Dengue.' }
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
    }
  ];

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

  window.MedicalCityData = {
    CHARACTER_ROSTER,
    STORY_NPCS,
    LEVEL_DEFINITIONS,
    NCERT_BIO_BOOKS,
    FMGE_NMC_NOTICES,
    CLINICAL_CASES,
    MICROSCOPE_SLIDES
  };
})();
