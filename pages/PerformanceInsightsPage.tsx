import React, { useMemo } from 'react';
import { useLeadStore } from '../store/useLeadStore';
import { Trophy, Target, Clock, TrendingUp, Award, Zap, Star, Users } from 'lucide-react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';

const PerformanceInsightsPage: React.FC = () => {
  const { leads } = useLeadStore();

  // Team performance metrics - calculated from actual leads
  const teamMetrics = useMemo(() => {
    const totalLeads = leads.length;
    const highPriority = leads.filter(l => l.score_tier === 'High').length;
    const avgScore = leads.filter(l => l.score_probability).length > 0
      ? leads.reduce((sum, l) => sum + (l.score_probability || 0), 0) / leads.filter(l => l.score_probability).length
      : 0;

    // Calculate average lead age as a proxy for response time
    const avgLeadAge = totalLeads > 0
      ? leads.reduce((sum, l) => sum + (l.lead_age_days || 0), 0) / totalLeads
      : 0;
    const avgResponseTime = `${avgLeadAge.toFixed(1)} days`;

    // Calculate target achievement based on high-quality leads vs total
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

  // Performance radar data - calculated from actual leads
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

  // Top performers - calculated from lead sources
  const topPerformers = useMemo(() => {
    if (leads.length === 0) return [];
    
    const sourceStats: Record<string, { total: number; high: number }> = {};
    leads.forEach(lead => {
      const source = lead.lead_source || 'Unknown';
      if (!sourceStats[source]) {
        sourceStats[source] = { total: 0, high: 0 };
      }
      sourceStats[source].total++;
      if (lead.score_tier === 'High') {
        sourceStats[source].high++;
      }
    });
    
    return Object.entries(sourceStats)
      .map(([name, stats]) => ({
        name,
        conversions: stats.high,
        leads: stats.total,
        rate: `${((stats.high / stats.total) * 100).toFixed(0)}%`,
        avatar: name.substring(0, 2).toUpperCase()
      }))
      .sort((a, b) => b.conversions - a.conversions)
      .slice(0, 4);
  }, [leads]);

  // Activity timeline - based on recent lead activity
  const recentActivity = useMemo(() => {
    if (leads.length === 0) return [];
    
    const activities: Array<{ time: string; action: string; agent: string; type: string }> = [];
    
    // Get recent high-scoring leads
    const recentHighLeads = leads
      .filter(l => l.score_tier === 'High' && l.lead_age_days <= 7)
      .slice(0, 2);
    
    recentHighLeads.forEach((lead, idx) => {
      activities.push({
        time: `${idx * 30 + 10} mins ago`,
        action: `High-priority lead identified: ${lead.company_name || 'Unknown Company'}`,
        agent: lead.lead_source || 'System',
        type: 'success'
      });
    });
    
    // Get highly engaged leads
    const engagedLeads = leads
      .filter(l => (l.email_opens || 0) > 3 || (l.website_visits || 0) > 5)
      .slice(0, 2);
    
    engagedLeads.forEach((lead, idx) => {
      activities.push({
        time: `${idx + 2} hours ago`,
        action: `High engagement detected: ${lead.company_name || 'Unknown Company'}`,
        agent: 'AI System',
        type: 'warning'
      });
    });
    
    // Add general activity
    if (leads.length > 0) {
      activities.push({
        time: '3 hours ago',
        action: `Analyzed ${leads.length} leads in database`,
        agent: 'System',
        type: 'info'
      });
    }
    
    return activities.slice(0, 5);
  }, [leads]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Performance Insights</h1>
        <p className="text-gray-500 mt-1">Track team performance and conversion metrics</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Radar */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary-600" />
            Team Performance Overview
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar 
                  name="Current Performance" 
                  dataKey="value" 
                  stroke="#22c55e" 
                  fill="#22c55e" 
                  fillOpacity={0.6} 
                />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 grid grid-cols-3 gap-4">
            {radarData.length > 0 && (() => {
              const sorted = [...radarData].sort((a, b) => b.value - a.value);
              const strongest = sorted[0];
              const weakest = sorted[sorted.length - 1];
              const avgScore = Math.round(radarData.reduce((sum, d) => sum + d.value, 0) / radarData.length);
              
              return (
                <>
                  <div className="text-center p-3 bg-green-50 rounded-lg border border-green-100">
                    <p className="text-xs text-gray-600 mb-1">Strengths</p>
                    <p className="text-sm font-semibold text-green-700">{strongest.metric}</p>
                  </div>
                  <div className="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                    <p className="text-xs text-gray-600 mb-1">Needs Improvement</p>
                    <p className="text-sm font-semibold text-yellow-700">{weakest.metric}</p>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-xs text-gray-600 mb-1">Overall Score</p>
                    <p className="text-sm font-semibold text-blue-700">{avgScore}/100</p>
                  </div>
                </>
              );
            })()}
          </div>
        </div>

        {/* Top Performers */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-500" />
            Top Performers
          </h3>
          <div className="space-y-3">
            {topPerformers.map((performer, idx) => (
              <div 
                key={idx} 
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm">
                      {performer.avatar}
                    </div>
                    {idx === 0 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center">
                        <Trophy className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 text-sm">{performer.name}</p>
                    <p className="text-xs text-gray-500">{performer.leads} leads handled</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600 text-sm">{performer.conversions}</p>
                  <p className="text-xs text-gray-500">{performer.rate}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-gradient-to-r from-primary-50 to-green-50 rounded-lg border border-primary-100">
            <p className="text-xs text-gray-600 mb-1">Overall Average</p>
            <p className="text-lg font-bold text-primary-700">
              {topPerformers.length > 0 
                ? `${(topPerformers.reduce((sum, p) => sum + parseInt(p.rate), 0) / topPerformers.length).toFixed(1)}% conversion rate`
                : 'No data'}
            </p>
          </div>
        </div>
      </div>

      {/* Activity Feed & Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {recentActivity.map((activity, idx) => (
              <div key={idx} className="flex gap-3 items-start pb-3 border-b border-gray-100 last:border-0">
                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                  activity.type === 'success' ? 'bg-green-500' :
                  activity.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                }`} />
                <div className="flex-1">
                  <p className="text-sm text-gray-900 font-medium">{activity.action}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">{activity.agent}</span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-400">{activity.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Goals & Targets */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary-600" />
            Monthly Goals
          </h3>
          <div className="space-y-4">
            <GoalProgress 
              title="Lead Conversions" 
              current={leads.filter(l => l.score_tier === 'High').length} 
              target={Math.max(100, Math.round(leads.length * 0.3))} 
              unit="leads"
            />
            <GoalProgress 
              title="Avg Lead Age" 
              current={leads.length > 0 ? parseFloat((leads.reduce((sum, l) => sum + (l.lead_age_days || 0), 0) / leads.length).toFixed(1)) : 0} 
              target={30} 
              unit="days"
              inverse
            />
            <GoalProgress 
              title="Engagement Rate" 
              current={leads.length > 0 ? Math.round((leads.filter(l => (l.email_opens || 0) > 0 || (l.website_visits || 0) > 0).length / leads.length) * 100) : 0} 
              target={80} 
              unit="%"
            />
            <GoalProgress 
              title="Quality Score" 
              current={leads.length > 0 ? parseFloat(((leads.reduce((sum, l) => sum + (l.score_probability || 0), 0) / leads.length) * 5).toFixed(1)) : 0} 
              target={4.0} 
              unit="/5"
            />
          </div>

          {leads.length > 0 && (() => {
            const highLeads = leads.filter(l => l.score_tier === 'High').length;
            const target = Math.max(100, Math.round(leads.length * 0.3));
            const progress = Math.round((highLeads / target) * 100);
            const isOnTrack = progress >= 70;
            
            return (
              <div className={`mt-6 p-4 bg-gradient-to-br rounded-lg border ${
                isOnTrack 
                  ? 'from-green-50 to-emerald-50 border-green-200' 
                  : 'from-yellow-50 to-orange-50 border-yellow-200'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className={`w-5 h-5 ${isOnTrack ? 'text-green-600' : 'text-yellow-600'}`} />
                  <h4 className={`font-semibold ${isOnTrack ? 'text-green-900' : 'text-yellow-900'}`}>
                    {isOnTrack ? 'On Track!' : 'Needs Attention'}
                  </h4>
                </div>
                <p className={`text-sm ${isOnTrack ? 'text-green-700' : 'text-yellow-700'}`}>
                  You're {progress}% towards your monthly target. {isOnTrack ? 'Keep up the great work!' : 'Focus on high-quality leads.'}
                </p>
              </div>
            );
          })()}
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

const GoalProgress = ({ title, current, target, unit, inverse = false }: any) => {
  const percentage = inverse 
    ? Math.min(100, ((target / current) * 100))
    : Math.min(100, ((current / target) * 100));
  
  const isOnTrack = inverse ? current <= target : current >= target * 0.8;

  return (
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span className="font-medium text-gray-700">{title}</span>
        <span className="text-gray-500">
          {current} / {target} {unit}
        </span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div 
          className={`h-2 rounded-full transition-all ${
            isOnTrack ? 'bg-green-500' : 'bg-yellow-500'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default PerformanceInsightsPage;
