#!/usr/bin/env bash
set -e
npm install
npm i -g vercel
vercel login
vercel link
vercel deploy --prod
