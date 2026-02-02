import React, { useMemo, useState, useEffect } from 'react';
import { useLeadStore } from '../store/useLeadStore';
import { Flame, Trophy, Target, Clock, TrendingUp, Award, Zap, Star, Users, Mail, Phone, Sparkles, Calendar, Play, Pause } from 'lucide-react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'completed' | 'draft';
  startDate: string;
  endDate?: string;
  leadsTargeted: number;
  conversions: number;
  conversionRate: string;
  type: string;
}

const CampaignResultsPage: React.FC = () => {
  const { leads, setSelectedLead } = useLeadStore();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  // Load campaigns from cache on mount
  useEffect(() => {
    const cached = localStorage.getItem('campaigns');
    if (cached) {
      setCampaigns(JSON.parse(cached));
    } else {
      // Initialize with sample data
      const sampleCampaigns: Campaign[] = [
        {
          id: '1',
          name: 'Q4 High-Value Outreach',
          status: 'active',
          startDate: '2024-11-15',
          leadsTargeted: leads.filter(l => l.score_tier === 'High').length,
          conversions: Math.floor(leads.filter(l => l.score_tier === 'High').length * 0.35),
          conversionRate: '35%',
          type: 'Email + Phone'
        },
        {
          id: '2',
          name: 'Nurture Campaign - Medium Tier',
          status: 'active',
          startDate: '2024-11-20',
          leadsTargeted: leads.filter(l => l.score_tier === 'Medium').length,
          conversions: Math.floor(leads.filter(l => l.score_tier === 'Medium').length * 0.18),
          conversionRate: '18%',
          type: 'Email Series'
        },
        {
          id: '3',
          name: 'October Show Villa Follow-up',
          status: 'completed',
          startDate: '2024-10-01',
          endDate: '2024-10-31',
          leadsTargeted: 156,
          conversions: 42,
          conversionRate: '27%',
          type: 'Phone + SMS'
        }
      ];
      setCampaigns(sampleCampaigns);
      localStorage.setItem('campaigns', JSON.stringify(sampleCampaigns));
    }
  }, [leads]);

  // Save campaigns to cache whenever they change
  useEffect(() => {
    if (campaigns.length > 0) {
      localStorage.setItem('campaigns', JSON.stringify(campaigns));
    }
  }, [campaigns]);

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

  // Performance metrics
  const teamMetrics = useMemo(() => {
    const totalLeads = leads.length;
    const highPriority = leads.filter(l => l.score_tier === 'High').length;
    const avgScore = leads.filter(l => l.score_probability).length > 0
      ? leads.reduce((sum, l) => sum + (l.score_probability || 0), 0) / leads.filter(l => l.score_probability).length
      : 0;

    const avgLeadAge = totalLeads > 0
      ? leads.reduce((sum, l) => sum + (l.lead_age_days || 0), 0) / totalLeads
      : 0;
    const avgResponseTime = `${avgLeadAge.toFixed(1)} days`;

    const targetAchievement = totalLeads > 0
      ? `${((highPriority / (totalLeads * 0.3)) * 100).toFixed(0)}%`
      : '0%';

    return {
      leadsProcessed: totalLeads,
      conversionRate: totalLeads > 0 ? ((highPriority / totalLeads) * 100).toFixed(1) : '0',
      avgResponseTime,
      qualityScore: (avgScore * 100).toFixed(0),
      targetAchievement
    };
  }, [leads]);

  // Performance radar data
  const radarData = useMemo(() => {
    if (leads.length === 0) return [];
    
    const highQualityLeads = leads.filter(l => l.score_tier === 'High').length;
    const leadQuality = (highQualityLeads / leads.length) * 100;
    
    const avgResponseTime = leads.filter(l => l.lead_age_days <= 1).length / leads.length * 100;
    
    const engagedLeads = leads.filter(l => (l.email_opens || 0) > 0 || (l.website_visits || 0) > 0).length;
    const engagement = (engagedLeads / leads.length) * 100;
    
    const highEngagement = leads.filter(l => (l.email_opens || 0) > 2 || (l.website_visits || 0) > 3).length;
    const followUp = (highEngagement / leads.length) * 100;
    
    const conversionRate = (highQualityLeads / leads.length) * 100;
    
    return [
      { metric: 'Lead Quality', value: Math.round(leadQuality), fullMark: 100 },
      { metric: 'Response Time', value: Math.round(avgResponseTime), fullMark: 100 },
      { metric: 'Conversion Rate', value: Math.round(conversionRate), fullMark: 100 },
      { metric: 'Engagement', value: Math.round(engagement), fullMark: 100 },
      { metric: 'Follow-up', value: Math.round(followUp), fullMark: 100 },
    ];
  }, [leads]);

  // Campaign performance over time
  const campaignTrends = useMemo(() => {
    return [
      { month: 'Aug', conversions: 32, leads: 120 },
      { month: 'Sep', conversions: 45, leads: 145 },
      { month: 'Oct', conversions: 42, leads: 156 },
      { month: 'Nov', conversions: highCount, leads: totalScored },
    ];
  }, [highCount, totalScored]);

  const generateBrief = () => {
    if (totalScored === 0) {
      return "No leads have been scored yet. Upload and score leads to see your campaign pulse.";
    }

    const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
    const avgHighScore = topLeads.length > 0 
      ? (topLeads.slice(0, highCount).reduce((sum, l) => sum + (l.score_probability || 0), 0) / highCount * 100).toFixed(0)
      : 0;

    let brief = `You have ${activeCampaigns} active campaign${activeCampaigns !== 1 ? 's' : ''} running with ${totalScored} scored leads. `;
    
    if (highCount > 0) {
      brief += `${highCount} ${highCount === 1 ? 'is' : 'are'} high priority with an average conversion probability of ${avgHighScore}%. `;
      brief += `Top signals include multiple show villa visits, finance pre-approvals, and strong engagement. Immediate outreach recommended.`;
    } else if (medCount > 0) {
      brief += `${medCount} show moderate interest. Focus on nurturing campaigns and follow-up emails.`;
    } else {
      brief += `Most leads are in early research phase. Consider educational content and gentle nurturing.`;
    }

    return brief;
  };

  const toggleCampaignStatus = (id: string) => {
    setCampaigns(prev => prev.map(c => 
      c.id === id 
        ? { ...c, status: c.status === 'active' ? 'completed' : 'active' as 'active' | 'completed' }
        : c
    ));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Campaign Results</h1>
        <p className="text-gray-500 mt-1">Track campaign performance and lead prioritization</p>
      </div>

      {/* AI-Generated Campaign Pulse */}
      <div className="bg-gradient-to-br from-primary-50 via-green-50 to-emerald-50 border-2 border-primary-200 rounded-xl p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-5">
          <Sparkles className="w-32 h-32 text-primary-900" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Sparkles className="w-5 h-5 text-primary-600" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Campaign Pulse</h2>
            <span className="ml-auto text-xs bg-white px-2 py-1 rounded-full text-gray-600 font-medium shadow-sm">
              AI Generated
            </span>
          </div>
          <p className="text-gray-800 leading-relaxed text-base">
            {generateBrief()}
          </p>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <KPICard 
          title="Leads Processed" 
          value={teamMetrics.leadsProcessed} 
          icon={Users}
          color="blue"
        />
        <KPICard 
          title="Conversion Rate" 
          value={`${teamMetrics.conversionRate}%`} 
          icon={Target}
          color="green"
        />
        <KPICard 
          title="Avg Response Time" 
          value={teamMetrics.avgResponseTime} 
          icon={Clock}
          color="purple"
        />
        <KPICard 
          title="Quality Score" 
          value={`${teamMetrics.qualityScore}/100`} 
          icon={Star}
          color="yellow"
        />
        <KPICard 
          title="Target Achievement" 
          value={teamMetrics.targetAchievement} 
          icon={Trophy}
          color="orange"
        />
      </div>

      {/* Campaign Status Cards */}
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
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 p-6 rounded-xl">
          <span className="text-blue-700 text-sm font-semibold uppercase tracking-wider">Active Campaigns</span>
          <div className="text-4xl font-bold text-blue-800 mt-2">{campaigns.filter(c => c.status === 'active').length}</div>
          <p className="text-blue-600 text-xs mt-1">Currently running</p>
        </div>
      </div>

      {/* Campaign List & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Campaign List */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary-600" /> Campaign History
            </h3>
            <span className="text-xs font-medium text-gray-500">Past & Active</span>
          </div>
          
          <div className="divide-y divide-gray-100">
            {campaigns.map((campaign) => (
              <div 
                key={campaign.id} 
                className="p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-gray-900">{campaign.name}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        campaign.status === 'active' ? 'bg-green-100 text-green-700' :
                        campaign.status === 'completed' ? 'bg-gray-100 text-gray-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {campaign.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Type</p>
                        <p className="font-medium text-gray-900">{campaign.type}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Duration</p>
                        <p className="font-medium text-gray-900">
                          {campaign.startDate} {campaign.endDate ? `- ${campaign.endDate}` : '- Present'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Leads Targeted</p>
                        <p className="font-medium text-gray-900">{campaign.leadsTargeted}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Conversions</p>
                        <p className="font-medium text-green-600">{campaign.conversions} ({campaign.conversionRate})</p>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => toggleCampaignStatus(campaign.id)}
                    className={`ml-4 p-2 rounded-lg transition-colors ${
                      campaign.status === 'active' 
                        ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    title={campaign.status === 'active' ? 'Pause Campaign' : 'Resume Campaign'}
                  >
                    {campaign.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Radar */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary-600" />
            Performance Score
          </h3>
          {radarData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar 
                    name="Performance" 
                    dataKey="value" 
                    stroke="#22c55e" 
                    fill="#22c55e" 
                    fillOpacity={0.6} 
                  />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No data available
            </div>
          )}
          
          {radarData.length > 0 && (() => {
            const avgScore = Math.round(radarData.reduce((sum, d) => sum + d.value, 0) / radarData.length);
            return (
              <div className="mt-4 p-3 bg-gradient-to-r from-primary-50 to-green-50 rounded-lg border border-primary-100">
                <p className="text-xs text-gray-600 mb-1">Overall Score</p>
                <p className="text-lg font-bold text-primary-700">{avgScore}/100</p>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Campaign Trends & Top Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Campaign Trends */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Trends</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={campaignTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="conversions" stroke="#22c55e" strokeWidth={2} name="Conversions" />
                <Line type="monotone" dataKey="leads" stroke="#3b82f6" strokeWidth={2} name="Total Leads" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Opportunities */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500 fill-orange-500" /> Top 5 Opportunities
            </h3>
          </div>
          
          <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
            {topLeads.slice(0, 5).length > 0 ? topLeads.slice(0, 5).map((lead, idx) => (
              <div 
                key={lead.id || idx} 
                className="p-3 hover:bg-primary-50 transition-colors flex items-center justify-between group cursor-pointer"
                onClick={() => setSelectedLead(lead)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-600 text-xs group-hover:bg-white group-hover:text-primary-600 transition-colors">
                    {idx + 1}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 text-sm group-hover:text-primary-700">{lead.Name}</h4>
                    <p className="text-xs text-gray-500">{lead.Company}</p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-sm font-bold text-green-600">{(lead.score_probability || 0).toFixed(0)}%</div>
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-gray-500 text-sm">
                No scored leads available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ title, value, icon: Icon, color }: any) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
      <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-sm text-gray-500 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
};

export default CampaignResultsPage;
