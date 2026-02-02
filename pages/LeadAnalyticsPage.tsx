import React, { useMemo } from 'react';
import { useLeadStore } from '../store/useLeadStore';
import { TrendingUp, TrendingDown, Users, Target, Calendar, BarChart3, DollarSign } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Legend, PieChart, Pie, Cell } from 'recharts';

const LeadAnalyticsPage: React.FC = () => {
  const { leads } = useLeadStore();

  // Dashboard metrics
  const totalLeads = leads.length;
  const scoredLeads = leads.filter(l => l.score_tier);
  const highTier = scoredLeads.filter(l => l.score_tier === 'High').length;
  
  const avgScore = scoredLeads.length 
    ? (scoredLeads.reduce((acc, curr) => acc + (curr.score_probability || 0), 0) / scoredLeads.length).toFixed(0)
    : 0;

  // Tier distribution data
  const tierData = [
    { name: 'High', value: highTier, color: '#16a34a' },
    { name: 'Medium', value: scoredLeads.filter(l => l.score_tier === 'Medium').length, color: '#ca8a04' },
    { name: 'Low', value: scoredLeads.filter(l => l.score_tier === 'Low').length, color: '#dc2626' },
  ];

  // Average engagement data
  const activityData = useMemo(() => {
    if (leads.length === 0) {
      return [
        { name: 'Website', value: 0 },
        { name: 'Email Opens', value: 0 },
        { name: 'Email Clicks', value: 0 },
        { name: 'Display Visits', value: 0 },
        { name: 'Sales Calls', value: 0 },
      ];
    }

    return [
      { 
        name: 'Website', 
        value: Math.round(leads.reduce((sum, l) => sum + (l.website_visits || 0), 0) / leads.length)
      },
      { 
        name: 'Email Opens', 
        value: Math.round(leads.reduce((sum, l) => sum + (l.email_opens || 0), 0) / leads.length)
      },
      { 
        name: 'Email Clicks', 
        value: Math.round(leads.reduce((sum, l) => sum + (l.email_clicks || 0), 0) / leads.length)
      },
      { 
        name: 'Display Visits', 
        value: Math.round(leads.reduce((sum, l) => sum + (l.display_village_visits || 0), 0) / leads.length)
      },
      { 
        name: 'Sales Calls', 
        value: Math.round(leads.reduce((sum, l) => sum + (l.sales_interactions || 0), 0) / leads.length)
      },
    ];
  }, [leads]);

  // Persona distribution
  const personaData = useMemo(() => {
    const personas: Record<string, number> = {};
    leads.forEach(lead => {
      const persona = lead.persona || 'Unknown';
      personas[persona] = (personas[persona] || 0) + 1;
    });
    return Object.entries(personas).map(([name, value]) => ({ name, value }));
  }, [leads]);

  // Lead source analysis
  const sourceData = useMemo(() => {
    const sources: Record<string, { total: number; high: number; medium: number; low: number }> = {};
    leads.forEach(lead => {
      const source = lead.lead_source || 'Unknown';
      if (!sources[source]) {
        sources[source] = { total: 0, high: 0, medium: 0, low: 0 };
      }
      sources[source].total++;
      if (lead.score_tier === 'High') sources[source].high++;
      if (lead.score_tier === 'Medium') sources[source].medium++;
      if (lead.score_tier === 'Low') sources[source].low++;
    });
    return Object.entries(sources).map(([name, data]) => ({ name, ...data }));
  }, [leads]);

  // Engagement trends (simulated weekly data)
  const engagementTrends = useMemo(() => {
    if (leads.length === 0) return [];
    
    return [
      { week: 'Week 1', visits: 45, emails: 120, calls: 30 },
      { week: 'Week 2', visits: 52, emails: 135, calls: 38 },
      { week: 'Week 3', visits: 48, emails: 128, calls: 35 },
      { week: 'Week 4', visits: 61, emails: 145, calls: 42 },
    ];
  }, [leads]);

  // Conversion funnel
  const funnelData = useMemo(() => {
    const totalLeads = leads.length;
    const engaged = leads.filter(l => l.email_opens > 0 || l.website_visits > 0).length;
    const qualified = leads.filter(l => l.score_tier === 'High' || l.score_tier === 'Medium').length;
    const hot = leads.filter(l => l.score_tier === 'High').length;
    
    return [
      { stage: 'Total Leads', count: totalLeads, percentage: 100 },
      { stage: 'Engaged', count: engaged, percentage: totalLeads ? (engaged / totalLeads * 100).toFixed(0) : 0 },
      { stage: 'Qualified', count: qualified, percentage: totalLeads ? (qualified / totalLeads * 100).toFixed(0) : 0 },
      { stage: 'Hot Leads', count: hot, percentage: totalLeads ? (hot / totalLeads * 100).toFixed(0) : 0 },
    ];
  }, [leads]);

  // Key metrics
  const avgEngagement = useMemo(() => {
    if (leads.length === 0) return 0;
    const total = leads.reduce((sum, l) => sum + (l.website_visits || 0) + (l.email_opens || 0), 0);
    return (total / leads.length).toFixed(1);
  }, [leads]);

  const conversionRate = useMemo(() => {
    if (leads.length === 0) return 0;
    const high = leads.filter(l => l.score_tier === 'High').length;
    return ((high / leads.length) * 100).toFixed(1);
  }, [leads]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Lead Analytics & Overview</h1>
        <p className="text-gray-500 mt-1">Comprehensive insights into lead behavior and performance</p>
      </div>

      {/* Key Metrics - Combined Dashboard + Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard 
          title="Total Leads" 
          value={totalLeads} 
          change="+12%" 
          trend="up"
          icon={Users}
        />
        <MetricCard 
          title="Scored Leads" 
          value={scoredLeads.length} 
          change="+8%" 
          trend="up"
          icon={Target}
        />
        <MetricCard 
          title="Avg Win Probability" 
          value={`${avgScore}%`} 
          change="+5%" 
          trend="up"
          icon={TrendingUp}
        />
        <MetricCard 
          title="High Value Pipeline" 
          value={highTier} 
          change="+15%" 
          trend="up"
          icon={DollarSign}
        />
      </div>

      {/* First Row - Overview Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Quality Distribution */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Lead Quality Distribution</h3>
          {scoredLeads.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={tierData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {tierData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 mt-4">
                {tierData.map(t => (
                  <div key={t.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: t.color }}></div>
                    <span className="text-sm text-gray-600">{t.name} ({t.value})</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No scored leads yet.
            </div>
          )}
        </div>

        {/* Average Engagement Metrics */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Average Engagement Metrics</h3>
          {leads.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: '#f0fdf4'}} />
                  <Bar dataKey="value" name="Avg per Lead" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No lead data yet.
            </div>
          )}
        </div>
      </div>

      {/* Second Row - Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement Trends */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary-600" />
            Engagement Trends
          </h3>
          {engagementTrends.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={engagementTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="visits" stroke="#22c55e" strokeWidth={2} name="Display Visits" />
                  <Line type="monotone" dataKey="emails" stroke="#3b82f6" strokeWidth={2} name="Email Opens" />
                  <Line type="monotone" dataKey="calls" stroke="#f59e0b" strokeWidth={2} name="Sales Calls" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No data available
            </div>
          )}
        </div>

        {/* Lead Source Performance */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Lead Source Quality</h3>
          {sourceData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sourceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="high" stackId="a" fill="#22c55e" name="High" />
                  <Bar dataKey="medium" stackId="a" fill="#eab308" name="Medium" />
                  <Bar dataKey="low" stackId="a" fill="#ef4444" name="Low" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Third Row - Persona & Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Buyer Persona Distribution */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Buyer Persona Mix</h3>
          {personaData.length > 0 ? (
            <div className="space-y-3">
              {personaData.map((persona, idx) => {
                const total = personaData.reduce((sum, p) => sum + p.value, 0);
                const percentage = ((persona.value / total) * 100).toFixed(0);
                return (
                  <div key={idx}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700">{persona.name}</span>
                      <span className="text-gray-500">{persona.value} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div 
                        className="bg-primary-600 h-2 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400">
              No persona data
            </div>
          )}
        </div>

        {/* Conversion Funnel */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversion Funnel</h3>
          <div className="space-y-4">
            {funnelData.map((stage, idx) => (
              <div key={idx} className="relative">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium text-gray-700">{stage.stage}</span>
                  <span className="text-gray-500">{stage.count} ({stage.percentage}%)</span>
                </div>
                <div 
                  className="bg-gradient-to-r from-primary-500 to-green-500 rounded-lg p-3 text-white font-semibold text-center transition-all"
                  style={{ 
                    width: `${stage.percentage}%`,
                    minWidth: '80px'
                  }}
                >
                  {stage.percentage}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, change, trend, icon: Icon }: any) => (
  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
    <div className="flex items-start justify-between mb-2">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <div className={`p-2 rounded-lg ${trend === 'up' ? 'bg-green-50' : 'bg-red-50'}`}>
        <Icon className={`w-4 h-4 ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`} />
      </div>
    </div>
    <h4 className="text-2xl font-bold text-gray-900 mb-1">{value}</h4>
    <div className="flex items-center gap-1">
      {trend === 'up' ? (
        <TrendingUp className="w-3 h-3 text-green-600" />
      ) : (
        <TrendingDown className="w-3 h-3 text-red-600" />
      )}
      <span className={`text-xs font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
        {change}
      </span>
      <span className="text-xs text-gray-500">vs last period</span>
    </div>
  </div>
);

export default LeadAnalyticsPage;
