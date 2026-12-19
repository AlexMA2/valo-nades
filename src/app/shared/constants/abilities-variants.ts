import { AgentEnum } from './agents';

export const abilitiesVariants: Partial<
  Record<AgentEnum, Record<string, Record<string, unknown>>>
> = {
  [AgentEnum.SOVA]: {
    'Recon Bolt': {
      bounces: {
        type: 'number',
        min: 0,
        max: 2,
        default: 0,
      },
      charges: {
        type: 'number',
        min: 1,
        max: 3,
        default: 1,
      },
    },
    'Shock Bolt': {
      bounces: {
        type: 'number',
        min: 0,
        max: 2,
        default: 0,
      },
      charges: {
        type: 'number',
        min: 1,
        max: 3,
        default: 1,
      },
    },
  },
};
