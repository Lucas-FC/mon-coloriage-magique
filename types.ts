
export enum Difficulty {
  EASY = 'facile',
  MEDIUM = 'moyen',
  HARD = 'expert'
}

export enum ArtisticStyle {
  CARTOON = 'Dessin Animé',
  MANGA = 'Manga',
  REALISTIC = 'Réaliste',
  DOODLE = 'Gribouillage',
  STAINED_GLASS = 'Vitrail',
  PIXEL = 'Pixel Art'
}

export enum ColoringSize {
  SMALL = 'Petit (Carré)',
  MEDIUM = 'Moyen (Standard)',
  LARGE = 'Grand (Cinéma)'
}

export interface ColoringOptions {
  subject: string;
  characters: string;
  setting: string;
  style: ArtisticStyle;
  size: ColoringSize;
  difficulty: Difficulty;
}

export interface GeneratedImage {
  url: string;
  modelUrl: string; // URL de la version colorée
  options: ColoringOptions;
  duration: number;
}
