<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/55d475c8-b897-4981-b0d0-c196ccc0646a

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Open in Android Studio

To prepare your Capacitor app and open it in Android Studio:

1. Build the web assets:
   `npm run build`
2. Sync the project with Capacitor (copies the web assets to the Android folder):
   `npx cap sync android`
3. Open Android Studio:
   `npx cap open android`
