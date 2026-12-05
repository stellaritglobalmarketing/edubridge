// Seed question bank — 20 real questions per major exam type.
// Use the /api/seed endpoint (protected by SEED_SECRET) to push these into Firestore.

import { v4 as uuid } from 'uuid';

const Q = (examType, subject, topic, question, options, correctAnswer, explanation, difficulty = 'medium', year = null, isPreviousYear = false) => ({
  id: uuid(),
  examType, subject, topic, question, options, correctAnswer, explanation,
  difficulty, year, isPreviousYear, isAIGenerated: false,
});

export const SEED_QUESTIONS = [
  // UPSC ─ Polity / History / Geography / Economy / Environment
  Q('upsc','Polity','Constitution','Which Article of the Indian Constitution provides for the abolition of untouchability?',['Article 14','Article 17','Article 19','Article 21'],1,'Article 17 abolishes untouchability and forbids its practice in any form.','easy',2019,true),
  Q('upsc','Polity','Parliament','Who decides the disputes regarding the disqualification of members of Parliament?',['Speaker','President','Election Commission','Supreme Court'],1,'Under Article 103, the President decides after consulting the Election Commission.','medium',2020,true),
  Q('upsc','History','Modern','The Indian National Congress was founded in which year?',['1885','1857','1905','1919'],0,'Founded by A.O. Hume in December 1885 at Bombay.','easy'),
  Q('upsc','History','Ancient','Who was the founder of the Mauryan empire?',['Bindusara','Ashoka','Chandragupta Maurya','Chanakya'],2,'Chandragupta Maurya founded the empire in 321 BCE with help from Chanakya.','easy'),
  Q('upsc','Geography','Physical','Tropic of Cancer does NOT pass through which Indian state?',['Gujarat','Madhya Pradesh','Odisha','Rajasthan'],2,'Tropic of Cancer passes through 8 states; Odisha is not one of them.','medium',2018,true),
  Q('upsc','Geography','Climate','The South-West monsoon usually arrives in Kerala by which date on average?',['1 May','1 June','1 July','1 August'],1,'Onset over Kerala is typically June 1 (±7 days).','easy'),
  Q('upsc','Economy','Banking','RBI was nationalised in which year?',['1935','1949','1969','1991'],1,'RBI was nationalised on 1 January 1949 under the RBI Act 1948.','medium'),
  Q('upsc','Economy','GDP','Which sector contributes the largest share to India\'s GDP?',['Agriculture','Industry','Services','Mining'],2,'Services contribute over 50% of India\'s GDP.','easy'),
  Q('upsc','Environment','Biodiversity','Which of these is a Biosphere Reserve in India?',['Nilgiri','Gir','Kaziranga','Sundarban'],0,'Nilgiri was India\'s first Biosphere Reserve (1986). Sundarban too but Nilgiri came first.','medium'),
  Q('upsc','Environment','Conventions','The Ramsar Convention deals with conservation of:',['Forests','Wetlands','Wildlife','Mountains'],1,'Ramsar (1971) is the inter-governmental treaty on wetlands.','easy'),
  Q('upsc','Polity','Fundamental Rights','Which writ is issued to produce a detained person before court?',['Mandamus','Certiorari','Habeas Corpus','Quo Warranto'],2,'Habeas Corpus literally means "to have the body".','easy',2017,true),
  Q('upsc','History','Freedom Struggle','Who gave the slogan "Do or Die"?',['Bhagat Singh','Subhash Chandra Bose','Mahatma Gandhi','Lokmanya Tilak'],2,'Gandhi gave it during the Quit India Movement (1942).','easy'),
  Q('upsc','Geography','Rivers','Which is the longest river of peninsular India?',['Krishna','Godavari','Cauvery','Narmada'],1,'Godavari (1465 km) is the longest peninsular river.','easy'),
  Q('upsc','Economy','Schemes','PM-KISAN scheme provides annual income support of:',['₹4,000','₹6,000','₹8,000','₹12,000'],1,'₹6,000 per year in three equal installments.','easy'),
  Q('upsc','Polity','Centre-State','Subjects in the Concurrent List can be legislated by:',['Only Centre','Only States','Both Centre and States','Local bodies'],2,'Both Parliament and State Legislatures can legislate.','medium'),
  Q('upsc','Polity','Amendments','The 73rd Constitutional Amendment Act, 1992 deals with:',['Anti-defection','Panchayati Raj','GST','Urban local bodies'],1,'73rd CAA institutionalised Panchayati Raj.','medium'),
  Q('upsc','History','Medieval','The Battle of Plassey was fought in which year?',['1757','1764','1782','1799'],0,'Plassey was fought in 1757 between Robert Clive and Siraj-ud-Daulah.','easy'),
  Q('upsc','Geography','Soils','Black soil is most suitable for cultivation of:',['Wheat','Cotton','Rice','Tea'],1,'Regur (black soil) is ideal for cotton cultivation.','easy'),
  Q('upsc','Economy','International','India is NOT a member of which organisation?',['BRICS','SAARC','OPEC','SCO'],2,'OPEC is an oil-producing cartel; India is not a member.','easy'),
  Q('upsc','Environment','Climate Change','The Kyoto Protocol is associated with:',['Ozone layer','Greenhouse gases','Wetlands','Endangered species'],1,'Kyoto Protocol (1997) targets GHG emission reductions.','easy'),

  // NEET
  Q('neet','Biology','Cell Biology','Which organelle is known as the powerhouse of the cell?',['Ribosome','Mitochondria','Golgi apparatus','Nucleus'],1,'Mitochondria produce ATP via oxidative phosphorylation.','easy'),
  Q('neet','Biology','Genetics','The unit of inheritance is:',['Chromosome','DNA','Gene','RNA'],2,'A gene is the basic functional unit of heredity.','easy'),
  Q('neet','Biology','Plant Physiology','In C4 plants, the primary CO2 acceptor is:',['RuBP','PEP','OAA','Pyruvate'],1,'PEP (phosphoenolpyruvate) is the primary CO2 acceptor in C4 plants.','medium'),
  Q('neet','Biology','Human Physiology','Which gland secretes insulin?',['Thyroid','Pituitary','Pancreas','Adrenal'],2,'Beta cells of the Islets of Langerhans in the pancreas secrete insulin.','easy'),
  Q('neet','Biology','Ecology','Ecological pyramid of energy is always:',['Inverted','Upright','Spindle-shaped','Variable'],1,'Energy pyramids are always upright due to 10% law.','medium'),
  Q('neet','Chemistry','Organic','The IUPAC name of CH3-CO-CH3 is:',['Propanal','Propanone','Propanol','Propanoic acid'],1,'Acetone (propanone) is the simplest ketone.','easy'),
  Q('neet','Chemistry','Physical','At STP, 1 mole of gas occupies:',['11.2 L','22.4 L','44.8 L','24.5 L'],1,'Standard molar volume at STP is 22.4 L.','easy'),
  Q('neet','Chemistry','Inorganic','The most electronegative element is:',['Fluorine','Oxygen','Chlorine','Nitrogen'],0,'Fluorine has electronegativity 3.98 (Pauling scale).','easy'),
  Q('neet','Chemistry','Equilibrium','For an exothermic reaction, increasing temperature shifts equilibrium:',['Forward','Backward','No change','Cannot say'],1,'Le Chatelier: shift in endothermic direction (backward for exothermic).','medium'),
  Q('neet','Physics','Mechanics','SI unit of force is:',['Joule','Watt','Newton','Pascal'],2,'1 Newton = 1 kg·m/s².','easy'),
  Q('neet','Physics','Optics','Refractive index of vacuum is:',['0','1','1.5','Infinity'],1,'By definition, the refractive index of vacuum is 1.','easy'),
  Q('neet','Physics','Modern','The photoelectric effect was explained by:',['Newton','Maxwell','Einstein','Bohr'],2,'Einstein\'s 1905 paper earned him the 1921 Nobel Prize.','easy'),
  Q('neet','Physics','Electrostatics','SI unit of electric charge is:',['Volt','Ampere','Coulomb','Ohm'],2,'Coulomb (C) is the SI unit of charge.','easy'),
  Q('neet','Biology','Reproduction','Site of fertilisation in humans:',['Uterus','Cervix','Fallopian tube','Ovary'],2,'Fertilisation occurs in the ampulla of the fallopian tube.','easy'),
  Q('neet','Biology','Microbiology','Cause of malaria:',['Bacteria','Virus','Plasmodium','Fungus'],2,'Plasmodium (protozoan) transmitted by Anopheles mosquito.','easy'),
  Q('neet','Chemistry','Coordination','Coordination number of Ni in [Ni(CN)4]2- is:',['2','3','4','6'],2,'Four CN ligands → coordination number 4.','medium'),
  Q('neet','Physics','Waves','Speed of sound is maximum in:',['Air','Water','Steel','Vacuum'],2,'Solids have highest speed of sound (~5000 m/s in steel).','easy'),
  Q('neet','Biology','Evolution','Darwin\'s theory is known as:',['Use and Disuse','Natural Selection','Mutation','Saltation'],1,'Theory of Natural Selection — On the Origin of Species (1859).','easy'),
  Q('neet','Chemistry','Atomic','Atomic number of Carbon is:',['4','6','8','12'],1,'Carbon has 6 protons, atomic number 6.','easy'),
  Q('neet','Biology','Biotechnology','Restriction enzymes are obtained from:',['Bacteria','Virus','Fungi','Plants'],0,'Restriction endonucleases are derived from bacteria as a defense system.','medium'),

  // JEE
  Q('jee','Physics','Kinematics','A body thrown vertically upward returns to start in 4s. Max height (g=10):',['10 m','15 m','20 m','40 m'],2,'Time to peak = 2s; h = ½gt² = ½·10·4 = 20 m.','medium'),
  Q('jee','Physics','Electromagnetism','Magnetic field at centre of a circular coil of radius r carrying current I:',['μ0I/r','μ0I/(2r)','μ0I/(4πr)','2μ0I/r'],1,'B = μ0 I / 2r.','medium'),
  Q('jee','Physics','Thermodynamics','For an adiabatic process:',['Q=0','W=0','ΔU=0','T=const'],0,'Adiabatic means no heat exchange, Q = 0.','easy'),
  Q('jee','Physics','Optics','Critical angle of a medium with refractive index √2:',['30°','45°','60°','90°'],1,'sin θc = 1/n = 1/√2 → θc = 45°.','medium'),
  Q('jee','Physics','Modern','de Broglie wavelength of an electron is given by:',['h/p','hp','h/E','hc/p'],0,'λ = h/p where p is momentum.','easy'),
  Q('jee','Chemistry','Physical','pH of 0.01 M HCl is:',['1','2','12','7'],1,'[H+] = 0.01 → pH = 2.','easy'),
  Q('jee','Chemistry','Organic','SN1 reaction is favoured by:',['1° carbon','2° carbon','3° carbon','Methyl'],2,'3° carbocations are most stable → favours SN1.','medium'),
  Q('jee','Chemistry','Inorganic','Lanthanide contraction is due to:',['Poor shielding of 4f electrons','Strong shielding of 4f','High nuclear charge','None'],0,'Poor shielding by 4f electrons increases effective nuclear charge.','medium'),
  Q('jee','Chemistry','Coordination','Oxidation state of Fe in K4[Fe(CN)6]:',['+1','+2','+3','+6'],1,'4(+1)+x+6(-1)=0 → x = +2.','medium'),
  Q('jee','Chemistry','Equilibrium','Buffer capacity is maximum when:',['pH=pKa','pH>pKa','pH<pKa','pH=7'],0,'Maximum buffer action at pH = pKa.','medium'),
  Q('jee','Maths','Calculus','Derivative of sin(x²) is:',['cos(x²)','2x cos(x²)','2x sin(x²)','x cos(x²)'],1,'Chain rule: d/dx sin(x²) = 2x cos(x²).','easy'),
  Q('jee','Maths','Algebra','If roots of x² - 5x + 6 = 0 are α, β then α+β =:',['5','-5','6','-6'],0,'Sum of roots = -b/a = 5.','easy'),
  Q('jee','Maths','Trigonometry','Value of sin 30° + cos 60°:',['0','0.5','1','2'],2,'½ + ½ = 1.','easy'),
  Q('jee','Maths','Coordinate','Distance between (1,2) and (4,6):',['3','4','5','7'],2,'√(9+16) = 5.','easy'),
  Q('jee','Maths','Probability','Probability of getting head in single toss of fair coin:',['0','1/4','1/2','1'],2,'P(H) = 1/2.','easy'),
  Q('jee','Maths','Vectors','|a × b| equals:',['ab','ab cosθ','ab sinθ','a/b'],2,'Cross product magnitude = ab sinθ.','easy'),
  Q('jee','Maths','Calculus','∫(1/x) dx =',['x','ln|x| + C','1/x²','-1/x'],1,'Standard integral.','easy'),
  Q('jee','Physics','Waves','Speed of EM waves in vacuum:',['3×10^6 m/s','3×10^7 m/s','3×10^8 m/s','3×10^9 m/s'],2,'c = 3×10^8 m/s.','easy'),
  Q('jee','Chemistry','Atomic','Number of orbitals in n=3 shell:',['3','6','9','18'],2,'n² = 9 orbitals.','medium'),
  Q('jee','Maths','Calculus','Limit of (sin x)/x as x → 0:',['0','1','∞','undefined'],1,'Standard limit = 1.','easy'),

  // JKPSC
  Q('jkpsc','GK','J&K History','Article 370 of the Indian Constitution was abrogated in:',['2018','2019','2020','2021'],1,'Abrogated on 5 August 2019.','easy',2020,true),
  Q('jkpsc','GK','J&K Geography','Highest peak in J&K is:',['K2','Nanga Parbat','Nun-Kun','Saltoro Kangri'],0,'K2 (8611 m) in the Karakoram range.','medium'),
  Q('jkpsc','GK','J&K Polity','First Chief Minister of J&K UT was:',['Ghulam Nabi Azad','Omar Abdullah','Manoj Sinha','Sheikh Abdullah'],2,'Manoj Sinha is Lieutenant Governor; first CM of UT to be elected.','medium'),
  Q('jkpsc','GK','J&K Culture','Pashmina shawls are famous from:',['Srinagar','Kargil','Jammu','Leh'],0,'Srinagar is the centre of Pashmina shawl craft.','easy'),
  Q('jkpsc','GK','J&K Geography','Dal Lake is located in:',['Jammu','Srinagar','Leh','Kargil'],1,'Dal Lake is in Srinagar.','easy'),
  Q('jkpsc','GK','Indian Polity','Lt Governor of J&K is appointed by:',['Parliament','President of India','Prime Minister','Supreme Court'],1,'The LG is appointed by the President of India.','medium'),
  Q('jkpsc','GK','J&K History','Treaty of Amritsar (1846) was signed between:',['British and Sikhs','British and Dogras','British and Mughals','Sikhs and Dogras'],1,'Treaty between East India Company and Gulab Singh.','medium'),
  Q('jkpsc','GK','Current Affairs','UT of J&K was created under which act?',['J&K Reorganisation Act 2019','State Reorganisation Act','UT Act 1956','Article 370'],0,'J&K Reorganisation Act, 2019.','easy'),
  Q('jkpsc','GK','J&K Geography','Pir Panjal range separates:',['Kashmir from Jammu','Jammu from Ladakh','Kashmir from Ladakh','India from PoK'],0,'Pir Panjal divides Kashmir Valley from Jammu region.','medium'),
  Q('jkpsc','GK','Indian Economy','Saffron is primarily cultivated in:',['Pampore','Pulwama','Anantnag','All of these'],3,'Saffron belt covers Pampore, Pulwama and Anantnag.','easy'),
  Q('jkpsc','GK','Indian Polity','Domicile rules for J&K were notified in:',['2019','2020','2021','2022'],1,'Notified in May 2020.','medium'),
  Q('jkpsc','GK','J&K Culture','Famous folk dance of Jammu:',['Kud','Rouf','Hafiza','Bhangra'],0,'Kud is the popular folk dance of Jammu region.','easy'),
  Q('jkpsc','GK','J&K Geography','Tulip Garden is located in:',['Jammu','Srinagar','Kargil','Gulmarg'],1,'Indira Gandhi Memorial Tulip Garden, Srinagar.','easy'),
  Q('jkpsc','GK','Indian History','Maharaja Hari Singh signed the Instrument of Accession in:',['1947','1948','1950','1956'],0,'Signed on 26 October 1947.','easy'),
  Q('jkpsc','GK','J&K Polity','Number of Lok Sabha seats from J&K UT:',['3','5','6','7'],1,'5 Lok Sabha constituencies.','medium'),
  Q('jkpsc','GK','J&K Geography','Jhelum river originates from:',['Verinag','Sonmarg','Pahalgam','Gulmarg'],0,'Jhelum originates at Verinag spring in Anantnag.','medium'),
  Q('jkpsc','GK','Indian Economy','J&K is famous for which fruit globally:',['Mango','Apple','Banana','Orange'],1,'Kashmir apples are world-famous.','easy'),
  Q('jkpsc','GK','J&K Culture','Famous shawl from Kashmir:',['Phulkari','Pashmina','Kalamkari','Chanderi'],1,'Pashmina is the iconic Kashmiri shawl.','easy'),
  Q('jkpsc','GK','Indian Polity','First Lt Governor of J&K UT was:',['Manoj Sinha','GC Murmu','Satya Pal Malik','Anil Baijal'],1,'GC Murmu (Oct 2019 – Aug 2020).','medium'),
  Q('jkpsc','GK','J&K Geography','Wular Lake is located in:',['Bandipora','Srinagar','Anantnag','Pulwama'],0,'Wular Lake in Bandipora — one of Asia\'s largest freshwater lakes.','medium'),
];

export async function runSeed(adminDb) {
  if (!adminDb) throw new Error('Firestore admin not initialised');
  let count = 0;
  for (const q of SEED_QUESTIONS) {
    await adminDb.collection('questions').doc(q.id).set(q);
    count++;
  }
  return { seeded: count };
}
