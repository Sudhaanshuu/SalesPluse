import { GoogleGenerativeAI } from '@google/generative-ai';
import { Lead } from '../types';

const GEMINI_API_KEY = import.meta.env?.VITE_GEMINI_API_KEY || '';

if (!GEMINI_API_KEY) {
  console.warn('Gemini API key not found. Set VITE_GEMINI_API_KEY in .env file');
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export interface CampaignMessage {
  type: 'generic' | 'personalized_email' | 'personalized_sms';
  subject?: string;
  content: string;
  leadName?: string;
  leadEmail?: string;
}

export interface CampaignGenerationRequest {
  leads: Lead[];
  channel: 'email' | 'sms' | 'call';
  tone: 'friendly' | 'formal' | 'premium';
  campaignName: string;
  tier?: 'High' | 'Medium' | 'Low' | 'all';
  persona?: string;
}

export interface GeneratedCampaign {
  campaignName: string;
  genericMessage: CampaignMessage;
  personalizedMessages: CampaignMessage[];
  summary: {
    totalLeads: number;
    channel: string;
    tone: string;
    estimatedDeliveryTime: string;
  };
}

class GeminiService {
  private model;

  constructor() {
    this.model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  /**
   * Generate a generic campaign message template
   */
  async generateGenericMessage(
    channel: 'email' | 'sms' | 'call',
    tone: 'friendly' | 'formal' | 'premium',
    campaignName: string,
    tier?: string,
    persona?: string
  ): Promise<CampaignMessage> {
    const prompt = `
You are a real estate marketing expert. Generate a ${tone} ${channel} message template for a campaign called "${campaignName}".

Target Audience:
- Priority Tier: ${tier || 'All'}
- Buyer Persona: ${persona || 'General'}

Requirements:
${channel === 'email' ? '- Include a compelling subject line\n- Message should be 150-250 words\n- Include a clear call-to-action' : ''}
${channel === 'sms' ? '- Keep it under 160 characters\n- Include a short link placeholder [LINK]' : ''}
${channel === 'call' ? '- Create a call script with introduction, value proposition, and closing\n- Include objection handling tips' : ''}
- Use placeholders: [NAME], [PROJECT], [PRICE_RANGE], [UNIT_TYPE]
- Tone should be ${tone}
- Focus on real estate property investment

${channel === 'email' ? 'Format: Subject: [subject line]\n\nBody: [email body]' : 'Format: [message content]'}
`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      if (channel === 'email') {
        const subjectMatch = text.match(/Subject:\s*(.+?)(?:\n|$)/i);
        const subject = subjectMatch ? subjectMatch[1].trim() : 'Your Dream Home Awaits';
        const content = text.replace(/Subject:\s*.+?(?:\n|$)/i, '').trim();

        return {
          type: 'generic',
          subject,
          content
        };
      }

      return {
        type: 'generic',
        content: text.trim()
      };
    } catch (error) {
      console.error('Gemini API error:', error);
      return this.getFallbackGenericMessage(channel, tone);
    }
  }

  /**
   * Generate personalized messages for each lead
   */
  async generatePersonalizedMessages(
    leads: Lead[],
    channel: 'email' | 'sms' | 'call',
    tone: 'friendly' | 'formal' | 'premium',
    genericTemplate: string
  ): Promise<CampaignMessage[]> {
    const messages: CampaignMessage[] = [];

    // Process leads in batches to avoid rate limits
    const batchSize = 5;
    for (let i = 0; i < leads.length; i += batchSize) {
      const batch = leads.slice(i, i + batchSize);
      const batchPromises = batch.map(lead => 
        this.personalizeMessageForLead(lead, channel, tone, genericTemplate)
      );
      
      const batchResults = await Promise.all(batchPromises);
      messages.push(...batchResults);

      // Small delay between batches
      if (i + batchSize < leads.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return messages;
  }

  /**
   * Personalize a message for a specific lead
   */
  private async personalizeMessageForLead(
    lead: Lead,
    channel: 'email' | 'sms' | 'call',
    tone: 'friendly' | 'formal' | 'premium',
    genericTemplate: string
  ): Promise<CampaignMessage> {
    const leadContext = this.buildLeadContext(lead);

    const prompt = `
Personalize this ${channel} message for a specific lead using their profile data.

Generic Template:
${genericTemplate}

Lead Profile:
${leadContext}

Instructions:
- Replace placeholders with actual lead data
- Add 1-2 personalized sentences based on their interests and behavior
- Maintain the ${tone} tone
- Keep the core message structure
${channel === 'email' ? '- Include personalized subject line' : ''}
${channel === 'sms' ? '- Keep under 160 characters' : ''}

${channel === 'email' ? 'Format: Subject: [subject]\n\nBody: [personalized message]' : 'Format: [personalized message]'}
`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      if (channel === 'email') {
        const subjectMatch = text.match(/Subject:\s*(.+?)(?:\n|$)/i);
        const subject = subjectMatch 
          ? subjectMatch[1].trim() 
          : `${lead.Name}, Your Perfect Home Awaits`;
        const content = text.replace(/Subject:\s*.+?(?:\n|$)/i, '').trim();

        return {
          type: 'personalized_email',
          subject,
          content,
          leadName: lead.Name,
          leadEmail: lead.Email
        };
      }

      return {
        type: channel === 'sms' ? 'personalized_sms' : 'generic',
        content: text.trim(),
        leadName: lead.Name,
        leadEmail: lead.Email
      };
    } catch (error) {
      console.error('Personalization error for lead:', lead.Name, error);
      return this.getFallbackPersonalizedMessage(lead, channel, genericTemplate);
    }
  }

  /**
   * Generate complete campaign with generic and personalized messages
   */
  async generateCampaign(request: CampaignGenerationRequest): Promise<GeneratedCampaign> {
    // Step 1: Generate generic template
    const genericMessage = await this.generateGenericMessage(
      request.channel,
      request.tone,
      request.campaignName,
      request.tier,
      request.persona
    );

    // Step 2: Generate personalized messages for each lead
    const personalizedMessages = await this.generatePersonalizedMessages(
      request.leads,
      request.channel,
      request.tone,
      genericMessage.content
    );

    return {
      campaignName: request.campaignName,
      genericMessage,
      personalizedMessages,
      summary: {
        totalLeads: request.leads.length,
        channel: request.channel,
        tone: request.tone,
        estimatedDeliveryTime: this.calculateDeliveryTime(request.leads.length, request.channel)
      }
    };
  }

  /**
   * Build context string from lead data
   */
  private buildLeadContext(lead: Lead): string {
    const context = [];
    
    context.push(`Name: ${lead.Name || 'Valued Customer'}`);
    context.push(`Email: ${lead.Email || 'N/A'}`);
    context.push(`Persona: ${lead.persona || 'General Buyer'}`);
    context.push(`Project Interest: ${lead.project_interest || 'Various Projects'}`);
    context.push(`Price Range: ${lead.preferred_price_band || 'Flexible'}`);
    context.push(`Urgency: ${lead.urgency_level || 'Medium'}`);
    context.push(`Priority Tier: ${lead.score_tier || 'Medium'}`);
    
    // Behavioral insights
    if (lead.website_visits > 5) {
      context.push(`High website engagement (${lead.website_visits} visits)`);
    }
    if (lead.display_village_visits > 0) {
      context.push(`Visited show villa ${lead.display_village_visits} time(s)`);
    }
    if (lead.finance_preapproved === 1) {
      context.push('Finance pre-approved');
    }
    if (lead.brochure_downloaded === 1) {
      context.push('Downloaded brochure');
    }
    if (lead.booked_site_tour === 1) {
      context.push('Booked site tour');
    }

    return context.join('\n');
  }

  /**
   * Calculate estimated delivery time
   */
  private calculateDeliveryTime(leadCount: number, channel: string): string {
    if (channel === 'sms') {
      const minutes = Math.ceil(leadCount / 60); // 60 SMS per minute
      return `${minutes} minute${minutes > 1 ? 's' : ''}`;
    }
    if (channel === 'email') {
      const minutes = Math.ceil(leadCount / 20); // 20 emails per minute
      return `${minutes} minute${minutes > 1 ? 's' : ''}`;
    }
    return 'Immediate';
  }

  /**
   * Fallback messages when API fails
   */
  private getFallbackGenericMessage(
    channel: 'email' | 'sms' | 'call',
    tone: string
  ): CampaignMessage {
    if (channel === 'email') {
      return {
        type: 'generic',
        subject: 'Your Dream Home Awaits at [PROJECT]',
        content: `Dear [NAME],

We're excited to share exclusive opportunities at [PROJECT] that match your preferences for [UNIT_TYPE] in the [PRICE_RANGE] range.

Our premium collection offers exceptional value with modern amenities and prime location. 

Book your private viewing today and discover why [PROJECT] is the perfect choice for your next home.

Best regards,
Sales Team`
      };
    }

    if (channel === 'sms') {
      return {
        type: 'generic',
        content: 'Hi [NAME]! New units at [PROJECT] match your budget. Book viewing: [LINK]'
      };
    }

    return {
      type: 'generic',
      content: `Hello [NAME], this is [AGENT] from [PROJECT]. I noticed your interest in our [UNIT_TYPE] units. I'd love to share some exciting options in your [PRICE_RANGE] range. When would be a good time to chat?`
    };
  }

  private getFallbackPersonalizedMessage(
    lead: Lead,
    channel: string,
    template: string
  ): CampaignMessage {
    const personalized = template
      .replace(/\[NAME\]/g, lead.Name || 'Valued Customer')
      .replace(/\[PROJECT\]/g, lead.project_interest || 'Our Premium Collection')
      .replace(/\[PRICE_RANGE\]/g, lead.preferred_price_band || 'your budget')
      .replace(/\[UNIT_TYPE\]/g, lead.household_type || 'home');

    return {
      type: channel === 'email' ? 'personalized_email' : 'personalized_sms',
      subject: channel === 'email' ? `${lead.Name}, Your Perfect Home Awaits` : undefined,
      content: personalized,
      leadName: lead.Name,
      leadEmail: lead.Email
    };
  }
}

export const geminiService = new GeminiService();
