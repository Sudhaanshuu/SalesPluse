from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import numpy as np
import pandas as pd
import joblib

app = FastAPI(title="Sales Pulse - Luxury Buyer Scoring & Intelligence")

# ===========================================================
# ENABLE CORS FOR FRONTEND ACCESS
# ===========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # Allow React / any frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===========================================================
# LOAD MODEL SAFELY (joblib to avoid pickle errors)
# ===========================================================

try:
    model = joblib.load("model.pkl")
except Exception as e:
    raise RuntimeError(
        f"ERROR: model.pkl could not be loaded. Re-train and save using joblib.\n{str(e)}"
    )


# ===========================================================
# LEAD SCHEMA
# ===========================================================

class Lead(BaseModel):
    lead_source: str
    age_bracket: str
    income_bracket: str
    household_type: str
    persona: str
    project_interest: str
    preferred_price_band: str
    urgency_level: str

    website_visits: int
    time_on_site_minutes: int
    finance_page_views: int
    email_opens: int
    email_clicks: int
    display_village_visits: int
    lot_size_interest: int
    sales_interactions: int
    response_time_hours: int
    lead_age_days: int

    brochure_downloaded: int
    booked_site_tour: int
    attended_event: int
    spoke_with_sales: int
    finance_preapproved: int
    budget_match: int


# ===========================================================
# SCORING HELPERS
# ===========================================================

def score_to_tier(prob):
    if prob >= 0.65:
        return "High"
    elif prob >= 0.40:
        return "Medium"
    return "Low"


# ===========================================================
# 1. SCORE LEADS (BATCH)
# ===========================================================

@app.post("/score_leads")
def score_leads(leads: List[Lead]):
    try:
        # Debug: Print what we received
        print(f"\n=== Received {len(leads)} leads ===")
        
        # Convert Pydantic models → DataFrame for model prediction
        lead_dicts = [lead.dict() for lead in leads]
        X = pd.DataFrame(lead_dicts)
        
        print(f"DataFrame shape: {X.shape}")
        print(f"DataFrame columns: {list(X.columns)}")
        print(f"First row sample: {lead_dicts[0]}")

        # Predict probabilities
        probs = model.predict_proba(X)[:, 1]

    except HTTPException:
        raise
    except Exception as e:
        # This error will now be shown directly in the frontend UI
        print(f"Model Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Model Error: {str(e)}")

    # Build output
    output = []
    for lead, p in zip(leads, probs):
        output.append({
            "probability": float(p),
            "tier": score_to_tier(p),
            "lead": lead.dict()
        })

    return output



# ===========================================================
# 2. EXPLAIN SINGLE LEAD (RULE-BASED EXPLANATIONS)
# ===========================================================

@app.post("/explain_lead")
def explain_lead(lead: Lead):

    data = lead.dict()
    explanations = []
    score_contrib = 0

    # Positive signals
    if data["display_village_visits"] >= 2:
        explanations.append("Visited the show villa multiple times")
        score_contrib += 0.20

    if data["booked_site_tour"] == 1:
        explanations.append("Booked a private viewing, indicating high intent")
        score_contrib += 0.25

    if data["finance_preapproved"] == 1:
        explanations.append("Finance pre-approved — ready to invest")
        score_contrib += 0.20

    if data["brochure_downloaded"] == 1:
        explanations.append("Downloaded brochure — strong research signal")
        score_contrib += 0.10

    if data["email_clicks"] > 2:
        explanations.append("Engaging with email content")
        score_contrib += 0.10

    if data["budget_match"] == 1:
        explanations.append("Budget matches available premium inventory")
        score_contrib += 0.15

    if data["urgency_level"] == "ReadyNow":
        explanations.append("Strong urgency to purchase")
        score_contrib += 0.20

    # Negative signals
    if data["response_time_hours"] > 48:
        explanations.append("Buyer response time was slow")
        score_contrib -= 0.05

    if data["website_visits"] < 2:
        explanations.append("Low website engagement")
        score_contrib -= 0.05

    # Model prediction
    try:
        X = pd.DataFrame([data])
        probability = model.predict_proba(X)[0][1]
    except Exception as e:
        print(f"Explain Lead Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

    tier = score_to_tier(probability)

    # Narrative
    narrative = f"This buyer is classified as {tier} priority with a conversion probability of {probability:.2f}."

    if tier == "High":
        narrative += " They show strong investment intent signals such as:"
    elif tier == "Medium":
        narrative += " They show some promising interest signals:"
    else:
        narrative += " They currently display limited engagement signals:"

    narrative_details = "\n".join([f"- {e}" for e in explanations[:5]])

    return {
        "probability": float(probability),
        "tier": tier,
        "top_reasons": explanations[:5],
        "narrative": narrative + "\n\n" + narrative_details
    }


# ===========================================================
# 3. MESSAGE GENERATION ENDPOINT
# ===========================================================

class MessageRequest(BaseModel):
    lead: Lead
    channel: str = "email"   # email | sms | call
    tone: str = "friendly"   # friendly | formal | premium


@app.post("/generate_message")
def generate_message(req: MessageRequest):

    lead = req.lead.dict()
    channel = req.channel.lower()
    tone = req.tone.lower()

    # Score for personalization
    try:
        X = pd.DataFrame([lead])
        probability = model.predict_proba(X)[0][1]
        tier = score_to_tier(probability)
    except:
        probability = 0.50
        tier = "Medium"

    # Extract customer details for personalization
    customer_name = lead.get("Name", "Valued Client")
    first_name = customer_name.split()[0] if customer_name and customer_name != "Valued Client" else "Valued Client"
    company = lead.get("Company", "")
    role = lead.get("Role", "")
    
    # Persona-based personalization
    persona = lead.get("persona", "")
    persona_context = ""
    if persona == "FirstHomeBuyer":
        persona_context = "As a first-time buyer, we understand this is an exciting milestone"
    elif persona == "Upgrader":
        persona_context = "We know you're looking to upgrade to something truly exceptional"
    elif persona == "Downsizer":
        persona_context = "We appreciate you're seeking a refined, low-maintenance lifestyle"
    elif persona == "Investor":
        persona_context = "As a savvy investor, you recognize the value of premium real estate"

    # Income and price band personalization
    income = lead.get("income_bracket", "")
    price_band = lead.get("preferred_price_band", "")
    
    # Tone styles with personalization
    if tone == "friendly":
        greeting = f"Hi {first_name}"
        closing = "Looking forward to connecting,\nYour Luxury Sales Team"
        exclaim = ""
    elif tone == "premium":
        greeting = f"Dear {first_name}"
        if company:
            greeting += f" from {company}"
        closing = "With warm regards,\nYour Dedicated Premium Property Advisor"
        exclaim = ""
    else:
        greeting = f"Hello {first_name}"
        closing = "Kind regards,\nSales Advisory Team"
        exclaim = "."

    project = lead.get("project_interest", "our premium collection")
    visits = lead.get("display_village_visits", 0)
    tour = lead.get("booked_site_tour", 0)
    budget_match = lead.get("budget_match", 0)
    urgency = lead.get("urgency_level", "")
    
    # Build personalized engagement reasons
    reasons = []
    if visits >= 3:
        reasons.append(f"you've visited our show villa {visits} times, showing genuine interest")
    elif visits >= 2:
        reasons.append("you've returned to our show villa multiple times")
    elif visits == 1:
        reasons.append("you recently visited our show villa")
    
    if tour == 1:
        reasons.append("you booked a private viewing with us")
    
    if lead.get("finance_preapproved") == 1:
        reasons.append("you're finance pre-approved and ready to move forward")
    
    if budget_match == 1:
        reasons.append(f"your investment criteria perfectly align with our {price_band} collection")
    
    if lead.get("brochure_downloaded") == 1:
        reasons.append("you downloaded our exclusive property brochure")
    
    if lead.get("email_clicks", 0) > 3:
        reasons.append("you've been actively engaging with our communications")
    
    if lead.get("attended_event") == 1:
        reasons.append("you attended our exclusive buyer event")
    
    if not reasons:
        reasons.append("you've shown interest in our premium properties")

    # Create personalized reason text
    if len(reasons) == 1:
        reasons_text = reasons[0]
    elif len(reasons) == 2:
        reasons_text = f"{reasons[0]} and {reasons[1]}"
    else:
        reasons_text = ", ".join(reasons[:-1]) + f", and {reasons[-1]}"

    # Urgency-based personalization
    urgency_note = ""
    if urgency == "ReadyNow":
        urgency_note = " Given your immediate timeline, we want to ensure you don't miss out on the best opportunities."
    elif urgency == "Within3Months":
        urgency_note = " With your 3-month timeline, now is the perfect time to explore your options."

    # CTA based on tier and customer profile
    if tier == "High":
        if lead.get("finance_preapproved") == 1:
            cta = f"As a valued client who's ready to invest, I'd love to arrange a VIP consultation to secure your preferred unit and discuss exclusive pre-launch benefits.{urgency_note}"
        else:
            cta = f"I'd be delighted to arrange a personalized VIP consultation to walk you through our premium inventory and discuss how we can make your investment goals a reality.{urgency_note}"
    elif tier == "Medium":
        cta = f"I'm here to support your research and answer any questions. Would you like to schedule a personalized consultation?{urgency_note}"
    else:
        cta = "If you're still exploring options, I'm here to provide any information you need at your convenience."

    # EMAIL
    if channel == "email":
        subject_line = f"Re: Your Interest in {project}"
        
        msg = f"""Subject: {subject_line}

{greeting}{exclaim},

I hope this message finds you well. I'm reaching out personally because {reasons_text}.

{persona_context}. Based on your preferences and engagement, I believe {project} could be an exceptional match for your investment goals."""

        if price_band:
            msg += f" Our {price_band} collection offers exactly what discerning buyers like yourself are seeking."
        
        msg += f"""

{cta}

You're a valued client, and I want to ensure you have all the information and support you need to make the best decision.

{closing}
        """

    # SMS
    elif channel == "sms":
        if tier == "High":
            short_cta = "Can we schedule a VIP consultation this week?"
        elif tier == "Medium":
            short_cta = "Would you like to discuss your options?"
        else:
            short_cta = "Let me know if you'd like more information."
        
        msg = f"{greeting}, I noticed {reasons_text}. {persona_context}. {short_cta} - Your Luxury Sales Team"

    # CALL SCRIPT
    elif channel == "call":
        msg = f"""CALL SCRIPT FOR {customer_name.upper()}

1. GREETING & INTRODUCTION:
   "{greeting}, this is [Your Name] from the Premium Property Team. Is now a good time to chat for a few minutes?"
   
   [If yes, continue. If no, ask: "When would be a better time to reach you?"]

2. PERSONALIZED REASON FOR CALL:
   "I'm reaching out personally because {reasons_text}. {persona_context}, and I wanted to make sure you're getting the VIP treatment you deserve."

3. BUILD RAPPORT & QUALIFY:
   - "What initially drew you to {project}?"
   - "How soon are you looking to make your investment decision?"
   - "What's most important to you in your next property - location, amenities, or investment potential?"

4. ADDRESS THEIR SPECIFIC NEEDS:"""
        
        if persona == "Investor":
            msg += "\n   - Discuss ROI potential and capital appreciation"
            msg += "\n   - Mention rental yields and market positioning"
        elif persona == "FirstHomeBuyer":
            msg += "\n   - Explain financing options and first-buyer benefits"
            msg += "\n   - Emphasize community and lifestyle features"
        elif persona == "Upgrader":
            msg += "\n   - Highlight premium features and upgrades"
            msg += "\n   - Discuss trade-in or sale assistance programs"
        elif persona == "Downsizer":
            msg += "\n   - Emphasize low-maintenance and convenience"
            msg += "\n   - Discuss lifestyle amenities and community"
        
        msg += f"""

5. STRONG CALL TO ACTION:
   "{cta}"
   
   "I have some exclusive opportunities that match your criteria perfectly. Would you be available for a private viewing this week? I can arrange Tuesday or Thursday afternoon."

6. HANDLE OBJECTIONS:
   - If "thinking about it": "I completely understand. What specific information would help you make a confident decision?"
   - If "need to discuss with partner": "Absolutely! Would you both be available for a consultation together?"
   - If price concerns: "I appreciate that. Let's discuss the investment value and financing options that work for your situation."

7. CLOSE WITH NEXT STEPS:
   "Perfect, {first_name}. I'll send you a calendar invite and some exclusive materials. You're a valued client, and I'm committed to making this process seamless for you."
   
   "Looking forward to helping you find your perfect property!"
        """

    else:
        raise HTTPException(status_code=400, detail="Invalid channel. Use email | sms | call")

    return {
        "probability": float(probability),
        "tier": tier,
        "channel": channel,
        "tone": tone,
        "message": msg.strip()
    }


# ===========================================================
# ROOT CHECK
# ===========================================================

@app.get("/")
def root():
    return {"message": "Sales Pulse - Luxury Buyer Intelligence API is running."}


# ===========================================================
# 4. CHATBOT ENDPOINT (FOR LEAD-SPECIFIC CONVERSATIONS)
# ===========================================================

class ChatRequest(BaseModel):
    lead: Lead
    message: str
    conversation_history: List[dict] = []


@app.post("/chat")
def chat_with_lead(req: ChatRequest):
    """
    Conversational endpoint for buyer-specific questions.
    This is a rule-based implementation - can be replaced with LLM API.
    """
    lead = req.lead.dict()
    user_message = req.message.lower()
    
    # Score the buyer for context
    try:
        X = pd.DataFrame([lead])
        probability = model.predict_proba(X)[0][1]
        tier = score_to_tier(probability)
    except:
        probability = 0.50
        tier = "Medium"
    
    # Generate contextual response
    response = ""
    
    if "explain" in user_message and ("lead" in user_message or "buyer" in user_message):
        response = f"**{lead.get('Name', 'This buyer')}** is classified as **{tier} priority** with a {probability:.0%} conversion probability.\n\n"
        
        if tier == "High":
            response += "**Why they're a high-value prospect:**\n"
            if lead.get("display_village_visits", 0) >= 2:
                response += f"• Visited show villa {lead['display_village_visits']} times\n"
            if lead.get("finance_preapproved") == 1:
                response += "• Finance pre-approved - ready to invest\n"
            if lead.get("booked_site_tour") == 1:
                response += "• Booked a private viewing - high intent\n"
            response += "\n**Recommendation:** Immediate VIP outreach recommended."
        else:
            response += "They show moderate engagement. Continue nurturing with targeted premium content."
    
    elif "message" in user_message or "outreach" in user_message:
        name = lead.get("Name", "there").split()[0]
        response = f"**Suggested luxury message:**\n\nDear {name},\n\n"
        
        if lead.get("display_village_visits", 0) >= 2:
            response += f"It's wonderful to see you've visited our show villa {lead['display_village_visits']} times! "
        
        response += f"I wanted to reach out regarding {lead.get('project_interest', 'our premium collection')}. "
        response += "Would you be available for a VIP consultation this week?\n\nWarm regards,\nLuxury Sales Team"
    
    elif "intent" in user_message or "buying" in user_message or "investment" in user_message:
        intent_score = (
            (lead.get("display_village_visits", 0) * 15) +
            (lead.get("email_clicks", 0) * 5) +
            (25 if lead.get("booked_site_tour") == 1 else 0) +
            (30 if lead.get("finance_preapproved") == 1 else 0)
        )
        
        response = f"**Investment Intent Analysis:**\n\n"
        if intent_score > 70:
            response += f"🔥 Very High Intent ({intent_score}/100)\n"
        elif intent_score > 40:
            response += f"⚡ Moderate Intent ({intent_score}/100)\n"
        else:
            response += f"💭 Early Stage ({intent_score}/100)\n"
        
        response += f"\n• Show villa visits: {lead.get('display_village_visits', 0)}\n"
        response += f"• Email clicks: {lead.get('email_clicks', 0)}\n"
        response += f"• Urgency: {lead.get('urgency_level', 'Unknown')}"
    
    else:
        # Default response
        response = f"I can help you understand **{lead.get('Name', 'this buyer')}** better.\n\n"
        response += f"• **Score:** {probability:.0%}\n"
        response += f"• **Tier:** {tier}\n"
        response += f"• **Segment:** {lead.get('persona', 'Unknown')}\n\n"
        response += "Try asking: 'Explain this buyer' or 'Write the next best message'"
    
    return {
        "response": response,
        "lead_score": float(probability),
        "lead_tier": tier
    }
