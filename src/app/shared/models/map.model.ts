export interface ValorantMap {
  id: MapEnum;
  name: string;
  map: string;
  background?: string;
}

export enum MapEnum {
  ABYSS = 'abyss',
  ASCENT = 'ascent',
  BIND = 'bind',
  BREEZE = 'breeze',
  CORRODE = 'corrode',
  FRACTURE = 'fracture',
  HAVEN = 'haven',
  ICEBOX = 'icebox',
  LOTUS = 'lotus',
  PEARL = 'pearl',
  SPLIT = 'split',
  SUMMIT = 'summit',
  SUNSET = 'sunset',
}
