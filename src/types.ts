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
  /** space between icons, dp */
  gapX: number;
  gapY: number;
  /** space between the widget edge and the icons, dp (left/right, top/bottom) */
  padX: number;
  padY: number;
  /** icon size inside its cell, 30 - 100 % */
  iconScale: number;
  showLabels: boolean;
  labelSize: number;
  /** "#RRGGBB" */
  labelColor: string;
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
export const MAX_SIZE = 8;
