# Message Personalization Update

## What Changed

The message generation feature now uses **actual customer details** to create highly personalized SMS, email, and call scripts that make each lead feel valued and recognized.

## Key Personalization Features

### 1. **Customer Name & Company**
- Uses the lead's actual first name (e.g., "Hi Sarah" instead of "Hi there")
- Includes company name in premium tone messages
- Fallback to "Valued Client" if name not available

### 2. **Persona-Based Context**
Messages adapt based on buyer persona:
- **FirstHomeBuyer**: "As a first-time buyer, we understand this is an exciting milestone"
- **Upgrader**: "We know you're looking to upgrade to something truly exceptional"
- **Downsizer**: "We appreciate you're seeking a refined, low-maintenance lifestyle"
- **Investor**: "As a savvy investor, you recognize the value of premium real estate"

### 3. **Behavioral Engagement Tracking**
Messages reference specific actions the customer took:
- "You've visited our show villa 3 times, showing genuine interest"
- "You booked a private viewing with us"
- "You're finance pre-approved and ready to move forward"
- "Your investment criteria perfectly align with our Premium collection"
- "You downloaded our exclusive property brochure"
- "You've been actively engaging with our communications"
- "You attended our exclusive buyer event"

### 4. **Urgency-Based Messaging**
- **ReadyNow**: "Given your immediate timeline, we want to ensure you don't miss out on the best opportunities"
- **Within3Months**: "With your 3-month timeline, now is the perfect time to explore your options"

### 5. **Tier-Based Call-to-Action**
- **High Tier**: VIP consultation, exclusive pre-launch benefits, immediate action
- **Medium Tier**: Supportive research assistance, personalized consultation
- **Low Tier**: Gentle information offering, no pressure

### 6. **Price Band Matching**
- References the customer's preferred price band in messages
- "Our Premium collection offers exactly what discerning buyers like yourself are seeking"

## Example Outputs

### Email Example (High Tier Investor)
```
Subject: Re: Your Interest in Luxury Waterfront Villas

Dear Michael from ABC Investments,

I hope this message finds you well. I'm reaching out personally because you've visited our show villa 3 times, showing genuine interest, you booked a private viewing with us, and you're finance pre-approved and ready to move forward.

As a savvy investor, you recognize the value of premium real estate. Based on your preferences and engagement, I believe Luxury Waterfront Villas could be an exceptional match for your investment goals. Our Premium collection offers exactly what discerning buyers like yourself are seeking.

As a valued client who's ready to invest, I'd love to arrange a VIP consultation to secure your preferred unit and discuss exclusive pre-launch benefits. Given your immediate timeline, we want to ensure you don't miss out on the best opportunities.

You're a valued client, and I want to ensure you have all the information and support you need to make the best decision.

With warm regards,
Your Dedicated Premium Property Advisor
```

### Call Script Example
```
CALL SCRIPT FOR SARAH JOHNSON

1. GREETING & INTRODUCTION:
   "Hi Sarah, this is [Your Name] from the Premium Property Team. Is now a good time to chat for a few minutes?"
   
   [If yes, continue. If no, ask: "When would be a better time to reach you?"]

2. PERSONALIZED REASON FOR CALL:
   "I'm reaching out personally because you've returned to our show villa multiple times and you downloaded our exclusive property brochure. As a first-time buyer, we understand this is an exciting milestone, and I wanted to make sure you're getting the VIP treatment you deserve."

3. BUILD RAPPORT & QUALIFY:
   - "What initially drew you to Luxury Waterfront Villas?"
   - "How soon are you looking to make your investment decision?"
   - "What's most important to you in your next property - location, amenities, or investment potential?"

4. ADDRESS THEIR SPECIFIC NEEDS:
   - Explain financing options and first-buyer benefits
   - Emphasize community and lifestyle features

5. STRONG CALL TO ACTION:
   "I'd be delighted to arrange a personalized VIP consultation to walk you through our premium inventory and discuss how we can make your investment goals a reality. With your 3-month timeline, now is the perfect time to explore your options."
   
   "I have some exclusive opportunities that match your criteria perfectly. Would you be available for a private viewing this week? I can arrange Tuesday or Thursday afternoon."

6. HANDLE OBJECTIONS:
   - If "thinking about it": "I completely understand. What specific information would help you make a confident decision?"
   - If "need to discuss with partner": "Absolutely! Would you both be available for a consultation together?"
   - If price concerns: "I appreciate that. Let's discuss the investment value and financing options that work for your situation."

7. CLOSE WITH NEXT STEPS:
   "Perfect, Sarah. I'll send you a calendar invite and some exclusive materials. You're a valued client, and I'm committed to making this process seamless for you."
   
   "Looking forward to helping you find your perfect property!"
```

## How to Use

1. **Select a lead** from the Lead List
2. **Open the drawer** and click the "Message" tab
3. **Choose channel**: Email, SMS, or Call Script
4. **Select tone**: Friendly, Formal, or Premium
5. **Click "Generate Draft"**
6. The system will create a **fully personalized message** using all available customer data

## Technical Details

The backend now extracts and uses:
- `Name`, `Company`, `Role` - For personal addressing
- `persona` - For context-aware messaging
- `preferred_price_band` - For inventory matching
- `urgency_level` - For timeline-appropriate CTAs
- `display_village_visits`, `booked_site_tour`, `finance_preapproved`, `brochure_downloaded`, `email_clicks`, `attended_event`, `budget_match` - For behavioral personalization

All messages are dynamically generated based on the lead's actual data, making each communication feel personal and relevant.
