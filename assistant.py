
import os
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure OpenAI
API_KEY = os.getenv("OPENAI_API_KEY")
client = OpenAI(api_key=API_KEY) if API_KEY else None

def generate_response(message: str, data: list[dict]) -> str:
    """
    Generates an AI response using OpenAI (if available) or fallback heuristics.
    """
    msg = message.lower()
    
    # Context Construction
    context = ""
    if data:
        # Limit data to top 5 for token efficiency
        top_k = sorted(data, key=lambda x: x.get('Composite_Score', 0), reverse=True)[:5]
        context = "Here is the summary of the top 5 evaluated bids:\n"
        for i, bid in enumerate(top_k, 1):
            context += (
                f"{i}. {bid.get('Bidder_Company')} - Score: {bid.get('Composite_Score')} "
                f"(Tech: {bid.get('Technical_Score')}, Fin: {bid.get('Financial_Score')}, "
                f"Compliance: {bid.get('Compliance_Status')})\n"
            )
    else:
        context = "No tender data is currently loaded."

    # 1. Check for OpenAI
    if client and API_KEY != "your_openai_api_key_here":
        try:
            model = "gpt-4o" 
            # Fallback model selection logic could be added here if needed, 
            # but usually handled by try/except on specific model errors.
            
            prompt = (
                f"You are a helpful assistant for a Tender Evaluation Dashboard. "
                f"Answer the user's question based strictly on the provided data.\n\n"
                f"User Question: {message}\n\n"
                f"Data Context:\n{context}\n\n"
                f"Response (Keep it professional, concise, and markdown formatted):"
            )
            
            response = client.chat.completions.create(
                model="gpt-3.5-turbo", # Defaulting to 3.5-turbo for cost/speed efficiency
                messages=[
                    {"role": "system", "content": "You are a helpful AI assistant."},
                    {"role": "user", "content": prompt}
                ]
            )
            return response.choices[0].message.content
        except Exception as e:
            # Secure Error Handling: Hide details
            print(f"OpenAI Error: {e}") # Log full error to server console
            return f"⚠️ **AI Unavailable**: The assistant service is currently unreachable. \n\n*fallback response:* \n{heuristic_fallback(msg, data)}"

    # 2. Fallback Heuristics (if no API Key or error)
    return heuristic_fallback(msg, data)

def heuristic_fallback(msg, data):
    """Previous mock logic for reliability."""
    if not data:
        return "I don't see any tender data loaded yet. Please upload a file first. (Mock Mode)"

    sorted_data = sorted(data, key=lambda x: x.get('Composite_Score', 0), reverse=True)
    top_bid = sorted_data[0]
    
    if "explain" in msg or "summarize" in msg or "result" in msg:
        return (
            f"**[Mock Mode]** Based on the evaluation, **{top_bid.get('Bidder_Company')}** is rank #1 "
            f"with a Score of **{top_bid.get('Composite_Score')}**.\n\nPlease configure the AI service for real-time analysis."
        )

    if "compare" in msg:
        if len(data) < 2: return "Need 2+ bidders."
        second = sorted_data[1]
        return (
            f"**[Mock Mode] Comparison**\n"
            f"1. {top_bid.get('Bidder_Company')} ({top_bid.get('Composite_Score')})\n"
            f"2. {second.get('Bidder_Company')} ({second.get('Composite_Score')})"
        )
        
    return "I can help explain results or verify risks. (Running in Mock Mode)"
