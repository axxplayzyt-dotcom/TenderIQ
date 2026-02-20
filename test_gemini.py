
import os
import google.generativeai as genai
from dotenv import load_dotenv
import traceback

load_dotenv(override=True)
api_key = os.getenv("GEMINI_API_KEY")
masked_key = f"{api_key[:4]}...{api_key[-4:]}" if api_key and len(api_key) > 8 else "None"

with open("gemini_debug.log", "w") as f:
    if not api_key:
        f.write("No API Key found\n")
    else:
        f.write(f"Using Key: {masked_key}\n")
        try:
            genai.configure(api_key=api_key)
            # Test standard models
            models_to_test = ['gemini-2.0-flash', 'gemini-1.5-flash']
            
            for model_name in models_to_test:
                f.write(f"Testing {model_name}...\n")
                try:
                    model = genai.GenerativeModel(model_name)
                    response = model.generate_content("Hello")
                    f.write(f"SUCCESS with {model_name}: {response.text}\n")
                    break # Stop if successful
                except Exception as e:
                    f.write(f"FAILED with {model_name}: {str(e)}\n")
                    f.write(traceback.format_exc() + "\n")
                    
        except Exception as e:
             f.write(f"Configuration Error: {str(e)}\n")
