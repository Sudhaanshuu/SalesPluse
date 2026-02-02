import React, { useEffect, useState } from 'react';
import { leadService } from '../services/api';
import { Lead, ExplainResponse } from '../types';
import { Loader2, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';

interface Props {
  lead: Lead;
}

const ExplainPanel: React.FC<Props> = ({ lead }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ExplainResponse | null>(null);

  useEffect(() => {
    const fetchExplanation = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await leadService.explainLead(lead);
        setData(result);
      } catch (err) {
        console.warn("Backend fail");
        setError("Failed to generate explanation. Ensure backend is running.");
      } finally {
        setLoading(false);
      }
    };

    if (lead) {
      fetchExplanation();
    }
  }, [lead]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500 space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
        <p className="text-sm font-medium">Analyzing buyer profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 text-red-700 rounded-lg flex items-start gap-3">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-semibold text-sm">Analysis Failed</h4>
          <p className="text-xs mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-5 rounded-xl border border-green-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-10">
          <Sparkles className="w-24 h-24 text-green-800" />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-green-600" />
            <h3 className="text-green-900 font-bold">AI Assessment</h3>
          </div>
          <p className="text-gray-700 text-sm leading-relaxed mb-4">
            {data.narrative}
          </p>
          
          <div className="flex items-center gap-4">
             <div className="bg-white/60 rounded-lg px-3 py-2 border border-green-100 backdrop-blur-sm">
                <span className="text-xs text-gray-500 block">Score</span>
                <span className="font-bold text-green-700">{(data.probability * 100).toFixed(0)}%</span>
             </div>
             <div className="bg-white/60 rounded-lg px-3 py-2 border border-green-100 backdrop-blur-sm">
                <span className="text-xs text-gray-500 block">Tier</span>
                <span className="font-bold text-green-700">{data.tier}</span>
             </div>
          </div>
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-primary-600" /> Key Factors
        </h4>
        <ul className="space-y-2">
          {data.top_reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-gray-100 shadow-sm">
              <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-primary-500 mt-2"></span>
              <span className="text-sm text-gray-700">{reason}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ExplainPanel;