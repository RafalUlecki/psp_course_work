export interface ShareCardModel {
  playerName: string;
  stat: string;
  line: number;
  hitRate: number | null;
  hits: number;
  n: number;
  gameHits: boolean[];
}