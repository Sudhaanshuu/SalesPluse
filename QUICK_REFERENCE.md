# Gemini Campaign Service - Quick Reference Card

## 🚀 Quick Start (3 Steps)

### 1. Install & Configure
```bash
npm install
echo "VITE_GEMINI_API_KEY=your_key_here" > .env
```

### 2. Start Servers
```bash
# Terminal 1: Backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Terminal 2: Frontend
npm run dev
```

### 3. Test Campaign
1. Open http://localhost:3000
2. Go to Campaign Builder
3. Click "Generate AI Campaign"
4. Click "Launch Campaign"
5. View in Campaign Results

---

## 📋 Campaign Builder Workflow

```
Configure → Generate → Review → Launch → Results
```

### Configure
- Campaign name (optional)
- Channel: Email | SMS | Call
- Tier: High | Medium | Low | All
- Persona: Optional filter

### Generate
- Click "Generate AI Campaign"
- Wait 5-15 seconds
- AI creates generic + personalized messages

### Review
- Generic template preview
- First 2 personalized messages
- Campaign summary metrics

### Launch
- Click "Launch Campaign"
- Success confirmation
- Auto-redirect to results

### Results
- View all campaigns
- Track status (active/completed)
- Monitor performance

---

## 🔑 Environment Variables

```bash
# .env file
VITE_GEMINI_API_KEY=your_api_key_here
```

Get API key: https://makersuite.google.com/app/apikey

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `services/gemini.ts` | Core AI service |
| `pages/CampaignBuilderPage.tsx` | Campaign UI |
| `pages/CampaignResultsPage.tsx` | Results tracking |
| `.env` | API key config |
| `GEMINI_SERVICE_GUIDE.md` | Full documentation |
| `CAMPAIGN_USAGE_EXAMPLE.md` | User guide |

---

## 🎯 Message Types

### Email
- Subject line + body
- 150-250 words
- Professional formatting
- Clear CTA

### SMS
- Under 160 characters
- Short link placeholder
- Action-oriented
- Urgent tone

### Call
- Structured script
- Introduction + value prop
- Objection handling
- Clear closing

---

## 🎨 Tone Options

| Tone | Use Case | Example |
|------|----------|---------|
| **Friendly** | First-time buyers, warm leads | "Hi John, hope you're doing well..." |
| **Formal** | Corporate clients, high-value | "Dear Mr. Smith, we are pleased to..." |
| **Premium** | Luxury properties, VIP | "Good day, we would be delighted to..." |

---

## 🔍 Personalization Signals

### Profile Data
- Name, Email, Company
- Buyer persona
- Project interest
- Price range
- Urgency level

### Behavioral Data
- Website visits
- Show villa visits
- Finance pre-approval
- Brochure downloads
- Site tour bookings
- Email engagement

---

## ⚡ Performance

| Lead Count | Generation Time |
|------------|-----------------|
| 10 leads | ~5 seconds |
| 50 leads | ~15 seconds |
| 100 leads | ~30 seconds |

**Batch Processing**: 5 leads at a time, 1-second delay

---

## 🐛 Troubleshooting

### "Failed to generate campaign"
```bash
# Check API key
cat .env

# Restart server
npm run dev
```

### Messages not personalized
- Ensure leads have behavioral data
- Check lead scoring is complete
- Verify profile information

### Campaign not in results
- Click "Launch Campaign" (not just generate)
- Refresh Campaign Results page
- Check localStorage in DevTools

### Slow generation
- Normal for 50+ leads
- Wait for batch processing
- Consider smaller segments

---

## 📊 Campaign Storage

**Location**: Browser localStorage

**Structure**:
```typescript
{
  id: string;
  name: string;
  status: 'active' | 'completed' | 'draft';
  startDate: string;
  leadsTargeted: number;
  conversions: number;
  type: string;
  messages: number;
  genericMessage: {...};
  personalizedMessages: [{...}];
}
```

**Access**: DevTools → Application → Local Storage → `campaigns`

---

## 🔄 API Methods

### Generate Campaign
```typescript
const campaign = await geminiService.generateCampaign({
  leads: filteredLeads,
  channel: 'email',
  tone: 'friendly',
  campaignName: 'My Campaign',
  tier: 'High',
  persona: 'FirstHomeBuyer'
});
```

### Generate Generic Message
```typescript
const message = await geminiService.generateGenericMessage(
  'email',
  'friendly',
  'Campaign Name',
  'High',
  'FirstHomeBuyer'
);
```

### Generate Personalized Messages
```typescript
const messages = await geminiService.generatePersonalizedMessages(
  leads,
  'email',
  'friendly',
  genericTemplate
);
```

---

## ✅ Testing Checklist

- [ ] API key configured in `.env`
- [ ] Dev server restarted
- [ ] Leads uploaded and scored
- [ ] Campaign Builder accessible
- [ ] Campaign generates successfully
- [ ] Personalized messages show lead names
- [ ] Campaign launches without errors
- [ ] Campaign appears in results page
- [ ] Campaign status can be toggled
- [ ] No console errors

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| `GEMINI_SERVICE_GUIDE.md` | Complete technical reference |
| `CAMPAIGN_USAGE_EXAMPLE.md` | Step-by-step user guide |
| `IMPLEMENTATION_SUMMARY.md` | Development overview |
| `QUICK_REFERENCE.md` | This cheat sheet |
| `README.md` | Project overview |

---

## 🆘 Support

### Check These First
1. Browser console for errors
2. API key in `.env` file
3. Dev server running
4. Lead data complete

### External Resources
- Gemini API: https://ai.google.dev/docs
- Google AI Studio: https://makersuite.google.com/
- Project README: `README.md`

---

## 🎉 Success Indicators

✅ Campaign generates in under 30 seconds  
✅ Messages include lead-specific details  
✅ Generic template uses luxury language  
✅ Campaign appears in results after launch  
✅ No errors in browser console  
✅ Fallback works without API key  

---

## 🔮 Next Steps

### For Users
1. Get Gemini API key
2. Test with 10 leads
3. Review messages
4. Launch campaign
5. Monitor results

### For Developers
1. Review technical docs
2. Test error scenarios
3. Customize templates
4. Add new features
5. Integrate email/SMS

---

**Last Updated**: January 2026  
**Version**: 1.0.0  
**Status**: Production Ready ✅
