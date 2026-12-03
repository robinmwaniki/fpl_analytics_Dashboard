export interface ElementType {
  id: number;
  singular_name_short: string;
}

export interface Team {
  id: number;
  name: string;
  short_name: string;
  /** FPL may omit team strength data and return null. */
  strength: number | null;
}

export interface Player {
  id: number;
  first_name: string;
  second_name: string;
  web_name: string;
  team: number;
  element_type: number;
  now_cost: number;
  total_points: number;
  goals_scored: number;
  assists: number;
  clean_sheets: number;
  form: string;
  selected_by_percent: string;
  bonus: number;
  bps: number;
  minutes: number;
  ict_index: string;
  ep_next: string;
  news: string;
  status: string;
  /** Percentage chance of playing next round; null when FPL has no flag for the player. */
  chance_of_playing_next_round?: number | null;
}

export interface Event {
  id: number;
  name: string;
  is_current: boolean;
  is_next: boolean;
  finished: boolean;
}

export interface FPLData {
  events: Event[];
  teams: Team[];
  elements: Player[];
  element_types: ElementType[];
}

export interface Fixture {
  id: number;
  event: number | null;
  team_h: number;
  team_a: number;
  team_h_difficulty: number;
  team_a_difficulty: number;
  kickoff_time: string | null;
  finished: boolean;
}

export interface DashboardData {
  data: FPLData;
  fixtures: Fixture[];
  isMock: boolean;
  sourceStatus: 'live' | 'partial-live' | 'mock';
  sourceMessage: string | null;
}