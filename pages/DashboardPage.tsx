import React from 'react';
import { useLeadStore } from '../store/useLeadStore';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { Users, TrendingUp, DollarSign, Target } from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { leads } = useLeadStore();

  const totalLeads = leads.length;
  const scoredLeads = leads.filter(l => l.score_tier);
  const highTier = scoredLeads.filter(l => l.score_tier === 'High').length;
  
  // Calculate average score
  const avgScore = scoredLeads.length 
    ? (scoredLeads.reduce((acc, curr) => acc + (curr.score_probability || 0), 0) / scoredLeads.length).toFixed(0)
    : 0;

  // Data for charts
  const tierData = [
    { name: 'High', value: highTier, color: '#16a34a' }, // primary-600
    { name: 'Medium', value: scoredLeads.filter(l => l.score_tier === 'Medium').length, color: '#ca8a04' }, // yellow-600 darker
    { name: 'Low', value: scoredLeads.filter(l => l.score_tier === 'Low').length, color: '#dc2626' }, // red-600
  ];

  // Real engagement data from buyers
  const activityData = React.useMemo(() => {
    if (leads.length === 0) {
      return [
        { name: 'Website Visits', value: 0 },
        { name: 'Email Opens', value: 0 },
        { name: 'Email Clicks', value: 0 },
        { name: 'Show Villa Visits', value: 0 },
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
        name: 'Show Villa', 
        value: Math.round(leads.reduce((sum, l) => sum + (l.display_village_visits || 0), 0) / leads.length)
      },
      { 
        name: 'Sales Calls', 
        value: Math.round(leads.reduce((sum, l) => sum + (l.sales_interactions || 0), 0) / leads.length)
      },
    ];
  }, [leads]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <div className="text-sm text-gray-500">Last updated: Just now</div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Buyers" value={totalLeads} icon={Users} color="text-emerald-600" bg="bg-emerald-50" />
        <StatCard title="Scored Buyers" value={scoredLeads.length} icon={Target} color="text-teal-600" bg="bg-teal-50" />
        <StatCard title="Avg. Conversion Probability" value={`${avgScore}%`} icon={TrendingUp} color="text-lime-600" bg="bg-lime-50" />
        <StatCard title="High-Value Pipeline" value={highTier} icon={DollarSign} color="text-green-600" bg="bg-green-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tier Distribution */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Buyer Quality Distribution</h3>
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
              No scored buyers yet.
            </div>
          )}
        </div>

        {/* Activity Chart */}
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
                  <Bar dataKey="value" name="Avg per Buyer" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No buyer data yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color, bg }: any) => (
  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-start justify-between hover:shadow-md transition-shadow">
    <div>
      <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
      <h4 className="text-2xl font-bold text-gray-900">{value}</h4>
    </div>
    <div className={`p-2 rounded-lg ${bg}`}>
      <Icon className={`w-5 h-5 ${color}`} />
    </div>
  </div>
);

export default DashboardPage;