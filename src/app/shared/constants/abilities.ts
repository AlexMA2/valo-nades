import { AgentEnum } from './agents';

export interface Ability {
  name: string;
  lineupable: boolean;
  setupable?: boolean;
}

export const abilities: Record<AgentEnum, Ability[]> = {
  [AgentEnum.ASTRA]: [
    { name: 'Gravity Well', lineupable: false, setupable: true },
    { name: 'Nova Pulse', lineupable: false, setupable: true },
    { name: 'Nebula / Dissipate', lineupable: false, setupable: true },
    { name: 'Astral Form / Cosmic Divide', lineupable: false, setupable: true },
  ],
  [AgentEnum.BREACH]: [
    { name: 'Aftershock', lineupable: false, setupable: true },
    { name: 'Flashpoint', lineupable: false, setupable: false },
    { name: 'Fault Line', lineupable: false, setupable: true },
    { name: 'Rolling Thunder', lineupable: false, setupable: false },
  ],
  [AgentEnum.BRIMSTONE]: [
    { name: 'Stim Beacon', lineupable: false, setupable: true },
    { name: 'Incendiary', lineupable: true, setupable: false },
    { name: 'Sky Smoke', lineupable: false, setupable: true },
    { name: 'Orbital Strike', lineupable: false, setupable: true },
  ],
  [AgentEnum.CHAMBER]: [
    { name: 'Trademark', lineupable: false, setupable: false },
    { name: 'Headhunter', lineupable: false, setupable: false },
    { name: 'Rendezvous', lineupable: false, setupable: false },
    { name: 'Tour De Force', lineupable: false, setupable: false },
  ],
  [AgentEnum.CLOVE]: [
    { name: 'Pick-Me-Up', lineupable: false, setupable: false },
    { name: 'Meddle', lineupable: true, setupable: false },
    { name: 'Ruse', lineupable: false, setupable: true },
    { name: 'Not Dead Yet', lineupable: false, setupable: false },
  ],
  [AgentEnum.CYPHER]: [
    { name: 'Trapwire', lineupable: false, setupable: true },
    { name: 'Cyber Cage', lineupable: true, setupable: false },
    { name: 'Spycam', lineupable: false, setupable: true },
    { name: 'Neural Theft', lineupable: false, setupable: false },
  ],
  [AgentEnum.DEADLOCK]: [
    { name: 'GravNet', lineupable: true, setupable: false },
    { name: 'Sonic Sensor', lineupable: false, setupable: true },
    { name: 'Barrier Mesh', lineupable: true, setupable: true },
    { name: 'Annihilation', lineupable: true, setupable: false },
  ],
  [AgentEnum.FADE]: [
    { name: 'Prowler', lineupable: false, setupable: true },
    { name: 'Seize', lineupable: true, setupable: false },
    { name: 'Haunt', lineupable: true, setupable: false },
    { name: 'Nightfall', lineupable: false, setupable: false },
  ],
  [AgentEnum.GEKKO]: [
    { name: 'Mosh Pit', lineupable: true, setupable: false },
    { name: 'Wingman', lineupable: false, setupable: false },
    { name: 'Dizzy', lineupable: false, setupable: false },
    { name: 'Thrash', lineupable: false, setupable: false },
  ],
  [AgentEnum.HARBOR]: [
    { name: 'Storm Surge', lineupable: true, setupable: false },
    { name: 'Cove', lineupable: false, setupable: true },
    { name: 'High Tide', lineupable: false, setupable: true },
    { name: 'Reckoning', lineupable: false, setupable: false },
  ],
  [AgentEnum.ISO]: [
    { name: 'Contingency', lineupable: false, setupable: true },
    { name: 'Undercut', lineupable: false, setupable: false },
    { name: 'Double Tap', lineupable: false, setupable: false },
    { name: 'Kill Contract', lineupable: false, setupable: false },
  ],
  [AgentEnum.JETT]: [
    { name: 'Cloudburst', lineupable: false, setupable: true },
    { name: 'Updraft', lineupable: false, setupable: false },
    { name: 'Tailwind', lineupable: false, setupable: false },
    { name: 'Blade Storm', lineupable: false, setupable: false },
  ],
  [AgentEnum.KAYO]: [
    { name: 'FRAG/ment', lineupable: true, setupable: false },
    { name: 'FLASH/drive', lineupable: true, setupable: false },
    { name: 'ZERO/point', lineupable: true, setupable: false },
    { name: 'NULL/cmd', lineupable: false, setupable: false },
  ],
  [AgentEnum.KILLJOY]: [
    { name: 'Nanoswarm', lineupable: false, setupable: true },
    { name: 'Alarmbot', lineupable: false, setupable: true },
    { name: 'Turret', lineupable: false, setupable: true },
    { name: 'Lockdown', lineupable: false, setupable: true },
  ],
  [AgentEnum.MIKS]: [
    { name: 'M-Pulse', lineupable: true, setupable: false },
    { name: 'Harmonize', lineupable: false, setupable: false },
    { name: 'Waveform', lineupable: false, setupable: true },
    { name: 'Bassquake', lineupable: false, setupable: false },
  ],
  [AgentEnum.NEON]: [
    { name: 'Fast Lane', lineupable: false, setupable: false },
    { name: 'Relay Bolt', lineupable: true, setupable: false },
    { name: 'High Gear', lineupable: false, setupable: false },
    { name: 'Overdrive', lineupable: false, setupable: false },
  ],
  [AgentEnum.OMEN]: [
    { name: 'Shrouded Step', lineupable: true, setupable: false },
    { name: 'Paranoia', lineupable: true, setupable: false },
    { name: 'Dark Cover', lineupable: false, setupable: true },
    { name: 'From the Shadows', lineupable: false, setupable: false },
  ],
  [AgentEnum.PHOENIX]: [
    { name: 'Blaze', lineupable: false, setupable: false },
    { name: 'Curveball', lineupable: false, setupable: false },
    { name: 'Hot Hands', lineupable: true, setupable: false },
    { name: 'Run It Back', lineupable: false, setupable: false },
  ],
  [AgentEnum.RAZE]: [
    { name: 'Boom Bot', lineupable: true, setupable: false },
    { name: 'Blast Pack', lineupable: false, setupable: false },
    { name: 'Paint Shells', lineupable: true, setupable: false },
    { name: 'Showstopper', lineupable: false, setupable: false },
  ],
  [AgentEnum.REYNA]: [
    { name: 'Leer', lineupable: false, setupable: false },
    { name: 'Devour', lineupable: false, setupable: false },
    { name: 'Dismiss', lineupable: false, setupable: false },
    { name: 'Empress', lineupable: false, setupable: false },
  ],
  [AgentEnum.SAGE]: [
    { name: 'Barrier Orb', lineupable: false, setupable: true },
    { name: 'Slow Orb', lineupable: true, setupable: false },
    { name: 'Healing Orb', lineupable: false, setupable: false },
    { name: 'Resurrection', lineupable: false, setupable: false },
  ],
  [AgentEnum.SKYE]: [
    { name: 'Regrowth', lineupable: false, setupable: false },
    { name: 'Trailblazer', lineupable: false, setupable: false },
    { name: 'Guiding Light', lineupable: false, setupable: false },
    { name: 'Seekers', lineupable: false, setupable: false },
  ],
  [AgentEnum.SOVA]: [
    { name: 'Owl Drone', lineupable: false, setupable: false },
    { name: 'Shock Bolt', lineupable: true, setupable: false },
    { name: 'Recon Bolt', lineupable: true, setupable: false },
    { name: "Hunter's Fury", lineupable: true, setupable: false },
  ],
  [AgentEnum.TEJO]: [
    { name: 'Stealth Drone', lineupable: false, setupable: false },
    { name: 'Guided Salvo', lineupable: false, setupable: false },
    { name: 'Special Delivery', lineupable: false, setupable: false },
    { name: 'Ballistic Strike', lineupable: false, setupable: false },
  ],
  [AgentEnum.VETO]: [
    { name: 'Crosscut', lineupable: false, setupable: true },
    { name: 'Chokehold', lineupable: false, setupable: true },
    { name: 'Interceptor', lineupable: false, setupable: true },
    { name: 'Evolution', lineupable: false, setupable: false },
  ],
  [AgentEnum.VIPER]: [
    { name: 'Snake Bite', lineupable: true, setupable: false },
    { name: 'Poison Cloud', lineupable: true, setupable: false },
    { name: 'Toxic Screen', lineupable: true, setupable: false },
    { name: "Viper's Pit", lineupable: false, setupable: false },
  ],
  [AgentEnum.VYSE]: [
    { name: 'Razorvine', lineupable: true, setupable: false },
    { name: 'Shear', lineupable: false, setupable: true },
    { name: 'Arc Rose', lineupable: false, setupable: true },
    { name: 'Steel Garden', lineupable: false, setupable: false },
  ],
  [AgentEnum.WAYLAY]: [
    { name: 'Saturate', lineupable: true, setupable: false },
    { name: 'Lightspeed', lineupable: true, setupable: false },
    { name: 'Refract', lineupable: false, setupable: false },
    { name: 'Convergent Paths', lineupable: false, setupable: false },
  ],
  [AgentEnum.YORU]: [
    { name: 'Fakeout', lineupable: false, setupable: false },
    { name: 'Blindside', lineupable: true, setupable: false },
    { name: 'Gatecrash', lineupable: false, setupable: true },
    { name: 'Dimensional Drift', lineupable: false, setupable: false },
  ],
};
