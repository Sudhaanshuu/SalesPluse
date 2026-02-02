# Gemini AI Campaign Service Guide

## Overview

The Gemini service integrates Google's Generative AI to create personalized marketing campaigns with both generic templates and individualized messages for each lead.

## Features

### 1. Generic Message Generation
- Creates campaign templates with placeholders
- Supports Email, SMS, and Call scripts
- Adjustable tone (friendly, formal, premium)
- Tier and persona-based targeting

### 2. Personalized Message Generation
- Generates unique messages for each lead
- Uses lead profile data (behavior, preferences, engagement)
- Maintains campaign consistency while personalizing content
- Batch processing to handle rate limits

### 3. Campaign Launch Integration
- Saves campaigns to localStorage
- Tracks campaign status (active, completed, draft)
- Displays in Campaign Results page
- Real-time campaign metrics

## Setup

### 1. Install Dependencies
```bash
npm install @google/generative-ai
```

### 2. Configure API Key
Add your Gemini API key to `.env`:
```
VITE_GEMINI_API_KEY=your_api_key_here
```

Get your API key from: https://makersuite.google.com/app/apikey

### 3. Environment Variables
The service uses Vite's environment variable system:
- Development: `.env` file
- Production: Set `VITE_GEMINI_API_KEY` in your hosting platform

## Usage

### Campaign Builder Page

1. **Configure Campaign**
   - Enter campaign name
   - Select channel (Email, SMS, Call)
   - Choose priority tier (High, Medium, Low, All)
   - Select buyer persona (optional)

2. **Generate Campaign**
   - Click "Generate AI Campaign"
   - Gemini creates:
     - Generic message template
     - Personalized messages for each lead
     - Campaign summary with metrics

3. **Review Messages**
   - View generic template with placeholders
   - Preview personalized messages (first 2 shown)
   - Check delivery time estimate

4. **Launch Campaign**
   - Click "Launch Campaign"
   - Campaign is saved and marked as active
   - Redirects to Campaign Results page

### Campaign Results Page

- View all campaigns (active, completed, draft)
- Track campaign performance
- See lead targeting and conversions
- Monitor campaign status

## API Reference

### `geminiService.generateCampaign(request)`

Generates a complete campaign with generic and personalized messages.

**Parameters:**
```typescript
{
  leads: Lead[];              // Array of leads to target
  channel: 'email' | 'sms' | 'call';
  tone: 'friendly' | 'formal' | 'premium';
  campaignName: string;       // Campaign identifier
  tier?: 'High' | 'Medium' | 'Low' | 'all';
  persona?: string;           // Optional persona filter
}
```

**Returns:**
```typescript
{
  campaignName: string;
  genericMessage: {
    type: 'generic';
    subject?: string;         // For email only
    content: string;
  };
  personalizedMessages: Array<{
    type: 'personalized_email' | 'personalized_sms';
    subject?: string;
    content: string;
    leadName?: string;
    leadEmail?: string;
  }>;
  summary: {
    totalLeads: number;
    channel: string;
    tone: string;
    estimatedDeliveryTime: string;
  };
}
```

### `geminiService.generateGenericMessage()`

Creates a generic message template.

**Parameters:**
- `channel`: 'email' | 'sms' | 'call'
- `tone`: 'friendly' | 'formal' | 'premium'
- `campaignName`: string
- `tier?`: string (optional)
- `persona?`: string (optional)

### `geminiService.generatePersonalizedMessages()`

Creates personalized messages for multiple leads.

**Parameters:**
- `leads`: Lead[]
- `channel`: 'email' | 'sms' | 'call'
- `tone`: 'friendly' | 'formal' | 'premium'
- `genericTemplate`: string

## Message Personalization

The service personalizes messages using:

### Lead Profile Data
- Name, Email, Company
- Buyer persona
- Project interest
- Price range preference
- Urgency level
- Priority tier

### Behavioral Signals
- Website visits
- Show villa visits
- Finance pre-approval status
- Brochure downloads
- Site tour bookings
- Email engagement

### Example Personalization

**Generic Template:**
```
Dear [NAME],

We're excited to share exclusive opportunities at [PROJECT] 
that match your preferences for [UNIT_TYPE] in the [PRICE_RANGE] range.

Book your private viewing today!
```

**Personalized Message:**
```
Dear Sarah Johnson,

We're excited to share exclusive opportunities at Riverside Gardens 
that match your preferences for 3-bedroom units in the $500K-$700K range.

I noticed you've visited our show villa twice and downloaded our brochure. 
Based on your interest in family-friendly layouts, I'd love to show you 
our new Garden View collection.

Book your private viewing today!
```

## Campaign Storage

Campaigns are stored in localStorage with this structure:

```typescript
{
  id: string;                 // Unique campaign ID
  name: string;               // Campaign name
  status: 'active' | 'completed' | 'draft';
  startDate: string;          // ISO date string
  endDate?: string;           // Optional end date
  leadsTargeted: number;      // Number of leads
  conversions: number;        // Successful conversions
  conversionRate: string;     // Percentage
  type: string;               // Channel type
  messages: number;           // Total messages
  genericMessage: CampaignMessage;
  personalizedMessages: CampaignMessage[];
}
```

## Error Handling

### Fallback Messages
If the Gemini API fails, the service provides fallback templates:

- **Email**: Professional template with placeholders
- **SMS**: Short, action-oriented message
- **Call**: Basic call script with introduction

### Rate Limiting
- Processes leads in batches of 5
- 1-second delay between batches
- Prevents API rate limit errors

### API Key Validation
- Warns if API key is missing
- Provides clear error messages
- Graceful degradation to fallbacks

## Best Practices

### 1. Campaign Naming
- Use descriptive names: "Q4 High Priority Email Nurture"
- Include tier, channel, and time period
- Keep under 50 characters

### 2. Lead Filtering
- Target specific tiers for better results
- Use persona filters for niche campaigns
- Start with smaller test campaigns

### 3. Message Tone
- **Friendly**: First-time buyers, warm leads
- **Formal**: Corporate clients, high-value leads
- **Premium**: Luxury properties, VIP clients

### 4. Channel Selection
- **Email**: Detailed information, multiple touchpoints
- **SMS**: Urgent offers, event reminders
- **Call**: High-priority leads, complex discussions

### 5. Testing
- Test with 5-10 leads first
- Review personalized messages
- Adjust tone and filters as needed

## Troubleshooting

### "Failed to generate campaign"
- Check API key in `.env` file
- Verify internet connection
- Check browser console for errors

### Messages not personalized
- Ensure leads have complete profile data
- Check lead behavioral signals
- Verify API key has sufficient quota

### Campaign not appearing in results
- Check localStorage in browser DevTools
- Verify campaign was launched (not just generated)
- Refresh the Campaign Results page

## Future Enhancements

- [ ] A/B testing for message variants
- [ ] Scheduled campaign delivery
- [ ] Real-time campaign analytics
- [ ] Multi-language support
- [ ] Integration with email service providers
- [ ] SMS gateway integration
- [ ] Campaign performance optimization
- [ ] Lead response tracking

## Support

For issues or questions:
1. Check browser console for errors
2. Verify API key configuration
3. Review lead data completeness
4. Test with fallback messages disabled
