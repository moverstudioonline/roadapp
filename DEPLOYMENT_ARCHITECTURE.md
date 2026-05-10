# 📋 Deployment Architecture

## Overview
This project uses a **separate deployment strategy** for web and mobile applications.

## Deployment Structure

### 🌐 Web Dashboard (Vercel)
- **Location**: `/roadappback/`
- **Framework**: Next.js
- **Deployment Platform**: Vercel
- **Deploy Command**: `npm run build`
- **Environment**: Production at https://road-assistance-web.vercel.app (or your domain)

**Vercel Configuration**:
- Automatically deploys from `roadappback/` directory
- `.vercelignore` excludes Flutter files
- `vercel.json` specifies Next.js framework

### 📱 Mobile App (Flutter)
- **Location**: `/flutter/`
- **Build Targets**:
  - **Android**: APK/AAB builds
  - **Web**: Separate Flutter web deployment (if needed)
- **Deployment**: Manual APK publishing to Google Play Store or direct APK distribution
- **Environment**: Separate from web dashboard

## Important Rules

⚠️ **DO NOT**:
- Deploy Flutter code to Vercel web project
- Mix Flutter and Next.js deployments
- Use Vercel for mobile app builds

✅ **DO**:
- Deploy Next.js web dashboard to Vercel from `/roadappback/`
- Build Flutter APK/AAB locally or via GitHub Actions
- Keep Flutter separate as a distinct mobile app

## Deployment Commands

### Web (Vercel Auto-Deploy)
```bash
# Push to main branch - Vercel automatically deploys roadappback/
cd roadappback
npm run build
# Deploy automatically via Vercel hook
```

### Mobile (Manual/CI/CD)
```bash
# Build Flutter APK
cd flutter
flutter pub get
flutter build apk --release

# Build Flutter Web (if applicable)
flutter build web --release
```

## Vercel Project Setup

When setting up Vercel:
1. Connect your GitHub repository
2. In Vercel project settings, set **Root Directory** to: `roadappback/`
3. Vercel will automatically detect Next.js
4. Environment variables should be set in Vercel dashboard

## CI/CD Workflows

Consider creating separate GitHub Actions workflows:
- `web-deploy.yml` - Triggers on changes to `/roadappback/`
- `mobile-build.yml` - Triggers on changes to `/flutter/`

This ensures clean separation and prevents deployment conflicts.

## Troubleshooting

**Issue**: Vercel is trying to deploy Flutter code
- **Solution**: Check that Root Directory is set to `roadappback/` in Vercel project settings

**Issue**: Next.js build is including Flutter files
- **Solution**: Verify `.vercelignore` file exists and contains `../flutter/`

**Issue**: Changes to Flutter don't trigger web deploy
- **Solution**: This is expected behavior. Web deploys only when files in `/roadappback/` change.
