import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLeadStore } from '../store/useLeadStore';
import { geminiService, GeneratedCampaign } from '../services/gemini';
import { Wand2, Mail, MessageSquare, Phone, Users, Target, Calendar, Send, Sparkles, CheckCircle, Loader2 } from 'lucide-react';

const CampaignBuilderPage: React.FC = () => {
  const { leads } = useLeadStore();
  const navigate = useNavigate();
  const [selectedChannel, setSelectedChannel] = useState<'email' | 'sms' | 'call'>('email');
  const [selectedTier, setSelectedTier] = useState<'all' | 'High' | 'Medium' | 'Low'>('all');
  const [selectedPersona, setSelectedPersona] = useState<string>('all');
  const [campaignName, setCampaignName] = useState('');
  const [generatedCampaign, setGeneratedCampaign] = useState<GeneratedCampaign | null>(null);
  const [loading, setLoading] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [launched, setLaunched] = useState(false);

  const filteredLeads = leads.filter(lead => {
    if (selectedTier !== 'all' && lead.score_tier !== selectedTier) return false;
    if (selectedPersona !== 'all' && lead.persona !== selectedPersona) return false;
    return true;
  });

  const personas = Array.from(new Set(leads.map(l => l.persona).filter(Boolean)));

  const generateCampaign = async () => {
    setLoading(true);
    setLaunched(false);
    
    try {
      const campaign = await geminiService.generateCampaign({
        leads: filteredLeads,
        channel: selectedChannel,
        tone: 'friendly',
        campaignName: campaignName || `${selectedTier} Priority ${selectedChannel.toUpperCase()} Campaign`,
        tier: selectedTier !== 'all' ? selectedTier : undefined,
        persona: selectedPersona !== 'all' ? selectedPersona : undefined
      });

      setGeneratedCampaign(campaign);
    } catch (error) {
      console.error('Campaign generation error:', error);
      alert('Failed to generate campaign. Please check your Gemini API key.');
    } finally {
      setLoading(false);
    }
  };

  const launchCampaign = async () => {
    if (!generatedCampaign) return;

    setLaunching(true);

    // Simulate campaign launch
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Save campaign to localStorage
    const newCampaign = {
      id: Date.now().toString(),
      name: generatedCampaign.campaignName,
      status: 'active' as const,
      startDate: new Date().toISOString().split('T')[0],
      leadsTargeted: generatedCampaign.summary.totalLeads,
      conversions: 0,
      conversionRate: '0%',
      type: `${generatedCampaign.summary.channel.charAt(0).toUpperCase() + generatedCampaign.summary.channel.slice(1)} Campaign`,
      messages: generatedCampaign.personalizedMessages.length,
      genericMessage: generatedCampaign.genericMessage,
      personalizedMessages: generatedCampaign.personalizedMessages
    };

    const existingCampaigns = JSON.parse(localStorage.getItem('campaigns') || '[]');
    localStorage.setItem('campaigns', JSON.stringify([newCampaign, ...existingCampaigns]));

    setLaunching(false);
    setLaunched(true);

    // Redirect to campaign results after 2 seconds
    setTimeout(() => {
      navigate('/campaign-results');
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">AI Campaign Builder</h1>
        <p className="text-gray-500 mt-1">Create targeted, multi-touch campaigns in minutes</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Campaign Configuration */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary-600" />
              Campaign Setup
            </h3>

            <div className="space-y-4">
              {/* Campaign Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Campaign Name</label>
                <input
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="e.g., Q4 High Priority Email Nurture"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              {/* Channel Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Channel</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'email', icon: Mail, label: 'Email' },
                    { value: 'sms', icon: MessageSquare, label: 'SMS' },
                    { value: 'call', icon: Phone, label: 'Call' }
                  ].map((channel) => (
                    <button
                      key={channel.value}
                      onClick={() => setSelectedChannel(channel.value as any)}
                      className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                        selectedChannel === channel.value
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}
                    >
                      <channel.icon className="w-5 h-5" />
                      <span className="text-sm font-medium">{channel.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Audience */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority Tier</label>
                  <select
                    value={selectedTier}
                    onChange={(e) => setSelectedTier(e.target.value as any)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="all">All Tiers</option>
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Buyer Persona</label>
                  <select
                    value={selectedPersona}
                    onChange={(e) => setSelectedPersona(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="all">All Personas</option>
                    {personas.map(persona => (
                      <option key={persona} value={persona}>{persona}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={generateCampaign}
                disabled={loading || filteredLeads.length === 0}
                className="w-full bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary-500/30"
              >
                {loading ? (
                  <>
                    <Wand2 className="w-5 h-5 animate-spin" />
                    Generating Campaign...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate AI Campaign
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Generated Campaign Preview */}
          {generatedCampaign && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border-2 border-green-200 shadow-lg animate-in slide-in-from-bottom-4 duration-500">
              {launched ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Campaign Launched Successfully!</h3>
                  <p className="text-gray-600 mb-4">
                    {generatedCampaign.summary.totalLeads} personalized messages are being sent
                  </p>
                  <p className="text-sm text-gray-500">Redirecting to Campaign Results...</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-green-600" />
                      {generatedCampaign.campaignName}
                    </h3>
                    <span className="px-3 py-1 bg-white rounded-full text-xs font-bold text-green-700 border border-green-200">
                      AI Generated
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-white p-3 rounded-lg border border-green-100">
                      <p className="text-xs text-gray-500 mb-1">Target Leads</p>
                      <p className="text-xl font-bold text-gray-900">{generatedCampaign.summary.totalLeads}</p>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-green-100">
                      <p className="text-xs text-gray-500 mb-1">Channel</p>
                      <p className="text-xl font-bold text-gray-900 capitalize">{generatedCampaign.summary.channel}</p>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-green-100">
                      <p className="text-xs text-gray-500 mb-1">Delivery Time</p>
                      <p className="text-xl font-bold text-gray-900">{generatedCampaign.summary.estimatedDeliveryTime}</p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-lg border border-green-100 mb-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-primary-600" />
                      Generic Message Template
                    </h4>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      {generatedCampaign.genericMessage.subject && (
                        <p className="font-medium text-gray-900 text-sm mb-2">
                          Subject: {generatedCampaign.genericMessage.subject}
                        </p>
                      )}
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {generatedCampaign.genericMessage.content.substring(0, 200)}...
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-lg border border-green-100 mb-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary-600" />
                      Personalized Messages
                    </h4>
                    <p className="text-sm text-gray-600 mb-3">
                      {generatedCampaign.personalizedMessages.length} unique messages generated for each lead
                    </p>
                    {generatedCampaign.personalizedMessages.slice(0, 2).map((msg, idx) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded-lg mb-2">
                        <p className="text-xs font-semibold text-gray-500 mb-1">
                          To: {msg.leadName} ({msg.leadEmail})
                        </p>
                        {msg.subject && (
                          <p className="font-medium text-gray-900 text-sm mb-1">
                            Subject: {msg.subject}
                          </p>
                        )}
                        <p className="text-sm text-gray-700">
                          {msg.content.substring(0, 150)}...
                        </p>
                      </div>
                    ))}
                    {generatedCampaign.personalizedMessages.length > 2 && (
                      <p className="text-xs text-gray-500 text-center mt-2">
                        + {generatedCampaign.personalizedMessages.length - 2} more personalized messages
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button 
                      onClick={launchCampaign}
                      disabled={launching}
                      className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {launching ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Launching Campaign...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Launch Campaign
                        </>
                      )}
                    </button>
                    <button 
                      onClick={() => setGeneratedCampaign(null)}
                      className="px-6 bg-white border border-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                    >
                      Edit
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Audience Summary */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-600" />
              Target Audience
            </h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-primary-50 rounded-lg border border-primary-100">
                <p className="text-sm text-gray-600 mb-1">Total Leads</p>
                <p className="text-3xl font-bold text-primary-700">{filteredLeads.length}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Tier Breakdown</p>
                <div className="space-y-2">
                  {['High', 'Medium', 'Low'].map(tier => {
                    const count = filteredLeads.filter(l => l.score_tier === tier).length;
                    return (
                      <div key={tier} className="flex justify-between text-sm">
                        <span className="text-gray-600">{tier}</span>
                        <span className="font-semibold text-gray-900">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedPersona !== 'all' && (
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-xs text-blue-600 font-medium mb-1">Persona Filter Active</p>
                  <p className="text-sm text-blue-900 font-semibold">{selectedPersona}</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-5 rounded-xl border border-amber-200">
            <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              AI Recommendations
            </h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex gap-2">
                <span className="text-amber-600">•</span>
                <span>Best send time: Tuesday 10 AM</span>
              </li>
              <li className="flex gap-2">
                <span className="text-amber-600">•</span>
                <span>Include personalized unit recommendations</span>
              </li>
              <li className="flex gap-2">
                <span className="text-amber-600">•</span>
                <span>Follow up within 48 hours of engagement</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignBuilderPage;
