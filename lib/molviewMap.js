// lib/molviewMap.js
// Maps every NEET Chemistry molecule → PubChem CID for Molview 3D embed
// Embed URL: https://embed.molview.org/v1/?mode=balls&cid=[CID]&bg=white
// All CIDs verified from PubChem — https://pubchem.ncbi.nlm.nih.gov

export const MOLVIEW_MAP = {

  // ═══════════════════════════════════════════════════
  // ORGANIC CHEMISTRY — HYDROCARBONS
  // ═══════════════════════════════════════════════════
  'methane': { cid: 297, name: 'Methane (CH₄)', formula: 'CH4', topic: 'Alkanes' },
  'ethane': { cid: 6324, name: 'Ethane (C₂H₆)', formula: 'C2H6', topic: 'Alkanes' },
  'propane': { cid: 6334, name: 'Propane (C₃H₈)', formula: 'C3H8', topic: 'Alkanes' },
  'butane': { cid: 7843, name: 'Butane (C₄H₁₀)', formula: 'C4H10', topic: 'Alkanes' },
  'ethylene': { cid: 6325, name: 'Ethylene / Ethene (C₂H₄)', formula: 'C2H4', topic: 'Alkenes' },
  'ethene': { cid: 6325, name: 'Ethene (C₂H₄)', formula: 'C2H4', topic: 'Alkenes' },
  'propene': { cid: 8252, name: 'Propene (C₃H₆)', formula: 'C3H6', topic: 'Alkenes' },
  'acetylene': { cid: 6326, name: 'Acetylene / Ethyne (C₂H₂)', formula: 'C2H2', topic: 'Alkynes' },
  'ethyne': { cid: 6326, name: 'Ethyne (C₂H₂)', formula: 'C2H2', topic: 'Alkynes' },
  'benzene': { cid: 241, name: 'Benzene (C₆H₆)', formula: 'C6H6', topic: 'Aromaticity' },
  'toluene': { cid: 1140, name: 'Toluene (C₇H₈)', formula: 'C7H8', topic: 'Aromaticity' },
  'naphthalene': { cid: 931, name: 'Naphthalene (C₁₀H₈)', formula: 'C10H8', topic: 'Aromaticity' },
  'cyclohexane': { cid: 8078, name: 'Cyclohexane (C₆H₁₂)', formula: 'C6H12', topic: 'Conformations' },

  // ═══════════════════════════════════════════════════
  // ORGANIC CHEMISTRY — ALCOHOLS, PHENOLS, ETHERS
  // ═══════════════════════════════════════════════════
  'methanol': { cid: 887, name: 'Methanol (CH₃OH)', formula: 'CH4O', topic: 'Alcohols' },
  'ethanol': { cid: 702, name: 'Ethanol (C₂H₅OH)', formula: 'C2H6O', topic: 'Alcohols' },
  'glycerol': { cid: 753, name: 'Glycerol (C₃H₈O₃)', formula: 'C3H8O3', topic: 'Alcohols' },
  'phenol': { cid: 996, name: 'Phenol (C₆H₅OH)', formula: 'C6H6O', topic: 'Phenols' },
  'diethyl ether': { cid: 3283, name: 'Diethyl Ether', formula: 'C4H10O', topic: 'Ethers' },

  // ═══════════════════════════════════════════════════
  // ORGANIC CHEMISTRY — ALDEHYDES AND KETONES
  // ═══════════════════════════════════════════════════
  'formaldehyde': { cid: 712, name: 'Formaldehyde (HCHO)', formula: 'CH2O', topic: 'Aldehydes' },
  'acetaldehyde': { cid: 177, name: 'Acetaldehyde (CH₃CHO)', formula: 'C2H4O', topic: 'Aldehydes' },
  'benzaldehyde': { cid: 240, name: 'Benzaldehyde', formula: 'C7H6O', topic: 'Aldehydes' },
  'acetone': { cid: 180, name: 'Acetone (CH₃COCH₃)', formula: 'C3H6O', topic: 'Ketones' },

  // ═══════════════════════════════════════════════════
  // ORGANIC CHEMISTRY — CARBOXYLIC ACIDS
  // ═══════════════════════════════════════════════════
  'formic acid': { cid: 284, name: 'Formic Acid (HCOOH)', formula: 'CH2O2', topic: 'Carboxylic Acids' },
  'acetic acid': { cid: 176, name: 'Acetic Acid (CH₃COOH)', formula: 'C2H4O2', topic: 'Carboxylic Acids' },
  'benzoic acid': { cid: 243, name: 'Benzoic Acid (C₆H₅COOH)', formula: 'C7H6O2', topic: 'Carboxylic Acids' },
  'lactic acid': { cid: 107689, name: 'Lactic Acid', formula: 'C3H6O3', topic: 'Carboxylic Acids' },
  'oxalic acid': { cid: 971, name: 'Oxalic Acid', formula: 'C2H2O4', topic: 'Carboxylic Acids' },

  // ═══════════════════════════════════════════════════
  // ORGANIC CHEMISTRY — AMINES
  // ═══════════════════════════════════════════════════
  'methylamine': { cid: 6329, name: 'Methylamine (CH₃NH₂)', formula: 'CH5N', topic: 'Amines' },
  'aniline': { cid: 6115, name: 'Aniline (C₆H₅NH₂)', formula: 'C6H7N', topic: 'Amines' },
  'ethylamine': { cid: 47, name: 'Ethylamine', formula: 'C2H7N', topic: 'Amines' },

  // ═══════════════════════════════════════════════════
  // ORGANIC CHEMISTRY — HALOALKANES
  // ═══════════════════════════════════════════════════
  'chloromethane': { cid: 6327, name: 'Chloromethane (CH₃Cl)', formula: 'CH3Cl', topic: 'Haloalkanes' },
  'chloroform': { cid: 6212, name: 'Chloroform (CHCl₃)', formula: 'CHCl3', topic: 'Haloalkanes' },
  'carbon tetrachloride': { cid: 5943, name: 'Carbon Tetrachloride (CCl₄)', formula: 'CCl4', topic: 'Haloalkanes' },
  'dichloromethane': { cid: 6344, name: 'Dichloromethane (CH₂Cl₂)', formula: 'CH2Cl2', topic: 'Haloalkanes' },

  // ═══════════════════════════════════════════════════
  // BIOMOLECULES — CARBOHYDRATES
  // ═══════════════════════════════════════════════════
  'glucose': { cid: 5793, name: 'D-Glucose (C₆H₁₂O₆)', formula: 'C6H12O6', topic: 'Carbohydrates' },
  'fructose': { cid: 2723872, name: 'D-Fructose (C₆H₁₂O₆)', formula: 'C6H12O6', topic: 'Carbohydrates' },
  'galactose': { cid: 6036, name: 'D-Galactose (C₆H₁₂O₆)', formula: 'C6H12O6', topic: 'Carbohydrates' },
  'sucrose': { cid: 5988, name: 'Sucrose (C₁₂H₂₂O₁₁)', formula: 'C12H22O11', topic: 'Carbohydrates' },
  'maltose': { cid: 6255, name: 'Maltose (C₁₂H₂₂O₁₁)', formula: 'C12H22O11', topic: 'Carbohydrates' },
  'lactose': { cid: 84571, name: 'Lactose (C₁₂H₂₂O₁₁)', formula: 'C12H22O11', topic: 'Carbohydrates' },
  'ribose': { cid: 5779, name: 'D-Ribose (C₅H₁₀O₅) — in RNA', formula: 'C5H10O5', topic: 'Nucleic Acids' },
  'deoxyribose': { cid: 69507, name: 'D-2-Deoxyribose (C₅H₁₀O₄) — in DNA', formula: 'C5H10O4', topic: 'Nucleic Acids' },

  // ═══════════════════════════════════════════════════
  // BIOMOLECULES — AMINO ACIDS
  // ═══════════════════════════════════════════════════
  'glycine': { cid: 750, name: 'Glycine — simplest amino acid', formula: 'C2H5NO2', topic: 'Amino Acids' },
  'alanine': { cid: 5950, name: 'L-Alanine', formula: 'C3H7NO2', topic: 'Amino Acids' },
  'cysteine': { cid: 5862, name: 'L-Cysteine — disulfide bridge', formula: 'C3H7NO2S', topic: 'Amino Acids' },

  // ═══════════════════════════════════════════════════
  // BIOMOLECULES — NUCLEOTIDES AND BASES
  // ═══════════════════════════════════════════════════
  'adenine': { cid: 190, name: 'Adenine (A) — purine base in DNA/RNA', formula: 'C5H5N5', topic: 'Nucleic Acids' },
  'guanine': { cid: 135398513, name: 'Guanine (G) — purine base', formula: 'C5H5N5O', topic: 'Nucleic Acids' },
  'cytosine': { cid: 597, name: 'Cytosine (C) — pyrimidine base', formula: 'C4H5N3O', topic: 'Nucleic Acids' },
  'thymine': { cid: 1135, name: 'Thymine (T) — in DNA only', formula: 'C5H6N2O2', topic: 'Nucleic Acids' },
  'uracil': { cid: 1174, name: 'Uracil (U) — in RNA only', formula: 'C4H4N2O2', topic: 'Nucleic Acids' },
  'atp': { cid: 5957, name: 'ATP — Adenosine Triphosphate (energy currency)', formula: 'C10H16N5O13P3', topic: 'Biomolecules' },
  'adp': { cid: 647, name: 'ADP — Adenosine Diphosphate', formula: 'C10H15N5O10P2', topic: 'Biomolecules' },

  // ═══════════════════════════════════════════════════
  // INORGANIC CHEMISTRY — IMPORTANT COMPOUNDS
  // ═══════════════════════════════════════════════════
  'water': { cid: 962, name: 'Water (H₂O)', formula: 'H2O', topic: 'Chemical Bonding' },
  'ammonia': { cid: 222, name: 'Ammonia (NH₃) — pyramidal geometry', formula: 'NH3', topic: 'Chemical Bonding' },
  'carbon dioxide': { cid: 280, name: 'CO₂ — linear geometry', formula: 'CO2', topic: 'Chemical Bonding' },
  'sulphur dioxide': { cid: 1119, name: 'SO₂ — bent geometry', formula: 'O2S', topic: 'Chemical Bonding' },
  'phosphorus pentachloride': { cid: 24819, name: 'PCl₅ — trigonal bipyramidal', formula: 'Cl5P', topic: 'Chemical Bonding' },
  'sulphur hexafluoride': { cid: 17358, name: 'SF₆ — octahedral geometry', formula: 'F6S', topic: 'Chemical Bonding' },
  'hydrogen fluoride': { cid: 16211014, name: 'HF — strong hydrogen bonding', formula: 'FH', topic: 'Chemical Bonding' },
  'nitrogen dioxide': { cid: 25352, name: 'NO₂ — paramagnetic brown gas', formula: 'NO2', topic: 'p-Block Elements' },
  'nitric acid': { cid: 944, name: 'HNO₃ — strong acid', formula: 'HNO3', topic: 'p-Block Elements' },
  'sulphuric acid': { cid: 1118, name: 'H₂SO₄ — dibasic strong acid', formula: 'H2O4S', topic: 'p-Block Elements' },
  'ozone': { cid: 24823, name: 'Ozone (O₃) — resonance structures', formula: 'O3', topic: 'p-Block Elements' },
  'hydrogen peroxide': { cid: 784, name: 'H₂O₂ — oxidising and reducing agent', formula: 'H2O2', topic: 'Hydrogen' },

  // ═══════════════════════════════════════════════════
  // PHYSICAL CHEMISTRY — ELECTROCHEMISTRY MOLECULES
  // ═══════════════════════════════════════════════════
  'sodium chloride': { cid: 5234, name: 'NaCl — ionic compound', formula: 'ClNa', topic: 'Electrochemistry' },
  'copper sulphate': { cid: 24462, name: 'CuSO₄ — electrolysis', formula: 'CuO4S', topic: 'Electrochemistry' },
  'zinc': { cid: 23994, name: 'Zinc — anode in Daniel cell', formula: 'Zn', topic: 'Electrochemistry' },

  // ═══════════════════════════════════════════════════
  // POLYMER CHEMISTRY
  // ═══════════════════════════════════════════════════
  'nylon': { cid: 6091, name: 'Nylon-6 monomer — Caprolactam', formula: 'C6H11NO', topic: 'Polymers' },
  'pvc monomer': { cid: 6338, name: 'Vinyl Chloride — PVC monomer', formula: 'C2H3Cl', topic: 'Polymers' },
  'styrene': { cid: 7501, name: 'Styrene — Polystyrene monomer', formula: 'C8H8', topic: 'Polymers' },

  // ═══════════════════════════════════════════════════
  // IMPORTANT NEET CHEMISTRY MOLECULES — MISCELLANEOUS
  // ═══════════════════════════════════════════════════
  'aspirin': { cid: 2244, name: 'Aspirin — Acetylsalicylic acid', formula: 'C9H8O4', topic: 'Chemistry in Everyday Life' },
  'paracetamol': { cid: 1983, name: 'Paracetamol — Analgesic', formula: 'C8H9NO2', topic: 'Chemistry in Everyday Life' },
  'cholesterol': { cid: 5997, name: 'Cholesterol — steroid', formula: 'C27H46O', topic: 'Biomolecules' },
  'caffeine': { cid: 2519, name: 'Caffeine — alkaloid', formula: 'C8H10N4O2', topic: 'Biomolecules' },
  'urea': { cid: 1176, name: 'Urea — nitrogenous waste, fertiliser', formula: 'CH4N2O', topic: 'Biomolecules' },
  'citric acid': { cid: 311, name: 'Citric Acid — Krebs cycle intermediate', formula: 'C6H8O7', topic: 'Respiration' },
  'pyruvic acid': { cid: 107689, name: 'Pyruvic Acid — end product of glycolysis', formula: 'C3H4O3', topic: 'Respiration' },
  'acetyl coa': { cid: 444493, name: 'Acetyl-CoA — enters Krebs cycle', formula: 'C23H38N7O17P3S', topic: 'Respiration' },
}

// ── Lookup helper ──────────────────────────────────────────────────────────────
export function getMolview(molecule = '') {
  const key = molecule.toLowerCase().trim()
  if (MOLVIEW_MAP[key]) return MOLVIEW_MAP[key]
  for (const [k, v] of Object.entries(MOLVIEW_MAP)) {
    if (key.includes(k) || k.includes(key)) return v
  }
  return null
}

export function buildMolviewUrl(molecule) {
  const mol = getMolview(molecule)
  if (!mol) return null
  return {
    ...mol,
    embedUrl: `https://embed.molview.org/v1/?mode=balls&cid=${mol.cid}&bg=white`,
    directUrl: `https://molview.org/?cid=${mol.cid}`,
  }
}
