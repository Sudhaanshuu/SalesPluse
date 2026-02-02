import { create } from 'zustand';
import { Lead } from '../types';

interface LeadState {
  leads: Lead[];
  selectedLead: Lead | null;
  setLeads: (leads: Lead[]) => void;
  updateLeadsWithScores: (scores: { probability: number; tier: 'High' | 'Medium' | 'Low' }[]) => void;
  setSelectedLead: (lead: Lead | null) => void;
  clearLeads: () => void;
}

export const useLeadStore = create<LeadState>((set) => ({
  leads: [],
  selectedLead: null,
  
  setLeads: (leads) => set({ leads }),
  
  updateLeadsWithScores: (scores) => set((state) => {
    // Merge scores into existing leads based on index
    const newLeads = state.leads.map((lead, index) => {
      const score = scores[index];
      if (!score) return lead;
      return {
        ...lead,
        score_probability: score.probability, // Keep as float 0.0-1.0
        score_tier: score.tier
      };
    });
    return { leads: newLeads };
  }),

  setSelectedLead: (lead) => set({ selectedLead: lead }),
  
  clearLeads: () => set({ leads: [], selectedLead: null }),
}));