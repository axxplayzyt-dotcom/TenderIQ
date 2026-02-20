
import os
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables force reload
load_dotenv(override=True)

api_key = os.getenv("OPENAI_API_KEY")

if not api_key or "your_" in api_key:
    print("❌ No valid OPENAI_API_KEY found in .env")
else:
    print(f"🔑 Found API Key: {api_key[:4]}...{api_key[-4:]}")
    try:
        client = OpenAI(api_key=api_key)
        print("⏳ Testing connection with gpt-3.5-turbo...")
        
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": "Hello, are you working?"}],
            max_tokens=10
        )
        print("✅ Success! Response:")
        print(response.choices[0].message.content)
    except Exception as e:
        print(f"❌ Connection Failed: {e}")
