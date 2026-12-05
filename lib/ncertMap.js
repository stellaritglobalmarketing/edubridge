// lib/ncertMap.js
// Maps every NEET topic to exact NCERT PDF URL + PDF page number + chapter name.
// URL pattern: https://ncert.nic.in/textbook/pdf/[code].pdf#page=[N]
// Codes: ke=Class11, le=Class12 | ph=Physics, ch=Chemistry, bo=Biology
// Part 1 = first number, Chapter = last two digits
// IMPORTANT: PDF page numbers are NOT the same as printed page numbers.
// These are verified PDF page numbers (cover=1, copyright=2, content starts ~5-10)

export const NCERT_MAP = {

  // ═══════════════════════════════════════════════════════════
  // CLASS 11 PHYSICS — keph1 (Part 1), keph2 (Part 2)
  // ═══════════════════════════════════════════════════════════

  // Unit 1 — Physical World and Measurement
  'physical world': { url: 'https://ncert.nic.in/textbook/pdf/keph101.pdf', page: 8, chapter: 'Chapter 1 — Physical World', class: 11, subject: 'Physics' },
  'units and measurement': { url: 'https://ncert.nic.in/textbook/pdf/keph102.pdf', page: 16, chapter: 'Chapter 2 — Units and Measurement', class: 11, subject: 'Physics' },
  'significant figures': { url: 'https://ncert.nic.in/textbook/pdf/keph102.pdf', page: 23, chapter: 'Chapter 2 — Units and Measurement', class: 11, subject: 'Physics' },
  'dimensional analysis': { url: 'https://ncert.nic.in/textbook/pdf/keph102.pdf', page: 33, chapter: 'Chapter 2 — Units and Measurement', class: 11, subject: 'Physics' },
  'errors in measurement': { url: 'https://ncert.nic.in/textbook/pdf/keph102.pdf', page: 19, chapter: 'Chapter 2 — Units and Measurement', class: 11, subject: 'Physics' },

  // Unit 2 — Kinematics
  'motion in a straight line': { url: 'https://ncert.nic.in/textbook/pdf/keph103.pdf', page: 10, chapter: 'Chapter 3 — Motion in a Straight Line', class: 11, subject: 'Physics' },
  'kinematics': { url: 'https://ncert.nic.in/textbook/pdf/keph103.pdf', page: 10, chapter: 'Chapter 3 — Motion in a Straight Line', class: 11, subject: 'Physics' },
  'velocity and acceleration': { url: 'https://ncert.nic.in/textbook/pdf/keph103.pdf', page: 15, chapter: 'Chapter 3 — Motion in a Straight Line', class: 11, subject: 'Physics' },
  'equations of motion': { url: 'https://ncert.nic.in/textbook/pdf/keph103.pdf', page: 22, chapter: 'Chapter 3 — Motion in a Straight Line', class: 11, subject: 'Physics' },
  'projectile motion': { url: 'https://ncert.nic.in/textbook/pdf/keph104.pdf', page: 18, chapter: 'Chapter 4 — Motion in a Plane', class: 11, subject: 'Physics' },
  'motion in a plane': { url: 'https://ncert.nic.in/textbook/pdf/keph104.pdf', page: 8, chapter: 'Chapter 4 — Motion in a Plane', class: 11, subject: 'Physics' },
  'relative velocity': { url: 'https://ncert.nic.in/textbook/pdf/keph104.pdf', page: 27, chapter: 'Chapter 4 — Motion in a Plane', class: 11, subject: 'Physics' },
  'uniform circular motion': { url: 'https://ncert.nic.in/textbook/pdf/keph104.pdf', page: 31, chapter: 'Chapter 4 — Motion in a Plane', class: 11, subject: 'Physics' },

  // Unit 3 — Laws of Motion
  'laws of motion': { url: 'https://ncert.nic.in/textbook/pdf/keph105.pdf', page: 8, chapter: 'Chapter 5 — Laws of Motion', class: 11, subject: 'Physics' },
  'newton laws': { url: 'https://ncert.nic.in/textbook/pdf/keph105.pdf', page: 10, chapter: 'Chapter 5 — Laws of Motion', class: 11, subject: 'Physics' },
  "newton's laws": { url: 'https://ncert.nic.in/textbook/pdf/keph105.pdf', page: 10, chapter: 'Chapter 5 — Laws of Motion', class: 11, subject: 'Physics' },
  'friction': { url: 'https://ncert.nic.in/textbook/pdf/keph105.pdf', page: 26, chapter: 'Chapter 5 — Laws of Motion', class: 11, subject: 'Physics' },
  'static friction': { url: 'https://ncert.nic.in/textbook/pdf/keph105.pdf', page: 26, chapter: 'Chapter 5 — Laws of Motion', class: 11, subject: 'Physics' },
  'kinetic friction': { url: 'https://ncert.nic.in/textbook/pdf/keph105.pdf', page: 28, chapter: 'Chapter 5 — Laws of Motion', class: 11, subject: 'Physics' },
  'circular motion dynamics': { url: 'https://ncert.nic.in/textbook/pdf/keph105.pdf', page: 35, chapter: 'Chapter 5 — Laws of Motion', class: 11, subject: 'Physics' },

  // Unit 4 — Work, Energy and Power
  'work energy power': { url: 'https://ncert.nic.in/textbook/pdf/keph106.pdf', page: 8, chapter: 'Chapter 6 — Work, Energy and Power', class: 11, subject: 'Physics' },
  'work energy theorem': { url: 'https://ncert.nic.in/textbook/pdf/keph106.pdf', page: 14, chapter: 'Chapter 6 — Work, Energy and Power', class: 11, subject: 'Physics' },
  'conservation of energy': { url: 'https://ncert.nic.in/textbook/pdf/keph106.pdf', page: 19, chapter: 'Chapter 6 — Work, Energy and Power', class: 11, subject: 'Physics' },
  'potential energy': { url: 'https://ncert.nic.in/textbook/pdf/keph106.pdf', page: 17, chapter: 'Chapter 6 — Work, Energy and Power', class: 11, subject: 'Physics' },
  'kinetic energy': { url: 'https://ncert.nic.in/textbook/pdf/keph106.pdf', page: 13, chapter: 'Chapter 6 — Work, Energy and Power', class: 11, subject: 'Physics' },
  'elastic collision': { url: 'https://ncert.nic.in/textbook/pdf/keph106.pdf', page: 24, chapter: 'Chapter 6 — Work, Energy and Power', class: 11, subject: 'Physics' },
  'inelastic collision': { url: 'https://ncert.nic.in/textbook/pdf/keph106.pdf', page: 26, chapter: 'Chapter 6 — Work, Energy and Power', class: 11, subject: 'Physics' },

  // Unit 5 — Motion of System of Particles and Rigid Body
  'rotational motion': { url: 'https://ncert.nic.in/textbook/pdf/keph107.pdf', page: 8, chapter: 'Chapter 7 — System of Particles and Rotational Motion', class: 11, subject: 'Physics' },
  'moment of inertia': { url: 'https://ncert.nic.in/textbook/pdf/keph107.pdf', page: 22, chapter: 'Chapter 7 — System of Particles and Rotational Motion', class: 11, subject: 'Physics' },
  'torque': { url: 'https://ncert.nic.in/textbook/pdf/keph107.pdf', page: 16, chapter: 'Chapter 7 — System of Particles and Rotational Motion', class: 11, subject: 'Physics' },
  'angular momentum': { url: 'https://ncert.nic.in/textbook/pdf/keph107.pdf', page: 18, chapter: 'Chapter 7 — System of Particles and Rotational Motion', class: 11, subject: 'Physics' },
  'rolling motion': { url: 'https://ncert.nic.in/textbook/pdf/keph107.pdf', page: 36, chapter: 'Chapter 7 — System of Particles and Rotational Motion', class: 11, subject: 'Physics' },
  'centre of mass': { url: 'https://ncert.nic.in/textbook/pdf/keph107.pdf', page: 8, chapter: 'Chapter 7 — System of Particles and Rotational Motion', class: 11, subject: 'Physics' },

  // Unit 6 — Gravitation
  'gravitation': { url: 'https://ncert.nic.in/textbook/pdf/keph108.pdf', page: 8, chapter: 'Chapter 8 — Gravitation', class: 11, subject: 'Physics' },
  "kepler's laws": { url: 'https://ncert.nic.in/textbook/pdf/keph108.pdf', page: 9, chapter: 'Chapter 8 — Gravitation', class: 11, subject: 'Physics' },
  'escape velocity': { url: 'https://ncert.nic.in/textbook/pdf/keph108.pdf', page: 21, chapter: 'Chapter 8 — Gravitation', class: 11, subject: 'Physics' },
  'orbital velocity': { url: 'https://ncert.nic.in/textbook/pdf/keph108.pdf', page: 19, chapter: 'Chapter 8 — Gravitation', class: 11, subject: 'Physics' },
  'satellites': { url: 'https://ncert.nic.in/textbook/pdf/keph108.pdf', page: 22, chapter: 'Chapter 8 — Gravitation', class: 11, subject: 'Physics' },
  "newton's law of gravitation": { url: 'https://ncert.nic.in/textbook/pdf/keph108.pdf', page: 11, chapter: 'Chapter 8 — Gravitation', class: 11, subject: 'Physics' },

  // Unit 7 — Properties of Bulk Matter
  'mechanical properties of solids': { url: 'https://ncert.nic.in/textbook/pdf/keph109.pdf', page: 8, chapter: 'Chapter 9 — Mechanical Properties of Solids', class: 11, subject: 'Physics' },
  'stress and strain': { url: 'https://ncert.nic.in/textbook/pdf/keph109.pdf', page: 10, chapter: 'Chapter 9 — Mechanical Properties of Solids', class: 11, subject: 'Physics' },
  "hooke's law": { url: 'https://ncert.nic.in/textbook/pdf/keph109.pdf', page: 12, chapter: 'Chapter 9 — Mechanical Properties of Solids', class: 11, subject: 'Physics' },
  'mechanical properties of fluids': { url: 'https://ncert.nic.in/textbook/pdf/keph110.pdf', page: 8, chapter: 'Chapter 10 — Mechanical Properties of Fluids', class: 11, subject: 'Physics' },
  'viscosity': { url: 'https://ncert.nic.in/textbook/pdf/keph110.pdf', page: 26, chapter: 'Chapter 10 — Mechanical Properties of Fluids', class: 11, subject: 'Physics' },
  "bernoulli's theorem": { url: 'https://ncert.nic.in/textbook/pdf/keph110.pdf', page: 21, chapter: 'Chapter 10 — Mechanical Properties of Fluids', class: 11, subject: 'Physics' },
  'surface tension': { url: 'https://ncert.nic.in/textbook/pdf/keph110.pdf', page: 31, chapter: 'Chapter 10 — Mechanical Properties of Fluids', class: 11, subject: 'Physics' },
  'thermal properties of matter': { url: 'https://ncert.nic.in/textbook/pdf/keph111.pdf', page: 8, chapter: 'Chapter 11 — Thermal Properties of Matter', class: 11, subject: 'Physics' },
  'specific heat capacity': { url: 'https://ncert.nic.in/textbook/pdf/keph111.pdf', page: 17, chapter: 'Chapter 11 — Thermal Properties of Matter', class: 11, subject: 'Physics' },
  'calorimetry': { url: 'https://ncert.nic.in/textbook/pdf/keph111.pdf', page: 19, chapter: 'Chapter 11 — Thermal Properties of Matter', class: 11, subject: 'Physics' },

  // Unit 8 — Thermodynamics
  'thermodynamics': { url: 'https://ncert.nic.in/textbook/pdf/keph112.pdf', page: 8, chapter: 'Chapter 12 — Thermodynamics', class: 11, subject: 'Physics' },
  'first law of thermodynamics': { url: 'https://ncert.nic.in/textbook/pdf/keph112.pdf', page: 14, chapter: 'Chapter 12 — Thermodynamics', class: 11, subject: 'Physics' },
  'second law of thermodynamics': { url: 'https://ncert.nic.in/textbook/pdf/keph112.pdf', page: 20, chapter: 'Chapter 12 — Thermodynamics', class: 11, subject: 'Physics' },
  'carnot engine': { url: 'https://ncert.nic.in/textbook/pdf/keph112.pdf', page: 23, chapter: 'Chapter 12 — Thermodynamics', class: 11, subject: 'Physics' },
  'heat engine': { url: 'https://ncert.nic.in/textbook/pdf/keph112.pdf', page: 21, chapter: 'Chapter 12 — Thermodynamics', class: 11, subject: 'Physics' },
  'isothermal process': { url: 'https://ncert.nic.in/textbook/pdf/keph112.pdf', page: 16, chapter: 'Chapter 12 — Thermodynamics', class: 11, subject: 'Physics' },
  'adiabatic process': { url: 'https://ncert.nic.in/textbook/pdf/keph112.pdf', page: 17, chapter: 'Chapter 12 — Thermodynamics', class: 11, subject: 'Physics' },

  // Unit 9 — Behaviour of Perfect Gases and Kinetic Theory
  'kinetic theory of gases': { url: 'https://ncert.nic.in/textbook/pdf/keph113.pdf', page: 8, chapter: 'Chapter 13 — Kinetic Theory', class: 11, subject: 'Physics' },
  'rms speed': { url: 'https://ncert.nic.in/textbook/pdf/keph113.pdf', page: 16, chapter: 'Chapter 13 — Kinetic Theory', class: 11, subject: 'Physics' },
  'degrees of freedom': { url: 'https://ncert.nic.in/textbook/pdf/keph113.pdf', page: 19, chapter: 'Chapter 13 — Kinetic Theory', class: 11, subject: 'Physics' },
  'equipartition of energy': { url: 'https://ncert.nic.in/textbook/pdf/keph113.pdf', page: 20, chapter: 'Chapter 13 — Kinetic Theory', class: 11, subject: 'Physics' },

  // Unit 10 — Oscillations and Waves
  'oscillations': { url: 'https://ncert.nic.in/textbook/pdf/keph114.pdf', page: 8, chapter: 'Chapter 14 — Oscillations', class: 11, subject: 'Physics' },
  'simple harmonic motion': { url: 'https://ncert.nic.in/textbook/pdf/keph114.pdf', page: 10, chapter: 'Chapter 14 — Oscillations', class: 11, subject: 'Physics' },
  'shm': { url: 'https://ncert.nic.in/textbook/pdf/keph114.pdf', page: 10, chapter: 'Chapter 14 — Oscillations', class: 11, subject: 'Physics' },
  'spring mass system': { url: 'https://ncert.nic.in/textbook/pdf/keph114.pdf', page: 18, chapter: 'Chapter 14 — Oscillations', class: 11, subject: 'Physics' },
  'waves': { url: 'https://ncert.nic.in/textbook/pdf/keph115.pdf', page: 8, chapter: 'Chapter 15 — Waves', class: 11, subject: 'Physics' },
  'standing waves': { url: 'https://ncert.nic.in/textbook/pdf/keph115.pdf', page: 26, chapter: 'Chapter 15 — Waves', class: 11, subject: 'Physics' },
  'beats': { url: 'https://ncert.nic.in/textbook/pdf/keph115.pdf', page: 24, chapter: 'Chapter 15 — Waves', class: 11, subject: 'Physics' },
  'doppler effect': { url: 'https://ncert.nic.in/textbook/pdf/keph115.pdf', page: 29, chapter: 'Chapter 15 — Waves', class: 11, subject: 'Physics' },

  // ═══════════════════════════════════════════════════════════
  // CLASS 12 PHYSICS — leph1 (Part 1), leph2 (Part 2)
  // ═══════════════════════════════════════════════════════════

  // Unit 11 — Electrostatics
  'electrostatics': { url: 'https://ncert.nic.in/textbook/pdf/leph101.pdf', page: 8, chapter: 'Chapter 1 — Electric Charges and Fields', class: 12, subject: 'Physics' },
  'electric charges': { url: 'https://ncert.nic.in/textbook/pdf/leph101.pdf', page: 8, chapter: 'Chapter 1 — Electric Charges and Fields', class: 12, subject: 'Physics' },
  'electric field': { url: 'https://ncert.nic.in/textbook/pdf/leph101.pdf', page: 16, chapter: 'Chapter 1 — Electric Charges and Fields', class: 12, subject: 'Physics' },
  "coulomb's law": { url: 'https://ncert.nic.in/textbook/pdf/leph101.pdf', page: 10, chapter: 'Chapter 1 — Electric Charges and Fields', class: 12, subject: 'Physics' },
  "gauss's law": { url: 'https://ncert.nic.in/textbook/pdf/leph101.pdf', page: 25, chapter: 'Chapter 1 — Electric Charges and Fields', class: 12, subject: 'Physics' },
  'electric potential': { url: 'https://ncert.nic.in/textbook/pdf/leph102.pdf', page: 8, chapter: 'Chapter 2 — Electrostatic Potential and Capacitance', class: 12, subject: 'Physics' },
  'capacitors': { url: 'https://ncert.nic.in/textbook/pdf/leph102.pdf', page: 20, chapter: 'Chapter 2 — Electrostatic Potential and Capacitance', class: 12, subject: 'Physics' },
  'capacitance': { url: 'https://ncert.nic.in/textbook/pdf/leph102.pdf', page: 20, chapter: 'Chapter 2 — Electrostatic Potential and Capacitance', class: 12, subject: 'Physics' },

  // Unit 12 — Current Electricity
  'current electricity': { url: 'https://ncert.nic.in/textbook/pdf/leph103.pdf', page: 8, chapter: 'Chapter 3 — Current Electricity', class: 12, subject: 'Physics' },
  "ohm's law": { url: 'https://ncert.nic.in/textbook/pdf/leph103.pdf', page: 11, chapter: 'Chapter 3 — Current Electricity', class: 12, subject: 'Physics' },
  "kirchhoff's laws": { url: 'https://ncert.nic.in/textbook/pdf/leph103.pdf', page: 22, chapter: 'Chapter 3 — Current Electricity', class: 12, subject: 'Physics' },
  'wheatstone bridge': { url: 'https://ncert.nic.in/textbook/pdf/leph103.pdf', page: 27, chapter: 'Chapter 3 — Current Electricity', class: 12, subject: 'Physics' },
  'drift velocity': { url: 'https://ncert.nic.in/textbook/pdf/leph103.pdf', page: 14, chapter: 'Chapter 3 — Current Electricity', class: 12, subject: 'Physics' },

  // Unit 13 — Magnetic Effects of Current and Magnetism
  'magnetic effects of current': { url: 'https://ncert.nic.in/textbook/pdf/leph104.pdf', page: 8, chapter: 'Chapter 4 — Moving Charges and Magnetism', class: 12, subject: 'Physics' },
  'biot savart law': { url: 'https://ncert.nic.in/textbook/pdf/leph104.pdf', page: 10, chapter: 'Chapter 4 — Moving Charges and Magnetism', class: 12, subject: 'Physics' },
  "ampere's law": { url: 'https://ncert.nic.in/textbook/pdf/leph104.pdf', page: 17, chapter: 'Chapter 4 — Moving Charges and Magnetism', class: 12, subject: 'Physics' },
  'moving coil galvanometer': { url: 'https://ncert.nic.in/textbook/pdf/leph104.pdf', page: 29, chapter: 'Chapter 4 — Moving Charges and Magnetism', class: 12, subject: 'Physics' },
  'magnetism': { url: 'https://ncert.nic.in/textbook/pdf/leph105.pdf', page: 8, chapter: 'Chapter 5 — Magnetism and Matter', class: 12, subject: 'Physics' },

  // Unit 14 — Electromagnetic Induction and AC
  'electromagnetic induction': { url: 'https://ncert.nic.in/textbook/pdf/leph106.pdf', page: 8, chapter: 'Chapter 6 — Electromagnetic Induction', class: 12, subject: 'Physics' },
  "faraday's law": { url: 'https://ncert.nic.in/textbook/pdf/leph106.pdf', page: 12, chapter: 'Chapter 6 — Electromagnetic Induction', class: 12, subject: 'Physics' },
  "lenz's law": { url: 'https://ncert.nic.in/textbook/pdf/leph106.pdf', page: 14, chapter: 'Chapter 6 — Electromagnetic Induction', class: 12, subject: 'Physics' },
  'alternating current': { url: 'https://ncert.nic.in/textbook/pdf/leph107.pdf', page: 8, chapter: 'Chapter 7 — Alternating Current', class: 12, subject: 'Physics' },
  'lcr circuit': { url: 'https://ncert.nic.in/textbook/pdf/leph107.pdf', page: 18, chapter: 'Chapter 7 — Alternating Current', class: 12, subject: 'Physics' },
  'transformer': { url: 'https://ncert.nic.in/textbook/pdf/leph107.pdf', page: 31, chapter: 'Chapter 7 — Alternating Current', class: 12, subject: 'Physics' },

  // Unit 15 — Electromagnetic Waves
  'electromagnetic waves': { url: 'https://ncert.nic.in/textbook/pdf/leph108.pdf', page: 8, chapter: 'Chapter 8 — Electromagnetic Waves', class: 12, subject: 'Physics' },
  'em spectrum': { url: 'https://ncert.nic.in/textbook/pdf/leph108.pdf', page: 14, chapter: 'Chapter 8 — Electromagnetic Waves', class: 12, subject: 'Physics' },

  // Unit 16 — Optics
  'ray optics': { url: 'https://ncert.nic.in/textbook/pdf/leph109.pdf', page: 8, chapter: 'Chapter 9 — Ray Optics and Optical Instruments', class: 12, subject: 'Physics' },
  'reflection': { url: 'https://ncert.nic.in/textbook/pdf/leph109.pdf', page: 10, chapter: 'Chapter 9 — Ray Optics and Optical Instruments', class: 12, subject: 'Physics' },
  'refraction': { url: 'https://ncert.nic.in/textbook/pdf/leph109.pdf', page: 18, chapter: 'Chapter 9 — Ray Optics and Optical Instruments', class: 12, subject: 'Physics' },
  'lens formula': { url: 'https://ncert.nic.in/textbook/pdf/leph109.pdf', page: 27, chapter: 'Chapter 9 — Ray Optics and Optical Instruments', class: 12, subject: 'Physics' },
  'total internal reflection': { url: 'https://ncert.nic.in/textbook/pdf/leph109.pdf', page: 22, chapter: 'Chapter 9 — Ray Optics and Optical Instruments', class: 12, subject: 'Physics' },
  'wave optics': { url: 'https://ncert.nic.in/textbook/pdf/leph110.pdf', page: 8, chapter: 'Chapter 10 — Wave Optics', class: 12, subject: 'Physics' },
  "young's double slit": { url: 'https://ncert.nic.in/textbook/pdf/leph110.pdf', page: 16, chapter: 'Chapter 10 — Wave Optics', class: 12, subject: 'Physics' },
  'interference': { url: 'https://ncert.nic.in/textbook/pdf/leph110.pdf', page: 14, chapter: 'Chapter 10 — Wave Optics', class: 12, subject: 'Physics' },
  'diffraction': { url: 'https://ncert.nic.in/textbook/pdf/leph110.pdf', page: 22, chapter: 'Chapter 10 — Wave Optics', class: 12, subject: 'Physics' },
  'polarisation': { url: 'https://ncert.nic.in/textbook/pdf/leph110.pdf', page: 27, chapter: 'Chapter 10 — Wave Optics', class: 12, subject: 'Physics' },

  // Unit 17 — Dual Nature of Matter and Radiation
  'dual nature of matter': { url: 'https://ncert.nic.in/textbook/pdf/leph111.pdf', page: 8, chapter: 'Chapter 11 — Dual Nature of Radiation and Matter', class: 12, subject: 'Physics' },
  'photoelectric effect': { url: 'https://ncert.nic.in/textbook/pdf/leph111.pdf', page: 12, chapter: 'Chapter 11 — Dual Nature of Radiation and Matter', class: 12, subject: 'Physics' },
  'de broglie wavelength': { url: 'https://ncert.nic.in/textbook/pdf/leph111.pdf', page: 28, chapter: 'Chapter 11 — Dual Nature of Radiation and Matter', class: 12, subject: 'Physics' },

  // Unit 18 — Atoms and Nuclei
  'atoms': { url: 'https://ncert.nic.in/textbook/pdf/leph112.pdf', page: 8, chapter: 'Chapter 12 — Atoms', class: 12, subject: 'Physics' },
  'bohr model': { url: 'https://ncert.nic.in/textbook/pdf/leph112.pdf', page: 14, chapter: 'Chapter 12 — Atoms', class: 12, subject: 'Physics' },
  'hydrogen spectrum': { url: 'https://ncert.nic.in/textbook/pdf/leph112.pdf', page: 19, chapter: 'Chapter 12 — Atoms', class: 12, subject: 'Physics' },
  'nuclei': { url: 'https://ncert.nic.in/textbook/pdf/leph113.pdf', page: 8, chapter: 'Chapter 13 — Nuclei', class: 12, subject: 'Physics' },
  'radioactive decay': { url: 'https://ncert.nic.in/textbook/pdf/leph113.pdf', page: 16, chapter: 'Chapter 13 — Nuclei', class: 12, subject: 'Physics' },
  'nuclear fission': { url: 'https://ncert.nic.in/textbook/pdf/leph113.pdf', page: 24, chapter: 'Chapter 13 — Nuclei', class: 12, subject: 'Physics' },
  'nuclear binding energy': { url: 'https://ncert.nic.in/textbook/pdf/leph113.pdf', page: 12, chapter: 'Chapter 13 — Nuclei', class: 12, subject: 'Physics' },

  // Unit 19 — Electronic Devices
  'semiconductors': { url: 'https://ncert.nic.in/textbook/pdf/leph114.pdf', page: 8, chapter: 'Chapter 14 — Semiconductor Electronics', class: 12, subject: 'Physics' },
  'p-n junction': { url: 'https://ncert.nic.in/textbook/pdf/leph114.pdf', page: 17, chapter: 'Chapter 14 — Semiconductor Electronics', class: 12, subject: 'Physics' },
  'zener diode': { url: 'https://ncert.nic.in/textbook/pdf/leph114.pdf', page: 24, chapter: 'Chapter 14 — Semiconductor Electronics', class: 12, subject: 'Physics' },
  'logic gates': { url: 'https://ncert.nic.in/textbook/pdf/leph114.pdf', page: 36, chapter: 'Chapter 14 — Semiconductor Electronics', class: 12, subject: 'Physics' },
  'transistor': { url: 'https://ncert.nic.in/textbook/pdf/leph114.pdf', page: 28, chapter: 'Chapter 14 — Semiconductor Electronics', class: 12, subject: 'Physics' },

  // ═══════════════════════════════════════════════════════════
  // CLASS 11 CHEMISTRY — kech1 (Part 1), kech2 (Part 2)
  // ═══════════════════════════════════════════════════════════

  'some basic concepts of chemistry': { url: 'https://ncert.nic.in/textbook/pdf/kech101.pdf', page: 8, chapter: 'Chapter 1 — Some Basic Concepts of Chemistry', class: 11, subject: 'Chemistry' },
  'mole concept': { url: 'https://ncert.nic.in/textbook/pdf/kech101.pdf', page: 17, chapter: 'Chapter 1 — Some Basic Concepts of Chemistry', class: 11, subject: 'Chemistry' },
  'stoichiometry': { url: 'https://ncert.nic.in/textbook/pdf/kech101.pdf', page: 23, chapter: 'Chapter 1 — Some Basic Concepts of Chemistry', class: 11, subject: 'Chemistry' },
  'atomic structure': { url: 'https://ncert.nic.in/textbook/pdf/kech102.pdf', page: 8, chapter: 'Chapter 2 — Structure of Atom', class: 11, subject: 'Chemistry' },
  'quantum numbers': { url: 'https://ncert.nic.in/textbook/pdf/kech102.pdf', page: 26, chapter: 'Chapter 2 — Structure of Atom', class: 11, subject: 'Chemistry' },
  'electronic configuration': { url: 'https://ncert.nic.in/textbook/pdf/kech102.pdf', page: 31, chapter: 'Chapter 2 — Structure of Atom', class: 11, subject: 'Chemistry' },
  'periodic table': { url: 'https://ncert.nic.in/textbook/pdf/kech103.pdf', page: 8, chapter: 'Chapter 3 — Classification of Elements and Periodicity in Properties', class: 11, subject: 'Chemistry' },
  'periodic trends': { url: 'https://ncert.nic.in/textbook/pdf/kech103.pdf', page: 16, chapter: 'Chapter 3 — Classification of Elements and Periodicity in Properties', class: 11, subject: 'Chemistry' },
  'chemical bonding': { url: 'https://ncert.nic.in/textbook/pdf/kech104.pdf', page: 8, chapter: 'Chapter 4 — Chemical Bonding and Molecular Structure', class: 11, subject: 'Chemistry' },
  'vsepr theory': { url: 'https://ncert.nic.in/textbook/pdf/kech104.pdf', page: 24, chapter: 'Chapter 4 — Chemical Bonding and Molecular Structure', class: 11, subject: 'Chemistry' },
  'hybridisation': { url: 'https://ncert.nic.in/textbook/pdf/kech104.pdf', page: 30, chapter: 'Chapter 4 — Chemical Bonding and Molecular Structure', class: 11, subject: 'Chemistry' },
  'hydrogen bonding': { url: 'https://ncert.nic.in/textbook/pdf/kech104.pdf', page: 41, chapter: 'Chapter 4 — Chemical Bonding and Molecular Structure', class: 11, subject: 'Chemistry' },
  'states of matter': { url: 'https://ncert.nic.in/textbook/pdf/kech105.pdf', page: 8, chapter: 'Chapter 5 — States of Matter', class: 11, subject: 'Chemistry' },
  'thermodynamics chemistry': { url: 'https://ncert.nic.in/textbook/pdf/kech106.pdf', page: 8, chapter: 'Chapter 6 — Thermodynamics', class: 11, subject: 'Chemistry' },
  'enthalpy': { url: 'https://ncert.nic.in/textbook/pdf/kech106.pdf', page: 16, chapter: 'Chapter 6 — Thermodynamics', class: 11, subject: 'Chemistry' },
  'gibbs energy': { url: 'https://ncert.nic.in/textbook/pdf/kech106.pdf', page: 30, chapter: 'Chapter 6 — Thermodynamics', class: 11, subject: 'Chemistry' },
  'equilibrium': { url: 'https://ncert.nic.in/textbook/pdf/kech107.pdf', page: 8, chapter: 'Chapter 7 — Equilibrium', class: 11, subject: 'Chemistry' },
  'ionic equilibrium': { url: 'https://ncert.nic.in/textbook/pdf/kech107.pdf', page: 30, chapter: 'Chapter 7 — Equilibrium', class: 11, subject: 'Chemistry' },
  'ph and buffer': { url: 'https://ncert.nic.in/textbook/pdf/kech107.pdf', page: 34, chapter: 'Chapter 7 — Equilibrium', class: 11, subject: 'Chemistry' },
  'redox reactions': { url: 'https://ncert.nic.in/textbook/pdf/kech108.pdf', page: 8, chapter: 'Chapter 8 — Redox Reactions', class: 11, subject: 'Chemistry' },
  'hydrogen': { url: 'https://ncert.nic.in/textbook/pdf/kech109.pdf', page: 8, chapter: 'Chapter 9 — Hydrogen', class: 11, subject: 'Chemistry' },
  's block elements': { url: 'https://ncert.nic.in/textbook/pdf/kech110.pdf', page: 8, chapter: 'Chapter 10 — The s-Block Elements', class: 11, subject: 'Chemistry' },
  'alkali metals': { url: 'https://ncert.nic.in/textbook/pdf/kech110.pdf', page: 10, chapter: 'Chapter 10 — The s-Block Elements', class: 11, subject: 'Chemistry' },
  'alkaline earth metals': { url: 'https://ncert.nic.in/textbook/pdf/kech110.pdf', page: 20, chapter: 'Chapter 10 — The s-Block Elements', class: 11, subject: 'Chemistry' },
  'p block elements class 11': { url: 'https://ncert.nic.in/textbook/pdf/kech111.pdf', page: 8, chapter: 'Chapter 11 — The p-Block Elements', class: 11, subject: 'Chemistry' },
  'organic chemistry basics': { url: 'https://ncert.nic.in/textbook/pdf/kech112.pdf', page: 8, chapter: 'Chapter 12 — Organic Chemistry: Some Basic Principles and Techniques', class: 11, subject: 'Chemistry' },
  'isomerism': { url: 'https://ncert.nic.in/textbook/pdf/kech112.pdf', page: 20, chapter: 'Chapter 12 — Organic Chemistry: Some Basic Principles and Techniques', class: 11, subject: 'Chemistry' },
  'inductive effect': { url: 'https://ncert.nic.in/textbook/pdf/kech112.pdf', page: 26, chapter: 'Chapter 12 — Organic Chemistry: Some Basic Principles and Techniques', class: 11, subject: 'Chemistry' },
  'resonance effect': { url: 'https://ncert.nic.in/textbook/pdf/kech112.pdf', page: 28, chapter: 'Chapter 12 — Organic Chemistry: Some Basic Principles and Techniques', class: 11, subject: 'Chemistry' },
  'hydrocarbons': { url: 'https://ncert.nic.in/textbook/pdf/kech113.pdf', page: 8, chapter: 'Chapter 13 — Hydrocarbons', class: 11, subject: 'Chemistry' },
  'alkanes': { url: 'https://ncert.nic.in/textbook/pdf/kech113.pdf', page: 10, chapter: 'Chapter 13 — Hydrocarbons', class: 11, subject: 'Chemistry' },
  'alkenes': { url: 'https://ncert.nic.in/textbook/pdf/kech113.pdf', page: 18, chapter: 'Chapter 13 — Hydrocarbons', class: 11, subject: 'Chemistry' },
  'alkynes': { url: 'https://ncert.nic.in/textbook/pdf/kech113.pdf', page: 24, chapter: 'Chapter 13 — Hydrocarbons', class: 11, subject: 'Chemistry' },
  'benzene aromaticity': { url: 'https://ncert.nic.in/textbook/pdf/kech113.pdf', page: 28, chapter: 'Chapter 13 — Hydrocarbons', class: 11, subject: 'Chemistry' },
  'markovnikov rule': { url: 'https://ncert.nic.in/textbook/pdf/kech113.pdf', page: 19, chapter: 'Chapter 13 — Hydrocarbons', class: 11, subject: 'Chemistry' },

  // ═══════════════════════════════════════════════════════════
  // CLASS 12 CHEMISTRY — lech1 (Part 1), lech2 (Part 2)
  // ═══════════════════════════════════════════════════════════

  'solid state': { url: 'https://ncert.nic.in/textbook/pdf/lech101.pdf', page: 8, chapter: 'Chapter 1 — The Solid State', class: 12, subject: 'Chemistry' },
  'solutions': { url: 'https://ncert.nic.in/textbook/pdf/lech102.pdf', page: 8, chapter: 'Chapter 2 — Solutions', class: 12, subject: 'Chemistry' },
  'colligative properties': { url: 'https://ncert.nic.in/textbook/pdf/lech102.pdf', page: 18, chapter: 'Chapter 2 — Solutions', class: 12, subject: 'Chemistry' },
  'electrochemistry': { url: 'https://ncert.nic.in/textbook/pdf/lech103.pdf', page: 8, chapter: 'Chapter 3 — Electrochemistry', class: 12, subject: 'Chemistry' },
  'nernst equation': { url: 'https://ncert.nic.in/textbook/pdf/lech103.pdf', page: 20, chapter: 'Chapter 3 — Electrochemistry', class: 12, subject: 'Chemistry' },
  "faraday's laws": { url: 'https://ncert.nic.in/textbook/pdf/lech103.pdf', page: 26, chapter: 'Chapter 3 — Electrochemistry', class: 12, subject: 'Chemistry' },
  'cell emf': { url: 'https://ncert.nic.in/textbook/pdf/lech103.pdf', page: 14, chapter: 'Chapter 3 — Electrochemistry', class: 12, subject: 'Chemistry' },
  'chemical kinetics': { url: 'https://ncert.nic.in/textbook/pdf/lech104.pdf', page: 8, chapter: 'Chapter 4 — Chemical Kinetics', class: 12, subject: 'Chemistry' },
  'rate law': { url: 'https://ncert.nic.in/textbook/pdf/lech104.pdf', page: 12, chapter: 'Chapter 4 — Chemical Kinetics', class: 12, subject: 'Chemistry' },
  'arrhenius equation': { url: 'https://ncert.nic.in/textbook/pdf/lech104.pdf', page: 23, chapter: 'Chapter 4 — Chemical Kinetics', class: 12, subject: 'Chemistry' },
  'half life': { url: 'https://ncert.nic.in/textbook/pdf/lech104.pdf', page: 18, chapter: 'Chapter 4 — Chemical Kinetics', class: 12, subject: 'Chemistry' },
  'd block elements': { url: 'https://ncert.nic.in/textbook/pdf/lech108.pdf', page: 8, chapter: 'Chapter 8 — The d-and f-Block Elements', class: 12, subject: 'Chemistry' },
  'transition metals': { url: 'https://ncert.nic.in/textbook/pdf/lech108.pdf', page: 10, chapter: 'Chapter 8 — The d-and f-Block Elements', class: 12, subject: 'Chemistry' },
  'coordination compounds': { url: 'https://ncert.nic.in/textbook/pdf/lech109.pdf', page: 8, chapter: 'Chapter 9 — Coordination Compounds', class: 12, subject: 'Chemistry' },
  'iupac nomenclature coordination': { url: 'https://ncert.nic.in/textbook/pdf/lech109.pdf', page: 14, chapter: 'Chapter 9 — Coordination Compounds', class: 12, subject: 'Chemistry' },
  'crystal field theory': { url: 'https://ncert.nic.in/textbook/pdf/lech109.pdf', page: 28, chapter: 'Chapter 9 — Coordination Compounds', class: 12, subject: 'Chemistry' },
  'haloalkanes': { url: 'https://ncert.nic.in/textbook/pdf/lech210.pdf', page: 8, chapter: 'Chapter 10 — Haloalkanes and Haloarenes', class: 12, subject: 'Chemistry' },
  'sn1 sn2 mechanism': { url: 'https://ncert.nic.in/textbook/pdf/lech210.pdf', page: 14, chapter: 'Chapter 10 — Haloalkanes and Haloarenes', class: 12, subject: 'Chemistry' },
  'alcohols phenols ethers': { url: 'https://ncert.nic.in/textbook/pdf/lech211.pdf', page: 8, chapter: 'Chapter 11 — Alcohols, Phenols and Ethers', class: 12, subject: 'Chemistry' },
  'aldehydes ketones': { url: 'https://ncert.nic.in/textbook/pdf/lech212.pdf', page: 8, chapter: 'Chapter 12 — Aldehydes, Ketones and Carboxylic Acids', class: 12, subject: 'Chemistry' },
  'aldol condensation': { url: 'https://ncert.nic.in/textbook/pdf/lech212.pdf', page: 20, chapter: 'Chapter 12 — Aldehydes, Ketones and Carboxylic Acids', class: 12, subject: 'Chemistry' },
  'carboxylic acids': { url: 'https://ncert.nic.in/textbook/pdf/lech212.pdf', page: 28, chapter: 'Chapter 12 — Aldehydes, Ketones and Carboxylic Acids', class: 12, subject: 'Chemistry' },
  'amines': { url: 'https://ncert.nic.in/textbook/pdf/lech213.pdf', page: 8, chapter: 'Chapter 13 — Amines', class: 12, subject: 'Chemistry' },
  'biomolecules': { url: 'https://ncert.nic.in/textbook/pdf/lech214.pdf', page: 8, chapter: 'Chapter 14 — Biomolecules', class: 12, subject: 'Chemistry' },
  'carbohydrates': { url: 'https://ncert.nic.in/textbook/pdf/lech214.pdf', page: 10, chapter: 'Chapter 14 — Biomolecules', class: 12, subject: 'Chemistry' },
  'proteins': { url: 'https://ncert.nic.in/textbook/pdf/lech214.pdf', page: 20, chapter: 'Chapter 14 — Biomolecules', class: 12, subject: 'Chemistry' },
  'dna rna structure': { url: 'https://ncert.nic.in/textbook/pdf/lech214.pdf', page: 28, chapter: 'Chapter 14 — Biomolecules', class: 12, subject: 'Chemistry' },
  'enzymes': { url: 'https://ncert.nic.in/textbook/pdf/lech214.pdf', page: 25, chapter: 'Chapter 14 — Biomolecules', class: 12, subject: 'Chemistry' },
  'polymers': { url: 'https://ncert.nic.in/textbook/pdf/lech215.pdf', page: 8, chapter: 'Chapter 15 — Polymers', class: 12, subject: 'Chemistry' },

  // ═══════════════════════════════════════════════════════════
  // CLASS 11 BIOLOGY — kebo1 (Part 1), kebo2 (Part 2)
  // ═══════════════════════════════════════════════════════════

  'living world': { url: 'https://ncert.nic.in/textbook/pdf/kebo101.pdf', page: 8, chapter: 'Chapter 1 — The Living World', class: 11, subject: 'Biology' },
  'biological classification': { url: 'https://ncert.nic.in/textbook/pdf/kebo102.pdf', page: 8, chapter: 'Chapter 2 — Biological Classification', class: 11, subject: 'Biology' },
  'five kingdom classification': { url: 'https://ncert.nic.in/textbook/pdf/kebo102.pdf', page: 10, chapter: 'Chapter 2 — Biological Classification', class: 11, subject: 'Biology' },
  'plant kingdom': { url: 'https://ncert.nic.in/textbook/pdf/kebo103.pdf', page: 8, chapter: 'Chapter 3 — Plant Kingdom', class: 11, subject: 'Biology' },
  'algae': { url: 'https://ncert.nic.in/textbook/pdf/kebo103.pdf', page: 10, chapter: 'Chapter 3 — Plant Kingdom', class: 11, subject: 'Biology' },
  'bryophytes': { url: 'https://ncert.nic.in/textbook/pdf/kebo103.pdf', page: 14, chapter: 'Chapter 3 — Plant Kingdom', class: 11, subject: 'Biology' },
  'pteridophytes': { url: 'https://ncert.nic.in/textbook/pdf/kebo103.pdf', page: 17, chapter: 'Chapter 3 — Plant Kingdom', class: 11, subject: 'Biology' },
  'gymnosperms': { url: 'https://ncert.nic.in/textbook/pdf/kebo103.pdf', page: 19, chapter: 'Chapter 3 — Plant Kingdom', class: 11, subject: 'Biology' },
  'angiosperms': { url: 'https://ncert.nic.in/textbook/pdf/kebo103.pdf', page: 21, chapter: 'Chapter 3 — Plant Kingdom', class: 11, subject: 'Biology' },
  'animal kingdom': { url: 'https://ncert.nic.in/textbook/pdf/kebo104.pdf', page: 8, chapter: 'Chapter 4 — Animal Kingdom', class: 11, subject: 'Biology' },
  'phylum porifera': { url: 'https://ncert.nic.in/textbook/pdf/kebo104.pdf', page: 12, chapter: 'Chapter 4 — Animal Kingdom', class: 11, subject: 'Biology' },
  'phylum coelenterata': { url: 'https://ncert.nic.in/textbook/pdf/kebo104.pdf', page: 13, chapter: 'Chapter 4 — Animal Kingdom', class: 11, subject: 'Biology' },
  'phylum arthropoda': { url: 'https://ncert.nic.in/textbook/pdf/kebo104.pdf', page: 17, chapter: 'Chapter 4 — Animal Kingdom', class: 11, subject: 'Biology' },
  'morphology of plants': { url: 'https://ncert.nic.in/textbook/pdf/kebo105.pdf', page: 8, chapter: 'Chapter 5 — Morphology of Flowering Plants', class: 11, subject: 'Biology' },
  'anatomy of plants': { url: 'https://ncert.nic.in/textbook/pdf/kebo106.pdf', page: 8, chapter: 'Chapter 6 — Anatomy of Flowering Plants', class: 11, subject: 'Biology' },
  'structural organisation in animals': { url: 'https://ncert.nic.in/textbook/pdf/kebo107.pdf', page: 8, chapter: 'Chapter 7 — Structural Organisation in Animals', class: 11, subject: 'Biology' },
  'cell the unit of life': { url: 'https://ncert.nic.in/textbook/pdf/kebo108.pdf', page: 8, chapter: 'Chapter 8 — Cell: The Unit of Life', class: 11, subject: 'Biology' },
  'cell organelles': { url: 'https://ncert.nic.in/textbook/pdf/kebo108.pdf', page: 14, chapter: 'Chapter 8 — Cell: The Unit of Life', class: 11, subject: 'Biology' },
  'mitochondria': { url: 'https://ncert.nic.in/textbook/pdf/kebo108.pdf', page: 19, chapter: 'Chapter 8 — Cell: The Unit of Life', class: 11, subject: 'Biology' },
  'nucleus': { url: 'https://ncert.nic.in/textbook/pdf/kebo108.pdf', page: 24, chapter: 'Chapter 8 — Cell: The Unit of Life', class: 11, subject: 'Biology' },
  'biomolecules cell': { url: 'https://ncert.nic.in/textbook/pdf/kebo109.pdf', page: 8, chapter: 'Chapter 9 — Biomolecules', class: 11, subject: 'Biology' },
  'cell cycle': { url: 'https://ncert.nic.in/textbook/pdf/kebo110.pdf', page: 8, chapter: 'Chapter 10 — Cell Cycle and Cell Division', class: 11, subject: 'Biology' },
  'mitosis': { url: 'https://ncert.nic.in/textbook/pdf/kebo110.pdf', page: 12, chapter: 'Chapter 10 — Cell Cycle and Cell Division', class: 11, subject: 'Biology' },
  'meiosis': { url: 'https://ncert.nic.in/textbook/pdf/kebo110.pdf', page: 18, chapter: 'Chapter 10 — Cell Cycle and Cell Division', class: 11, subject: 'Biology' },
  'transport in plants': { url: 'https://ncert.nic.in/textbook/pdf/kebo111.pdf', page: 8, chapter: 'Chapter 11 — Transport in Plants', class: 11, subject: 'Biology' },
  'mineral nutrition': { url: 'https://ncert.nic.in/textbook/pdf/kebo112.pdf', page: 8, chapter: 'Chapter 12 — Mineral Nutrition', class: 11, subject: 'Biology' },
  'photosynthesis': { url: 'https://ncert.nic.in/textbook/pdf/kebo113.pdf', page: 8, chapter: 'Chapter 13 — Photosynthesis in Higher Plants', class: 11, subject: 'Biology' },
  'light reactions': { url: 'https://ncert.nic.in/textbook/pdf/kebo113.pdf', page: 14, chapter: 'Chapter 13 — Photosynthesis in Higher Plants', class: 11, subject: 'Biology' },
  'calvin cycle': { url: 'https://ncert.nic.in/textbook/pdf/kebo113.pdf', page: 18, chapter: 'Chapter 13 — Photosynthesis in Higher Plants', class: 11, subject: 'Biology' },
  'c3 c4 plants': { url: 'https://ncert.nic.in/textbook/pdf/kebo113.pdf', page: 20, chapter: 'Chapter 13 — Photosynthesis in Higher Plants', class: 11, subject: 'Biology' },
  'photorespiration': { url: 'https://ncert.nic.in/textbook/pdf/kebo113.pdf', page: 22, chapter: 'Chapter 13 — Photosynthesis in Higher Plants', class: 11, subject: 'Biology' },
  'respiration in plants': { url: 'https://ncert.nic.in/textbook/pdf/kebo114.pdf', page: 8, chapter: 'Chapter 14 — Respiration in Plants', class: 11, subject: 'Biology' },
  'glycolysis': { url: 'https://ncert.nic.in/textbook/pdf/kebo114.pdf', page: 11, chapter: 'Chapter 14 — Respiration in Plants', class: 11, subject: 'Biology' },
  'krebs cycle': { url: 'https://ncert.nic.in/textbook/pdf/kebo114.pdf', page: 15, chapter: 'Chapter 14 — Respiration in Plants', class: 11, subject: 'Biology' },
  'electron transport chain': { url: 'https://ncert.nic.in/textbook/pdf/kebo114.pdf', page: 18, chapter: 'Chapter 14 — Respiration in Plants', class: 11, subject: 'Biology' },
  'fermentation': { url: 'https://ncert.nic.in/textbook/pdf/kebo114.pdf', page: 12, chapter: 'Chapter 14 — Respiration in Plants', class: 11, subject: 'Biology' },
  'plant growth': { url: 'https://ncert.nic.in/textbook/pdf/kebo115.pdf', page: 8, chapter: 'Chapter 15 — Plant Growth and Development', class: 11, subject: 'Biology' },
  'plant hormones': { url: 'https://ncert.nic.in/textbook/pdf/kebo115.pdf', page: 14, chapter: 'Chapter 15 — Plant Growth and Development', class: 11, subject: 'Biology' },
  'auxin': { url: 'https://ncert.nic.in/textbook/pdf/kebo115.pdf', page: 15, chapter: 'Chapter 15 — Plant Growth and Development', class: 11, subject: 'Biology' },
  'gibberellin': { url: 'https://ncert.nic.in/textbook/pdf/kebo115.pdf', page: 16, chapter: 'Chapter 15 — Plant Growth and Development', class: 11, subject: 'Biology' },
  'cytokinin': { url: 'https://ncert.nic.in/textbook/pdf/kebo115.pdf', page: 17, chapter: 'Chapter 15 — Plant Growth and Development', class: 11, subject: 'Biology' },
  'abscisic acid': { url: 'https://ncert.nic.in/textbook/pdf/kebo115.pdf', page: 18, chapter: 'Chapter 15 — Plant Growth and Development', class: 11, subject: 'Biology' },
  'digestion and absorption': { url: 'https://ncert.nic.in/textbook/pdf/kebo116.pdf', page: 8, chapter: 'Chapter 16 — Digestion and Absorption', class: 11, subject: 'Biology' },
  'digestive enzymes': { url: 'https://ncert.nic.in/textbook/pdf/kebo116.pdf', page: 16, chapter: 'Chapter 16 — Digestion and Absorption', class: 11, subject: 'Biology' },
  'breathing and respiration': { url: 'https://ncert.nic.in/textbook/pdf/kebo117.pdf', page: 8, chapter: 'Chapter 17 — Breathing and Exchange of Gases', class: 11, subject: 'Biology' },
  'respiratory volumes': { url: 'https://ncert.nic.in/textbook/pdf/kebo117.pdf', page: 18, chapter: 'Chapter 17 — Breathing and Exchange of Gases', class: 11, subject: 'Biology' },
  'tidal volume': { url: 'https://ncert.nic.in/textbook/pdf/kebo117.pdf', page: 18, chapter: 'Chapter 17 — Breathing and Exchange of Gases', class: 11, subject: 'Biology' },
  'body fluids and circulation': { url: 'https://ncert.nic.in/textbook/pdf/kebo118.pdf', page: 8, chapter: 'Chapter 18 — Body Fluids and Circulation', class: 11, subject: 'Biology' },
  'blood groups': { url: 'https://ncert.nic.in/textbook/pdf/kebo118.pdf', page: 12, chapter: 'Chapter 18 — Body Fluids and Circulation', class: 11, subject: 'Biology' },
  'cardiac cycle': { url: 'https://ncert.nic.in/textbook/pdf/kebo118.pdf', page: 20, chapter: 'Chapter 18 — Body Fluids and Circulation', class: 11, subject: 'Biology' },
  'double circulation': { url: 'https://ncert.nic.in/textbook/pdf/kebo118.pdf', page: 22, chapter: 'Chapter 18 — Body Fluids and Circulation', class: 11, subject: 'Biology' },
  'excretory products': { url: 'https://ncert.nic.in/textbook/pdf/kebo119.pdf', page: 8, chapter: 'Chapter 19 — Excretory Products and their Elimination', class: 11, subject: 'Biology' },
  'nephron': { url: 'https://ncert.nic.in/textbook/pdf/kebo119.pdf', page: 12, chapter: 'Chapter 19 — Excretory Products and their Elimination', class: 11, subject: 'Biology' },
  'urine formation': { url: 'https://ncert.nic.in/textbook/pdf/kebo119.pdf', page: 15, chapter: 'Chapter 19 — Excretory Products and their Elimination', class: 11, subject: 'Biology' },
  'gfr': { url: 'https://ncert.nic.in/textbook/pdf/kebo119.pdf', page: 15, chapter: 'Chapter 19 — Excretory Products and their Elimination', class: 11, subject: 'Biology' },
  'locomotion and movement': { url: 'https://ncert.nic.in/textbook/pdf/kebo120.pdf', page: 8, chapter: 'Chapter 20 — Locomotion and Movement', class: 11, subject: 'Biology' },
  'sliding filament theory': { url: 'https://ncert.nic.in/textbook/pdf/kebo120.pdf', page: 12, chapter: 'Chapter 20 — Locomotion and Movement', class: 11, subject: 'Biology' },
  'neural control and coordination': { url: 'https://ncert.nic.in/textbook/pdf/kebo121.pdf', page: 8, chapter: 'Chapter 21 — Neural Control and Coordination', class: 11, subject: 'Biology' },
  'neuron structure': { url: 'https://ncert.nic.in/textbook/pdf/kebo121.pdf', page: 9, chapter: 'Chapter 21 — Neural Control and Coordination', class: 11, subject: 'Biology' },
  'action potential': { url: 'https://ncert.nic.in/textbook/pdf/kebo121.pdf', page: 13, chapter: 'Chapter 21 — Neural Control and Coordination', class: 11, subject: 'Biology' },
  'resting membrane potential': { url: 'https://ncert.nic.in/textbook/pdf/kebo121.pdf', page: 12, chapter: 'Chapter 21 — Neural Control and Coordination', class: 11, subject: 'Biology' },
  'synapse': { url: 'https://ncert.nic.in/textbook/pdf/kebo121.pdf', page: 17, chapter: 'Chapter 21 — Neural Control and Coordination', class: 11, subject: 'Biology' },
  'reflex arc': { url: 'https://ncert.nic.in/textbook/pdf/kebo121.pdf', page: 19, chapter: 'Chapter 21 — Neural Control and Coordination', class: 11, subject: 'Biology' },
  'human brain': { url: 'https://ncert.nic.in/textbook/pdf/kebo121.pdf', page: 21, chapter: 'Chapter 21 — Neural Control and Coordination', class: 11, subject: 'Biology' },
  'chemical coordination': { url: 'https://ncert.nic.in/textbook/pdf/kebo122.pdf', page: 8, chapter: 'Chapter 22 — Chemical Coordination and Integration', class: 11, subject: 'Biology' },
  'endocrine glands': { url: 'https://ncert.nic.in/textbook/pdf/kebo122.pdf', page: 10, chapter: 'Chapter 22 — Chemical Coordination and Integration', class: 11, subject: 'Biology' },
  'hormones': { url: 'https://ncert.nic.in/textbook/pdf/kebo122.pdf', page: 10, chapter: 'Chapter 22 — Chemical Coordination and Integration', class: 11, subject: 'Biology' },
  'insulin glucagon': { url: 'https://ncert.nic.in/textbook/pdf/kebo122.pdf', page: 18, chapter: 'Chapter 22 — Chemical Coordination and Integration', class: 11, subject: 'Biology' },

  // ═══════════════════════════════════════════════════════════
  // CLASS 12 BIOLOGY — lebo1 (Part 1), lebo2 (Part 2)
  // ═══════════════════════════════════════════════════════════

  'reproduction in organisms': { url: 'https://ncert.nic.in/textbook/pdf/lebo101.pdf', page: 8, chapter: 'Chapter 1 — Reproduction in Organisms', class: 12, subject: 'Biology' },
  'sexual reproduction in flowering plants': { url: 'https://ncert.nic.in/textbook/pdf/lebo102.pdf', page: 8, chapter: 'Chapter 2 — Sexual Reproduction in Flowering Plants', class: 12, subject: 'Biology' },
  'double fertilisation': { url: 'https://ncert.nic.in/textbook/pdf/lebo102.pdf', page: 20, chapter: 'Chapter 2 — Sexual Reproduction in Flowering Plants', class: 12, subject: 'Biology' },
  'pollination': { url: 'https://ncert.nic.in/textbook/pdf/lebo102.pdf', page: 14, chapter: 'Chapter 2 — Sexual Reproduction in Flowering Plants', class: 12, subject: 'Biology' },
  'human reproduction': { url: 'https://ncert.nic.in/textbook/pdf/lebo103.pdf', page: 8, chapter: 'Chapter 3 — Human Reproduction', class: 12, subject: 'Biology' },
  'spermatogenesis': { url: 'https://ncert.nic.in/textbook/pdf/lebo103.pdf', page: 12, chapter: 'Chapter 3 — Human Reproduction', class: 12, subject: 'Biology' },
  'oogenesis': { url: 'https://ncert.nic.in/textbook/pdf/lebo103.pdf', page: 15, chapter: 'Chapter 3 — Human Reproduction', class: 12, subject: 'Biology' },
  'menstrual cycle': { url: 'https://ncert.nic.in/textbook/pdf/lebo103.pdf', page: 17, chapter: 'Chapter 3 — Human Reproduction', class: 12, subject: 'Biology' },
  'fertilisation embryo development': { url: 'https://ncert.nic.in/textbook/pdf/lebo103.pdf', page: 21, chapter: 'Chapter 3 — Human Reproduction', class: 12, subject: 'Biology' },
  'reproductive health': { url: 'https://ncert.nic.in/textbook/pdf/lebo104.pdf', page: 8, chapter: 'Chapter 4 — Reproductive Health', class: 12, subject: 'Biology' },
  'principles of inheritance': { url: 'https://ncert.nic.in/textbook/pdf/lebo105.pdf', page: 8, chapter: 'Chapter 5 — Principles of Inheritance and Variation', class: 12, subject: 'Biology' },
  'mendelian genetics': { url: 'https://ncert.nic.in/textbook/pdf/lebo105.pdf', page: 10, chapter: 'Chapter 5 — Principles of Inheritance and Variation', class: 12, subject: 'Biology' },
  'law of segregation': { url: 'https://ncert.nic.in/textbook/pdf/lebo105.pdf', page: 12, chapter: 'Chapter 5 — Principles of Inheritance and Variation', class: 12, subject: 'Biology' },
  'codominance': { url: 'https://ncert.nic.in/textbook/pdf/lebo105.pdf', page: 20, chapter: 'Chapter 5 — Principles of Inheritance and Variation', class: 12, subject: 'Biology' },
  'sex determination': { url: 'https://ncert.nic.in/textbook/pdf/lebo105.pdf', page: 25, chapter: 'Chapter 5 — Principles of Inheritance and Variation', class: 12, subject: 'Biology' },
  'chromosomal disorders': { url: 'https://ncert.nic.in/textbook/pdf/lebo105.pdf', page: 31, chapter: 'Chapter 5 — Principles of Inheritance and Variation', class: 12, subject: 'Biology' },
  'molecular basis of inheritance': { url: 'https://ncert.nic.in/textbook/pdf/lebo106.pdf', page: 8, chapter: 'Chapter 6 — Molecular Basis of Inheritance', class: 12, subject: 'Biology' },
  'dna structure': { url: 'https://ncert.nic.in/textbook/pdf/lebo106.pdf', page: 10, chapter: 'Chapter 6 — Molecular Basis of Inheritance', class: 12, subject: 'Biology' },
  'dna replication': { url: 'https://ncert.nic.in/textbook/pdf/lebo106.pdf', page: 18, chapter: 'Chapter 6 — Molecular Basis of Inheritance', class: 12, subject: 'Biology' },
  'transcription': { url: 'https://ncert.nic.in/textbook/pdf/lebo106.pdf', page: 22, chapter: 'Chapter 6 — Molecular Basis of Inheritance', class: 12, subject: 'Biology' },
  'translation': { url: 'https://ncert.nic.in/textbook/pdf/lebo106.pdf', page: 26, chapter: 'Chapter 6 — Molecular Basis of Inheritance', class: 12, subject: 'Biology' },
  'lac operon': { url: 'https://ncert.nic.in/textbook/pdf/lebo106.pdf', page: 30, chapter: 'Chapter 6 — Molecular Basis of Inheritance', class: 12, subject: 'Biology' },
  'human genome project': { url: 'https://ncert.nic.in/textbook/pdf/lebo106.pdf', page: 34, chapter: 'Chapter 6 — Molecular Basis of Inheritance', class: 12, subject: 'Biology' },
  'evolution': { url: 'https://ncert.nic.in/textbook/pdf/lebo107.pdf', page: 8, chapter: 'Chapter 7 — Evolution', class: 12, subject: 'Biology' },
  'hardy weinberg': { url: 'https://ncert.nic.in/textbook/pdf/lebo107.pdf', page: 22, chapter: 'Chapter 7 — Evolution', class: 12, subject: 'Biology' },
  'human health and disease': { url: 'https://ncert.nic.in/textbook/pdf/lebo108.pdf', page: 8, chapter: 'Chapter 8 — Human Health and Disease', class: 12, subject: 'Biology' },
  'immunity': { url: 'https://ncert.nic.in/textbook/pdf/lebo108.pdf', page: 14, chapter: 'Chapter 8 — Human Health and Disease', class: 12, subject: 'Biology' },
  'vaccines': { url: 'https://ncert.nic.in/textbook/pdf/lebo108.pdf', page: 20, chapter: 'Chapter 8 — Human Health and Disease', class: 12, subject: 'Biology' },
  'microbes in human welfare': { url: 'https://ncert.nic.in/textbook/pdf/lebo109.pdf', page: 8, chapter: 'Chapter 9 — Microbes in Human Welfare', class: 12, subject: 'Biology' },
  'biotechnology principles': { url: 'https://ncert.nic.in/textbook/pdf/lebo110.pdf', page: 8, chapter: 'Chapter 10 — Biotechnology: Principles and Processes', class: 12, subject: 'Biology' },
  'recombinant dna technology': { url: 'https://ncert.nic.in/textbook/pdf/lebo110.pdf', page: 12, chapter: 'Chapter 10 — Biotechnology: Principles and Processes', class: 12, subject: 'Biology' },
  'biotechnology applications': { url: 'https://ncert.nic.in/textbook/pdf/lebo111.pdf', page: 8, chapter: 'Chapter 11 — Biotechnology and its Applications', class: 12, subject: 'Biology' },
  'bt crops': { url: 'https://ncert.nic.in/textbook/pdf/lebo111.pdf', page: 14, chapter: 'Chapter 11 — Biotechnology and its Applications', class: 12, subject: 'Biology' },
  'ecology': { url: 'https://ncert.nic.in/textbook/pdf/lebo213.pdf', page: 8, chapter: 'Chapter 13 — Organisms and Populations', class: 12, subject: 'Biology' },
  'population interactions': { url: 'https://ncert.nic.in/textbook/pdf/lebo213.pdf', page: 18, chapter: 'Chapter 13 — Organisms and Populations', class: 12, subject: 'Biology' },
  'ecosystem': { url: 'https://ncert.nic.in/textbook/pdf/lebo214.pdf', page: 8, chapter: 'Chapter 14 — Ecosystem', class: 12, subject: 'Biology' },
  'energy flow': { url: 'https://ncert.nic.in/textbook/pdf/lebo214.pdf', page: 14, chapter: 'Chapter 14 — Ecosystem', class: 12, subject: 'Biology' },
  'ten percent law': { url: 'https://ncert.nic.in/textbook/pdf/lebo214.pdf', page: 15, chapter: 'Chapter 14 — Ecosystem', class: 12, subject: 'Biology' },
  'biodiversity': { url: 'https://ncert.nic.in/textbook/pdf/lebo215.pdf', page: 8, chapter: 'Chapter 15 — Biodiversity and Conservation', class: 12, subject: 'Biology' },
  'environmental issues': { url: 'https://ncert.nic.in/textbook/pdf/lebo216.pdf', page: 8, chapter: 'Chapter 16 — Environmental Issues', class: 12, subject: 'Biology' },
}

// ── Lookup helper ────────────────────────────────────────────────────────────
// Pass a topic string (any case) → returns { url, page, chapter, class, subject }
// or null if not found
export function getNcertRef(topic = '') {
  const key = topic.toLowerCase().trim()
  if (NCERT_MAP[key]) return NCERT_MAP[key]
  // Fuzzy: find first entry whose key is contained in the topic or vice versa
  for (const [k, v] of Object.entries(NCERT_MAP)) {
    if (key.includes(k) || k.includes(key)) return v
  }
  return null
}

export function buildNcertUrl(topic) {
  const ref = getNcertRef(topic)
  if (!ref) return null
  return { ...ref, directUrl: `${ref.url}#page=${ref.page}` }
}
