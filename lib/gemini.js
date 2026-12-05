import { buildSectionQuestions } from './mockQuestionBank'
import { getExam } from './examConfig'

const API_BASE = 'https://api.openai.com/v1/chat/completions'

// ─── LAYER 1: System-role aware API caller ────────────────────────────────────
// If opts.systemPrompt is provided it goes in the 'system' role message.
// The system role is treated by GPT as a hard constraint — not a suggestion.
// Also supports opts.jsonMode: true which forces valid JSON every single time.
async function callGemini(prompt, opts = {}) {
  const key = process.env.GEMINI_API_KEY || ''
  if (!key || String(key).startsWith('REPLACE_')) return null

  const messages = opts.systemPrompt
    ? [{ role: 'system', content: opts.systemPrompt }, { role: 'user', content: prompt }]
    : [{ role: 'user', content: prompt }]

  const body = {
    model: opts.model || 'gpt-4o-mini',
    messages,
    temperature: opts.temperature ?? 0.7,
    max_tokens: opts.maxTokens ?? 4000,
  }

  // JSON mode forces the model to always return valid parseable JSON.
  // This eliminates all "cannot parse response" errors.
  if (opts.jsonMode) {
    body.response_format = { type: 'json_object' }
  }

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
        body: JSON.stringify(body),
      })
      const text = await res.text()
      console.log('[openai] status:', res.status, 'attempt:', attempt, 'preview:', text.substring(0, 200))
      if (!res.ok) {
        if (attempt < 2) { await new Promise(r => setTimeout(r, 2000)); continue }
        return null
      }
      const data = JSON.parse(text)
      return data?.choices?.[0]?.message?.content || null
    } catch (e) {
      console.error('[openai] error attempt', attempt, ':', e?.message)
      if (attempt < 2) { await new Promise(r => setTimeout(r, 2000)); continue }
      return null
    }
  }
  return null
}

function stripFences(t) { return t ? t.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim() : t }
function tryParse(text) {
  if (!text) return null
  try { return JSON.parse(stripFences(text)) } catch {}
  const m = text.match(/(\[[\s\S]*\])|(\{[\s\S]*\})/)
  if (m) { try { return JSON.parse(m[0]) } catch {} }
  return null
}
function randomSeed() { return Math.random().toString(36).slice(2, 10) }

// ─── LAYER 2: Official syllabus per section ───────────────────────────────────
// Each section gets the EXACT official syllabus units embedded in the system
// prompt. The model now knows precisely what NEET Physics Unit 3 means
// (Newton's laws, friction, circular motion) — not a vague "physics" keyword.
// This is what fixes childish/wrong-level questions.
function getSyllabusForSection(examType, sectionId) {
  const syllabi = {
    // ── NEET (Official NMC 2025 Syllabus) ─────────────────────────────────
    'neet:physics': `
NEET PHYSICS OFFICIAL SYLLABUS (NMC 2025):
Unit 1: Physics & Measurement — SI units, dimensional analysis, significant figures, errors
Unit 2: Kinematics — projectile motion, relative velocity, uniform circular motion
Unit 3: Laws of Motion — Newton's laws, friction (static/kinetic/rolling), circular motion dynamics
Unit 4: Work Energy Power — work-energy theorem, conservation of energy, collisions
Unit 5: Rotational Motion — torque, moment of inertia, angular momentum, rolling motion
Unit 6: Gravitation — Kepler's laws, escape velocity, orbital velocity, satellites
Unit 7: Properties of Solids & Liquids — Hooke's law, viscosity, Bernoulli, surface tension
Unit 8: Thermodynamics — first law, second law, Carnot engine, isothermal/adiabatic
Unit 9: Kinetic Theory of Gases — RMS speed, degrees of freedom, equipartition
Unit 10: Oscillations & Waves — SHM, standing waves, beats, Doppler effect
Unit 11: Electrostatics — Coulomb's law, electric field, Gauss's law, capacitors
Unit 12: Current Electricity — Ohm's law, Kirchhoff's laws, Wheatstone bridge
Unit 13: Magnetic Effects & Magnetism — Biot-Savart, Ampere's law, moving coil galvanometer
Unit 14: Electromagnetic Induction & AC — Faraday's law, Lenz's law, LCR circuits, transformers
Unit 15: Electromagnetic Waves — EM spectrum, displacement current
Unit 16: Optics — mirrors, lenses, total internal reflection, Young's double slit, polarisation
Unit 17: Dual Nature of Matter — photoelectric effect, de Broglie wavelength
Unit 18: Atoms & Nuclei — Bohr model, radioactive decay, nuclear fission/fusion
Unit 19: Electronic Devices — p-n junction, Zener diode, logic gates
Unit 20: Experimental Skills — practical-based questions on all units above

DIFFICULTY: Questions must be at NEET 2024-2025 level — not class 10 level. Include numerical calculations, application of formulae, and concept application. Average student should find 40% easy, 40% medium, 20% hard.`,

    'neet:chemistry': `
NEET CHEMISTRY OFFICIAL SYLLABUS (NMC 2025):
PHYSICAL CHEMISTRY:
Unit 1: Basic Concepts — mole concept, stoichiometry, empirical formulae
Unit 2: Atomic Structure — Bohr model, quantum numbers, orbital shapes, electronic configuration
Unit 3: Chemical Bonding — ionic/covalent bonds, VSEPR, hybridisation, MOT, hydrogen bonding
Unit 4: Thermodynamics — enthalpy, entropy, Gibbs energy, Hess's law
Unit 5: Solutions — colligative properties, Raoult's law, Van't Hoff factor
Unit 6: Equilibrium — Kp, Kc, Le Chatelier, ionic equilibrium, pH, buffer solutions
Unit 7: Redox & Electrochemistry — cell potential, Nernst equation, Faraday's laws, conductance
Unit 8: Chemical Kinetics — rate law, Arrhenius equation, order of reaction, half-life
INORGANIC CHEMISTRY:
Unit 9: Periodic Table — trends in properties, periodicity
Unit 10: P-Block Elements — Groups 13-18, properties and reactions
Unit 11: D & F Block — transition metals, lanthanoids, actinoids, K2Cr2O7, KMnO4
Unit 12: Coordination Compounds — Werner's theory, IUPAC nomenclature, isomerism, CFT
ORGANIC CHEMISTRY:
Unit 13: Purification — chromatography, distillation, crystallisation
Unit 14: Basic Principles — hybridisation, isomerism, inductive/resonance effects, reaction types
Unit 15: Hydrocarbons — alkanes/alkenes/alkynes/aromatics, mechanisms, Markovnikov rule
Unit 16: Halogens — SN1/SN2 mechanisms, elimination reactions
Unit 17: Oxygen Compounds — alcohols, phenols, ethers, aldehydes, ketones, carboxylic acids
Unit 18: Nitrogen Compounds — amines, diazonium salts
Unit 19: Biomolecules — carbohydrates, proteins, DNA/RNA structure, enzymes, vitamins
Unit 20: Practical Chemistry — salt analysis, titrations, preparation of compounds

DIFFICULTY: NEET Chemistry questions test specific NCERT facts, reaction products, numerical calculations. Must be at NEET 2024 difficulty — not school exam level.`,

    'neet:botany': `
NEET BOTANY OFFICIAL SYLLABUS (NMC 2025):
Unit 1: Diversity in Living World — five kingdom classification, plant kingdom (algae, bryophytes, pteridophytes, gymnosperms, angiosperms), binomial nomenclature
Unit 2: Structural Organisation in Plants — morphology of root/stem/leaf/flower/fruit/seed, plant tissues, anatomy
Unit 3: Cell Structure & Function — cell theory, prokaryotic/eukaryotic cells, cell organelles, biomolecules, cell division (mitosis/meiosis)
Unit 4: Plant Physiology:
  - Photosynthesis: pigments, light reactions (Z scheme, cyclic/non-cyclic photophosphorylation), Calvin cycle, C3/C4/CAM plants, photorespiration
  - Respiration: glycolysis, Krebs cycle, electron transport chain, fermentation, ATP yield
  - Plant Growth: phases of growth, growth regulators (auxin, gibberellin, cytokinin, ethylene, ABA), seed germination
Unit 5: Reproduction in Plants — sexual reproduction in flowering plants, pollination types, double fertilisation, apomixis, parthenocarpy
Unit 7 (Biology): Genetics — Mendelian inheritance, deviations from Mendelism, sex determination, linkage, sex-linked inheritance, chromosomal disorders
Unit 7 (Biology): Molecular Basis — DNA structure, replication, transcription, translation, lac operon, genome, DNA fingerprinting
Unit 7 (Biology): Evolution — origin of life, Darwinism, modern synthetic theory, Hardy-Weinberg
Unit 9: Biotechnology — recombinant DNA technology, Bt crops, transgenic animals, biosafety
Unit 10: Ecology — population interactions, ecosystem energy flow, pyramids, biodiversity, conservation

DIFFICULTY: NEET Botany is 100% NCERT. Questions quote exact NCERT lines, diagrams, and tables. Must be at NEET 2024 difficulty with specific factual recall.`,

    'neet:zoology': `
NEET ZOOLOGY OFFICIAL SYLLABUS (NMC 2025):
Unit 1: Animal Diversity — non-chordate phyla (Porifera, Cnidaria, Platyhelminthes, Aschelminthes, Annelida, Arthropoda, Mollusca, Echinodermata) and chordate classes, salient features, 2 examples each
Unit 2: Structural Organisation in Animals — animal tissues (epithelial, connective, muscular, neural), anatomy of earthworm/cockroach/frog
Unit 3: Cell Biology — same as Botany unit 3 (shared)
Unit 5: Human Physiology:
  - Digestion & Absorption: alimentary canal, digestive enzymes, absorption, disorders
  - Breathing & Respiration: respiratory system, breathing mechanism, gas exchange, transport of O2/CO2, respiratory volumes, disorders (asthma, emphysema)
  - Body Fluids & Circulation: blood composition, blood groups (ABO, Rh), coagulation, cardiac cycle, ECG, double circulation, heart disorders
  - Excretory Products: nephron structure, urine formation, osmoregulation, dialysis
  - Locomotion & Movement: muscle contraction (sliding filament theory), skeletal system, joints, disorders
  - Neural Control & Coordination: neuron, nerve impulse, CNS/PNS, brain structure, reflex arc
  - Chemical Coordination: endocrine glands, hormones, hormone action, disorders (diabetes, goitre, dwarfism)
Unit 6: Human Reproduction — male/female reproductive system, spermatogenesis, oogenesis, menstrual cycle, fertilisation, embryo development, reproductive health, STDs, birth control
Unit 8: Biology & Human Welfare — diseases (malaria, tuberculosis, typhoid, AIDS, cancer), immunity, vaccines, microbes in food/sewage/energy
Unit 9: Biotechnology Applications — insulin production, gene therapy, GMOs

DIFFICULTY: NEET Zoology questions are specific — exact enzyme names, exact hormone values, exact stage names. Must be at NEET 2024 difficulty.`,

    // ── JEE ───────────────────────────────────────────────────────────────
    'jee:phy-mcq': `
JEE MAIN PHYSICS SYLLABUS (APPLICATION LEVEL):
- Mechanics: Newton's laws, work-energy, rotational motion, SHM, gravitation — multi-concept application questions
- Thermodynamics: laws, Carnot cycle, kinetic theory, gas laws — numerical heavy
- Waves & Optics: interference, diffraction, Young's double slit, total internal reflection — calculation based
- Electrostatics & Magnetism: Gauss's law, capacitors, Biot-Savart, Ampere's law, electromagnetic induction — formula application
- Modern Physics: photoelectric effect, Bohr model, radioactivity, semiconductors — numerical

DIFFICULTY: JEE Main 2024 level. Questions combine 2-3 concepts. Numerical answers require multi-step calculation. NOT school exam level. Options must have close distractors from common mistakes.`,

    'jee:phy-num': `JEE MAIN PHYSICS NUMERICAL: Single integer or decimal answer questions. Must require multi-step calculation. From any Physics topic above. Answer must be a specific number.`,

    'jee:chem-mcq': `
JEE MAIN CHEMISTRY SYLLABUS (APPLICATION LEVEL):
- Physical: mole concept, thermodynamics (enthalpy, Gibbs energy), equilibrium (Kp/Kc calculations), electrochemistry (Nernst equation, cell EMF), kinetics (rate law, Arrhenius)
- Organic: reaction mechanisms (SN1/SN2/E1/E2), named reactions (Aldol, Cannizzaro, Wurtz, Grignard), product prediction, stereochemistry
- Inorganic: periodic trends, coordination chemistry (IUPAC, isomerism, crystal field theory), d-block, p-block reactions

DIFFICULTY: JEE Main 2024 level. Organic questions must test mechanism and product prediction. Physical must require calculation. Options must be close distractors.`,

    'jee:chem-num': `JEE MAIN CHEMISTRY NUMERICAL: Single number answers from mole concept, equilibrium constants, electrochemistry, thermodynamics. Multi-step calculation required.`,

    'jee:math-mcq': `
JEE MAIN MATHEMATICS SYLLABUS (APPLICATION LEVEL):
- Calculus: limits, derivatives, integration (definite/indefinite), area under curves, differential equations
- Algebra: complex numbers, matrices, determinants, permutations/combinations, binomial theorem, sequences
- Coordinate Geometry: straight lines, circles, parabola, ellipse, hyperbola, tangent/normal
- Trigonometry: identities, inverse trig, heights & distances
- Vectors & 3D: dot/cross product, lines and planes in 3D
- Probability: Bayes theorem, binomial distribution, conditional probability

DIFFICULTY: JEE Main 2024 level. Questions require actual mathematical working. Options must be numerical values that test calculation accuracy.`,

    'jee:math-num': `JEE MAIN MATHS NUMERICAL: Single integer answer from calculus, algebra, coordinate geometry, or probability. Must require actual calculation.`,

    // ── UPSC ──────────────────────────────────────────────────────────────
    'upsc:history': `
UPSC HISTORY SYLLABUS:
- Ancient India: Indus Valley Civilisation, Vedic period, Buddhism/Jainism, Mauryan empire, Gupta empire, art & architecture
- Medieval India: Delhi Sultanate, Mughal empire, Bhakti/Sufi movements, regional kingdoms, art/culture
- Modern India: British colonialism, economic impact of British rule, 1857 revolt, social reform movements (Ram Mohan Roy, Dayanand Saraswati), Indian National Congress, Gandhi's movements (Non-cooperation, Civil Disobedience, Quit India), partition
DIFFICULTY: UPSC Prelims level. 65% statement-based questions. Statements must be tricky — mix correct and plausible-but-wrong facts. Options like "1 only", "2 only", "1 and 2 only", "1, 2 and 3".`,

    'upsc:geography': `
UPSC GEOGRAPHY SYLLABUS:
- Indian Physical Geography: Himalayan ranges, peninsular plateau, coastal plains, islands, rivers (Ganga, Yamuna, Krishna, Godavari, Brahmaputra)
- Climate: monsoon mechanism, types of rainfall, seasons, cyclones
- Soils: types (alluvial, black, red, laterite), distribution
- Natural Resources: forests, minerals, water
- World Geography: continents, ocean currents, tectonic plates, important straits and passes
DIFFICULTY: UPSC Prelims level. Mix of statement-based and direct factual. Include map-based knowledge questions.`,

    'upsc:polity': `
UPSC POLITY SYLLABUS:
- Constitution: Preamble, fundamental rights (Articles 12-35), directive principles (Articles 36-51), fundamental duties
- Parliament: Lok Sabha, Rajya Sabha, legislative process, constitutional amendments
- President, Vice President, Prime Minister, Council of Ministers
- Judiciary: Supreme Court, High Courts, judicial review, PIL
- Federalism: Centre-State relations, emergency provisions
- Constitutional Bodies: Election Commission, CAG, UPSC, Finance Commission
- Local Government: 73rd/74th amendments, Panchayati Raj
DIFFICULTY: UPSC Prelims level. Quote specific Article numbers. Statement-based questions must mix true/false statements about specific articles.`,

    'upsc:economy': `
UPSC ECONOMY SYLLABUS:
- National Income: GDP, GNP, NDP, base year, GDP deflator, per capita income
- Money & Banking: RBI functions, monetary policy tools (repo rate, reverse repo, CRR, SLR), commercial banks
- Fiscal Policy: types of deficits (fiscal, revenue, primary, current account), FRBM Act
- International Trade: balance of payments, exchange rate, WTO, trade agreements
- Government Schemes: PM-KISAN, MGNREGS, Ayushman Bharat, Startup India with their ministries and objectives
- Infrastructure: Sagarmala, Bharatmala, National Infrastructure Pipeline
DIFFICULTY: UPSC Prelims level. Mix current data with conceptual questions. Statement-based format with tricky distractors.`,

    'upsc:environment': `
UPSC ENVIRONMENT SYLLABUS:
- Biodiversity: hotspots, endemic species, IUCN red list categories, CBD, Convention on Migratory Species
- National Parks & Sanctuaries: location, state, key species
- Climate Change: UNFCCC, Kyoto Protocol, Paris Agreement (NDCs, net zero), IPCC reports
- International Conventions: CITES, Ramsar (wetlands), Basel (hazardous waste), Montreal Protocol
- Pollution: types, acts (Environment Protection Act, Wildlife Protection Act, Forest Conservation Act)
- Sustainable Development: SDGs, carbon credits, green bonds
DIFFICULTY: UPSC Prelims level. Frequently pairs locations with wrong states or species. Statement-based with close distractors.`,

    'upsc:science-tech': `
UPSC SCIENCE & TECHNOLOGY SYLLABUS:
- Space: ISRO missions 2023-2025 (Chandrayaan-3, Aditya-L1, Gaganyaan), foreign missions, satellite applications
- Defence: DRDO projects, missile systems (Agni, Prithvi, BrahMos), INS ships, stealth technology
- Biotechnology: GM crops (Bt cotton, Bt brinjal), gene editing (CRISPR), mRNA vaccines, biosafety
- AI & Digital: AI policy, digital economy, ONDC, UPI, blockchain
- Nuclear Energy: nuclear reactors in India, uranium/thorium resources, nuclear deals
- Recent Developments 2024-2025: any major scientific achievements
DIFFICULTY: UPSC Prelims level. Mostly statement-based with tricky technical details.`,

    'upsc:current-affairs': `
UPSC CURRENT AFFAIRS SYLLABUS (2024-2025):
- Government Schemes: new schemes launched 2024-2025, their ministries, objectives, target beneficiaries
- International Events: G20 outcomes, SCO, BRICS, bilateral summits with India
- India's Foreign Policy: India-US, India-Russia, India-China, India-neighbouring countries relations
- Constitutional/Legal: recent Supreme Court judgments, new laws passed in Parliament 2024-2025
- Awards: Bharat Ratna 2024, Padma awards 2025, Nobel prizes 2024
- Reports & Indices: Global Hunger Index, Human Development Index, Ease of Doing Business — publisher and India's rank
DIFFICULTY: UPSC Prelims level. 65% statement-based. Must be from actual 2024-2025 events.`,

    // ── SSC ───────────────────────────────────────────────────────────────
    'ssc:reasoning': `SSC CGL REASONING SYLLABUS: Analogies (word/number/figure), Classification, Series (number/letter/figure), Coding-Decoding, Blood Relations, Direction Sense, Seating Arrangement, Ranking, Mathematical Operations, Venn Diagrams, Syllogisms, Mirror/Water Image, Embedded Figures, Paper Folding. DIFFICULTY: SSC CGL Tier 1 level. 36 seconds per question. Speed focused.`,

    'ssc:gk': `SSC CGL GENERAL AWARENESS: History (ancient/medieval/modern India), Geography (India and world), Polity (Constitution basics), Economy (basic concepts), Physics/Chemistry/Biology (class 10 level science), Current Affairs 2024-2025, Sports, Awards, Books & Authors. DIFFICULTY: SSC CGL level — direct single-line factual questions.`,

    'ssc:quant': `SSC CGL QUANTITATIVE APTITUDE: Number System, HCF/LCM, Percentage, Profit & Loss, Simple & Compound Interest, Ratio & Proportion, Average, Time & Work, Time-Speed-Distance, Algebra (linear/quadratic), Geometry (triangles, circles, quadrilaterals), Trigonometry (values, identities, heights & distances), Mensuration (2D and 3D), Data Interpretation (tables, bar graphs, pie charts). DIFFICULTY: SSC CGL 2024 level — calculation-intensive, speed-focused.`,

    'ssc:english': `SSC CGL ENGLISH: Reading Comprehension, Cloze Test, Synonyms, Antonyms, One-Word Substitution, Idioms & Phrases, Error Spotting, Sentence Improvement, Active/Passive Voice, Direct/Indirect Speech, Fill in the Blanks, Spelling Errors, Para Jumbles. DIFFICULTY: SSC CGL level.`,

    // ── BANKING ───────────────────────────────────────────────────────────
    'banking:reasoning': `IBPS PO REASONING: Puzzles (floor-based, box-based, month-based), Linear/Circular Seating Arrangement, Blood Relations, Direction & Distance, Coding-Decoding (new pattern), Syllogisms, Inequality, Input-Output, Order & Ranking, Data Sufficiency. DIFFICULTY: IBPS PO Prelims 2024 level. Include puzzle-based sets of 3-5 linked questions.`,

    'banking:quant': `IBPS PO QUANTITATIVE APTITUDE: Number Series (find missing/wrong term), Simplification, Data Interpretation (table/bar/line/pie chart — described in text), Quadratic Equations, Percentage, Ratio, Time & Work, Time-Speed-Distance, Simple & Compound Interest, Mensuration, Data Sufficiency. DIFFICULTY: IBPS PO Prelims 2024 level.`,

    'banking:english': `IBPS PO ENGLISH: Reading Comprehension (short passages with inference/vocabulary questions), Cloze Test, Error Detection, Sentence Correction, Para Jumbles, Fill in the Blanks (double fillers), Word Swap, Sentence Connectors. DIFFICULTY: IBPS PO Prelims 2024 level.`,

    // ── JKPSC ─────────────────────────────────────────────────────────────
    'jkpsc:jk-hist': `JKPSC J&K HISTORY & CULTURE: Kashmir rulers (Shah Mirs, Chak dynasty, Mughals in Kashmir), Dogra dynasty (Gulab Singh, Ranbir Singh, Pratap Singh, Hari Singh), Treaty of Amritsar 1846, Instrument of Accession 1947, Article 370 history, Sheikh Abdullah and National Conference, J&K accession, 2019 Reorganisation (J&K UT and Ladakh UT), Sufi saints of Kashmir (Sheikh Nooruddin Noorani), Bhakti movements, Kashmiri handicrafts (Pashmina, Sozni, Khatamband, Namda), festivals (Navreh, Shikara festival), cuisine, Dogri and Kashmiri literature. DIFFICULTY: Civil services level — specific dates, personalities and events.`,

    'jkpsc:gs': `JKPSC GENERAL STUDIES: Indian History (Ancient, Medieval, Modern), Indian Geography, Indian Polity (Constitution, Parliament, judiciary), Indian Economy (planning, monetary policy, government schemes), Science & Technology basics, Environment & Ecology. DIFFICULTY: Civil services Prelims level.`,

    'jkpsc:current-affairs': `JKPSC CURRENT AFFAIRS 2024-2025: J&K specific — new government schemes in J&K, Lieutenant Governor decisions, J&K statehood developments, J&K budget 2024-2025, new districts, development projects (AIIMS Jammu, IIT Jammu, tunnel projects), appointments of J&K officers. National events — government schemes, foreign policy, constitutional changes, awards. DIFFICULTY: Civil services level with J&K focus.`,

    'jkpsc:reasoning': `JKPSC REASONING: Series, Analogies, Coding-Decoding, Syllogisms, Blood Relations, Direction Sense, Seating Arrangement. Civil services difficulty level.`,

    'jkpsc:english': `JKPSC ENGLISH: Grammar (tenses, articles, prepositions), Vocabulary (synonyms/antonyms), Comprehension passages, Error Spotting, Sentence Improvement, One-Word Substitution. Civil services difficulty.`,

    'jkpsc:jk-geo': `JKPSC J&K GEOGRAPHY: Rivers of J&K (Jhelum originates at Verinag, Chenab, Ravi, Tawi, Sindh river), mountain ranges (Great Himalaya, Pir Panjal, Zanskar range, Karakoram range), passes (Zoji La, Banihal, Pir Panjal pass, Burzil pass), districts of J&K (20 districts — Srinagar, Jammu, Anantnag, Pulwama, Baramulla, Kupwara, Kargil, Leh etc), Kashmir Valley, Jammu region, Ladakh geography, Dal Lake, Wular Lake, climate zones, forests (Deodar, Chinar), minerals (sapphire in Padder, coal in Kalakot), Saffron cultivation (Pampore), agriculture. DIFFICULTY: Specific factual questions about J&K geography.`,

    // ── JKSSB ─────────────────────────────────────────────────────────────
    'jkssb:gk': `JKSSB GK: J&K History (Dogra rule, accession, Article 370, 2019 reorganisation), J&K Geography (rivers, mountains, districts, lakes), J&K government schemes 2023-2024, National GK (India history, polity basics, geography), Current Affairs 2024-2025 with J&K focus. DIFFICULTY: JKSSB level — direct factual, no negative marking so attempt all.`,

    'jkssb:reasoning': `JKSSB REASONING: Number/Letter Series, Analogies, Odd One Out, Coding-Decoding, Blood Relations, Direction Sense, Simple Seating Arrangement, Calendar problems, Clock problems. DIFFICULTY: JKSSB level — relatively straightforward.`,

    'jkssb:maths': `JKSSB MATHEMATICS: Percentage, Profit & Loss, Simple Interest, Compound Interest, Ratio & Proportion, Average, Time & Work, Time-Speed-Distance, Basic Algebra, Geometry (area/perimeter of basic shapes). DIFFICULTY: JKSSB level — class 10 maths, straightforward calculation.`,

    'jkssb:english': `JKSSB ENGLISH: Basic Grammar (tenses, articles, prepositions, conjunctions), Vocabulary (synonyms/antonyms), Spotting Errors, Fill in the Blanks, Simple Comprehension. DIFFICULTY: JKSSB level — moderate.`,
  }

  return syllabi[`${examType}:${sectionId}`] || `Official ${examType.toUpperCase()} syllabus for ${sectionId} section. Generate at actual exam difficulty level.`
}

// ─── LAYER 3: Subject lock map ────────────────────────────────────────────────
// Goes into SYSTEM role — hard constraint the model cannot override.
function buildSubjectLock(examType, section) {
  const locks = {
    'neet:physics': 'You are a NEET Physics question generator. You ONLY generate Physics questions from NCERT Class 11-12. NEVER generate History, Biology, Chemistry, Geography, Polity, Economy, or any non-Physics content. Any off-subject output is a critical failure.',
    'neet:chemistry': 'You are a NEET Chemistry question generator. You ONLY generate Chemistry questions from NCERT Class 11-12. NEVER generate History, Biology, Physics, Geography, Polity, Economy, or any non-Chemistry content. Any off-subject output is a critical failure.',
    'neet:botany': 'You are a NEET Botany question generator. You ONLY generate Plant Biology questions from NCERT Class 11-12 Biology. NEVER generate Zoology, Physics, Chemistry, History, Geography, Polity, Economy, or any non-Botany content. Any off-subject output is a critical failure.',
    'neet:zoology': 'You are a NEET Zoology question generator. You ONLY generate Animal Biology/Human Physiology questions from NCERT Class 11-12 Biology. NEVER generate Botany, Physics, Chemistry, History, Geography, Polity, Economy, or any non-Zoology content. Any off-subject output is a critical failure.',
    'jee:phy-mcq': 'You are a JEE Main Physics MCQ generator. You ONLY generate Physics questions at JEE Main application level. NEVER generate Chemistry, Maths, History, Biology, or any non-Physics content.',
    'jee:phy-num': 'You are a JEE Main Physics Numerical generator. You ONLY generate Physics numerical questions with single number answers. NEVER generate Chemistry, Maths, History, Biology, or any non-Physics content.',
    'jee:chem-mcq': 'You are a JEE Main Chemistry MCQ generator. You ONLY generate Chemistry questions at JEE Main level. NEVER generate Physics, Maths, History, Biology, or any non-Chemistry content.',
    'jee:chem-num': 'You are a JEE Main Chemistry Numerical generator. You ONLY generate Chemistry numerical questions. NEVER generate Physics, Maths, History, Biology, or any non-Chemistry content.',
    'jee:math-mcq': 'You are a JEE Main Mathematics MCQ generator. You ONLY generate Mathematics questions at JEE Main level. NEVER generate Physics, Chemistry, History, Biology, or any non-Mathematics content.',
    'jee:math-num': 'You are a JEE Main Mathematics Numerical generator. You ONLY generate Maths numerical questions. NEVER generate Physics, Chemistry, History, Biology, or any non-Mathematics content.',
    'upsc:history': 'You are a UPSC Prelims History question generator. You ONLY generate Indian History and World History questions. NEVER generate Physics, Chemistry, Biology, Current Affairs, Geography, Economy, or any non-History content.',
    'upsc:geography': 'You are a UPSC Prelims Geography question generator. You ONLY generate Geography questions. NEVER generate History, Physics, Chemistry, Biology, Polity, Economy, or any non-Geography content.',
    'upsc:polity': 'You are a UPSC Prelims Polity question generator. You ONLY generate Indian Polity and Constitution questions. NEVER generate History, Geography, Economy, Physics, Chemistry, Biology, or any non-Polity content.',
    'upsc:economy': 'You are a UPSC Prelims Economy question generator. You ONLY generate Indian Economy questions. NEVER generate History, Geography, Polity, Physics, Chemistry, Biology, or any non-Economy content.',
    'upsc:environment': 'You are a UPSC Prelims Environment question generator. You ONLY generate Environment and Ecology questions. NEVER generate History, Polity, Economy, Physics, Chemistry, or any non-Environment content.',
    'upsc:science-tech': 'You are a UPSC Prelims Science & Technology question generator. You ONLY generate Science and Technology questions about ISRO, DRDO, Biotechnology, AI, Nuclear energy. NEVER generate History, Geography, Polity, Economy, or any non-Science-Tech content.',
    'upsc:current-affairs': 'You are a UPSC Prelims Current Affairs question generator. You ONLY generate Current Affairs questions from 2024-2025 events. NEVER generate ancient history, basic science theory, or any pre-2023 events as current affairs.',
    'ssc:reasoning': 'You are a SSC CGL Reasoning question generator. You ONLY generate Reasoning and Mental Ability questions. NEVER generate GK, Maths, English, or any non-Reasoning content.',
    'ssc:gk': 'You are a SSC CGL General Awareness question generator. You ONLY generate GK and Current Affairs questions. NEVER generate Reasoning puzzles, Maths calculations, English grammar rules, or any non-GK content.',
    'ssc:quant': 'You are a SSC CGL Quantitative Aptitude question generator. You ONLY generate Maths and arithmetic questions. NEVER generate GK, Reasoning, English, or any non-Maths content.',
    'ssc:english': 'You are a SSC CGL English question generator. You ONLY generate English language questions. NEVER generate GK, Maths, Reasoning, or any non-English content.',
    'banking:reasoning': 'You are an IBPS PO Reasoning Ability question generator. You ONLY generate Reasoning questions including puzzles and seating arrangements. NEVER generate Maths, English, GK, or any non-Reasoning content.',
    'banking:quant': 'You are an IBPS PO Quantitative Aptitude question generator. You ONLY generate Maths and DI questions. NEVER generate Reasoning, English, GK, or any non-Maths content.',
    'banking:english': 'You are an IBPS PO English Language question generator. You ONLY generate English comprehension and grammar questions. NEVER generate Maths, Reasoning, GK, or any non-English content.',
    'jkpsc:jk-hist': 'You are a JKPSC J&K History question generator. You ONLY generate Jammu & Kashmir History and Culture questions. NEVER generate national history unrelated to J&K, Physics, Chemistry, Reasoning, or any non-J&K-History content.',
    'jkpsc:gs': 'You are a JKPSC General Studies question generator. You ONLY generate General Studies questions at civil services level. NEVER generate J&K specific topics, Reasoning puzzles, English grammar, or off-scope content.',
    'jkpsc:current-affairs': 'You are a JKPSC Current Affairs question generator. You ONLY generate Current Affairs questions from 2024-2025 with J&K focus. NEVER generate ancient history, Physics formulas, or any non-current-affairs content.',
    'jkpsc:reasoning': 'You are a JKPSC Reasoning question generator. You ONLY generate Reasoning questions. NEVER generate GK, History, Maths, English, or any non-Reasoning content.',
    'jkpsc:english': 'You are a JKPSC English question generator. You ONLY generate English language questions. NEVER generate GK, History, Maths, Reasoning, or any non-English content.',
    'jkpsc:jk-geo': 'You are a JKPSC J&K Geography question generator. You ONLY generate Jammu & Kashmir Geography questions about J&K rivers, mountains, districts, climate. NEVER generate geography of other states, History, Reasoning, or any non-J&K-Geography content.',
    'jkssb:gk': 'You are a JKSSB GK question generator. You ONLY generate General Knowledge and Current Affairs questions with J&K focus. NEVER generate Reasoning, Maths, English grammar, or any non-GK content.',
    'jkssb:reasoning': 'You are a JKSSB Reasoning question generator. You ONLY generate Reasoning questions. NEVER generate GK, Maths, English, or any non-Reasoning content.',
    'jkssb:maths': 'You are a JKSSB Mathematics question generator. You ONLY generate arithmetic and maths questions. NEVER generate GK, Reasoning, English, or any non-Maths content.',
    'jkssb:english': 'You are a JKSSB English question generator. You ONLY generate English language questions. NEVER generate GK, Maths, Reasoning, or any non-English content.',
  }
  const key = `${examType}:${section.id}`
  return locks[key] || `You are a ${examType.toUpperCase()} ${section.subject} question generator. You ONLY generate ${section.subject} questions. NEVER generate content from any other subject.`
}

// ─── LAYER 4: Post-generation validator ───────────────────────────────────────
// After the AI returns a question, we check if it contains forbidden topic
// keywords that indicate wrong-subject contamination. If it fails, we return
// null and the caller falls back to the mock bank.
const FORBIDDEN = {
  'neet:physics': ['mauryan', 'mughal', 'gandhi', 'nehru', 'british', 'colonialism', 'photosynthesis', 'glycolysis', 'mitosis', 'dna replication', 'spermatogenesis', 'menstrual', 'parliament', 'constitution', 'monsoon', 'river basin', 'gst', 'rbi monetary'],
  'neet:chemistry': ['mauryan', 'mughal', 'gandhi', 'nehru', 'british', 'colonialism', 'photosynthesis', 'glycolysis', 'krebs cycle', 'neuron', 'spermatogenesis', 'menstrual', 'parliament', 'constitution', 'monsoon', 'gst', 'rbi monetary', 'newton law', 'magnetic field', 'capacitor'],
  'neet:botany': ['mauryan', 'mughal', 'gandhi', 'nehru', 'british', 'colonialism', 'neuron', 'spermatogenesis', 'menstrual cycle', 'heart beat', 'kidney', 'parliament', 'constitution', 'monsoon', 'gst', 'capacitor', 'magnetic field', 'newton'],
  'neet:zoology': ['mauryan', 'mughal', 'gandhi', 'nehru', 'british', 'colonialism', 'photosynthesis', 'calvin cycle', 'xylem', 'phloem', 'plant hormone', 'auxin', 'gibberellin', 'parliament', 'constitution', 'gst', 'capacitor', 'magnetic field', 'newton'],
  'jee:phy-mcq': ['mauryan', 'mughal', 'gandhi', 'photosynthesis', 'glycolysis', 'neuron', 'integration of x', 'determinant', 'probability of', 'parliament', 'constitution', 'gst', 'mole concept', 'organic reaction', 'hybridisation'],
  'jee:chem-mcq': ['mauryan', 'mughal', 'gandhi', 'photosynthesis', 'glycolysis', 'neuron', 'moment of inertia', 'magnetic field biot', 'refraction', 'parliament', 'integration of x', 'determinant of matrix'],
  'jee:math-mcq': ['mauryan', 'mughal', 'gandhi', 'photosynthesis', 'glycolysis', 'neuron', 'moment of inertia', 'magnetic field', 'mole concept', 'organic reaction', 'parliament', 'constitution', 'gst'],
  'upsc:history': ['photosynthesis', 'glycolysis', 'capacitor', 'magnetic field', 'integral', 'derivative', 'rbi repo rate', 'isro', 'chandrayaan', 'gst rate', 'ramsar site', 'paris agreement temperature'],
  'upsc:polity': ['photosynthesis', 'glycolysis', 'capacitor', 'magnetic field', 'integral', 'mole concept', 'mughal emperor', '1857 revolt', 'gandhi satyagraha', 'ramsar site', 'isro mission'],
  'ssc:reasoning': ['capital of india', 'who founded', 'parliament of', 'percentage of profit', 'si of principal', 'synonym of', 'antonym of'],
  'ssc:quant': ['capital of', 'who founded', 'parliament of', 'synonym of', 'antonym of', 'next term in series a b c', 'blood relation'],
  'banking:reasoning': ['capital of', 'who founded', 'percentage profit', 'si of principal', 'synonym of', 'antonym of'],
  'banking:quant': ['capital of', 'who founded', 'synonym of', 'antonym of', 'next term a b c', 'blood relation'],
}

function validateQuestion(q, examType, sectionId) {
  if (!q || !q.question) return false
  const forbidden = FORBIDDEN[`${examType}:${sectionId}`]
  if (!forbidden) return true
  const qLower = (q.question + ' ' + (q.topic || '')).toLowerCase()
  return !forbidden.some(kw => qLower.includes(kw))
}

// ─── ON-DEMAND SINGLE-QUESTION GENERATION (4-layer protected) ─────────────────
export async function generateSingleQuestion({
  examType = 'upsc',
  sectionId = null,
  questionNumber = 1,
  totalInSection = 10,
  seenTopics = [],
  recentTypes = [],
} = {}) {
  const cfg = getExam(examType)
  const section = cfg.sections.find(s => s.id === sectionId) || cfg.sections[0]
  const seed = randomSeed()

  // Layer 2: Official syllabus
  const syllabus = getSyllabusForSection(examType, section.id)

  // Layer 3: Subject lock — goes to system role
  const systemPrompt = buildSubjectLock(examType, section)

  const seenDirective = seenTopics.length
    ? `Do NOT repeat questions on these topics already asked: ${seenTopics.slice(0, 40).join(', ')}.`
    : ''

  const typeVarietyDirective = recentTypes.length
    ? `Recent question formats used: ${recentTypes.slice(-3).join(', ')}. Use a different format this time if possible.`
    : ''

  const userPrompt = `${syllabus}

Generate exactly ONE question for question ${questionNumber} of ${totalInSection} in the ${section.name} section of a ${examType.toUpperCase()} mock test.

MANDATORY RULES:
1. Subject: ${section.subject} ONLY — you are locked to this subject by your system instructions
2. Difficulty: actual ${examType.toUpperCase()} exam level — NOT school exam level
3. Format: use \\n to separate each statement in statement-based questions and each list item in match-list questions
4. Options: plain text only — do NOT prefix options with A. B. C. D. — the UI adds those automatically
5. ${typeVarietyDirective || 'Choose an appropriate question format for this exam.'}
6. ${seenDirective || 'Pick a fresh topic.'}
7. Random seed: ${seed}

Return a JSON object (not array) with this exact schema:
{
  "question": "full question text with \\n separating statements",
  "options": ["option 1 text", "option 2 text", "option 3 text", "option 4 text"],
  "correctAnswer": 0,
  "explanation": "detailed explanation with step by step reasoning",
  "topic": "specific topic name",
  "difficulty": "easy or medium or hard",
  "type": "mcq"
}`

  // Call with system prompt (Layer 1+3) and JSON mode (Layer 1)
  const raw = await callGemini(userPrompt, {
    maxTokens: 1200,
    temperature: 0.82,
    systemPrompt,
    jsonMode: true,
  })

  const parsed = tryParse(raw)

  // Layer 4: Post-generation validation
  if (parsed) {
    // Handle both object and array response
    const q = Array.isArray(parsed) ? parsed[0] : parsed
    if (q && q.question && validateQuestion(q, examType, section.id)) {
      console.log(`[question] ✅ valid | exam:${examType} section:${section.id} topic:${q.topic}`)
      return finishQuestion(q, section)
    } else {
      console.warn(`[question] ❌ VALIDATION FAILED — off-subject detected | exam:${examType} section:${section.id} | topic:${parsed?.topic || 'unknown'}`)
    }
  }

  // Fallback to mock bank on AI failure or validation failure
  console.log(`[question] using fallback mock bank for ${examType}:${section.id} Q${questionNumber}`)
  const fallbackPoolSize = Math.max(10, totalInSection)
  const pool = buildSectionQuestions(section.id, fallbackPoolSize, { seenTopics, seed: questionNumber })
  const idx = (questionNumber - 1) % pool.length
  return finishQuestion(pool[idx], section)
}

function finishQuestion(q, section) {
  return {
    ...q,
    _sectionId: section.id,
    sectionName: section.name,
    type: q.type || section.type || (q.options ? 'mcq' : 'numerical'),
    topic: q.topic || section.subject || section.name,
  }
}

// ─── Legacy bulk generator ────────────────────────────────────────────────────
export async function generateSectionQuestions(section, opts = {}) {
  const { seenTopics = [] } = opts
  const seed = randomSeed()
  const seenDirective = seenTopics.length
    ? `Do NOT repeat questions on these topics recently shown to this student: ${seenTopics.slice(0, 40).join(', ')}.`
    : ''
  const full = `${section.prompt} ${seenDirective} Random seed: ${seed}.`.trim()

  const raw = await callGemini(full)
  const parsed = tryParse(raw)
  if (Array.isArray(parsed) && parsed.length) {
    return parsed.slice(0, section.count).map(q => ({
      ...q,
      _sectionId: section.id,
      type: q.type || (q.options ? 'mcq' : 'numerical'),
      topic: q.topic || section.subject || section.name,
    }))
  }
  return buildSectionQuestions(section.id, section.count, { seenTopics, seed: Date.now() % 1000 })
}

// ─── Performance analysis ─────────────────────────────────────────────────────
export async function generatePerformanceAnalysis({ examType, score, maxScore, topicWiseScore, wrongTopics, strongTopics }) {
  const examBooks = examType === 'neet'
    ? 'NCERT Class 11-12 Physics Chemistry Biology. HC Verma for Physics. MS Chauhan for Organic Chemistry. VK Jaiswal for Inorganic Chemistry.'
    : examType === 'jee'
    ? 'HC Verma Physics. NCERT Chemistry. RD Sharma and Cengage Mathematics. DC Pandey for Physics problems.'
    : examType === 'upsc'
    ? 'Laxmikanth Indian Polity. Spectrum Modern History. NCERT Geography. Shankar IAS Environment. Economic Survey.'
    : 'standard reference books for this exam'

  const prompt = `You are an expert ${String(examType).toUpperCase()} coach analyzing a student result.
Student scored ${score} out of ${maxScore} marks.
Wrong topics where student struggled: ${wrongTopics.slice(0, 5).join(', ') || 'none identified'}.
Strong topics where student did well: ${strongTopics.slice(0, 5).join(', ') || 'none identified'}.
Reference books for this exam: ${examBooks}

Give a comprehensive performance analysis. Return ONLY valid JSON with this exact shape, no markdown, no extra text:
{
  "overallAssessment": "3 detailed sentences assessing the score, what it means for the actual exam, and the key insight about the student performance",
  "strongestSubjects": [{"subject": "subject name", "praise": "specific praise about what they did well and how to maintain it"}],
  "weakestSubjects": [{"subject": "subject name", "advice": "specific actionable advice with exact chapters and books to study"}],
  "studyPriority30Days": ["Week 1: specific topic from specific book chapter", "Week 2: specific topic", "Week 3: specific topic", "Week 4: full revision and mock tests"],
  "predictedImprovement": "If student follows this plan for 30 days, predict specific score improvement with reasoning",
  "chaptersThisWeek": ["Book name Chapter number Chapter name — specific action to take"]
}`

  const raw = await callGemini(prompt, { temperature: 0.5, jsonMode: true })
  const parsed = tryParse(raw)
  if (parsed && parsed.overallAssessment) return parsed

  const exam = String(examType).toUpperCase()
  const top3Weak = wrongTopics.slice(0, 3)
  const top3Strong = strongTopics.slice(0, 3)
  const pct = maxScore ? Math.round((score / maxScore) * 100) : 0
  return {
    overallAssessment: `You scored ${score}/${maxScore} (${pct}%) on this ${exam} mock. ${pct >= 60 ? 'Solid foundation — you are in the upper band of aspirants.' : pct >= 35 ? 'Honest mid-band performance with clear improvement levers.' : 'Early-stage performance — the next 30 days of focused revision will move the needle dramatically.'} Your strengths and weak areas are clear, and the plan below gets you to the next score band.`,
    strongestSubjects: top3Strong.map(s => ({ subject: s, praise: `Strong control of ${s}. Maintain with weekly revision and 20 PYQs every Sunday.` })),
    weakestSubjects: top3Weak.map(s => ({ subject: s, advice: `Re-read NCERT chapter on ${s} thoroughly. Then solve 50 MCQs spaced over 5 days. Focus on understanding concepts not memorising.` })),
    studyPriority30Days: [
      `Week 1: Deep revision of ${top3Weak[0] || 'weakest topic'} — read NCERT twice, solve 100 MCQs`,
      `Week 2: Cover ${top3Weak[1] || 'second weak topic'} and ${top3Weak[2] || 'third weak topic'}`,
      `Week 3: Full syllabus revision — 2 hours per subject daily`,
      `Week 4: Full mock tests daily — analyse every wrong answer`,
    ],
    predictedImprovement: `Following this plan for 30 days, you can realistically gain ${Math.round(maxScore * 0.10)}–${Math.round(maxScore * 0.18)} marks and move to the next score band.`,
    chaptersThisWeek: top3Weak.length
      ? top3Weak.slice(0, 5).map(t => `${t} — NCERT chapter + last 5 years PYQs on this topic`)
      : ['NCERT Class 11 Chapter 1', 'NCERT Class 12 Chapter 1', 'Previous year papers analysis'],
  }
}

// ─── Forecast / weak area practice questions ──────────────────────────────────
// A second, stronger model solves each question WITHOUT seeing the marked answer.
// A question is kept only if that model reaches the same option, exactly one
// option is correct, and the quality score is 7 or more. No reply = not kept.
export async function verifyQuestions(questions, examType) {
  const list = (questions || []).filter(q => q && q.question && Array.isArray(q.options) && q.options.length === 4
    && new Set(q.options.map(o => String(o).trim())).size === 4 && [0, 1, 2, 3].includes(Number(q.correctAnswer)))
  const groups = []
  for (let i = 0; i < list.length; i += 4) groups.push(list.slice(i, i + 4))
  const kept = await Promise.all(groups.map(async group => {
    const prompt = `Solve each ${String(examType).toUpperCase()} question yourself, step by step. Do not assume any option is correct.
${JSON.stringify(group.map((q, i) => ({ n: i, question: q.question, options: q.options })))}
Return JSON: {"results":[{"n":0,"working":"short steps","correctOptions":[0],"score":8}]}
correctOptions = every 0-based option index that is correct; use [] when none is. score = 0 to 10 for exam level, clear wording, and the answer not being given away.`
    const raw = await callGemini(prompt, { model: 'gpt-4o', jsonMode: true, temperature: 0, maxTokens: 3500 })
    const results = tryParse(raw)?.results
    if (!Array.isArray(results)) return []
    return group.filter((q, i) => {
      const r = results.find(x => Number(x.n) === i)
      return r && Number(r.score) >= 7 && Array.isArray(r.correctOptions) && r.correctOptions.length === 1
        && Number(r.correctOptions[0]) === Number(q.correctAnswer)
    })
  }))
  return kept.flat().map(q => ({ ...q, source: 'generated', aiChecked: true }))
}

export async function generateForecastQuestions({ examType, weakAreas = [], count = 20 }) {
  const seed = randomSeed()
  const examContext = examType === 'neet'
    ? 'NEET-UG strictly from NCERT Class 11-12. Questions must feel like real NEET 2024 — specific biological/chemical facts, numerical calculations from Physics. NOT school exam level.'
    : examType === 'jee'
    ? 'JEE Main from NCERT Class 11-12 with application level. Physics questions must require multi-step calculation. Maths must require working. Chemistry must test mechanism understanding.'
    : examType === 'upsc'
    ? 'UPSC Prelims style — tricky statement-based questions, current affairs mixed with static GK, close distractors that test elimination skill.'
    : `${String(examType).toUpperCase()} competitive exam at actual exam difficulty`

  const prompt = `You are an expert ${String(examType).toUpperCase()} coach. A student struggled in these topics: ${weakAreas.join(', ') || 'general syllabus'}.

Generate ${count} targeted practice questions for ${examContext}.

Rules:
1. Questions target the weak areas mentioned above
2. Start slightly easier to build confidence, progressively get harder
3. Each explanation: complete solution step by step, why each wrong option is wrong, memory tip
4. Every question must teach something new

Random seed: ${seed}

Work out the answer before writing the options. Return JSON only, with a "questions" array:
{"questions":[{"question":"full question text","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0,"explanation":"Step 1:... Step 2:... Correct because... Wrong options: A wrong because... B wrong because... Memory tip:...","topic":"specific topic","difficulty":"easy or medium or hard","whyThisMatters":"why this topic is important for the exam"}]}`

  const raw = await callGemini(prompt, { jsonMode: true, maxTokens: 12000 })
  const parsed = tryParse(raw)
  const made = Array.isArray(parsed) ? parsed : parsed?.questions
  // Fewer questions is fine; a wrong question is not.
  return (await verifyQuestions((made || []).slice(0, count), examType)).map(q => ({ ...q, type: 'mcq' }))
}

export async function generateExpectedQuestions(examType, topics = [], count = 30) {
  return generateForecastQuestions({ examType, weakAreas: topics, count })
}

// ─── Study plan ───────────────────────────────────────────────────────────────
export async function generateStudyPlan(examType, weakAreas = [], daysAvailable = 30, hoursPerDay = 4) {
  const examBooks = examType === 'neet'
    ? 'Physics: NCERT Class 11-12 and HC Verma. Chemistry: NCERT Class 11-12, MS Chauhan Organic, VK Jaiswal Inorganic. Biology: NCERT Class 11-12 — read every line.'
    : examType === 'jee'
    ? 'Physics: HC Verma Parts 1 and 2, DC Pandey. Chemistry: NCERT, MS Chauhan Organic, VK Jaiswal Inorganic, OP Tandon Physical. Maths: RD Sharma, Cengage, Arihant.'
    : examType === 'upsc'
    ? 'Polity: Laxmikanth. History: Spectrum Modern History, Old NCERT. Geography: NCERT Class 11-12. Environment: Shankar IAS. Economy: Ramesh Singh, Economic Survey. Current Affairs: The Hindu daily.'
    : 'standard reference books for this exam'

  const prompt = `You are an expert ${String(examType).toUpperCase()} coach creating a personalised study plan.

Student profile:
- Exam: ${String(examType).toUpperCase()}
- Weak areas: ${weakAreas.join(', ') || 'overall preparation needed'}
- Study time: ${hoursPerDay} hours per day for ${daysAvailable} days
- Reference books: ${examBooks}

Create a day by day study plan:
1. First ${Math.round(daysAvailable * 0.4)} days: 70% time on weak areas
2. Every 7th day: full mock test day — no new topics
3. Each day: specific title, specific chapters from specific books, specific question targets
4. Last ${Math.min(5, Math.round(daysAvailable * 0.15))} days: rapid revision only
5. Be very specific — e.g. "Read HC Verma Chapter 12, solve examples 12.1-12.8, attempt 30 NEET MCQs"
6. Include time breakdown per day

Return JSON only:
{"days":[{"dayNumber":1,"title":"Day 1 title","topics":["topic1","topic2"],"hours":${hoursPerDay},"tasks":["task1","task2","task3"],"practiceTest":false,"targetForTheDay":"measurable target","timeBreakdown":"X hrs theory + Y hrs practice + Z hrs revision"}]}`

  const raw = await callGemini(prompt, { jsonMode: true })
  const parsed = tryParse(raw)
  if (parsed?.days) return parsed

  const pool = weakAreas.length ? weakAreas : ['Concept Building', 'Past Papers', 'Mock Test', 'Revision']
  return {
    days: Array.from({ length: daysAvailable }, (_, i) => ({
      dayNumber: i + 1,
      title: `Day ${i + 1} — ${pool[i % pool.length]}`,
      topics: [pool[i % pool.length], pool[(i + 1) % pool.length]],
      hours: hoursPerDay,
      tasks: [`Read theory: ${pool[i % pool.length]}`, `Solve 30 MCQs on ${pool[i % pool.length]}`, i % 7 === 6 ? 'Full mock test + analysis' : 'Solve 10 PYQs'],
      practiceTest: i % 7 === 6,
      targetForTheDay: `Complete ${pool[i % pool.length]} revision and solve minimum 30 practice questions`,
      timeBreakdown: `${Math.round(hoursPerDay * 0.5)} hrs theory + ${Math.round(hoursPerDay * 0.35)} hrs practice + ${Math.round(hoursPerDay * 0.15)} hrs revision`,
    })),
  }
}

// ─── Doubt solver ─────────────────────────────────────────────────────────────
export async function solveDoubt(question, examType) {
  const prompt = `You are an expert ${String(examType).toUpperCase()} tutor in India. A student asked: ${question}

Answer in this EXACT format using plain text only — NO markdown, NO LaTeX, NO asterisks, NO hash symbols, NO backslashes:

DIRECT ANSWER:
Write the answer in one clear sentence.

CONCEPT EXPLAINED:
Explain the concept in simple plain English. Write formulas like F = ma not in LaTeX. Use plain text only.

STEP BY STEP (if calculation involved):
Step 1: ...
Step 2: ...
Step 3: Final answer is ...

WHERE IN NCERT:
Class [number], Chapter [number] — [Chapter Name]

EXAM IMPORTANCE:
Appears in ${String(examType).toUpperCase()} every year or frequently or occasionally. Last asked in [year].

MEMORY TIP:
One line trick or shortcut to remember this.

YOUTUBE SEARCH:
Search this on YouTube to understand visually: "[topic name] ${String(examType).toUpperCase()} explained"

Write everything in plain simple English. No symbols except regular punctuation.`
  const raw = await callGemini(prompt)
  return raw || `Our AI tutor is busy right now. Please try again in 30 seconds.`
}

// ─── Expected topics / guess paper ───────────────────────────────────────────
export async function generateExpectedTopics({ examType = 'neet', weakArea = '' }) {
  const seed = randomSeed()

  const examContext = {
    neet: { total: 200, split: 'Biology 90Q (Botany 45 + Zoology 45), Physics 45Q, Chemistry 45Q', source: 'NCERT Class 11-12 only', pattern: 'NTA has increased statement-based and assertion-reason questions since 2021. Direct NCERT line questions dropped from 60% to 40%. Application-based questions rose to 60%.' },
    upsc: { total: 100, split: 'History 15Q, Geography 12Q, Polity 18Q, Economy 15Q, Environment 15Q, Science 8Q, Current Affairs 17Q', source: 'NCERT + standard references + Hindu newspaper', pattern: 'Statement-based questions dominate at 65%. Match List 10%. Current affairs from last 18 months heavily tested.' },
    jee: { total: 90, split: 'Physics 30Q, Chemistry 30Q, Maths 30Q (each: 20 MCQ + 5 Numerical + 5 optional)', source: 'NCERT Class 11-12 with application level', pattern: 'Numerical integer type questions introduced in 2020, now 33% of paper. Multi-concept questions dominate.' },
    jkpsc: { total: 200, split: 'J&K History 30Q, GS 60Q, Current Affairs 30Q, Reasoning 40Q, English 20Q, J&K Geography 20Q', source: 'NCERT + J&K specific history and culture', pattern: 'J&K specific questions 40% of paper. Statement-based 50%.' },
    jkssb: { total: 100, split: 'GK 30Q, Reasoning 30Q, Maths 20Q, English 20Q', source: 'Standard GK books + J&K focus', pattern: 'No negative marking. Direct factual questions 70%.' },
    ssc: { total: 100, split: 'Reasoning 25Q, GK 25Q, Quant 25Q, English 25Q', source: 'Standard GK + Maths Class 10', pattern: 'Speed-based exam. 36 seconds per question. Analogy and series dominate Reasoning.' },
    banking: { total: 100, split: 'Reasoning 35Q, Quant 35Q, English 30Q', source: 'Standard aptitude books', pattern: 'Puzzle-based Reasoning sets dominate. DI sets in Quant. Reading comprehension in English.' },
  }[examType] || { total: 100, split: 'Mixed sections', source: 'Standard references', pattern: 'Mixed question types.' }

  const prompt = `You are India's top ${examType.toUpperCase()} analyst with 15 years of PYQ analysis experience. You use 6 methods to forecast high-probability topics:

METHOD 1 — PYQ FREQUENCY: Count how many times each topic appeared in last 10 years. 7+ times = Very High. 5-6 = High. 3-4 = Medium.
METHOD 2 — NCERT LINE TRACKING: Identify exact NCERT lines, diagrams, tables that became questions. These repeat in new forms.
METHOD 3 — GAP YEAR ANALYSIS: If a high-frequency topic skipped 2024 or 2025, it is statistically overdue and gets boosted probability.
METHOD 4 — CHAPTER WEIGHTAGE: ${examContext.split}. Topics from high-weightage chapters get priority.
METHOD 5 — PATTERN SHIFT: ${examContext.pattern}
METHOD 6 — CURRENT AFFAIRS LINK: Topics connected to 2024-2025 news events get boosted.

Exam: ${examType.toUpperCase()}
Paper structure: ${examContext.total} questions — ${examContext.split}
Source material: ${examContext.source}
${weakArea ? `Student weak area (must include): ${weakArea}` : ''}

Generate exactly 25 high-probability forecast topics for ${examType.toUpperCase()} 2026.

Return JSON array only, no markdown:
[{
  "topic": "specific topic name",
  "subject": "subject name",
  "probability": "Very High or High or Medium",
  "timesAsked": 0,
  "lastAsked": "year",
  "gapYearWarning": false,
  "whyImportant": "2 sentences why this is high probability in 2026",
  "ncertReference": "Class X, Chapter Y — Name, Pages Z",
  "previousYears": "2019, 2021, 2022, 2023, 2024",
  "focusConcepts": ["concept1","concept2","concept3","concept4","concept5"],
  "studyTip": "one very specific actionable tip",
  "forecastMethod": "which method(s) drove this prediction",
  "expectedQuestionType": "Numerical or Statement-based or Match List or Assertion-Reason or Direct factual",
  "sampleQuestion": "one actual sample question as it would appear in the real exam"
}]

Random seed: ${seed}`

  const raw = await callGemini(prompt, { maxTokens: 10000, temperature: 0.6 })
  const parsed = tryParse(raw)
  if (Array.isArray(parsed) && parsed.length) return parsed

  // Fallback data
  if (examType === 'neet') {
    return [
      { topic: 'Human Physiology — Neural Control', subject: 'Biology', probability: 'Very High', timesAsked: 8, lastAsked: '2024', gapYearWarning: false, whyImportant: 'Neural control has appeared in NEET every year since 2017. Action potential, synaptic transmission and reflex arc are perennial favourites.', ncertReference: 'Class 11, Chapter 21 — Neural Control and Coordination, Pages 333-349', previousYears: '2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024', focusConcepts: ['Action potential', 'Synaptic transmission', 'Reflex arc', 'Human brain structure', 'Sense organs'], studyTip: 'Draw the neuron diagram from memory. NEET always asks about resting potential (-70mV) and the Na+/K+ pump role.', forecastMethod: 'PYQ FREQUENCY + CHAPTER WEIGHTAGE', expectedQuestionType: 'Direct factual or Assertion-Reason', sampleQuestion: 'Which of the following is correct about resting membrane potential?\nA. It is +70 mV\nB. It is -70 mV\nC. It is 0 mV\nD. It is +90 mV' },
      { topic: 'Genetics — Mendelian Inheritance', subject: 'Biology', probability: 'Very High', timesAsked: 9, lastAsked: '2024', gapYearWarning: false, whyImportant: 'Mendelian genetics appears in NEET every year with 3-5 questions. Probability calculations are always tested.', ncertReference: 'Class 12, Chapter 5 — Principles of Inheritance and Variation, Pages 75-97', previousYears: '2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024', focusConcepts: ['Law of segregation', 'Law of independent assortment', 'Incomplete dominance', 'Codominance', 'ABO blood groups'], studyTip: 'Practice at least 30 genetics problems. Focus on dihybrid cross ratios and ABO blood group inheritance.', forecastMethod: 'PYQ FREQUENCY', expectedQuestionType: 'Numerical calculation', sampleQuestion: 'In a cross AaBb x AaBb, probability of AABB offspring is:\nA. 1/4\nB. 1/16\nC. 3/16\nD. 9/16' },
      { topic: 'Photosynthesis', subject: 'Biology', probability: 'Very High', timesAsked: 8, lastAsked: '2024', gapYearWarning: false, whyImportant: 'Photosynthesis is the most important Botany chapter. Light reactions, Calvin cycle and C4 pathway repeatedly tested.', ncertReference: 'Class 11, Chapter 13 — Photosynthesis in Higher Plants, Pages 200-219', previousYears: '2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024', focusConcepts: ['Light reactions Z scheme', 'Calvin cycle steps', 'C3 vs C4 plants', 'Photorespiration', 'Factors affecting photosynthesis'], studyTip: 'Draw Z scheme and Calvin cycle from memory with all intermediates. NEET asks exactly where ATP is used in Calvin cycle.', forecastMethod: 'PYQ FREQUENCY + NCERT LINE TRACKING', expectedQuestionType: 'Statement-based or Direct factual', sampleQuestion: 'Which of the following statements about C4 plants is correct?\nA. They lack bundle sheath cells\nB. CO2 fixation in mesophyll by RuBisCO\nC. First product of CO2 fixation is oxaloacetate\nD. They show high photorespiration' },
    ]
  }
  return []
}

// ─── Question deep analysis for results page ──────────────────────────────────
export async function generateQuestionAnalysis({ question, studentAnswer, examType, topic }) {
  const correctIdx = Number(question.correctAnswer)
  const wrongIdx = Number(studentAnswer)
  const correctOption = question.options?.[correctIdx] || ''
  const wrongOption = question.options?.[wrongIdx] || ''

  const prompt = `You are an expert ${String(examType).toUpperCase()} tutor. A student got this question wrong.

QUESTION: ${question.question}
CORRECT ANSWER: ${correctOption}
STUDENT SELECTED: ${wrongOption}
TOPIC: ${topic}
EXPLANATION FROM QUESTION: ${question.explanation || 'not provided'}

Generate a deep diagnosis for why this student got this wrong and how to fix it permanently.

Return JSON only, no markdown:
{
  "whyWrong": "One sentence explaining the exact conceptual error the student made",
  "misconception": "The specific wrong belief in the student's head that caused this error",
  "correctConceptExplained": "The correct concept explained in simple plain English in 2-3 sentences as if explaining to a confused student for the first time",
  "stepByStep": ["Step 1: ...", "Step 2: ...", "Step 3: final answer is ..."],
  "memoryTrick": "One memorable shortcut mnemonic or trick that makes this unforgettable",
  "scoreImpact": "How many marks this type of question costs in actual NEET and how frequently it appears",
  "formats": {
    "numerical": "Restate the same concept as a numerical calculation question",
    "statement": "Restate the same concept as a 4-statement true/false question in NEET format using \\n to separate statements",
    "matchList": "Restate the same concept as a Match List I with List II question using \\n to separate items",
    "assertionReason": "Restate the same concept as an Assertion-Reason question",
    "directNcert": "One direct factual question from the exact NCERT line this concept comes from",
    "pyq": "Write one question in the style of a real NEET previous year question on this concept",
    "simplified": "Explain the concept using a real-world analogy a Class 12 student would immediately understand",
    "visualDescription": "Describe exactly what a diagram or 3D model of this concept would show and what to look for"
  },
  "spacedRepetition": {
    "next48h": "What specifically to review in 48 hours to reinforce this",
    "next7d": "What specifically to practise at 7 days",
    "next21d": "What to test yourself on at 21 days to confirm it is locked in"
  }
}`

  const raw = await callGemini(prompt, { temperature: 0.5, jsonMode: true, maxTokens: 2000 })
  const parsed = tryParse(raw)
  if (parsed && parsed.whyWrong) return parsed

  return {
    whyWrong: 'The concept requires revision from NCERT.',
    misconception: 'Specific detail from NCERT was not memorised.',
    correctConceptExplained: question.explanation || 'Review the NCERT chapter for this topic.',
    stepByStep: ['Step 1: Read the NCERT chapter', 'Step 2: Note the specific value or fact', 'Step 3: Practise 10 questions on this topic'],
    memoryTrick: 'Read the NCERT page linked below and highlight the key sentence.',
    scoreImpact: 'This type of question appears 2-3 times per NEET paper. Getting it right is worth +8 to +12 marks.',
    formats: { numerical: '', statement: '', matchList: '', assertionReason: '', directNcert: '', pyq: '', simplified: '', visualDescription: '' },
    spacedRepetition: { next48h: 'Re-read NCERT page for this topic', next7d: 'Solve 5 questions on this concept', next21d: 'Attempt a full mock section covering this topic' },
  }
}