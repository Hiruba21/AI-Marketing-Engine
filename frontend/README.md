# Marketing Engine Frontend

A React-based dashboard for managing AI-powered marketing campaigns, content generation, ad creation, and sentiment analysis.

## Features

- **🎯 Brand Management** - Create and manage brand profiles with custom tones and platforms
- **✍️ Content Generation** - Generate platform-specific content (LinkedIn, Instagram, Twitter, Email, Blog)
- **📢 Ad Copy Generator** - Create multiple ad variants with different persuasion angles
- **📊 Sentiment Analysis** - Analyze customer sentiment from reviews, surveys, and social media
- **📅 Content Calendar** - Schedule and manage content across platforms
- **♻️ Content Repurposing** - Repurpose blog posts and transcripts into multiple formats

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool
- **React Router** - Navigation
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Lucide Icons** - Icon library

## Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:8000`

## Installation

1. Install dependencies:
```bash
npm install
```

2. Make sure your backend is running on port 8000

## Development

Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Building

Build for production:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## Project Structure

```
src/
├── api/           # API client and endpoints
├── components/    # Reusable React components
├── pages/         # Page components for each feature
├── types/         # TypeScript type definitions
├── App.tsx        # Main app component
├── index.tsx      # Entry point
└── index.css      # Global styles
```

## Available Routes

- `/` - Dashboard
- `/brand` - Brand Management
- `/content` - Content Generation
- `/ads` - Ad Copy Generator
- `/sentiment` - Sentiment Analysis
- `/calendar` - Content Calendar
- `/repurpose` - Content Repurposing

## API Integration

All API calls are handled through the `src/api/client.ts` file. The frontend communicates with:

- `/api/brand` - Brand management endpoints
- `/api/content` - Content generation endpoints
- `/api/ads` - Ad generation endpoints
- `/api/sentiment` - Sentiment analysis endpoints
- `/api/calendar` - Content calendar endpoints
- `/api/repurpose` - Content repurposing endpoints

## Features in Detail

### Brand Management
- Create multiple brand profiles
- Define brand tones and keywords
- Set campaign parameters
- AI-powered campaign validation

### Content Generation
- Generate platform-specific content
- Support for multiple platforms (LinkedIn, Instagram, Twitter, Email, Blog)
- Video scripts and SEO optimization
- Tone consistency scoring

### Ad Generator
- Create 5 ad variants with different angles
- Performance predictions for each variant
- Platform-specific optimization tips
- Recommended variant highlighting

### Sentiment Analysis
- Analyze customer feedback
- Extract positive and negative themes
- Trend analysis
- Actionable insights

### Content Calendar
- Schedule content across platforms
- Track publishing status
- Organize by date
- Support for multiple content types

### Content Repurposing
- Extract key insights from long-form content
- Identify quotable lines
- Content coverage mapping
- Multi-format repurposing suggestions

## Customization

### Styling
All components use Tailwind CSS. Modify `tailwind.config.js` for custom theme colors.

### API Base URL
To change the API base URL, edit `src/api/client.ts`:
```typescript
const API_BASE_URL = 'http://localhost:8000/api';
```

## Troubleshooting

### "Failed to connect to API"
- Ensure the backend is running on `http://localhost:8000`
- Check CORS settings in backend

### Build errors
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Ensure TypeScript version matches: `npm install -D typescript@^5.3.3`

### Page not loading
- Check browser console for errors
- Verify all required API endpoints are available
- Clear browser cache

## Performance Tips

- Use React DevTools to identify unnecessary re-renders
- Implement lazy loading for large content lists
- Cache API responses with React Query (future enhancement)

## Future Enhancements

- Add pagination for content lists
- Implement real-time collaboration
- Add export functionality (PDF, CSV)
- Implement advanced filtering and search
- Add user authentication
- Implement undo/redo functionality

## Support

For issues or questions about the frontend, check:
1. Backend API status and configuration
2. Network tab in browser DevTools
3. Console errors in browser DevTools
