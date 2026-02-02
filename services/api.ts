import axios from 'axios';
import { Lead, ScoreResponse, ExplainResponse, MessageRequest, MessageResponse } from '../types';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Helper to strip UI fields (id, Name, Company, etc) that aren't in the Python Lead model
const sanitizeLead = (lead: Lead): Record<string, any> => {
  const { 
    id, Name, Email, Company, Role, score_probability, score_tier, ...backendFields 
  } = lead;
  return backendFields;
};

export const leadService = {
  scoreLeads: async (leads: Lead[]): Promise<ScoreResponse[]> => {
    // Sanitize all leads before sending
    const payload = leads.map(sanitizeLead);
    console.log('Sending to backend:', payload[0]); // Debug first lead
    console.log('Total leads:', payload.length);
    const response = await api.post<ScoreResponse[]>('/score_leads', payload);
    return response.data;
  },

  explainLead: async (lead: Lead): Promise<ExplainResponse> => {
    const payload = sanitizeLead(lead);
    const response = await api.post<ExplainResponse>('/explain_lead', payload);
    return response.data;
  },

  generateMessage: async (req: MessageRequest): Promise<MessageResponse> => {
    const payload = {
      ...req,
      lead: sanitizeLead(req.lead)
    };
    const response = await api.post<MessageResponse>('/generate_message', payload);
    return response.data;
  },
};