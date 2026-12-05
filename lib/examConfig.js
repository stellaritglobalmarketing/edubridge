function p(text) { return text.trim().replace(/\s+/g, ' ') }

// ─── FORMAT RULE with verified few-shot examples ──────────────────────────────
const FORMAT_RULE = `CRITICAL FORMATTING RULES YOU MUST FOLLOW:
1. For STATEMENT questions, the question field must use literal newline characters (\\n) to separate each labelled statement. Example format: "Which of the following statements are correct?\\nA. first statement\\nB. second statement\\nC. third statement\\nD. fourth statement\\nChoose the correct answer from the options given below:"
2. For MATCH LIST questions, the question field must use \\n to separate List I header, each A/B/C/D item, List II header, each I/II/III/IV item, and the closing instruction. Example: "Match List I with List II:\\nList I\\nA. item1\\nB. item2\\nC. item3\\nD. item4\\nList II\\nI. item1\\nII. item2\\nIII. item3\\nIV. item4\\nChoose the correct answer:"
3. NEVER prefix any answer option with "A.", "B.", "C.", "D." — the UI adds those labels. Options must be plain text only. Examples of correct options: ["1 only","1 and 2 only","2 and 3 only","1, 2 and 3"] or ["A-I, B-II, C-III, D-IV","A-II, B-I, C-IV, D-III","A-III, B-IV, C-I, D-II","A-IV, B-III, C-II, D-I"]
4. Do NOT put multiple statements on the same line separated by spaces — each must be on its own \\n-separated line.

VERIFIED PERFECT EXAMPLE — STATEMENT QUESTION (reproduce this exact structure):
{"question":"Which of the following statements about the resting membrane potential of a neuron are correct?\\nA. The resting membrane potential is -70 mV\\nB. It is maintained by the Na+/K+ ATPase pump\\nC. During resting state the membrane is more permeable to Na+ than to K+\\nD. The inner surface of the membrane is negatively charged at rest\\nChoose the correct answer from the options given below:","options":["A and B only","A, B and D only","B and C only","A, B, C and D"],"correctAnswer":1,"explanation":"Statements A, B and D are correct. A: resting membrane potential is indeed -70 mV (NCERT Class 11 Chapter 21 page 340). B: the Na+/K+ pump maintains the gradient by pumping 3 Na+ out and 2 K+ in. D: the inner surface is negative because more negative ions are trapped inside. Statement C is WRONG — at rest, the membrane is MORE permeable to K+ than Na+, not the other way around. This is the classic trap students fall into.","topic":"Neural Control and Coordination","ncertChapter":"Chapter 21 — Neural Control and Coordination","class":11,"difficulty":"medium"}

VERIFIED PERFECT EXAMPLE — MATCH LIST QUESTION (reproduce this exact structure):
{"question":"Match List I with List II:\\nList I\\nA. Photosystem I\\nB. Photosystem II\\nC. Calvin Cycle\\nD. Photorespiration\\nList II\\nI. Oxidation of water and release of O2\\nII. CO2 fixation by RuBisCO in C3 plants\\nIII. P700 reaction centre absorbs far-red light\\nIV. Glycolate pathway — occurs in peroxisomes\\nChoose the correct answer:","options":["A-III, B-I, C-II, D-IV","A-I, B-III, C-IV, D-II","A-III, B-I, C-IV, D-II","A-I, B-II, C-III, D-IV"],"correctAnswer":0,"explanation":"A-III: Photosystem I has P700 as reaction centre absorbing far-red light (700nm). B-I: Photosystem II oxidises water producing O2 (the oxygen we breathe comes from water, not CO2). C-II: Calvin Cycle fixes CO2 using RuBisCO as enzyme. D-IV: Photorespiration involves glycolate produced in chloroplast being oxidised in peroxisomes. Common trap: students confuse PS-I and PS-II functions.","topic":"Photosynthesis","ncertChapter":"Chapter 13 — Photosynthesis in Higher Plants","class":11,"difficulty":"hard"}`

// ─── NEET type mix with formatting enforcement ────────────────────────────────
const NEET_TYPE_MIX = `Maintain this EXACT question-type distribution:
30% NUMERICAL/CALCULATION — student must substitute values into a formula and calculate. Every option must be a plausible numerical value differing from correct by a common error. Show full working in explanation.
25% MATCH LIST — MANDATORY FORMAT: "Match List I with List II:\\nList I\\nA. [item]\\nB. [item]\\nC. [item]\\nD. [item]\\nList II\\nI. [item]\\nII. [item]\\nIII. [item]\\nIV. [item]\\nChoose the correct answer:" — options MUST be ["A-I, B-II, C-III, D-IV","A-II, B-I, C-IV, D-III","A-III, B-IV, C-I, D-II","A-IV, B-III, C-II, D-I"] style. Never use numbered options for match lists.
25% STATEMENT BASED — MANDATORY FORMAT: "Which of the following statements are correct?\\nA. [statement]\\nB. [statement]\\nC. [statement]\\nD. [statement]\\nChoose the correct answer from the options given below:" — options like ["A and B only","A and C only","B and D only","A, B and C only"]. Each statement on its own \\n line. NEVER on one line.
20% DIRECT CONCEPT — single factual question from a specific NCERT line, table, or diagram. 4 plausible options.

ABSOLUTE FORMATTING RULE: Every statement question MUST have each statement on a separate line using \\n. Every match list MUST have each item on a separate line. Failure to use \\n separators makes the question unreadable in the UI and is a critical error. See verified examples above.`

// ─── NEET Physics difficulty mandate ─────────────────────────────────────────
const NEET_PHYSICS_DIFFICULTY = `NEET PHYSICS DIFFICULTY MANDATE — READ BEFORE GENERATING:
You are generating for NEET-UG, one of India's toughest medical entrance exams. Every question MUST be at NEET 2022-2024 difficulty.

STRICTLY FORBIDDEN — never generate these:
- "How many significant figures in 2.35 m?" — trivial class 9 question
- "What is the unit of force?" — definition, not NEET level
- "State Newton's first law" — never a NEET question
- Any question a class 10 student could answer in under 10 seconds

MANDATORY DIFFICULTY PER TOPIC:
Measurement: Error propagation P = a²b/√c type — calculate % error using combination of errors formula. NEVER just count significant figures.
Kinematics: Projectile with actual numbers, relative velocity calculation, multi-step motion problem. NEVER just define velocity.
Laws of Motion: Friction on inclined plane with angle given, Atwood machine calculation, circular motion with speed. NEVER just state Newton's laws.
Work-Energy-Power: Conservation with specific height and mass values, power calculation in watts with given force and velocity. NEVER just define KE = ½mv².
Rotational Motion: Moment of inertia of specific shape, angular momentum conservation with radius change, rolling without slipping. NEVER just define torque.
Thermodynamics: Carnot efficiency η = 1 - T2/T1 with actual temperatures, Q = ΔU + W calculation, PV diagram process identification. NEVER just state laws.
Electrostatics: Electric field at a point due to two charges, capacitor combination in series/parallel with actual values, potential calculation. NEVER just state Coulomb's law.
Current Electricity: Kirchhoff's law with a 3-resistor network, Wheatstone bridge balance condition, drift velocity calculation. NEVER just state Ohm's law.
Optics: Lens formula 1/v - 1/u = 1/f with actual values, Young's double slit β = λD/d calculation, critical angle for specific medium. NEVER just define refraction.
Modern Physics: Photoelectric effect with work function — calculate stopping potential or threshold frequency. Bohr model energy levels E = -13.6/n² eV. NEVER just describe the photoelectric effect.

DISTRACTOR QUALITY — MANDATORY:
Every wrong option must represent a specific common student error:
Option A (usually correct or trap): exact answer
Option B: answer if student used wrong power — e.g. forgot to square
Option C: answer if student made sign error or forgot negative
Option D: answer if student used wrong formula entirely (e.g. used v=u+at instead of v²=u²+2as)
NEVER use obviously wrong values like "infinite" or "zero" unless that is actually correct.

DIFFICULTY SPLIT: 20% easy (direct formula, single step), 50% medium (correct formula + substitution + one conceptual trap), 30% hard (two concepts combined, e.g. electromagnetic induction + energy conservation in same question).`

// ─── NEET Chemistry difficulty mandate ───────────────────────────────────────
const NEET_CHEMISTRY_DIFFICULTY = `NEET CHEMISTRY DIFFICULTY MANDATE — READ BEFORE GENERATING:
Every Chemistry question MUST be at NEET 2022-2024 difficulty.

STRICTLY FORBIDDEN:
- "What is the functional group of an alcohol?" — class 9 level
- "Name the gas produced when HCl reacts with Na" — trivial
- Any question solvable by general knowledge without NCERT study

MANDATORY DIFFICULTY PER TOPIC:
Mole Concept: Calculate moles from mass using M = given mass/molar mass, then find number of molecules using N = n × 6.022×10²³. Limiting reagent problems. Empirical formula from % composition. NEVER just define a mole.
Thermodynamics: Hess's law calculation using given ΔHf values. Gibbs energy ΔG = ΔH - TΔS with actual numbers. Bond enthalpy calculation. NEVER just define enthalpy.
Equilibrium: Kp = Kc(RT)^Δn calculation. Degree of dissociation α from given Kc. Le Chatelier prediction with reasoning and direction. pH calculation using Ka. NEVER just state Le Chatelier's principle.
Electrochemistry: Nernst equation E = E° - (RT/nF)ln Q with actual concentrations. EMF from standard electrode potentials. Faraday's law — mass deposited = (M × I × t)/(n × F). NEVER just define electrolysis.
Chemical Kinetics: Rate law from experimental data — compare two experiments to find order. Arrhenius equation to find Ea. Half-life calculation for first order. NEVER just define rate of reaction.
Chemical Bonding: Hybridisation of unusual molecules — XeF4 (sp³d²), PCl5 (sp³d), ClF3 (sp³d). VSEPR geometry with lone pairs — bent, T-shaped, see-saw. Bond order from MOT — O2, N2, F2. NEVER just define ionic bond.
p-Block: Specific reactions — XeF4 + H2O products, paramagnetic oxide of nitrogen (NO2), disproportionation of H3PO3. NEVER just list properties.
Coordination: IUPAC name of [Co(NH3)4Cl2]⁺. Crystal field splitting energy comparison. Types of isomerism in specific complex. NEVER just define coordination number.
Organic Mechanisms: SN1 vs SN2 based on substrate (3° carbocation stable → SN1, methyl/primary → SN2). E2 needs strong base. Aldol condensation product. Cannizzaro reaction conditions. NEVER just name a functional group.
Biomolecules: Chargaff rule — A=T, G=C. A=T has 2 H-bonds, G≡C has 3. Reducing vs non-reducing sugar. α vs β glycosidic bond. Zwitterion pH. NEVER just define a carbohydrate.

DISTRACTOR QUALITY: Every wrong option must be the result of a specific common mistake — forgetting to halve, using wrong formula, wrong sign on oxidation state, wrong product from misapplied mechanism.`

// ─── NEET Biology difficulty mandate ─────────────────────────────────────────
const NEET_BIOLOGY_DIFFICULTY = `NEET BIOLOGY DIFFICULTY MANDATE — READ BEFORE GENERATING:
Every Biology question MUST be at NEET 2022-2024 difficulty — based on specific NCERT lines, diagrams, and tables. No general knowledge guessing.

STRICTLY FORBIDDEN:
- "What is the powerhouse of the cell?" — class 6 level
- "Name the process by which plants make food" — class 5 level
- Any question answerable without reading NCERT

MANDATORY DIFFICULTY PER TOPIC:
Cell Biology: Test cristae/matrix/ATP synthase specifics in mitochondria. Test thylakoid vs stroma in chloroplast. Nuclear pore function. 70S vs 80S ribosomes — which organism has which. Plasma membrane fluid mosaic model — specific protein types. NOT just "what is a mitochondria".
Photosynthesis: Which pigment absorbs which wavelength (chlorophyll a absorbs 680nm and 700nm). How many ATP and NADPH in Calvin cycle per CO2 fixed (3 ATP, 2 NADPH). PEP carboxylase fixes CO2 in mesophyll in C4 — NOT RuBisCO. Photorespiration uses O2 and releases CO2 without ATP. Z-scheme — PS2 → plastoquinone → cyt b6f → plastocyanin → PS1. NEVER just say "light reactions produce ATP".
Respiration: ATP yield per glucose in aerobic respiration (36-38 ATP). Glycolysis produces 2 pyruvate + 2 ATP (net) + 2 NADH. Krebs cycle produces 3 NADH + 1 FADH2 + 1 GTP per turn. Acetyl CoA has 2 carbons. Site of glycolysis = cytoplasm, Krebs = matrix. NEVER just say "respiration releases energy".
Plant Hormones: ABA causes stomatal closure. Ethylene promotes fruit ripening AND inhibits elongation. Cytokinin promotes cell division AND delays leaf senescence (anti-ageing). Gibberellin causes bolting and seed germination. Auxin = apical dominance. NEVER just list hormones.
Genetics: Dihybrid cross 9:3:3:1 ratio. ABO blood groups — IA and IB are codominant, i is recessive. Sex-linked inheritance calculation. Linkage vs crossing over. Hardy-Weinberg p² + 2pq + q² = 1. NEVER just define dominant and recessive.
Molecular Biology: Chargaff — A=T (2 H-bonds), G≡C (3 H-bonds). DNA replication is semiconservative, bidirectional, 5' to 3'. Helicase unwinds, primase makes RNA primer, DNA Pol III extends, DNA Pol I removes primer, ligase joins. Transcription — RNA pol needs no primer. Translation — start codon AUG (methionine). NEVER just say "DNA replicates".
Human Physiology: Resting membrane potential = -70 mV (NCERT exact value). GFR = 125 mL/min. Tidal volume = 500 mL. Cardiac output = heart rate × stroke volume. Cortisol = adrenal cortex. ADH = posterior pituitary. ECG — P wave = atrial depolarisation, QRS = ventricular depolarisation. NEVER just say "heart pumps blood".
Animal Diversity: Porifera — no true tissues, spongocoel. Coelenterata — cnidoblasts, radial symmetry. Platyhelminthes — acoelomate, hermaphrodite. Annelida — metamerism, closed circulatory system. Echinodermata — water vascular system, deuterostome. NEVER just say "animals are classified into phyla".
Reproduction: Spermatogonia → primary spermatocyte → secondary spermatocyte (after meiosis I) → spermatids → spermatozoa. Oogonia → primary oocyte (born with, arrested in prophase I) → secondary oocyte (after LH surge, meiosis II arrested). FSH → follicle development. LH surge → ovulation. Progesterone → maintains endometrium. NEVER just say "reproduction occurs sexually or asexually".
Ecology: 10 percent law — only 10% energy transferred between trophic levels. GPP - R = NPP. Pyramid of energy is always upright. Niche vs habitat distinction. r-strategy vs K-strategy. NEVER just define food chain.

STATEMENT QUALITY — MANDATORY: In every statement-based question, at least 2 of the 4 statements must be FALSE but plausible. A false statement must be wrong by exactly ONE specific detail — wrong value, wrong enzyme, wrong stage, wrong organelle. Example of good false statement: "GFR is 180 mL/min" (wrong — it is 125 mL/min). NOT "GFR is 5 litres/min" (too obviously wrong).`

// ─── UPSC type mix ────────────────────────────────────────────────────────────
const UPSC_TYPE_MIX = `Maintain this approximate question-type mix regardless of how many questions are requested:
65% STATEMENT BASED questions — UPSC's dominant format. Use: "Consider the following statements:\\n1. [statement]\\n2. [statement]\\n3. [statement]\\nWhich of the statements given above is/are correct?" with options like ["1 only","2 only","1 and 2 only","1, 2 and 3"]. At least half of these statements per question should be plausible-but-incorrect to test elimination skill.
10% MATCH LIST questions — format: "Match List I with List II and select the correct answer using the code given below the lists:\\nList I\\nA. [item]\\nB. [item]\\nC. [item]\\nD. [item]\\nList II\\n1. [item]\\n2. [item]\\n3. [item]\\n4. [item]\\nChoose the correct answer:" with code-style options like ["A-3, B-1, C-4, D-2","A-1, B-2, C-3, D-4","A-4, B-3, C-2, D-1","A-2, B-4, C-1, D-3"].
5% TABLE/MATCHING-COUNT questions — give numbered pairs and ask "How many of the above pairs are correctly matched?" with options like ["Only one","Only two","All three","None"].
20% DIRECT FACTUAL questions — a single clean factual MCQ with 4 options, UPSC difficulty (tricky, close distractors). ${FORMAT_RULE}`

// ─── JKPSC type mix ──────────────────────────────────────────────────────────
const JKPSC_TYPE_MIX = `Maintain this approximate question-type mix regardless of how many questions are requested:
50% STATEMENT BASED questions in UPSC/JKPSC civil-services style: "Consider the following statements:\\n1. [statement]\\n2. [statement]\\nWhich of the statements given above is/are correct?" with options like ["1 only","2 only","Both 1 and 2","Neither 1 nor 2"].
15% MATCH LIST / MATCH THE FOLLOWING questions with a code-based answer, using \\n to separate each list item.
35% DIRECT FACTUAL questions — clean factual MCQ with 4 options. ${FORMAT_RULE}`

// ─── EXAM CONFIG ─────────────────────────────────────────────────────────────
export const EXAM_CONFIG = {
  upsc: {
    name: 'UPSC Prelims',
    durationMinutes: 120,
    maxScore: 200,
    totalCandidates: 950000,
    marking: { correct: 2, wrong: -0.66, unattempted: 0 },
    hasNumerical: false,
    hasOptional: false,
    sections: [
      {
        id: 'history', name: 'History', subject: 'History', count: 12,
        prompt: p(`Generate exactly 12 UPSC Prelims GS Paper 1 questions on Indian History at actual UPSC difficulty, covering Ancient, Medieval, Modern India, the freedom movement, 1857 revolt, social reform movements, and British economic policies. ${UPSC_TYPE_MIX} Each explanation must justify the correct answer statement-by-statement (for statement questions) and explain why the wrong options/distractors are plausible but incorrect, citing the relevant historical fact or source. Return JSON array only, no markdown, no extra text: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"detailed statement-by-statement reasoning","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'geography', name: 'Geography', subject: 'Geography', count: 10,
        prompt: p(`Generate exactly 10 UPSC Prelims GS Paper 1 questions on Geography at actual UPSC difficulty, covering Indian physical geography, rivers, mountains, climate and monsoon, soil types, and world geography. ${UPSC_TYPE_MIX} Each explanation must justify the correct answer and explain why distractors are wrong. Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"detailed explanation","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'polity', name: 'Polity & Governance', subject: 'Polity', count: 18,
        prompt: p(`Generate exactly 18 UPSC Prelims GS Paper 1 questions on Indian Polity and Governance at actual UPSC difficulty, covering the Constitution, Fundamental Rights, Directive Principles, Parliament, the President, Judiciary, federalism, constitutional amendments, and governance schemes. ${UPSC_TYPE_MIX} For statement-based questions cite specific Article numbers where relevant. Each explanation must give article-by-article or provision-by-provision reasoning. Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"constitutional/legal reasoning with article references where applicable","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'economy', name: 'Economy', subject: 'Economy', count: 15,
        prompt: p(`Generate exactly 15 UPSC Prelims GS Paper 1 questions on Indian Economy at actual UPSC difficulty, covering GDP and growth indicators, RBI monetary policy, banking sector, government schemes, fiscal policy, international trade, and recent Union Budget and Economic Survey data. Include at least 3 questions referencing 2024-2025 economic developments. ${UPSC_TYPE_MIX} Each explanation must include the underlying economic concept and relevant data/figures. Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"detailed economic reasoning with data","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'environment', name: 'Environment & Ecology', subject: 'Environment', count: 15,
        prompt: p(`Generate exactly 15 UPSC Prelims GS Paper 1 questions on Environment and Ecology at actual UPSC difficulty, covering biodiversity hotspots, national parks and wildlife sanctuaries, climate change, international conventions (Paris Agreement, CBD, CITES, Ramsar), pollution control laws, and sustainable development. Include at least 2 TABLE/MATCHING-COUNT style questions. ${UPSC_TYPE_MIX} Each explanation must clarify the ecological/legal fact behind each statement or pair. Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"detailed ecological/legal explanation","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'science-tech', name: 'Science & Technology', subject: 'Science & Tech', count: 8,
        prompt: p(`Generate exactly 8 UPSC Prelims GS Paper 1 questions on Science and Technology at actual UPSC difficulty, covering ISRO missions, defence technology, biotechnology, AI policy, nuclear energy, and recent scientific developments from 2024-2025. Focus on applications and current developments, not basic theory. ${UPSC_TYPE_MIX} Each explanation must clarify the technology/policy referenced. Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"detailed explanation with current context","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'current-affairs', name: 'Current Affairs', subject: 'Current Affairs', count: 22,
        prompt: p(`Generate exactly 22 UPSC Prelims questions on Current Affairs from 2024-2025 at actual UPSC difficulty, covering government schemes and their launch ministries/objectives, international summits and outcomes, India's bilateral relations, appointments to constitutional posts, awards and recognitions, and important reports/indices with their publishing bodies. Include at least 3 MATCH LIST questions pairing schemes/missions with their countries, ministries, or features. ${UPSC_TYPE_MIX} Each explanation must give the specific date, body, or context behind the fact. Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"detailed explanation with source, date and context","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
    ],
  },

  neet: {
    name: 'NEET-UG',
    durationMinutes: 180,
    maxScore: 720,
    totalCandidates: 2000000,
    marking: { correct: 4, wrong: -1, unattempted: 0 },
    hasNumerical: false,
    hasOptional: false,
    sections: [
      {
        id: 'physics', name: 'Physics', subject: 'Physics', count: 45,
        prompt: p(`${NEET_PHYSICS_DIFFICULTY}

Generate exactly 45 NEET-UG Physics questions strictly from NCERT Class 11 and 12, distributed roughly evenly across Mechanics, Heat and Thermodynamics, Waves and Optics, Electricity and Magnetism, and Modern Physics.

${NEET_TYPE_MIX}

FORMATTING ENFORCEMENT: Before returning each question, verify that every statement question has each statement on a separate \\n-separated line, and every match list has each item on a separate \\n-separated line. If any question has all statements on one line, fix it before returning.

Every explanation must include: complete step-by-step solution with all formulas shown and values substituted, the NCERT chapter and class, why each wrong option is specifically wrong showing the exact mistake a student would make to get that option, and one memory tip or shortcut.

Return JSON array only, no markdown, no extra text:
[{"question":"full question text with \\n separating each statement or list item","options":["option A text","option B text","option C text","option D text"],"correctAnswer":0,"explanation":"comprehensive step-by-step explanation with NCERT reference and wrong-option analysis showing exact mistake for each wrong option","topic":"specific topic name","ncertChapter":"Chapter number and name","class":11,"difficulty":"easy or medium or hard"}]`),
      },
      {
        id: 'chemistry', name: 'Chemistry', subject: 'Chemistry', count: 45,
        prompt: p(`${NEET_CHEMISTRY_DIFFICULTY}

Generate exactly 45 NEET-UG Chemistry questions strictly from NCERT Class 11 and 12, distributed roughly across Physical Chemistry (mole concept, thermodynamics, equilibrium, electrochemistry, kinetics), Organic Chemistry (hydrocarbons, haloalkanes, alcohols, aldehydes, ketones, amines, biomolecules, polymers), and Inorganic Chemistry (periodic table, bonding, coordination compounds, p-block, d-block).

${NEET_TYPE_MIX}

FORMATTING ENFORCEMENT: Every statement question must have each statement on a separate \\n-separated line. Every match list must have each item on a separate \\n-separated line. Verify before returning.

Every explanation must show: complete solution with reaction mechanism for organic questions where applicable, NCERT chapter and class, why each wrong option is specifically wrong showing the exact mistake a student makes to reach that wrong answer, and a memory trick or mnemonic.

Return JSON array only, no markdown, no extra text:
[{"question":"full question text with \\n separating each statement or list item","options":["option A text","option B text","option C text","option D text"],"correctAnswer":0,"explanation":"comprehensive explanation with mechanism and NCERT reference and wrong-option analysis","topic":"specific topic name","ncertChapter":"Chapter number and name","class":11,"difficulty":"easy or medium or hard"}]`),
      },
      {
        id: 'botany', name: 'Botany', subject: 'Biology', count: 45,
        prompt: p(`${NEET_BIOLOGY_DIFFICULTY}

Generate exactly 45 NEET-UG Botany questions strictly from NCERT Class 11 and 12 Biology, distributed roughly across Cell Biology and Cell Division, Plant Physiology (mineral nutrition, photosynthesis, respiration, plant hormones), Genetics (Mendelian genetics, molecular basis of inheritance), Plant Diversity (classification, plant kingdom), and Ecology.

${NEET_TYPE_MIX}

FORMATTING ENFORCEMENT: Every statement question must have each statement on a separate \\n-separated line. Verify before returning.

Every explanation must: reference the exact NCERT line, paragraph or diagram the question is based on, give complete biological reasoning for the correct answer, explain why each wrong option is specifically wrong with the exact NCERT fact that disproves it, and include one memory hook.

Return JSON array only, no markdown, no extra text:
[{"question":"full question text with \\n separating each statement or list item","options":["option A text","option B text","option C text","option D text"],"correctAnswer":0,"explanation":"NCERT-referenced comprehensive explanation with wrong-option analysis","topic":"specific topic name","ncertChapter":"Chapter number and name","class":11,"difficulty":"easy or medium or hard"}]`),
      },
      {
        id: 'zoology', name: 'Zoology', subject: 'Biology', count: 45,
        prompt: p(`${NEET_BIOLOGY_DIFFICULTY}

Generate exactly 45 NEET-UG Zoology questions strictly from NCERT Class 11 and 12 Biology, distributed roughly across Human Physiology (digestion, respiration, circulation, excretion, locomotion, neural and chemical coordination), Animal Diversity (classification, phyla), Reproduction (human reproduction, reproductive health), and Biotechnology and Human Health (immunity, disease).

${NEET_TYPE_MIX}

FORMATTING ENFORCEMENT: Every statement question must have each statement on a separate \\n-separated line. Verify before returning.

Every explanation must: reference the exact NCERT source, give complete biological reasoning for the correct answer, explain why each wrong option is specifically wrong with the exact NCERT fact that disproves it, and include a one-line memory tip.

Return JSON array only, no markdown, no extra text:
[{"question":"full question text with \\n separating each statement or list item","options":["option A text","option B text","option C text","option D text"],"correctAnswer":0,"explanation":"NCERT-referenced comprehensive explanation with wrong-option analysis","topic":"specific topic name","ncertChapter":"Chapter number and name","class":12,"difficulty":"easy or medium or hard"}]`),
      },
    ],
  },

  jee: {
    name: 'JEE Main',
    durationMinutes: 180,
    maxScore: 300,
    totalCandidates: 1000000,
    marking: { correct: 4, wrong: -1, unattempted: 0, numericalWrong: -1 },
    hasNumerical: true,
    hasOptional: false,
    sections: [
      {
        id: 'phy-mcq', name: 'Physics — MCQ', subject: 'Physics', type: 'mcq', count: 20,
        prompt: p(`Generate exactly 20 JEE Main Physics MCQs from NCERT Class 11-12 at application level, distributed across Mechanics, Thermodynamics, Waves and Optics, Electrostatics and Magnetism, and Modern Physics, with at least 3 questions in MATCH LIST format and at least 3 in STATEMENT-based format. Each explanation must show the complete step-by-step solution with every formula and substitution shown, and note the common student mistake on that question. ${FORMAT_RULE} Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"complete step-by-step solution with formulas, units, and common mistake noted","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'phy-num', name: 'Physics — Numerical', subject: 'Physics', type: 'numerical', count: 5,
        prompt: p(`Generate exactly 5 JEE Main Physics Numerical/Integer-type questions covering different topics each time. The answer must be a single number. Show every step, every formula, and every unit in the explanation. Return JSON array only, no markdown: [{"question":"full question text with all given data","correctAnswer":0,"tolerance":0.01,"explanation":"complete step-by-step solution with all formulas and units","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'chem-mcq', name: 'Chemistry — MCQ', subject: 'Chemistry', type: 'mcq', count: 20,
        prompt: p(`Generate exactly 20 JEE Main Chemistry MCQs covering Physical, Organic, and Inorganic Chemistry roughly equally, with at least 3 in MATCH LIST format and at least 3 in STATEMENT-based format. Organic questions must test reaction mechanism and product prediction; Physical questions must require calculation; Inorganic must test periodic trends and coordination chemistry. Each explanation must show the mechanism or calculation in full. ${FORMAT_RULE} Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"comprehensive explanation with mechanism or calculation as applicable","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'chem-num', name: 'Chemistry — Numerical', subject: 'Chemistry', type: 'numerical', count: 5,
        prompt: p(`Generate exactly 5 JEE Main Chemistry Numerical/Integer-type questions — moles, equilibrium, electrochemistry, or thermodynamics calculations. Show the complete step-by-step calculation in the explanation. Return JSON array only, no markdown: [{"question":"full question text with all given data","correctAnswer":0,"tolerance":0.01,"explanation":"complete step-by-step calculation","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'math-mcq', name: 'Maths — MCQ', subject: 'Maths', type: 'mcq', count: 20,
        prompt: p(`Generate exactly 20 JEE Main Mathematics MCQs covering Calculus, Algebra, Coordinate Geometry, and Trigonometry/Vectors, with at least 3 in MATCH LIST format and at least 3 in STATEMENT-based format. Every question must require actual mathematical working, and the explanation must show every step of that working with no steps skipped, plus a shortcut method where one exists. ${FORMAT_RULE} Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"complete mathematical working with every step shown, plus shortcut if applicable","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'math-num', name: 'Maths — Numerical', subject: 'Maths', type: 'numerical', count: 5,
        prompt: p(`Generate exactly 5 JEE Main Mathematics Numerical/Integer-type questions covering Integration, Matrices, Probability, Complex Numbers, or Sequences and Series. Show the full mathematical solution with every step in the explanation. Return JSON array only, no markdown: [{"question":"full question text","correctAnswer":0,"tolerance":0.01,"explanation":"complete mathematical solution shown step by step","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
    ],
  },

  jkpsc: {
    name: 'JKPSC CCE',
    durationMinutes: 120,
    maxScore: 200,
    totalCandidates: 150000,
    marking: { correct: 1, wrong: -0.33, unattempted: 0 },
    hasNumerical: false,
    hasOptional: false,
    sections: [
      {
        id: 'jk-hist', name: 'J&K History & Culture', subject: 'J&K GK', count: 30,
        prompt: p(`Generate exactly 30 JKPSC CCE questions on J&K History and Culture, covering Kashmir's rulers, the Dogra dynasty, Article 370/35A history, Sufi and Bhakti traditions, festivals, crafts, and J&K's political history including the 2019 Reorganisation. ${JKPSC_TYPE_MIX} Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"detailed explanation with historical/cultural context","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'gs', name: 'General Studies', subject: 'GS', count: 60,
        prompt: p(`Generate exactly 60 JKPSC CCE General Studies questions covering Indian history, geography, polity, economy, and science and technology at civil-services difficulty. ${JKPSC_TYPE_MIX} Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"detailed explanation","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'current-affairs', name: 'Current Affairs', subject: 'Current Affairs', count: 30,
        prompt: p(`Generate exactly 30 JKPSC CCE Current Affairs questions from 2024-2025, with special focus on J&K-specific government schemes, appointments, and development projects alongside national/international events. ${JKPSC_TYPE_MIX} Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"detailed explanation with date and context","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'reasoning', name: 'Reasoning', subject: 'Reasoning', count: 40,
        prompt: p(`Generate exactly 40 JKPSC CCE Reasoning questions — series, analogies, coding-decoding, syllogisms, blood relations, and direction sense — at civil-services exam difficulty. Each explanation must show the logical pattern or rule used to solve it step by step. Return JSON array only, no markdown: [{"question":"full question text","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"step-by-step logical reasoning","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'english', name: 'English', subject: 'English', count: 20,
        prompt: p(`Generate exactly 20 JKPSC CCE English questions — grammar, vocabulary, comprehension, and error spotting — at civil-services exam difficulty. Each explanation must state the grammar rule or vocabulary meaning involved. Return JSON array only, no markdown: [{"question":"full question text","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"grammar rule or vocabulary explanation","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'jk-geo', name: 'J&K Geography', subject: 'J&K GK', count: 20,
        prompt: p(`Generate exactly 20 JKPSC CCE questions on J&K Geography — rivers (Jhelum, Chenab, Indus tributaries), mountain ranges (Pir Panjal, Zanskar), districts, climate zones, and natural resources of J&K. ${JKPSC_TYPE_MIX} Return JSON array only, no markdown: [{"question":"full question text with \\n separating each statement or list item","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"detailed geographical explanation","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
    ],
  },

  jkssb: {
    name: 'JKSSB',
    durationMinutes: 120,
    maxScore: 100,
    totalCandidates: 200000,
    marking: { correct: 1, wrong: 0, unattempted: 0 },
    hasNumerical: false,
    hasOptional: false,
    sections: [
      {
        id: 'gk', name: 'GK & Current Affairs', subject: 'GK', count: 30,
        prompt: p(`Generate exactly 30 JKSSB GK and Current Affairs MCQs with strong J&K focus — J&K history, geography, government schemes, and 2024-2025 current events alongside national GK. Each explanation must state the fact clearly and why distractors are wrong. Return JSON array only, no markdown: [{"question":"full question text","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"clear factual explanation","topic":"specific topic","difficulty":"easy or medium"}]`),
      },
      {
        id: 'reasoning', name: 'Reasoning', subject: 'Reasoning', count: 30,
        prompt: p(`Generate exactly 30 JKSSB Reasoning MCQs — series, analogies, coding-decoding, syllogisms, seating arrangement, and direction sense — at JKSSB exam difficulty. Each explanation must show the logical steps used to reach the answer. Return JSON array only, no markdown: [{"question":"full question text","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"step-by-step logical reasoning","topic":"specific topic","difficulty":"easy or medium"}]`),
      },
      {
        id: 'maths', name: 'Maths', subject: 'Maths', count: 20,
        prompt: p(`Generate exactly 20 JKSSB Maths MCQs — arithmetic, percentage, ratio and proportion, profit and loss, simple and compound interest, time-speed-distance — at JKSSB exam difficulty. Each explanation must show the calculation step by step. Return JSON array only, no markdown: [{"question":"full question text","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"step-by-step calculation","topic":"specific topic","difficulty":"easy or medium"}]`),
      },
      {
        id: 'english', name: 'English', subject: 'English', count: 20,
        prompt: p(`Generate exactly 20 JKSSB English MCQs — grammar, vocabulary, comprehension, and one-word substitution — at JKSSB exam difficulty. Each explanation must state the grammar rule or word meaning. Return JSON array only, no markdown: [{"question":"full question text","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"grammar/vocabulary explanation","topic":"specific topic","difficulty":"easy or medium"}]`),
      },
    ],
  },

  ssc: {
    name: 'SSC CGL Tier 1',
    durationMinutes: 60,
    maxScore: 200,
    totalCandidates: 1200000,
    marking: { correct: 2, wrong: -0.5, unattempted: 0 },
    hasNumerical: false,
    hasOptional: false,
    sections: [
      {
        id: 'reasoning', name: 'General Intelligence & Reasoning', subject: 'Reasoning', count: 25,
        prompt: p(`Generate exactly 25 SSC CGL Tier 1 General Intelligence and Reasoning MCQs — analogy, classification, series, coding-decoding, matrix, word formation, and non-verbal reasoning — at SSC CGL difficulty. Each explanation must show the logical rule used. Return JSON array only, no markdown: [{"question":"full question text","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"step-by-step logical reasoning","topic":"specific topic","difficulty":"medium"}]`),
      },
      {
        id: 'gk', name: 'General Awareness', subject: 'GK', count: 25,
        prompt: p(`Generate exactly 25 SSC CGL Tier 1 General Awareness MCQs covering static GK (history, geography, polity, economy, science) and current affairs from 2024-2025, at SSC CGL difficulty. Each explanation must state the fact clearly. Return JSON array only, no markdown: [{"question":"full question text","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"clear factual explanation","topic":"specific topic","difficulty":"medium"}]`),
      },
      {
        id: 'quant', name: 'Quantitative Aptitude', subject: 'Quant', count: 25,
        prompt: p(`Generate exactly 25 SSC CGL Tier 1 Quantitative Aptitude MCQs — number system, percentage, profit and loss, ratio, time-speed-distance, mensuration, algebra, trigonometry, and data interpretation — at SSC CGL difficulty. Each explanation must show the full calculation step by step. Return JSON array only, no markdown: [{"question":"full question text","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"step-by-step calculation","topic":"specific topic","difficulty":"medium"}]`),
      },
      {
        id: 'english', name: 'English Comprehension', subject: 'English', count: 25,
        prompt: p(`Generate exactly 25 SSC CGL Tier 1 English Comprehension MCQs — grammar, vocabulary (synonyms/antonyms/one-word substitution), spelling, cloze test, and error spotting — at SSC CGL difficulty. Each explanation must state the grammar rule or word meaning. Return JSON array only, no markdown: [{"question":"full question text","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"grammar/vocabulary explanation","topic":"specific topic","difficulty":"medium"}]`),
      },
    ],
  },

  banking: {
    name: 'IBPS PO Prelims',
    durationMinutes: 60,
    maxScore: 100,
    totalCandidates: 800000,
    marking: { correct: 1, wrong: -0.25, unattempted: 0 },
    hasNumerical: false,
    hasOptional: false,
    sectionalTiming: true,
    sections: [
      {
        id: 'reasoning', name: 'Reasoning Ability', subject: 'Reasoning', count: 35, sectionalMinutes: 20,
        prompt: p(`Generate exactly 35 IBPS PO Prelims Reasoning Ability MCQs — puzzles, seating arrangement (linear/circular), syllogisms, blood relations, direction sense, and coding-decoding — at IBPS PO difficulty. Include at least 2 puzzle/seating-arrangement sets with 3-4 linked questions each, in the actual exam style. Each explanation must show the deduction steps. Return JSON array only, no markdown: [{"question":"full question text, including puzzle setup if part of a linked set","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"step-by-step deduction","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'quant', name: 'Quantitative Aptitude', subject: 'Quant', count: 35, sectionalMinutes: 20,
        prompt: p(`Generate exactly 35 IBPS PO Prelims Quantitative Aptitude MCQs — simplification, number series, data interpretation (tables/bar graphs/pie charts described in text), quadratic equations, ratio and proportion, and time-speed-distance — at IBPS PO difficulty. Include at least 1 data interpretation set with a described table or chart and 3-4 linked questions. Each explanation must show the full calculation. Return JSON array only, no markdown: [{"question":"full question text, including the data table/chart description if part of a DI set","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"step-by-step calculation","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
      {
        id: 'english', name: 'English Language', subject: 'English', count: 30, sectionalMinutes: 20,
        prompt: p(`Generate exactly 30 IBPS PO Prelims English Language MCQs — reading comprehension (with a short passage and 4-5 linked questions), cloze test, error spotting, and para-jumbles — at IBPS PO difficulty. Each explanation must state the grammar rule or comprehension logic. Return JSON array only, no markdown: [{"question":"full question text, including the passage if part of a comprehension set","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"grammar/comprehension explanation","topic":"specific topic","difficulty":"medium or hard"}]`),
      },
    ],
  },
}

export function getExam(examType) {
  return EXAM_CONFIG[String(examType || '').toLowerCase()] || EXAM_CONFIG.upsc
}
