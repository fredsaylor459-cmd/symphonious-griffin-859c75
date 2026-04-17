# Bid Check Pro — Public Deploy

## 1) Add env file
Create `.env.local` in the project root:

BUSINESS_NAME="Bid Check Pro"
CASH_APP_HANDLE="saylorfred"
ZAPIER_WEBHOOK_URL=""

## 2) Local test
npm install
npm run dev

## 3) Deploy to Vercel
bash deploy-vercel.sh

The only manual step is authenticating with your Vercel account.
