import React, { useState, useRef, useEffect } from 'react';
import { Lead } from '../types';
import { Bot, Send, Loader2, Sparkles, User } from 'lucide-react';

interface Props {
  lead: Lead;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const LeadChatbot: React.FC<Props> = ({ lead }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Sample prompts
  const samplePrompts = [
    {
      text: "Explain this lead",
      prompt: `Explain why ${lead.Name} is scored as ${lead.score_tier || 'unscored'} priority and what makes them a good/bad prospect.`
    },
    {
      text: "Write the next best message",
      prompt: `Generate a personalized outreach message for ${lead.Name} based on their engagement signals and persona.`
    },
    {
      text: "What's their buying intent?",
      prompt: `Analyze ${lead.Name}'s buying intent based on their behavior: ${lead.display_village_visits} display visits, ${lead.email_clicks} email clicks, and ${lead.urgency_level} urgency.`
    }
  ];

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input.trim();
    if (!textToSend) return;

    const userMessage: Message = {
      role: 'user',
      content: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Simulate AI response (replace with actual API call)
      const response = await generateAIResponse(textToSend, lead);
      
      const assistantMessage: Message = {
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const generateAIResponse = async (prompt: string, lead: Lead): Promise<string> => {
    // Option 1: Use backend API (uncomment to enable)
    /*
    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead: lead,
          message: prompt,
          conversation_history: messages.map(m => ({ role: m.role, content: m.content }))
        })
      });
      const data = await response.json();
      return data.response;
    } catch (error) {
      console.error('API error:', error);
      // Fall back to local generation
    }
    */

    // Option 2: Local rule-based generation (current implementation)
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Generate contextual responses based on prompt keywords
    const lowerPrompt = prompt.toLowerCase();

    if (lowerPrompt.includes('explain') && lowerPrompt.includes('lead')) {
      const tier = lead.score_tier || 'unscored';
      const score = lead.score_probability ? (lead.score_probability * 100).toFixed(0) : 'N/A';
      
      let response = `**${lead.Name}** is classified as **${tier} priority** with a ${score}% conversion probability.\n\n`;
      
      if (tier === 'High') {
        response += `**Why they're a high-value prospect:**\n`;
        if (lead.display_village_visits >= 2) response += `• Visited show villa ${lead.display_village_visits} times - strong physical engagement\n`;
        if (lead.finance_preapproved === 1) response += `• Finance pre-approved - ready to invest\n`;
        if (lead.booked_site_tour === 1) response += `• Booked a private viewing - high intent signal\n`;
        if (lead.budget_match === 1) response += `• Budget aligns with available premium inventory\n`;
        response += `\n**Recommendation:** Immediate VIP outreach. They're ready to move forward.`;
      } else if (tier === 'Medium') {
        response += `**Why they're warm:**\n`;
        response += `• Showing moderate interest with ${lead.email_opens} email opens\n`;
        response += `• ${lead.website_visits} website visits indicate research phase\n`;
        response += `\n**Recommendation:** Nurture with premium content and personalized follow-up.`;
      } else {
        response += `**Why they're in early stage:**\n`;
        response += `• Limited engagement signals so far\n`;
        response += `• May need more time to research options\n`;
        response += `\n**Recommendation:** Add to nurture campaign and monitor for increased activity.`;
      }
      
      return response;
    }

    if (lowerPrompt.includes('message') || lowerPrompt.includes('outreach')) {
      const persona = lead.persona || 'buyer';
      let message = `**Suggested luxury message for ${lead.Name}:**\n\n`;
      message += `Dear ${lead.Name?.split(' ')[0]},\n\n`;
      
      if (lead.display_village_visits >= 2) {
        message += `It's wonderful to see you've visited our show villa ${lead.display_village_visits} times! `;
      }
      
      if (persona === 'FirstHomeBuyer') {
        message += `As a first-time buyer, I wanted to reach out personally to guide you through the investment process. We have some exceptional options in your preferred range`;
      } else if (persona === 'Upgrader') {
        message += `I noticed you're looking to upgrade. We have some outstanding premium properties that offer the enhanced space and luxury features you're seeking`;
      } else if (persona === 'Downsizer') {
        message += `Our premium low-maintenance residences are perfect for discerning buyers like yourself. Less upkeep, elevated lifestyle`;
      } else {
        message += `I wanted to personally reach out about ${lead.project_interest}. Based on your interest`;
      }
      
      message += `.\n\nWould you be available for a quick 15-minute call this week to discuss your specific needs?\n\nBest regards,\nSales Team`;
      
      return message;
    }

    if (lowerPrompt.includes('intent') || lowerPrompt.includes('buying')) {
      let response = `**Buying Intent Analysis for ${lead.Name}:**\n\n`;
      
      const intentScore = (
        (lead.display_village_visits * 15) +
        (lead.email_clicks * 5) +
        (lead.booked_site_tour ? 25 : 0) +
        (lead.finance_preapproved ? 30 : 0) +
        (lead.urgency_level === 'ReadyNow' ? 25 : 0)
      );
      
      if (intentScore > 70) {
        response += `🔥 **Very High Intent** (${intentScore}/100)\n\n`;
        response += `This lead is showing strong purchase signals:\n`;
      } else if (intentScore > 40) {
        response += `⚡ **Moderate Intent** (${intentScore}/100)\n\n`;
        response += `This lead is actively researching:\n`;
      } else {
        response += `💭 **Early Stage** (${intentScore}/100)\n\n`;
        response += `This lead is in discovery mode:\n`;
      }
      
      response += `• Display visits: ${lead.display_village_visits}\n`;
      response += `• Email engagement: ${lead.email_clicks} clicks from ${lead.email_opens} opens\n`;
      response += `• Urgency: ${lead.urgency_level}\n`;
      response += `• Finance status: ${lead.finance_preapproved ? 'Pre-approved ✓' : 'Not yet'}\n\n`;
      
      if (intentScore > 70) {
        response += `**Action:** Schedule immediate call or meeting. Strike while the iron is hot!`;
      } else if (intentScore > 40) {
        response += `**Action:** Send personalized follow-up and offer private viewing.`;
      } else {
        response += `**Action:** Continue nurturing with valuable content.`;
      }
      
      return response;
    }

    // Default contextual response
    return `I can help you understand **${lead.Name}**'s profile better. Here's what I know:\n\n` +
           `• **Persona:** ${lead.persona}\n` +
           `• **Score:** ${lead.score_probability ? (lead.score_probability * 100).toFixed(0) + '%' : 'Not scored'}\n` +
           `• **Engagement:** ${lead.website_visits} website visits, ${lead.email_opens} email opens\n` +
           `• **Project Interest:** ${lead.project_interest}\n\n` +
           `Try asking me to "explain this lead" or "write the next best message"!`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="bg-gradient-to-r from-primary-50 to-green-50 p-4 border-b border-primary-100">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            <Bot className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">AI Sales Assistant</h3>
            <p className="text-xs text-gray-600">Ask me anything about {lead.Name}</p>
          </div>
        </div>
      </div>

      {/* Sample Prompts (show when no messages) */}
      {messages.length === 0 && (
        <div className="p-4 space-y-3">
          <p className="text-sm text-gray-600 mb-3">Quick questions to get started:</p>
          {samplePrompts.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(sample.prompt)}
              className="w-full text-left p-3 bg-white border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-all text-sm text-gray-700 hover:text-primary-700 font-medium flex items-center gap-2 group"
            >
              <Sparkles className="w-4 h-4 text-gray-400 group-hover:text-primary-500" />
              {sample.text}
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
              msg.role === 'user' ? 'bg-primary-100' : 'bg-green-100'
            }`}>
              {msg.role === 'user' ? (
                <User className="w-4 h-4 text-primary-700" />
              ) : (
                <Bot className="w-4 h-4 text-green-700" />
              )}
            </div>
            <div className={`flex-1 ${msg.role === 'user' ? 'flex justify-end' : ''}`}>
              <div
                className={`inline-block max-w-[85%] p-3 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-primary-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-800'
                }`}
              >
                <div className="text-sm whitespace-pre-wrap leading-relaxed">
                  {msg.content.split('\n').map((line, i) => {
                    // Handle markdown-style bold
                    if (line.includes('**')) {
                      const parts = line.split('**');
                      return (
                        <p key={i} className={i > 0 ? 'mt-2' : ''}>
                          {parts.map((part, j) => 
                            j % 2 === 1 ? <strong key={j}>{part}</strong> : part
                          )}
                        </p>
                      );
                    }
                    return line ? <p key={i} className={i > 0 ? 'mt-2' : ''}>{line}</p> : <br key={i} />;
                  })}
                </div>
                <div className={`text-xs mt-1 ${msg.role === 'user' ? 'text-primary-100' : 'text-gray-400'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
              <Bot className="w-4 h-4 text-green-700" />
            </div>
            <div className="bg-white border border-gray-200 p-3 rounded-lg">
              <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about this lead..."
            disabled={loading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:cursor-not-allowed text-sm"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default LeadChatbot;
