export type ContainerShape = 'none' | 'circle' | 'rounded' | 'square';
export type IconShape = 'original' | 'circle' | 'rounded' | 'square';
export type PresetId =
  | 'grid'
  | 'circle'
  | 'diamond'
  | 'triangle'
  | 'heart'
  | 'cross'
  | 'frame'
  | 'checker'
  | 'custom';

export interface Nest {
  id: string;
  name: string;
  rows: number;
  cols: number;
  container: ContainerShape;
  iconShape: IconShape;
  /** "#RRGGBB" */
  bgColor: string;
  /** 0 - 100 */
  bgOpacity: number;
  /** space between icons, in dp */
  gap: number;
  preset: PresetId;
  /** rows * cols entries, row by row; false = no icon in this spot */
  mask: boolean[];
  /** rows * cols entries; package name of the app in each spot */
  apps: (string | null)[];
}

export interface Config {
  version: 1;
  nests: Nest[];
}

export const MIN_SIZE = 1;
export const MAX_SIZE = 6;
