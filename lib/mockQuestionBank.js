// Rich per-section mock question bank. Used when GEMINI_API_KEY is a placeholder.
// Each section has a small pool of real anchor questions; we rotate and lightly
// re-template them so each generated test feels different.

import { v4 as uuid } from 'uuid'

// Helpers
const q = (question, options, correct, explanation, topic, extra = {}) => ({ id: uuid(), question, options, correctAnswer: correct, explanation, topic, difficulty: extra.difficulty || 'medium', ...extra })
const nq = (question, correctAnswer, explanation, topic, extra = {}) => ({ id: uuid(), question, correctAnswer, tolerance: extra.tolerance ?? 0.01, type: 'numerical', explanation, topic, difficulty: extra.difficulty || 'medium', ...extra })

export const BANK = {
  // ---------- UPSC ----------
  'modern-history': [
    q('The slogan "Do or Die" was given by Mahatma Gandhi during which movement?', ['Non-Cooperation','Civil Disobedience','Quit India','Khilafat'], 2, 'Quit India Movement, 8 Aug 1942 at Bombay session of AICC.', 'Freedom Movement'),
    q('Who founded the Servants of India Society in 1905?', ['Gopal Krishna Gokhale','Bal Gangadhar Tilak','Lala Lajpat Rai','Bipin Chandra Pal'], 0, 'Gokhale founded SIS in Pune in 1905 to train Indians in public service.', 'Social Reform'),
    q('The first session of the Indian National Congress was presided over by:', ['W.C. Bonnerjee','Dadabhai Naoroji','A.O. Hume','Surendranath Banerjee'], 0, 'W.C. Bonnerjee chaired the 1885 Bombay session.', 'Freedom Movement'),
    q('The Cabinet Mission Plan (1946) provided for:', ['Direct independence','Constituent Assembly','Partition','Dominion Status'], 1, 'Proposed a Constituent Assembly to frame the Constitution.', 'Constituent Assembly'),
    q('Who was the founder of the Ramakrishna Mission?', ['Swami Vivekananda','Sri Ramakrishna','Dayananda Saraswati','Ishwar Chandra Vidyasagar'], 0, 'Swami Vivekananda founded RKM in 1897 at Belur Math.', 'Social Reform'),
    q('The Doctrine of Lapse was associated with:', ['Lord Dalhousie','Lord Curzon','Lord Wellesley','Lord Mountbatten'], 0, 'Annexation policy used by Lord Dalhousie (1848-56).', 'British Policies'),
    q('Which Act introduced separate electorates for Muslims?', ['Govt of India Act 1909','Govt of India Act 1919','Indian Councils Act 1892','Govt of India Act 1935'], 0, 'Morley-Minto Reforms of 1909.', 'British Policies'),
    q('The Bardoli Satyagraha (1928) was led by:', ['Sardar Patel','Mahatma Gandhi','Vinoba Bhave','Rajagopalachari'], 0, 'Successful no-tax campaign led by Vallabhbhai Patel in Gujarat.', 'Gandhian Phase'),
  ],
  geography: [
    q('Which is the longest river of peninsular India?', ['Krishna','Godavari','Cauvery','Narmada'], 1, 'Godavari (1465 km) — "Dakshin Ganga".', 'Rivers'),
    q('Tropic of Cancer does NOT pass through:', ['Gujarat','Madhya Pradesh','Odisha','Rajasthan'], 2, 'Passes through 8 states; Odisha is NOT one of them.', 'Physical Geography'),
    q('Black cotton soil is also known as:', ['Khadar','Regur','Bhangar','Laterite'], 1, 'Regur (Marathi for cotton soil).', 'Soils'),
    q('The South-West monsoon usually arrives in Kerala by:', ['1 May','1 June','15 July','1 August'], 1, 'Onset over Kerala around 1 June ± 7 days.', 'Climate'),
    q('Which Indian state has the longest coastline?', ['Tamil Nadu','Andhra Pradesh','Gujarat','Maharashtra'], 2, 'Gujarat (~1600 km).', 'Physical Geography'),
    q('Which lake is the largest freshwater lake in India?', ['Dal','Wular','Chilika','Pulicat'], 1, 'Wular Lake in Bandipora, J&K.', 'Physical Geography'),
    q('The Western Ghats are also known as:', ['Sahyadri','Aravalli','Vindhya','Satpura'], 0, 'Sahyadri parallel to the west coast.', 'Physical Geography'),
  ],
  polity: [
    q('Which Article abolishes untouchability?', ['Article 14','Article 17','Article 19','Article 21'], 1, 'Article 17 abolishes untouchability in any form.', 'Fundamental Rights'),
    q('The President of India is elected by:', ['Direct vote','Lok Sabha only','Electoral College of MPs and MLAs','Rajya Sabha only'], 2, 'Single transferable vote by Electoral College.', 'President'),
    q('Habeas Corpus is issued to:', ['Quash an order','Produce a detained person','Stop a public officer','Restrain a lower court'], 1, 'Latin: "to have the body".', 'Fundamental Rights'),
    q('The 73rd Constitutional Amendment dealt with:', ['Anti-defection','Panchayati Raj','GST','Urban local bodies'], 1, '73rd CAA (1992) institutionalised PRIs.', 'Constitutional Amendments'),
    q('Subjects in the Concurrent List can be legislated by:', ['Only Centre','Only States','Both Centre and States','Local bodies'], 2, 'Both Parliament and State Legislatures.', 'Centre-State'),
    q('Who appoints the Chief Justice of India?', ['Parliament','PM','President','Law Minister'], 2, 'Appointed by the President.', 'Judiciary'),
    q('The Right to Constitutional Remedies is provided under:', ['Article 14','Article 19','Article 21','Article 32'], 3, 'Dr. Ambedkar called it the "heart and soul" of the Constitution.', 'Fundamental Rights'),
  ],
  economy: [
    q('PM-KISAN scheme provides annual income support of:', ['₹4,000','₹6,000','₹8,000','₹12,000'], 1, '₹6,000/year in 3 installments to small and marginal farmers.', 'Government Schemes'),
    q('Repo rate is the rate at which:', ['Banks lend to RBI','RBI lends to banks','Banks lend to public','Govt borrows'], 1, 'Repo: RBI lends short-term funds to commercial banks.', 'RBI'),
    q('Which sector contributes the largest share to India\'s GDP?', ['Agriculture','Industry','Services','Mining'], 2, 'Services > 50% of GDP.', 'GDP'),
    q('CPI inflation in India is measured by:', ['RBI','NSO','NITI Aayog','SEBI'], 1, 'National Statistical Office under MoSPI.', 'Inflation'),
    q('PSL (Priority Sector Lending) is mandated by:', ['SEBI','RBI','SBI','NABARD'], 1, 'RBI requires banks to allocate 40% to priority sectors.', 'Banking'),
    q('The Union Budget is presented under which Article?', ['Article 110','Article 112','Article 122','Article 145'], 1, 'Article 112 — Annual Financial Statement.', 'Budget'),
  ],
  environment: [
    q('The Ramsar Convention deals with conservation of:', ['Forests','Wetlands','Wildlife','Mountains'], 1, 'Ramsar (1971) is the wetlands treaty.', 'Ramsar Sites'),
    q('Which gas is the most abundant greenhouse gas in Earth\'s atmosphere?', ['CO2','CH4','Water vapour','N2O'], 2, 'Water vapour contributes most to the natural greenhouse effect.', 'Climate Change'),
    q('CITES regulates international trade in:', ['Carbon credits','Endangered species','Forest products','Marine resources'], 1, 'Convention on International Trade in Endangered Species (1973).', 'CITES'),
    q('The Kaziranga National Park is famous for:', ['Tigers','One-horned rhinoceros','Asiatic lions','Elephants'], 1, 'Home to two-thirds of the world\'s one-horned rhinos.', 'National Parks'),
    q('India\'s Net Zero target year is:', ['2050','2060','2070','2080'], 2, 'India announced Net-Zero by 2070 at COP26 Glasgow.', 'Climate Change'),
  ],
  'science-tech': [
    q('Chandrayaan-3 landed on the Moon on:', ['23 Aug 2023','14 Jul 2023','5 Sep 2023','22 Oct 2008'], 0, 'Soft landing near south pole on 23 August 2023.', 'ISRO Missions'),
    q('India\'s first indigenously developed aircraft carrier:', ['INS Vikrant','INS Vikramaditya','INS Viraat','INS Kolkata'], 0, 'INS Vikrant commissioned in Sept 2022 at Cochin Shipyard.', 'Defence Tech'),
    q('mRNA vaccines work by:', ['Inactivated virus','Genetic instructions to make antigen','Live attenuated','Toxoid'], 1, 'Cells produce the antigen using delivered mRNA.', 'Biotechnology'),
    q('India\'s solar mission to study the Sun is called:', ['Aditya-L1','Surya','Chandra-1','Astrosat'], 0, 'Aditya-L1 launched Sept 2023 to Lagrange point L1.', 'ISRO Missions'),
    q('IndiaAI Mission was launched in:', ['2022','2023','2024','2025'], 2, 'Cabinet approved IndiaAI Mission in March 2024.', 'AI Policy'),
  ],
  'current-affairs': [
    q('G20 Summit 2023 was hosted by which city?', ['Mumbai','Delhi','Jaipur','Bengaluru'], 1, 'New Delhi Leaders\' Summit in September 2023.', 'International Summits'),
    q('Vishwakarma Yojana provides credit support to:', ['Farmers','Traditional artisans','Startups','SHGs'], 1, 'PM Vishwakarma supports 18 traditional artisan trades.', 'Government Schemes'),
    q('India became the most populous country in:', ['April 2022','April 2023','April 2024','April 2025'], 1, 'UN data confirmed India surpassed China in April 2023.', 'Reports'),
    q('The Nari Shakti Vandan Adhiniyam relates to:', ['Women cabinet ministers','33% women reservation','Maternity leave','POSH Act'], 1, '128th CAA — 33% reservation in Lok Sabha and State Assemblies.', 'Government Schemes'),
    q('The Bharat Ratna 2024 was conferred on:', ['M.S. Swaminathan','Karpoori Thakur','Both A and B','None'], 2, 'Both received Bharat Ratna in 2024.', 'Awards'),
  ],

  // ---------- NEET (compact pool, will be expanded by rotation) ----------
  'phy-a': [
    q('SI unit of force is:', ['Joule','Watt','Newton','Pascal'], 2, '1 N = 1 kg·m/s².', 'Mechanics', { ncertChapter: 'Laws of Motion', class: 11 }),
    q('A body thrown vertically up returns in 4s. Max height (g=10 m/s²):', ['10 m','15 m','20 m','40 m'], 2, 'Time to peak = 2s; h = ½gt² = 20 m.', 'Kinematics', { class: 11 }),
    q('Refractive index of vacuum is:', ['0','1','1.5','∞'], 1, 'By definition.', 'Optics', { class: 12 }),
    q('The dimensions of Planck\'s constant are:', ['[ML²T⁻¹]','[MLT⁻²]','[ML²T⁻²]','[MLT⁻¹]'], 0, 'h has units of action = J·s = ML²T⁻¹.', 'Modern Physics'),
    q('Coulomb\'s law force varies as:', ['1/r','1/r²','r','r²'], 1, 'Inverse square law.', 'Electrostatics'),
    q('Speed of sound is maximum in:', ['Air','Water','Steel','Vacuum'], 2, '~5000 m/s in steel; zero in vacuum.', 'Waves'),
    q('Photoelectric effect was explained by:', ['Newton','Maxwell','Einstein','Bohr'], 2, 'Einstein\'s 1905 paper.', 'Modern Physics'),
  ],
  'phy-b': [
    q('A capacitor of 2μF is charged to 50V. Energy stored:', ['1.25 mJ','2.5 mJ','5 mJ','12.5 mJ'], 1, 'U = ½CV² = ½·2e-6·2500 = 2.5 mJ.', 'Electrostatics', { optional: true, difficulty: 'hard' }),
    q('The half-life of a radioactive substance is 20 days. Fraction left after 60 days:', ['1/4','1/8','1/16','1/2'], 1, '3 half-lives → 1/2³ = 1/8.', 'Modern Physics', { optional: true }),
    q('In Young\'s double-slit experiment fringe width is proportional to:', ['1/d','d','λ/d','λD/d'], 3, 'β = λD/d.', 'Optics', { optional: true }),
  ],
  'chem-a': [
    q('IUPAC name of CH3-CO-CH3:', ['Propanal','Propanone','Propanol','Propanoic acid'], 1, 'Simplest ketone — acetone (propanone).', 'Organic Reactions'),
    q('At STP 1 mole of gas occupies:', ['11.2 L','22.4 L','44.8 L','24.5 L'], 1, 'Molar volume at STP.', 'Mole Concept'),
    q('Most electronegative element:', ['Fluorine','Oxygen','Chlorine','Nitrogen'], 0, 'F = 3.98 on Pauling scale.', 'Periodic Table'),
    q('Coordination number of Ni in [Ni(CN)4]²⁻:', ['2','3','4','6'], 2, 'Four ligands.', 'Coordination Compounds'),
    q('Lanthanide contraction is due to:', ['Poor 4f shielding','Strong shielding','High nuclear charge','None'], 0, 'Poor shielding increases Z_eff.', 'd-Block'),
    q('Buffer capacity is maximum when:', ['pH = pKa','pH > pKa','pH < pKa','pH = 7'], 0, 'Maximum buffer action at pH = pKa.', 'Equilibrium'),
  ],
  'chem-b': [
    q('Markovnikov\'s rule applies to:', ['Symmetrical alkenes','Unsymmetrical alkenes','Alkanes','Aromatic rings'], 1, 'Addition of HX to unsymmetrical alkenes.', 'Organic', { optional: true }),
    q('Order of basic strength: NH3, PH3, AsH3, SbH3 — strongest base:', ['NH3','PH3','AsH3','SbH3'], 0, 'Decreases down the group.', 'Inorganic', { optional: true }),
  ],
  'bio-a': [
    q('Mitochondria is known as:', ['Suicide bag','Powerhouse','Protein factory','Brain of cell'], 1, 'Site of ATP synthesis.', 'Cell Biology', { class: 11 }),
    q('In humans fertilisation occurs in:', ['Uterus','Cervix','Fallopian tube','Ovary'], 2, 'Ampulla of fallopian tube.', 'Reproduction', { class: 12 }),
    q('Cause of malaria:', ['Bacteria','Virus','Plasmodium','Fungus'], 2, 'Protozoan Plasmodium transmitted by Anopheles.', 'Animal Kingdom'),
    q('Restriction enzymes are obtained from:', ['Bacteria','Virus','Fungi','Plants'], 0, 'Used as defense by bacteria.', 'Biotechnology'),
    q('Ecological pyramid of energy is always:', ['Inverted','Upright','Spindle','Variable'], 1, '10% law makes it always upright.', 'Ecology'),
    q('Number of chromosomes in human gamete:', ['46','23','22','44'], 1, 'Haploid = 23.', 'Genetics'),
    q('Photosystem II is located in:', ['Stroma','Thylakoid membrane','Inner membrane','Outer membrane'], 1, 'Embedded in thylakoid membrane of chloroplast.', 'Plant Physiology'),
  ],
  'bio-b': [
    q('The enzyme that unwinds DNA during replication is:', ['Helicase','Ligase','Primase','Polymerase'], 0, 'DNA helicase.', 'Genetics', { optional: true }),
    q('PCR is used to:', ['Sequence DNA','Amplify DNA','Cut DNA','Ligate DNA'], 1, 'Polymerase chain reaction amplifies DNA.', 'Biotechnology', { optional: true }),
  ],

  // ---------- JEE ----------
  'phy-mcq': [
    q('Critical angle for n = √2:', ['30°','45°','60°','90°'], 1, 'sin θc = 1/n = 1/√2 → 45°.', 'Optics'),
    q('Magnetic field at centre of a circular coil radius r carrying current I:', ['μ0I/r','μ0I/(2r)','μ0I/(4πr)','2μ0I/r'], 1, 'B = μ0I/2r.', 'Magnetism'),
    q('For adiabatic process:', ['Q=0','W=0','ΔU=0','T=const'], 0, 'No heat exchange.', 'Thermodynamics'),
    q('de Broglie wavelength of an electron:', ['h/p','hp','h/E','hc/p'], 0, 'λ = h/p.', 'Modern Physics'),
    q('Speed of EM waves in vacuum:', ['3×10⁶ m/s','3×10⁷','3×10⁸','3×10⁹'], 2, 'c = 3×10⁸ m/s.', 'EM Waves'),
  ],
  'phy-num': [
    nq('A particle moves with v = 3t² + 2t. Find v at t = 2s (in m/s).', 16, 'v = 3(4)+2(2) = 16 m/s.', 'Kinematics'),
    nq('Two resistors 4Ω and 6Ω in parallel. Equivalent (in Ω):', 2.4, 'R = (4·6)/(4+6) = 2.4 Ω.', 'Circuits'),
    nq('Work done by a constant force 10 N moving a body 5 m at 60° (in J):', 25, 'W = Fd cosθ = 50·0.5 = 25 J.', 'Mechanics'),
  ],
  'chem-mcq': [
    q('pH of 0.01 M HCl:', ['1','2','12','7'], 1, '[H⁺]=0.01 → pH=2.', 'Physical Chemistry'),
    q('SN1 is favoured by:', ['1° carbon','2° carbon','3° carbon','Methyl'], 2, '3° carbocations are most stable.', 'Organic Chemistry'),
    q('Oxidation state of Fe in K4[Fe(CN)6]:', ['+1','+2','+3','+6'], 1, '4(+1)+x+6(-1)=0 → x=+2.', 'Inorganic Chemistry'),
  ],
  'chem-num': [
    nq('Number of moles in 22 g of CO2:', 0.5, '22/44 = 0.5 mol.', 'Mole Concept'),
    nq('Volume (in L) of 0.5 mol gas at STP:', 11.2, '0.5·22.4 = 11.2 L.', 'Mole Concept'),
  ],
  'math-mcq': [
    q('Derivative of sin(x²):', ['cos(x²)','2x cos(x²)','2x sin(x²)','x cos(x²)'], 1, 'Chain rule.', 'Calculus'),
    q('Roots of x² - 5x + 6 = 0. Sum:', ['5','-5','6','-6'], 0, '-b/a = 5.', 'Algebra'),
    q('lim x→0 (sin x)/x =', ['0','1','∞','undefined'], 1, 'Standard limit.', 'Calculus'),
  ],
  'math-num': [
    nq('∫₀¹ (2x) dx =', 1, 'x² from 0 to 1 = 1.', 'Calculus'),
    nq('Distance between (1,2) and (4,6):', 5, '√(9+16) = 5.', 'Coordinate Geometry'),
  ],

  // ---------- JKPSC ----------
  'jk-hist': [
    q('Treaty of Amritsar (1846) was signed between:', ['British & Sikhs','British & Dogras','British & Mughals','Sikhs & Dogras'], 1, 'East India Company and Gulab Singh.', 'Dogra Dynasty'),
    q('Article 370 was abrogated in:', ['2018','2019','2020','2021'], 1, '5 August 2019.', 'Kashmir Rulers'),
    q('Pir Panjal range separates:', ['Kashmir from Jammu','Jammu from Ladakh','Kashmir from Ladakh','India from PoK'], 0, 'Divides Kashmir Valley from Jammu.', 'Geography'),
    q('Saffron belt of Kashmir is centred at:', ['Pampore','Anantnag','Baramulla','Kupwara'], 0, 'Pampore in Pulwama.', 'Geography'),
    q('First LG of J&K UT was:', ['Manoj Sinha','GC Murmu','Satya Pal Malik','Anil Baijal'], 1, 'GC Murmu (Oct 2019).', 'Kashmir Rulers'),
  ],
  gs: [
    q('Who founded the Mauryan empire?', ['Bindusara','Ashoka','Chandragupta Maurya','Chanakya'], 2, 'Founded 321 BCE.', 'Indian History'),
    q('Battle of Plassey was fought in:', ['1757','1764','1782','1799'], 0, '1757 — Clive vs Siraj-ud-Daulah.', 'Indian History'),
    q('Who appoints the Governor of a state?', ['Parliament','PM','President','Chief Justice'], 2, 'Article 155.', 'Polity'),
  ],
  reasoning: [
    q('Find next: 2, 6, 12, 20, 30, ?', ['40','42','44','46'], 1, 'Differences: 4,6,8,10,12 → 30+12=42.', 'Series'),
    q('PEN : NIB :: WATCH : ?', ['HAND','DIAL','WALL','TIME'], 1, 'Tool : part.', 'Analogies'),
    q('If MONDAY = NPOEBZ then FRIDAY = ?', ['GSJEBZ','GSJEAZ','GSJEBY','HSJEBZ'], 0, 'Each letter +1.', 'Coding-Decoding'),
  ],
  english: [
    q('Synonym of "benevolent":', ['Cruel','Kind','Sad','Strict'], 1, 'Kind, generous.', 'Vocabulary'),
    q('Choose the correct sentence:', ['He don\'t know','He doesn\'t knows','He doesn\'t know','He not knows'], 2, 'Subject-verb agreement.', 'Grammar'),
  ],
  gk: [
    q('Capital of J&K UT (summer):', ['Jammu','Srinagar','Leh','Anantnag'], 1, 'Srinagar (summer), Jammu (winter).', 'J&K GK'),
    q('India\'s first AI city is being planned in:', ['Bengaluru','Hyderabad','Gurugram','Lucknow'], 1, 'Hyderabad announced AI city.', 'Current Affairs'),
  ],
  maths: [
    q('25% of 200 =', ['25','50','75','100'], 1, '200·0.25 = 50.', 'Percentage'),
    q('Ratio of 4 hours to 1 day:', ['1:6','1:5','1:4','1:3'], 0, '4:24 = 1:6.', 'Ratio'),
  ],
  quant: [
    q('Simple interest on ₹1000 at 10% for 2 yrs:', ['₹100','₹200','₹300','₹400'], 1, 'SI = PRT/100 = 200.', 'Arithmetic'),
  ],
}

// Lightly varies the question text to feel different across regenerations
function tweak(question, seed) {
  const tags = ['Q.', 'Question —', 'NCERT-based:', 'Concept check:', 'Quick check:']
  return `${tags[seed % tags.length]} ${question}`
}

// Build N questions for a section: rotate the bank, lightly re-template, randomize options if asked
export function buildSectionQuestions(sectionId, count, opts = {}) {
  const pool = BANK[sectionId] || BANK['gs'] || BANK['polity']
  const out = []
  const seenSet = new Set(opts.seenTopics || [])
  // Try to push questions whose topic isn't in seenSet first
  const prioritized = [...pool].sort((a, b) => (seenSet.has(a.topic) ? 1 : 0) - (seenSet.has(b.topic) ? 1 : 0))
  for (let i = 0; i < count; i++) {
    const src = prioritized[i % prioritized.length]
    out.push({
      ...src,
      id: uuid(),
      question: opts.tweakText !== false ? tweak(src.question, (opts.seed || 0) + i) : src.question,
      _sectionId: sectionId,
      type: src.type || 'mcq',
    })
  }
  return out
}
