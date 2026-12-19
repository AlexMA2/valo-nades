import { AgentEnum } from './agents';

export interface Ability {
  name: string;
  icon: string;
  lineupable: boolean;
  setupable?: boolean;
}

export const abilities: Record<AgentEnum, Ability[]> = {
  [AgentEnum.ASTRA]: [
    {
      name: 'Gravity Well',
      icon: 'assets/abilities/Astra_C.webp',
      lineupable: false,
      setupable: true,
    },
    {
      name: 'Nova Pulse',
      icon: 'assets/abilities/Astra_Q.webp',
      lineupable: false,
      setupable: true,
    },
    {
      name: 'Nebula / Dissipate',
      icon: 'assets/abilities/Astra_E.webp',
      lineupable: false,
      setupable: true,
    },
    {
      name: 'Astral Form / Cosmic Divide',
      icon: 'assets/abilities/Astra_X.webp',
      lineupable: false,
      setupable: true,
    },
  ],
  [AgentEnum.BREACH]: [
    {
      name: 'Aftershock',
      icon: 'assets/abilities/Breach_C.webp',
      lineupable: false,
      setupable: true,
    },
    {
      name: 'Flashpoint',
      icon: 'assets/abilities/Breach_Q.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Fault Line',
      icon: 'assets/abilities/Breach_E.webp',
      lineupable: false,
      setupable: true,
    },
    {
      name: 'Rolling Thunder',
      icon: 'assets/abilities/Breach_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.BRIMSTONE]: [
    {
      name: 'Stim Beacon',
      icon: 'assets/abilities/Brimstone_C.webp',
      lineupable: false,
      setupable: true,
    },
    {
      name: 'Incendiary',
      icon: 'assets/abilities/Brimstone_Q.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'Sky Smoke',
      icon: 'assets/abilities/Brimstone_E.webp',
      lineupable: false,
      setupable: true,
    },
    {
      name: 'Orbital Strike',
      icon: 'assets/abilities/Brimstone_X.webp',
      lineupable: false,
      setupable: true,
    },
  ],
  [AgentEnum.CHAMBER]: [
    {
      name: 'Trademark',
      icon: 'assets/abilities/Chamber_C.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Headhunter',
      icon: 'assets/abilities/Chamber_Q.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Rendezvous',
      icon: 'assets/abilities/Chamber_E.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Tour De Force',
      icon: 'assets/abilities/Chamber_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.CLOVE]: [
    {
      name: 'Pick-Me-Up',
      icon: 'assets/abilities/Clove_C.webp',
      lineupable: false,
      setupable: false,
    },
    { name: 'Meddle', icon: 'assets/abilities/Clove_Q.webp', lineupable: true, setupable: false },
    { name: 'Ruse', icon: 'assets/abilities/Clove_E.webp', lineupable: false, setupable: true },
    {
      name: 'Not Dead Yet',
      icon: 'assets/abilities/Clove_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.CYPHER]: [
    {
      name: 'Trapwire',
      icon: 'assets/abilities/Cypher_C.webp',
      lineupable: false,
      setupable: true,
    },
    {
      name: 'Cyber Cage',
      icon: 'assets/abilities/Cypher_Q.webp',
      lineupable: true,
      setupable: false,
    },
    { name: 'Spycam', icon: 'assets/abilities/Cypher_E.webp', lineupable: false, setupable: true },
    {
      name: 'Neural Theft',
      icon: 'assets/abilities/Cypher_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.DEADLOCK]: [
    {
      name: 'Barrier Mesh',
      icon: 'assets/abilities/Deadlock_C.webp',
      lineupable: true,
      setupable: true,
    },
    {
      name: 'Sonic Sensor',
      icon: 'assets/abilities/Deadlock_Q.webp',
      lineupable: false,
      setupable: true,
    },
    {
      name: 'GravNet',
      icon: 'assets/abilities/Deadlock_E.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'Annihilation',
      icon: 'assets/abilities/Deadlock_X.webp',
      lineupable: true,
      setupable: false,
    },
  ],
  [AgentEnum.FADE]: [
    { name: 'Prowler', icon: 'assets/abilities/Fade_C.webp', lineupable: false, setupable: true },
    { name: 'Seize', icon: 'assets/abilities/Fade_Q.webp', lineupable: true, setupable: false },
    { name: 'Haunt', icon: 'assets/abilities/Fade_E.webp', lineupable: true, setupable: false },
    {
      name: 'Nightfall',
      icon: 'assets/abilities/Fade_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.GEKKO]: [
    { name: 'Mosh Pit', icon: 'assets/abilities/Gekko_C.webp', lineupable: true, setupable: false },
    { name: 'Wingman', icon: 'assets/abilities/Gekko_Q.webp', lineupable: false, setupable: false },
    { name: 'Dizzy', icon: 'assets/abilities/Gekko_E.webp', lineupable: false, setupable: false },
    { name: 'Thrash', icon: 'assets/abilities/Gekko_X.webp', lineupable: false, setupable: false },
  ],
  [AgentEnum.HARBOR]: [
    {
      name: 'Storm Surge',
      icon: 'assets/abilities/Harbor_C.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'High Tide',
      icon: 'assets/abilities/Harbor_Q.webp',
      lineupable: false,
      setupable: true,
    },
    { name: 'Cove', icon: 'assets/abilities/Harbor_E.webp', lineupable: false, setupable: true },
    {
      name: 'Reckoning',
      icon: 'assets/abilities/Harbor_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.HUSH]: [
    { name: 'Flow', icon: 'assets/abilities/Hush_C.webp', lineupable: false, setupable: true },
    { name: 'Flashbulb', icon: 'assets/abilities/Hush_Q.webp', lineupable: true, setupable: false },
    {
      name: 'Displacement',
      icon: 'assets/abilities/Hush_E.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'Suspension',
      icon: 'assets/abilities/Hush_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.ISO]: [
    {
      name: 'Contingency',
      icon: 'assets/abilities/Iso_C.webp',
      lineupable: false,
      setupable: true,
    },
    { name: 'Undercut', icon: 'assets/abilities/Iso_Q.webp', lineupable: false, setupable: false },
    {
      name: 'Double Tap',
      icon: 'assets/abilities/Iso_E.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Kill Contract',
      icon: 'assets/abilities/Iso_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.JETT]: [
    {
      name: 'Cloudburst',
      icon: 'assets/abilities/Jett_C.webp',
      lineupable: false,
      setupable: true,
    },
    { name: 'Updraft', icon: 'assets/abilities/Jett_Q.webp', lineupable: false, setupable: false },
    { name: 'Tailwind', icon: 'assets/abilities/Jett_E.webp', lineupable: false, setupable: false },
    {
      name: 'Blade Storm',
      icon: 'assets/abilities/Jett_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.KAYO]: [
    { name: 'FRAG/ment', icon: 'assets/abilities/KAYO_C.webp', lineupable: true, setupable: false },
    {
      name: 'FLASH/drive',
      icon: 'assets/abilities/KAYO_Q.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'ZERO/point',
      icon: 'assets/abilities/KAYO_E.webp',
      lineupable: true,
      setupable: false,
    },
    { name: 'NULL/cmd', icon: 'assets/abilities/KAYO_X.webp', lineupable: false, setupable: false },
  ],
  [AgentEnum.KILLJOY]: [
    {
      name: 'Nanoswarm',
      icon: 'assets/abilities/Killjoy_C.webp',
      lineupable: true,
      setupable: true,
    },
    {
      name: 'Alarmbot',
      icon: 'assets/abilities/Killjoy_Q.webp',
      lineupable: false,
      setupable: true,
    },
    { name: 'Turret', icon: 'assets/abilities/Killjoy_E.webp', lineupable: false, setupable: true },
    {
      name: 'Lockdown',
      icon: 'assets/abilities/Killjoy_X.webp',
      lineupable: false,
      setupable: true,
    },
  ],
  [AgentEnum.MIKS]: [
    { name: 'M-Pulse', icon: 'assets/abilities/Miks_C.webp', lineupable: true, setupable: false },
    {
      name: 'Harmonize',
      icon: 'assets/abilities/Miks_Q.webp',
      lineupable: false,
      setupable: false,
    },
    { name: 'Waveform', icon: 'assets/abilities/Miks_E.webp', lineupable: false, setupable: true },
    {
      name: 'Bassquake',
      icon: 'assets/abilities/Miks_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.NEON]: [
    {
      name: 'Fast Lane',
      icon: 'assets/abilities/Neon_C.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Relay Bolt',
      icon: 'assets/abilities/Neon_Q.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'High Gear',
      icon: 'assets/abilities/Neon_E.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Overdrive',
      icon: 'assets/abilities/Neon_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.OMEN]: [
    {
      name: 'Shrouded Step',
      icon: 'assets/abilities/Omen_C.webp',
      lineupable: true,
      setupable: false,
    },
    { name: 'Paranoia', icon: 'assets/abilities/Omen_Q.webp', lineupable: true, setupable: false },
    {
      name: 'Dark Cover',
      icon: 'assets/abilities/Omen_E.webp',
      lineupable: false,
      setupable: true,
    },
    {
      name: 'From the Shadows',
      icon: 'assets/abilities/Omen_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.PHOENIX]: [
    { name: 'Blaze', icon: 'assets/abilities/Phoenix_C.webp', lineupable: false, setupable: false },
    {
      name: 'Hot Hands',
      icon: 'assets/abilities/Phoenix_Q.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'Curveball',
      icon: 'assets/abilities/Phoenix_E.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Run It Back',
      icon: 'assets/abilities/Phoenix_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.RAZE]: [
    { name: 'Boom Bot', icon: 'assets/abilities/Raze_C.webp', lineupable: true, setupable: false },
    {
      name: 'Blast Pack',
      icon: 'assets/abilities/Raze_Q.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Paint Shells',
      icon: 'assets/abilities/Raze_E.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'Showstopper',
      icon: 'assets/abilities/Raze_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.REYNA]: [
    { name: 'Leer', icon: 'assets/abilities/Reyna_C.webp', lineupable: false, setupable: false },
    { name: 'Devour', icon: 'assets/abilities/Reyna_Q.webp', lineupable: false, setupable: false },
    { name: 'Dismiss', icon: 'assets/abilities/Reyna_E.webp', lineupable: false, setupable: false },
    { name: 'Empress', icon: 'assets/abilities/Reyna_X.webp', lineupable: false, setupable: false },
  ],
  [AgentEnum.SAGE]: [
    {
      name: 'Barrier Orb',
      icon: 'assets/abilities/Sage_C.webp',
      lineupable: false,
      setupable: true,
    },
    { name: 'Slow Orb', icon: 'assets/abilities/Sage_Q.webp', lineupable: true, setupable: false },
    {
      name: 'Healing Orb',
      icon: 'assets/abilities/Sage_E.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Resurrection',
      icon: 'assets/abilities/Sage_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.SKYE]: [
    { name: 'Regrowth', icon: 'assets/abilities/Skye_C.webp', lineupable: false, setupable: false },
    {
      name: 'Trailblazer',
      icon: 'assets/abilities/Skye_Q.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Guiding Light',
      icon: 'assets/abilities/Skye_E.webp',
      lineupable: false,
      setupable: false,
    },
    { name: 'Seekers', icon: 'assets/abilities/Skye_X.webp', lineupable: false, setupable: false },
  ],
  [AgentEnum.SOVA]: [
    {
      name: 'Owl Drone',
      icon: 'assets/abilities/Sova_C.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Shock Bolt',
      icon: 'assets/abilities/Sova_Q.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'Recon Bolt',
      icon: 'assets/abilities/Sova_E.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: "Hunter's Fury",
      icon: 'assets/abilities/Sova_X.webp',
      lineupable: true,
      setupable: false,
    },
  ],
  [AgentEnum.TEJO]: [
    {
      name: 'Stealth Drone',
      icon: 'assets/abilities/Tejo_C.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Special Delivery',
      icon: 'assets/abilities/Tejo_Q.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Guided Salvo',
      icon: 'assets/abilities/Tejo_E.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Armageddon',
      icon: 'assets/abilities/Tejo_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.VETO]: [
    { name: 'Crosscut', icon: 'assets/abilities/Veto_C.webp', lineupable: false, setupable: true },
    { name: 'Chokehold', icon: 'assets/abilities/Veto_Q.webp', lineupable: false, setupable: true },
    {
      name: 'Interceptor',
      icon: 'assets/abilities/Veto_E.webp',
      lineupable: false,
      setupable: true,
    },
    {
      name: 'Evolution',
      icon: 'assets/abilities/Veto_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.VIPER]: [
    {
      name: 'Snake Bite',
      icon: 'assets/abilities/Viper_C.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'Poison Cloud',
      icon: 'assets/abilities/Viper_Q.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'Toxic Screen',
      icon: 'assets/abilities/Viper_E.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: "Viper's Pit",
      icon: 'assets/abilities/Viper_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.VYSE]: [
    { name: 'Razorvine', icon: 'assets/abilities/Vyse_C.webp', lineupable: true, setupable: false },
    { name: 'Shear', icon: 'assets/abilities/Vyse_Q.webp', lineupable: false, setupable: true },
    { name: 'Arc Rose', icon: 'assets/abilities/Vyse_E.webp', lineupable: false, setupable: true },
    {
      name: 'Steel Garden',
      icon: 'assets/abilities/Vyse_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.WAYLAY]: [
    {
      name: 'Saturate',
      icon: 'assets/abilities/Waylay_C.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'Lightspeed',
      icon: 'assets/abilities/Waylay_Q.webp',
      lineupable: true,
      setupable: false,
    },
    {
      name: 'Refract',
      icon: 'assets/abilities/Waylay_E.webp',
      lineupable: false,
      setupable: false,
    },
    {
      name: 'Convergent Paths',
      icon: 'assets/abilities/Waylay_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
  [AgentEnum.YORU]: [
    { name: 'Fakeout', icon: 'assets/abilities/Yoru_C.webp', lineupable: false, setupable: false },
    { name: 'Blindside', icon: 'assets/abilities/Yoru_Q.webp', lineupable: true, setupable: false },
    { name: 'Gatecrash', icon: 'assets/abilities/Yoru_E.webp', lineupable: false, setupable: true },
    {
      name: 'Dimensional Drift',
      icon: 'assets/abilities/Yoru_X.webp',
      lineupable: false,
      setupable: false,
    },
  ],
};
