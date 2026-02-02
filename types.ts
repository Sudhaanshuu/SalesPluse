// Core Lead Type - Matches main.py Pydantic Model
export interface Lead extends Record<string, any> {
  // UI Identifiers (Optional, not sent to backend logic but used for display)
  id?: string | number;
  Name?: string;
  Email?: string;
  Company?: string;
  Role?: string;

  // Backend Fields (Strictly matching main.py)
  lead_source: string;
  age_bracket: string;
  income_bracket: string;
  household_type: string;
  persona: string;
  project_interest: string;
  preferred_price_band: string;
  urgency_level: string;

  website_visits: number;
  time_on_site_minutes: number;
  finance_page_views: number;
  email_opens: number;
  email_clicks: number;
  display_village_visits: number;
  lot_size_interest: number;
  sales_interactions: number;
  response_time_hours: number;
  lead_age_days: number;

  brochure_downloaded: number;
  booked_site_tour: number;
  attended_event: number;
  spoke_with_sales: number;
  finance_preapproved: number;
  budget_match: number;
  
  // App specific fields (added after scoring)
  score_probability?: number;
  score_tier?: 'High' | 'Medium' | 'Low';
}

export interface ScoreResponse {
  lead: Lead;
  probability: number;
  tier: 'High' | 'Medium' | 'Low';
}

export interface ExplainResponse {
  probability: number;
  tier: string;
  top_reasons: string[];
  narrative: string;
}

export interface MessageRequest {
  lead: Lead;
  channel: 'email' | 'sms' | 'call';
  tone: 'friendly' | 'formal' | 'premium';
}

export interface MessageResponse {
  probability: number;
  tier: string;
  channel: string;
  tone: string;
  message: string;
}

export interface ApiError {
  message: string;
}