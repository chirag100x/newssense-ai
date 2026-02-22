# Deployment Instructions

## Prerequisites
1.  **Vercel Account:** Create one at [vercel.com](https://vercel.com).
2.  **OpenAI API Key:** Get one at [platform.openai.com](https://platform.openai.com).
3.  **GitHub Repository:** Push this code to a new GitHub repo.

## Steps to Deploy

1.  **Login to Vercel Dashboard.**
2.  Click **"Add New..."** -> **"Project"**.
3.  **Import** your GitHub repository.
4.  In the "Configure Project" screen:
    *   **Framework Preset:** Next.js (should be auto-detected).
    *   **Environment Variables:**
        *   Key: `OPENAI_API_KEY`
        *   Value: `your_actual_openai_api_key`
5.  Click **"Deploy"**.

## Verification
Once deployed, visit the provided URL and test with a news article.
