import React, { useEffect, useState } from 'react';
import { useLeadStore } from '../store/useLeadStore';
import { X, User, BarChart2, MessageSquare, Bot, MessageCircle } from 'lucide-react';
import ExplainPanel from './ExplainPanel';
import MessageGenerator from './MessageGenerator';
import LeadChatbot from './LeadChatbot';
import { Lead } from '../types';

// Persona insights helper
const getPersonaInsight = (persona: string) => {
  const insights: Record<string, string> = {
    'FirstHomeBuyer': '🏠 First-time buyer - Premium entry-level investment opportunity',
    'Upgrader': '📈 Upgrading - Seeking enhanced luxury and premium features',
    'Downsizer': '📉 Downsizing - Interested in low-maintenance luxury living',
    'Investor': '💼 Investment focus - HNW/ULTRA HNW seeking ROI and capital appreciation'
  };
  return insights[persona] || '👤 General buyer interest';
};

const LeadDrawer: React.FC = () => {
  const { selectedLead, setSelectedLead } = useLeadStore();
  const [activeTab, setActiveTab] = useState<'details' | 'explain' | 'message' | 'chat'>('details');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (selectedLead) {
      setIsOpen(true);
      setActiveTab('details'); // Reset to details on new selection
    } else {
      setIsOpen(false);
    }
  }, [selectedLead]);

  const closeDrawer = () => {
    setIsOpen(false);
    setTimeout(() => setSelectedLead(null), 300); // clear after animation
  };

  if (!selectedLead && !isOpen) return null;

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={closeDrawer}
      />

      <div 
        className={`fixed top-0 right-0 h-full w-full md:w-[600px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out overflow-hidden flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{selectedLead?.Name || 'Lead Details'}</h2>
            <p className="text-sm text-gray-500">{selectedLead?.Company} • {selectedLead?.Role}</p>
          </div>
          <button 
            onClick={closeDrawer}
            className="p-2 rounded-full hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="flex border-b border-gray-200">
          <button 
            className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'details' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('details')}
          >
            <User className="w-4 h-4" /> Details
          </button>
          <button 
            className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'chat' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('chat')}
          >
            <MessageCircle className="w-4 h-4" /> Chat
          </button>
          <button 
            className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'explain' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('explain')}
          >
            <Bot className="w-4 h-4" /> Explain Buyer
          </button>
          <button 
            className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'message' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('message')}
          >
            <MessageSquare className="w-4 h-4" /> Message
          </button>
        </div>

        <div className={`flex-1 overflow-y-auto ${activeTab === 'chat' ? '' : 'p-6 bg-gray-50/50'}`}>
          {activeTab === 'details' && selectedLead && <LeadDetailsView lead={selectedLead} changeTab={setActiveTab} />}
          {activeTab === 'chat' && selectedLead && <LeadChatbot lead={selectedLead} />}
          {activeTab === 'explain' && selectedLead && <ExplainPanel lead={selectedLead} />}
          {activeTab === 'message' && selectedLead && <MessageGenerator lead={selectedLead} />}
        </div>
      </div>
    </>
  );
};

const LeadDetailsView = ({ lead, changeTab }: { lead: Lead, changeTab: (t: any) => void }) => {
  // Helper to format snake_case keys to Title Case
  const formatKey = (key: string) => {
    return key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  const displayFields = Object.entries(lead).filter(([key]) => !key.startsWith('score_') && key !== 'id');

  return (
    <div className="space-y-6">
      {/* Buyer Persona Card */}
      {lead.persona && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200 shadow-sm">
          <h3 className="text-xs font-semibold text-blue-900 uppercase tracking-wider mb-2">Buyer Persona</h3>
          <p className="text-sm text-blue-800 font-medium">{getPersonaInsight(lead.persona)}</p>
          {lead.urgency_level && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-blue-600">Urgency:</span>
              <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                lead.urgency_level === 'ReadyNow' ? 'bg-red-100 text-red-700' :
                lead.urgency_level === 'Within3Months' ? 'bg-orange-100 text-orange-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {lead.urgency_level.replace(/([A-Z])/g, ' $1').trim()}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Prediction</h3>
          {lead.score_probability !== undefined ? (
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
              lead.score_tier === 'High' ? 'bg-green-100 text-green-800' : 
              lead.score_tier === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
            }`}>
              {lead.score_tier} Tier
            </span>
          ) : (
            <span className="text-gray-400 text-xs">Not scored yet</span>
          )}
        </div>
        
        {lead.score_probability !== undefined ? (
          <div className="flex items-end gap-2">
            <span className="text-4xl font-bold text-gray-900">{(lead.score_probability * 100).toFixed(1)}%</span>
            <span className="text-gray-500 mb-1">conversion probability</span>
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic">Run scoring on the dashboard to see predictions.</p>
        )}

        <div className="mt-4 flex gap-2">
          <button 
            onClick={() => changeTab('chat')}
            className="flex-1 bg-primary-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" /> Chat
          </button>
          <button 
            onClick={() => changeTab('explain')}
            className="flex-1 bg-white border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <Bot className="w-4 h-4" /> Explain Buyer
          </button>
          <button 
             onClick={() => changeTab('message')}
             className="flex-1 bg-white border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-4 h-4" /> Message
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <h3 className="px-5 py-4 bg-gray-50 text-sm font-semibold text-gray-700 border-b border-gray-200">
          Lead Attributes
        </h3>
        <div className="divide-y divide-gray-100">
          {displayFields.map(([key, value]) => (
            <div key={key} className="px-5 py-3 grid grid-cols-3 gap-4 hover:bg-gray-50">
              <dt className="text-sm font-medium text-gray-500 col-span-1 truncate" title={key}>{formatKey(key)}</dt>
              <dd className="text-sm text-gray-900 col-span-2 break-words">{String(value)}</dd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LeadDrawer;