// lib/phetMap.js
// Maps every NEET Physics topic → PhET simulation embed URL
// All simulations are HTML5 — no download needed, direct iframe embed
// Base: https://phet.colorado.edu/sims/html/[sim-name]/latest/[sim-name]_en.html

const PHET_BASE = 'https://phet.colorado.edu/sims/html'

function phet(sim, title, description, topic) {
  return {
    embedUrl: `${PHET_BASE}/${sim}/latest/${sim}_en.html`,
    directUrl: `https://phet.colorado.edu/en/simulations/${sim}`,
    title,
    description,
    topic,
    subject: 'Physics',
  }
}

export const PHET_MAP = {

  // ═══════════════════════════════════════════════════
  // UNIT 1 — MEASUREMENT
  // ═══════════════════════════════════════════════════
  'significant figures': phet(
    'estimation',
    'Estimation — Measurement Practice',
    'Practise estimation and measurement accuracy — core skill for significant figures questions',
    'Measurement'
  ),
  'units and measurement': phet(
    'pendulum-lab',
    'Pendulum Lab',
    'Measure time period accurately — reinforces measurement, significant figures, and error concepts',
    'Measurement'
  ),
  'errors in measurement': phet(
    'pendulum-lab',
    'Pendulum Lab — Error Analysis',
    'Repeat measurements and observe experimental error — directly maps to NEET error calculation questions',
    'Measurement'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 2 — KINEMATICS
  // ═══════════════════════════════════════════════════
  'motion in a straight line': phet(
    'moving-man',
    'The Moving Man',
    'Watch position, velocity, and acceleration graphs update in real time as the man walks',
    'Kinematics'
  ),
  'kinematics': phet(
    'moving-man',
    'The Moving Man — Kinematics',
    'Connect displacement-time and velocity-time graphs visually — critical for NEET kinematics questions',
    'Kinematics'
  ),
  'velocity and acceleration': phet(
    'moving-man',
    'Velocity and Acceleration Graphs',
    'See how velocity and acceleration relate to motion in real time',
    'Kinematics'
  ),
  'projectile motion': phet(
    'projectile-motion',
    'Projectile Motion',
    'Launch projectiles and vary angle, speed, mass — see range, height, time of flight change instantly',
    'Projectile Motion'
  ),
  'uniform circular motion': phet(
    'ladybug-revolution',
    'Ladybug Revolution',
    'Visualise centripetal acceleration and angular velocity in circular motion',
    'Circular Motion'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 3 — LAWS OF MOTION
  // ═══════════════════════════════════════════════════
  'laws of motion': phet(
    'forces-and-motion-basics',
    'Forces and Motion: Basics',
    'Apply forces to objects and see Newton\'s laws in action — friction, normal force, net force all shown',
    'Laws of Motion'
  ),
  "newton's laws": phet(
    'forces-and-motion-basics',
    'Forces and Motion: Basics',
    'See F=ma in action with adjustable force, mass, and friction',
    'Laws of Motion'
  ),
  'friction': phet(
    'friction',
    'Friction',
    'Rub surfaces and see temperature rise — understand static and kinetic friction with real force values',
    'Friction'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 4 — WORK, ENERGY, POWER
  // ═══════════════════════════════════════════════════
  'work energy power': phet(
    'energy-skate-park-basics',
    'Energy Skate Park: Basics',
    'Watch KE and PE interchange as skater moves — conservation of energy made visual',
    'Work Energy Power'
  ),
  'conservation of energy': phet(
    'energy-skate-park',
    'Energy Skate Park',
    'Full simulation of energy conservation with thermal losses — exactly what NEET energy questions test',
    'Conservation of Energy'
  ),
  'kinetic energy': phet(
    'energy-skate-park-basics',
    'Energy Skate Park — KE and PE',
    'See kinetic energy and potential energy trade off in real time',
    'Kinetic Energy'
  ),
  'elastic collision': phet(
    'collision-lab',
    'Collision Lab',
    'Set up elastic and inelastic collisions — measure momentum and kinetic energy before and after',
    'Collisions'
  ),
  'inelastic collision': phet(
    'collision-lab',
    'Collision Lab — Inelastic',
    'See how kinetic energy is lost in inelastic collisions while momentum is conserved',
    'Collisions'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 5 — ROTATIONAL MOTION
  // ═══════════════════════════════════════════════════
  'rotational motion': phet(
    'torque',
    'Torque',
    'Apply torques to a wheel and see angular acceleration — moment of inertia and torque relationship',
    'Rotational Motion'
  ),
  'torque': phet(
    'torque',
    'Torque Simulation',
    'Vary force, arm length, and angle to see torque = rF sinθ in real time',
    'Torque'
  ),
  'angular momentum': phet(
    'ladybug-revolution',
    'Ladybug Revolution — Angular Momentum',
    'See how angular momentum is conserved when radius changes in circular motion',
    'Angular Momentum'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 6 — GRAVITATION
  // ═══════════════════════════════════════════════════
  'gravitation': phet(
    'gravity-and-orbits',
    'Gravity and Orbits',
    'Control the sun, earth, moon masses and distances — see orbital velocity and Kepler\'s laws live',
    'Gravitation'
  ),
  "kepler's laws": phet(
    'gravity-and-orbits',
    'Gravity and Orbits — Kepler\'s Laws',
    'Visualise all three Kepler laws with real planets — period, orbit shape, and speed changes',
    'Kepler\'s Laws'
  ),
  'satellites': phet(
    'gravity-and-orbits',
    'Satellite Orbits',
    'Launch a satellite and find the correct orbital velocity — escape velocity comparison included',
    'Satellites'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 7 — PROPERTIES OF MATTER
  // ═══════════════════════════════════════════════════
  'viscosity': phet(
    'fluid-pressure-and-flow',
    'Fluid Pressure and Flow',
    'See how fluid velocity changes with pipe width — Bernoulli\'s principle and viscosity visualised',
    'Viscosity'
  ),
  "bernoulli's theorem": phet(
    'fluid-pressure-and-flow',
    'Fluid Pressure and Flow — Bernoulli',
    'Adjust flow rate and pipe diameter — watch pressure drop where velocity increases',
    'Bernoulli\'s Theorem'
  ),
  'thermal properties of matter': phet(
    'states-of-matter',
    'States of Matter',
    'Heat and cool a substance — see phase transitions, latent heat, and specific heat capacity',
    'Thermal Properties'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 8 — THERMODYNAMICS
  // ═══════════════════════════════════════════════════
  'thermodynamics': phet(
    'gas-properties',
    'Gas Properties',
    'Control temperature, pressure, volume of gas — ideal gas law and thermodynamic processes visualised',
    'Thermodynamics'
  ),
  'carnot engine': phet(
    'gas-properties',
    'Gas Properties — Carnot Cycle',
    'See isothermal and adiabatic processes that form the Carnot cycle — efficiency formula becomes intuitive',
    'Carnot Engine'
  ),
  'first law of thermodynamics': phet(
    'gas-properties',
    'Gas Properties — First Law',
    'Add heat (Q), do work (W), watch internal energy (ΔU) change — Q = ΔU + W in real time',
    'First Law of Thermodynamics'
  ),
  'adiabatic process': phet(
    'gas-properties',
    'Gas Properties — Adiabatic',
    'Compress gas adiabatically and watch temperature rise with no heat exchange',
    'Adiabatic Process'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 9 — KINETIC THEORY
  // ═══════════════════════════════════════════════════
  'kinetic theory of gases': phet(
    'gas-properties',
    'Gas Properties — Kinetic Theory',
    'Watch molecules move at speeds given by Maxwell distribution — RMS speed becomes visual',
    'Kinetic Theory'
  ),
  'rms speed': phet(
    'gas-properties',
    'Gas Properties — RMS Speed',
    'Change temperature and watch average molecular speed change — RMS formula confirmed',
    'RMS Speed'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 10 — OSCILLATIONS AND WAVES
  // ═══════════════════════════════════════════════════
  'simple harmonic motion': phet(
    'masses-and-springs',
    'Masses and Springs',
    'Change mass and spring constant — see how period T = 2π√(m/k) changes in real time',
    'SHM'
  ),
  'shm': phet(
    'masses-and-springs',
    'Masses and Springs — SHM',
    'Interactive spring-mass system — displacement, velocity, acceleration all shown on graph',
    'SHM'
  ),
  'oscillations': phet(
    'pendulum-lab',
    'Pendulum Lab — SHM',
    'See how pendulum period depends on length not mass — exactly what NEET tests',
    'Oscillations'
  ),
  'waves': phet(
    'wave-on-a-string',
    'Wave on a String',
    'See transverse waves — wavelength, frequency, amplitude, wave speed all adjustable',
    'Waves'
  ),
  'standing waves': phet(
    'wave-on-a-string',
    'Wave on a String — Standing Waves',
    'Fix one end and create standing waves — see nodes and antinodes form in real time',
    'Standing Waves'
  ),
  'beats': phet(
    'wave-interference',
    'Wave Interference — Beats',
    'Superimpose two waves of slightly different frequency — see beats form visually',
    'Beats'
  ),
  'doppler effect': phet(
    'wave-interference',
    'Wave Interference',
    'Move source and observer — visualise Doppler effect with sound waves',
    'Doppler Effect'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 11 — ELECTROSTATICS
  // ═══════════════════════════════════════════════════
  'electrostatics': phet(
    'charges-and-fields',
    'Charges and Fields',
    'Place positive and negative charges — see electric field lines and equipotential surfaces in real time',
    'Electrostatics'
  ),
  'electric field': phet(
    'charges-and-fields',
    'Charges and Fields',
    'See how E-field lines form around single charges and charge distributions',
    'Electric Field'
  ),
  "coulomb's law": phet(
    'coulombs-law',
    'Coulomb\'s Law',
    'Vary charge magnitude and separation distance — see force change as 1/r² — Coulomb\'s law confirmed',
    'Coulomb\'s Law'
  ),
  "gauss's law": phet(
    'charges-and-fields',
    'Charges and Fields — Gauss\'s Law',
    'Use the sensor to measure field at different surfaces — understand flux concept visually',
    'Gauss\'s Law'
  ),
  'capacitors': phet(
    'capacitor-lab-basics',
    'Capacitor Lab: Basics',
    'Change plate area, separation, dielectric — see capacitance and charge storage change',
    'Capacitors'
  ),
  'capacitance': phet(
    'capacitor-lab-basics',
    'Capacitor Lab: Basics',
    'C = ε₀A/d — change each variable and confirm the formula interactively',
    'Capacitance'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 12 — CURRENT ELECTRICITY
  // ═══════════════════════════════════════════════════
  'current electricity': phet(
    'circuit-construction-kit-dc',
    'Circuit Construction Kit: DC',
    'Build any circuit with resistors, bulbs, switches — measure V and I with virtual meters',
    'Current Electricity'
  ),
  "ohm's law": phet(
    'ohms-law',
    'Ohm\'s Law',
    'See V = IR live — change voltage and resistance and watch current change',
    'Ohm\'s Law'
  ),
  "kirchhoff's laws": phet(
    'circuit-construction-kit-dc',
    'Circuit Construction Kit — Kirchhoff\'s Laws',
    'Build series and parallel circuits — verify KVL and KCL with virtual ammeter and voltmeter',
    'Kirchhoff\'s Laws'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 13 — MAGNETIC EFFECTS
  // ═══════════════════════════════════════════════════
  'magnetic effects of current': phet(
    'magnets-and-electromagnets',
    'Magnets and Electromagnets',
    'See magnetic field of a bar magnet and an electromagnet — compare field strengths',
    'Magnetic Effects'
  ),
  'biot savart law': phet(
    'magnets-and-electromagnets',
    'Magnets and Electromagnets',
    'Observe field pattern around current-carrying wire — builds intuition for Biot-Savart law',
    'Biot-Savart Law'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 14 — ELECTROMAGNETIC INDUCTION
  // ═══════════════════════════════════════════════════
  'electromagnetic induction': phet(
    'faradays-law',
    'Faraday\'s Law',
    'Move a magnet through a coil — watch induced EMF and current change with Lenz\'s law in action',
    'Electromagnetic Induction'
  ),
  "faraday's law": phet(
    'faradays-law',
    'Faraday\'s Law',
    'See induced EMF = -dΦ/dt — change magnet speed and coil turns — Faraday\'s law confirmed',
    'Faraday\'s Law'
  ),
  "lenz's law": phet(
    'faradays-law',
    'Faraday\'s Law — Lenz\'s Law',
    'Observe current direction opposes change in flux — Lenz\'s law shown visually',
    'Lenz\'s Law'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 16 — OPTICS
  // ═══════════════════════════════════════════════════
  'ray optics': phet(
    'geometric-optics',
    'Geometric Optics',
    'Place objects at different distances from convex/concave lenses — see image form using mirror formula',
    'Ray Optics'
  ),
  'refraction': phet(
    'bending-light',
    'Bending Light',
    'Shine light from air into different media — see refraction, Snell\'s law, and critical angle',
    'Refraction'
  ),
  'total internal reflection': phet(
    'bending-light',
    'Bending Light — TIR',
    'Increase angle of incidence past critical angle — watch total internal reflection occur',
    'Total Internal Reflection'
  ),
  'wave optics': phet(
    'wave-interference',
    'Wave Interference',
    'See double slit interference pattern — fringe width changes with wavelength and slit separation',
    'Wave Optics'
  ),
  "young's double slit": phet(
    'wave-interference',
    'Wave Interference — Young\'s Double Slit',
    'Adjust slit separation and wavelength — see how fringe width β = λD/d changes',
    'Young\'s Double Slit'
  ),
  'interference': phet(
    'wave-interference',
    'Wave Interference',
    'Constructive and destructive interference shown with path difference calculations',
    'Interference'
  ),
  'diffraction': phet(
    'wave-interference',
    'Wave Interference — Diffraction',
    'Single slit diffraction pattern — see central maximum and secondary maxima',
    'Diffraction'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 17 — DUAL NATURE
  // ═══════════════════════════════════════════════════
  'photoelectric effect': phet(
    'photoelectric-effect',
    'Photoelectric Effect',
    'Shine light of different frequencies and intensities — see Einstein\'s equation hν = φ + KE_max confirmed',
    'Photoelectric Effect'
  ),
  'dual nature of matter': phet(
    'photoelectric-effect',
    'Photoelectric Effect — Wave-Particle Duality',
    'See when particle nature dominates vs wave nature — de Broglie wavelength intuition built here',
    'Dual Nature'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 18 — ATOMS AND NUCLEI
  // ═══════════════════════════════════════════════════
  'bohr model': phet(
    'hydrogen-atom',
    'Models of the Hydrogen Atom',
    'See different atomic models — Bohr model shows energy levels and electron transitions with photon emission',
    'Bohr Model'
  ),
  'hydrogen spectrum': phet(
    'hydrogen-atom',
    'Hydrogen Atom — Spectral Lines',
    'Excite hydrogen atoms and see which spectral lines are emitted — Balmer, Lyman series visualised',
    'Hydrogen Spectrum'
  ),
  'nuclear fission': phet(
    'nuclear-fission',
    'Nuclear Fission',
    'Trigger fission with neutrons — see chain reaction and mass defect — binding energy becomes intuitive',
    'Nuclear Fission'
  ),
  'radioactive decay': phet(
    'radioactive-dating-game',
    'Radioactive Dating Game',
    'See half-life decay curve — N = N₀e^(-λt) confirmed with real isotopes',
    'Radioactive Decay'
  ),

  // ═══════════════════════════════════════════════════
  // UNIT 19 — ELECTRONIC DEVICES
  // ═══════════════════════════════════════════════════
  'semiconductors': phet(
    'semiconductor',
    'Semiconductor',
    'See n-type and p-type semiconductors — hole and electron movement visualised',
    'Semiconductors'
  ),
  'logic gates': phet(
    'circuit-construction-kit-dc',
    'Circuit Construction Kit — Logic',
    'Build basic logic gates — AND, OR, NOT using switches and bulbs',
    'Logic Gates'
  ),
}

// ── Lookup helper ──────────────────────────────────────────────────────────────
export function getPhetSim(topic = '') {
  const key = topic.toLowerCase().trim()
  if (PHET_MAP[key]) return PHET_MAP[key]
  for (const [k, v] of Object.entries(PHET_MAP)) {
    if (key.includes(k) || k.includes(key)) return v
  }
  return null
}
