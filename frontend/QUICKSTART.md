# Quick Start Guide

## Getting Started with Marketing Engine Frontend

### 1. Install Dependencies

Navigate to the frontend directory and install dependencies:

```bash
cd frontend
npm install
```

### 2. Start the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 3. Make Sure Backend is Running

Ensure your backend API is running on `http://localhost:8000`. The frontend will communicate with:
- `/api/brand` - Brand endpoints
- `/api/content` - Content generation
- `/api/ads` - Ad creation
- `/api/sentiment` - Sentiment analysis
- `/api/calendar` - Content calendar
- `/api/repurpose` - Content repurposing

## First Steps in the App

1. **Create a Brand Profile**
   - Go to `/brand` page
   - Click "Create New Brand"
   - Fill in your brand details
   - Select brand tones and platforms
   - Save to proceed

2. **Generate Content**
   - Go to `/content` page
   - Select your brand
   - Enter a topic
   - Click "Generate Content"
   - Copy content for different platforms

3. **Create Ad Variants**
   - Go to `/ads` page
   - Select brand and enter product details
   - Specify target audience and platform
   - Get 5 ad variants with performance predictions

4. **Analyze Sentiment**
   - Go to `/sentiment` page
   - Paste customer reviews or feedback
   - Get AI-powered sentiment insights
   - View positive and negative themes

5. **Schedule Content**
   - Go to `/calendar` page
   - Add entries with dates and platforms
   - Track content status (Draft/Scheduled/Published)

6. **Repurpose Content**
   - Go to `/repurpose` page
   - Upload your blog post or transcript
   - Get key insights and repurposing ideas

## Key Features

- **Smart Content Generation** - AI generates platform-specific content with consistent brand voice
- **Ad Optimization** - Multiple variants tested for different angles and audiences
- **Sentiment Intelligence** - Understand customer feelings and themes
- **Content Planning** - Organize and schedule all marketing content
- **Content Reuse** - Maximize value from existing content

## Customizing the API Base URL

If your backend is running on a different URL, edit `src/api/client.ts`:

```typescript
const API_BASE_URL = 'http://your-backend-url:8000/api';
```

## Building for Production

```bash
npm run build
npm run preview
```

The optimized build will be in the `dist/` directory.

## Troubleshooting

**Q: Page shows "Failed to connect to API"**
- A: Make sure your backend is running on port 8000
- Check CORS is enabled in backend settings

**Q: Components not appearing correctly**
- A: Clear browser cache (Ctrl+Shift+Delete)
- Run `npm run dev` again

**Q: TypeScript errors**
- A: Run `npm install` to update dependencies

## Project Structure

```
frontend/
├── src/
│   ├── api/              # API client
│   ├── components/       # Reusable UI components
│   │   ├── Navigation.tsx
│   │   ├── UI.tsx
│   │   └── BrandForm.tsx
│   ├── pages/            # Feature pages
│   │   ├── Dashboard.tsx
│   │   ├── Brand.tsx
│   │   ├── Content.tsx
│   │   ├── Ads.tsx
│   │   ├── Sentiment.tsx
│   │   ├── Calendar.tsx
│   │   └── Repurpose.tsx
│   ├── types/            # TypeScript definitions
│   ├── App.tsx           # Main app
│   ├── index.tsx         # Entry point
│   └── index.css         # Global styles
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── index.html
```

## Support Files Included

- `.gitignore` - Git ignore patterns
- `README.md` - Full documentation
- `vite.config.ts` - Vite configuration
- `tsconfig.json` - TypeScript configuration
- `tailwind.config.js` - Tailwind CSS config
- `postcss.config.js` - PostCSS config

Happy marketing! 🚀
