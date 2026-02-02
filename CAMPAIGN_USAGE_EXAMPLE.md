# Campaign Builder - Quick Start Guide

## How to Use the New Gemini Campaign Service

### Step 1: Set Up Your API Key

1. Get a Gemini API key from: https://makersuite.google.com/app/apikey
2. Open `.env` file in the project root
3. Add or update: `VITE_GEMINI_API_KEY=your_api_key_here`
4. Restart the development server

### Step 2: Navigate to Campaign Builder

1. Start the app: `npm run dev`
2. Click "Campaign Builder" in the sidebar
3. You'll see the campaign configuration form

### Step 3: Configure Your Campaign

**Campaign Name** (optional)
- Example: "Q4 High Priority Email Campaign"
- If left empty, auto-generates based on your selections

**Channel Selection**
- **Email**: Full messages with subject lines
- **SMS**: Short 160-character messages
- **Call**: Call scripts with talking points

**Target Audience**
- **Priority Tier**: High, Medium, Low, or All
- **Buyer Persona**: Filter by specific persona types

### Step 4: Generate Campaign

1. Click "Generate AI Campaign" button
2. Wait 5-15 seconds (depends on number of leads)
3. Review the generated content:
   - Generic message template
   - Personalized messages for each lead
   - Campaign summary with metrics

### Step 5: Review Generated Content

**Generic Message Template**
- Shows the base template with placeholders
- Used as foundation for personalization
- Can be reused for similar campaigns

**Personalized Messages**
- First 2 messages shown as preview
- Each message customized for individual lead
- Uses lead profile and behavioral data

**Campaign Summary**
- Total leads targeted
- Selected channel
- Estimated delivery time

### Step 6: Launch Campaign

1. Click "Launch Campaign" button
2. See success confirmation
3. Auto-redirects to Campaign Results page
4. Campaign appears in active campaigns list

### Step 7: View Campaign Results

**Campaign Results Page shows:**
- All campaigns (active, completed, draft)
- Campaign performance metrics
- Lead targeting breakdown
- Conversion tracking

**Campaign Actions:**
- Click pause/play icon to toggle status
- View campaign details
- Track conversions over time

## Example Workflow

### Scenario: High-Priority Email Campaign

```
1. Campaign Name: "November High-Value Outreach"
2. Channel: Email
3. Priority Tier: High
4. Buyer Persona: All
5. Click "Generate AI Campaign"
```

**Result:**
- Generic template created with professional tone
- 50 personalized emails generated (if 50 high-priority leads)
- Each email mentions specific lead interests
- Estimated delivery: 3 minutes

**Sample Generic Template:**
```
Subject: Your Dream Home Awaits at [PROJECT]

Dear [NAME],

We're excited to share exclusive opportunities at [PROJECT] 
that match your preferences for [UNIT_TYPE] in the [PRICE_RANGE] range.

Our premium collection offers exceptional value with modern 
amenities and prime location.

Book your private viewing today!

Best regards,
Sales Team
```

**Sample Personalized Email:**
```
Subject: Sarah, Your Dream Home Awaits at Riverside Gardens

Dear Sarah Johnson,

We're excited to share exclusive opportunities at Riverside Gardens 
that match your preferences for 3-bedroom units in the $500K-$700K range.

I noticed you've visited our show villa twice and are pre-approved 
for financing. Based on your interest in family-friendly layouts, 
I'd love to show you our new Garden View collection with spacious 
backyards and nearby schools.

Book your private viewing today!

Best regards,
Sales Team
```

## Tips for Best Results

### 1. Lead Data Quality
- Ensure leads have complete profile information
- More behavioral data = better personalization
- Update lead scores before creating campaigns

### 2. Campaign Targeting
- Start with smaller test campaigns (10-20 leads)
- Use tier filtering for focused outreach
- Persona filtering for niche campaigns

### 3. Channel Selection
- **Email**: Best for detailed information, multiple touchpoints
- **SMS**: Use for urgent offers, event reminders, quick follow-ups
- **Call**: High-priority leads requiring personal touch

### 4. Message Tone
- Friendly: First-time buyers, warm leads
- Formal: Corporate clients, high-value leads
- Premium: Luxury properties, VIP clients

### 5. Campaign Timing
- Review generated messages before launching
- Check personalization quality
- Verify lead contact information

## Troubleshooting

### "Failed to generate campaign"
**Solution:**
1. Check `.env` file has `VITE_GEMINI_API_KEY`
2. Restart dev server after adding API key
3. Verify API key is valid at Google AI Studio

### Messages look generic
**Solution:**
1. Ensure leads have behavioral data (visits, downloads, etc.)
2. Add more lead profile information
3. Try different persona/tier combinations

### Campaign not in results page
**Solution:**
1. Make sure you clicked "Launch Campaign" (not just generate)
2. Refresh the Campaign Results page
3. Check browser localStorage (DevTools > Application > Local Storage)

### Slow generation
**Solution:**
- Normal for large lead lists (50+ leads)
- Service processes in batches of 5
- Wait time: ~1-2 seconds per lead

## Testing Without API Key

If you don't have a Gemini API key yet, the service will:
1. Show a warning in console
2. Use fallback templates
3. Still create campaigns with basic personalization

**Fallback behavior:**
- Generic templates with placeholders
- Simple variable replacement for personalization
- No AI-generated content

## Next Steps

After launching your first campaign:

1. **Monitor Performance**
   - Check Campaign Results page
   - Track open rates and responses
   - Adjust future campaigns based on results

2. **Iterate and Improve**
   - Try different tones and channels
   - Test various tier/persona combinations
   - Refine messaging based on feedback

3. **Scale Up**
   - Start with small test campaigns
   - Gradually increase lead count
   - Create multiple campaigns for different segments

## Advanced Features (Coming Soon)

- A/B testing for message variants
- Scheduled campaign delivery
- Real-time analytics dashboard
- Multi-language support
- Email service provider integration
- SMS gateway integration
- Automated follow-up sequences
