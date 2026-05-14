export interface Club {
  id: number;
  name: string;
  description?: string;
  created_at: string;
  join_code?: string;
}

export interface ClubGeneralData {
  created_at: string;
  current_year: string;
  description: string;
  id: number;
  join_code: string | null;
  name: string;
  year?: string; // Current year returned from API
}

export interface ClubYearData {
  budget?: number;
  club_id: number;
  created_at: string;
  goals?: string;
  id: number;
  members_count?: number;
  updated_at: string | null;
  year: string;
}

export interface ClubDashboard {
  year: string;
  event_count: number;
  avg_attendance: number;
  avg_engagement: number;
  total_budget: number;
}
