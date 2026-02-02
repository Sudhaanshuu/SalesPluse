import React, { useMemo } from 'react';
import { useLeadStore } from '../store/useLeadStore';
import { Flame, ArrowRight, Phone, Mail, Sparkles, TrendingUp, Users } from 'lucide-react';

const PulseSummaryPage: React.FC = () => {
  const { leads, setSelectedLead } = useLeadStore();

  const topLeads = useMemo(() => {
    return [...leads]
      .filter(l => l.score_probability)
      .sort((a, b) => (b.score_probability || 0) - (a.score_probability || 0))
      .slice(0, 10);
  }, [leads]);

  const highCount = leads.filter(l => l.score_tier === 'High').length;
  const medCount = leads.filter(l => l.score_tier === 'Medium').length;
  const lowCount = leads.filter(l => l.score_tier === 'Low').length;
  const totalScored = leads.filter(l => l.score_tier).length;

  // Persona breakdown for high-priority leads
  const personaBreakdown = useMemo(() => {
    const highLeads = leads.filter(l => l.score_tier === 'High');
    const personas: Record<string, number> = {};
    highLeads.forEach(lead => {
      const persona = lead.persona || 'Unknown';
      personas[persona] = (personas[persona] || 0) + 1;
    });
    return Object.entries(personas).sort((a, b) => b[1] - a[1]);
  }, [leads]);

  // Generate AI brief narrative
  const generateBrief = () => {
    if (totalScored === 0) {
      return "No leads have been scored yet. Upload and score leads to see your daily pulse.";
    }

    const topPersona = personaBreakdown[0]?.[0] || 'various personas';
    const avgHighScore = topLeads.length > 0 
      ? (topLeads.slice(0, highCount).reduce((sum, l) => sum + (l.score_probability || 0), 0) / highCount * 100).toFixed(0)
      : 0;

    let brief = `You have ${totalScored} scored leads today. `;
    
    if (highCount > 0) {
      brief += `${highCount} ${highCount === 1 ? 'is' : 'are'} high priority with an average conversion probability of ${avgHighScore}%. `;
      brief += `Top signals include multiple show villa visits, finance pre-approvals, and strong engagement. `;
      if (personaBreakdown.length > 0) {
        brief += `Most high-priority leads are ${topPersona}s. `;
      }
      brief += `Immediate outreach recommended.`;
    } else if (medCount > 0) {
      brief += `${medCount} show moderate interest. Focus on nurturing campaigns and follow-up emails.`;
    } else {
      brief += `Most leads are in early research phase. Consider educational content and gentle nurturing.`;
    }

    return brief;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Daily Pulse Summary</h1>
        <p className="text-gray-500 mt-1">AI-driven prioritization for today's outreach.</p>
      </div>

      {/* AI-Generated Daily Brief */}
      <div className="bg-gradient-to-br from-primary-50 via-green-50 to-emerald-50 border-2 border-primary-200 rounded-xl p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-5">
          <Sparkles className="w-32 h-32 text-primary-900" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Sparkles className="w-5 h-5 text-primary-600" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Today's Sales Pulse</h2>
            <span className="ml-auto text-xs bg-white px-2 py-1 rounded-full text-gray-600 font-medium shadow-sm">
              AI Generated
            </span>
          </div>
          <p className="text-gray-800 leading-relaxed text-base">
            {generateBrief()}
          </p>
          
          {personaBreakdown.length > 0 && highCount > 0 && (
            <div className="mt-4 pt-4 border-t border-primary-200/50">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-primary-600" />
                <span className="text-sm font-semibold text-gray-700">High-Priority Persona Mix:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {personaBreakdown.map(([persona, count]) => (
                  <span key={persona} className="px-3 py-1 bg-white rounded-full text-xs font-medium text-gray-700 shadow-sm border border-primary-100">
                    {persona}: {count}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ticker */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 p-6 rounded-xl">
          <span className="text-green-700 text-sm font-semibold uppercase tracking-wider">Hot Leads</span>
          <div className="text-4xl font-bold text-green-800 mt-2">{highCount}</div>
          <p className="text-green-600 text-xs mt-1">Immediate action required</p>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-100 p-6 rounded-xl">
          <span className="text-yellow-700 text-sm font-semibold uppercase tracking-wider">Warm Leads</span>
          <div className="text-4xl font-bold text-yellow-800 mt-2">{medCount}</div>
          <p className="text-yellow-600 text-xs mt-1">Nurture campaign ready</p>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-pink-50 border border-red-100 p-6 rounded-xl">
          <span className="text-red-700 text-sm font-semibold uppercase tracking-wider">Cold Leads</span>
          <div className="text-4xl font-bold text-red-800 mt-2">{lowCount}</div>
          <p className="text-red-600 text-xs mt-1">Monitor for signals</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Top 10 List */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500 fill-orange-500" /> Top 10 Hottest Opportunities
            </h3>
            <span className="text-xs font-medium text-gray-500">Ranked by probability</span>
          </div>
          
          <div className="divide-y divide-gray-100">
            {topLeads.length > 0 ? topLeads.map((lead, idx) => (
              <div 
                key={lead.id || idx} 
                className="p-4 hover:bg-primary-50 transition-colors flex items-center justify-between group cursor-pointer"
                onClick={() => setSelectedLead(lead)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-600 text-xs group-hover:bg-white group-hover:text-primary-600 transition-colors">
                    {idx + 1}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 group-hover:text-primary-700">{lead.Name}</h4>
                    <p className="text-xs text-gray-500">{lead.Company} • {lead.Role}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">{(lead.score_probability || 0).toFixed(0)}%</div>
                    <div className="text-xs text-gray-400">win prob</div>
                  </div>
                  <button className="p-2 text-gray-400 hover:text-primary-600 transition-colors">
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-gray-500">
                No scored leads available. Please score leads first.
              </div>
            )}
          </div>
        </div>

        {/* Recommended Actions */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 className="font-bold text-gray-900 mb-4">Recommended Actions</h3>
          <ul className="space-y-4">
             {topLeads.slice(0, 3).map((lead, i) => (
               <li key={i} className="flex gap-3 items-start">
                 <div className={`mt-1 p-1.5 rounded-full ${i === 0 ? 'bg-green-100 text-green-600' : 'bg-primary-50 text-primary-600'}`}>
                   {i === 0 ? <Phone className="w-3 h-3" /> : <Mail className="w-3 h-3" />}
                 </div>
                 <div>
                   <p className="text-sm font-medium text-gray-900">
                     {i === 0 ? 'Call' : 'Email'} <span className="font-bold">{lead.Name}</span>
                   </p>
                   <p className="text-xs text-gray-500 mt-0.5">
                     High intent signal detected from {lead["Lead Source"] || "website"}.
                   </p>
                 </div>
               </li>
             ))}
             {topLeads.length === 0 && (
               <li className="text-sm text-gray-400 italic">Score leads to see AI recommendations.</li>
             )}
          </ul>

          {highCount > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-100 space-y-2">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h4>
              <button 
                onClick={() => alert(`Bulk email campaign initiated for ${highCount} high-priority leads (feature demo)`)}
                className="w-full bg-primary-50 text-primary-700 py-2 rounded-lg text-sm font-medium hover:bg-primary-100 transition-colors flex items-center justify-center gap-2 border border-primary-200"
              >
                <Mail className="w-4 h-4" /> Email All High Priority
              </button>
              <button 
                onClick={() => alert(`Call list exported for ${highCount} leads (feature demo)`)}
                className="w-full bg-green-50 text-green-700 py-2 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors flex items-center justify-center gap-2 border border-green-200"
              >
                <Phone className="w-4 h-4" /> Export Call List
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PulseSummaryPage;