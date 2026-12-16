# Deployment Guide – Pocket Money

> **Note:** Infrastructure files in `infrastructure/` are templates. Do not deploy to live infrastructure without explicit authorization.

## Prerequisites
- Node.js >= 18
- MongoDB 6+ / Atlas
- AWS S3 bucket (for production file uploads)
- Firebase project (for FCM push notifications)
- Android Studio / Xcode (for building React Native CLI mobile binaries)

## Environment Configuration
1. Populate `.env` from `.env.example` in `backend/`, `admin-web/`, `manager-web/`, `user-web/`, `admin-mobile-app/`, and `common-mobile-app/`.
2. Never commit `.env` files or secrets to version control.
