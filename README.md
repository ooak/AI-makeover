<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/temp/1

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   ```bash
   npm install
   ```

2. **Configure your Gemini API Key:**
   - Get a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Open [.env.local](.env.local) in your project root
   - Replace `PLACEHOLDER_API_KEY` with your actual API key:
     ```
     GEMINI_API_KEY=your_actual_api_key_here
     ```
   - **Important:** Never commit your actual API key to version control

3. Run the app:
   ```bash
   npm run dev
   ```
