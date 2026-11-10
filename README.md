# Well of Salvation Ministries — Church Website

A modern, responsive React + TypeScript + Tailwind CSS website for Well of Salvation Ministries in Abesim, Sunyani, Ghana.

## Features

- **Church Information**: Name, location, contact, vision, mission
- **Service Times**: Flexible scheduling from JSON
- **Dynamic Navigation**: All menu items and links from `CHURCH_DATA.json`
- **Leadership Pages**: Bishop profile, biography, published works, and charitable foundation info
- **Beliefs (Declaration of Faith)**: 13 doctrines displayed as an interactive grid
- **Sermon Library**: 10+ sermons with YouTube embed support (click sermons to switch playback)
- **Giving Page**: Multiple donation methods (Mobile Money, Card) with biblical references
- **Contact Form**: Full validation, localStorage persistence, success/error states
- **Dark Mode**: Automatic theme toggle (Tailwind's dark mode class)
- **Responsive Design**: Mobile-first approach, optimized for all screen sizes
- **Accessibility**: ARIA labels, semantic HTML, keyboard navigation
- **SEO-Ready**: Meta tags in HTML, structured data for Google

## Tech Stack

- **Frontend**: React 19 + TypeScript 5.8
- **Styling**: Tailwind CSS with custom colors (primary: #2b68ee, accent-gold: #D4AF37)
- **Routing**: React Router v7 (HashRouter for static hosting)
- **Build Tool**: Vite 6.4
- **Package Manager**: npm

## Quick Start

### Prerequisites
- Node.js 16+ and npm 7+

### Installation & Development

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

## Supabase Events Integration

The homepage and events page now load events dynamically from Supabase.

### 1) Environment Variables

Create a `.env` file in project root (or copy from `.env.example`):

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ADMIN_EMAILS=your-admin@email.com
```

**For Vercel**: Add these same variables in Project → Settings → Environment Variables, then redeploy. Required for admin login at `/#/login`.

### 2) Database + Storage + RLS Setup

Run `supabase/events_setup.sql` in the Supabase SQL Editor.

This creates:
- `public.events` table (database-driven events)
- `public.event_status` enum (`upcoming`, `past`, `cancelled`)
- `events` storage bucket (public read)
- RLS policies:
  - public read-only
  - admin full CRUD (requires JWT claim `role=admin`)

### 3) Admin Events Management

Use route:

```text
/#/admin/events
```

Capabilities:
- Add event
- Edit event
- Delete event
- Toggle featured status
- Upload cover images to Supabase Storage (`events/` folder)

### 4) Homepage Query Behavior

Homepage fetches only:
- `status = upcoming`
- `event_date >= today`
- sorted by `event_date` ascending
- limited to 3 records

If no events are found, an empty state is shown. If images are missing, a fallback image is used.

## Project Structure

```
well-of-salvation-ministries/
├── CHURCH_DATA.json          # Single source of truth for all content
├── index.html                # HTML entry point
├── index.tsx                 # React entry point
├── index.css                 # Global styles (Tailwind imports)
├── vite.config.ts            # Vite configuration
├── tsconfig.json             # TypeScript configuration
├── package.json              # Dependencies & scripts
├── App.tsx                   # Main app with routes
├── data.ts                   # Load & map CHURCH_DATA.json
├── constants.ts              # Serialize sermons, events, leaders
├── types.ts                  # TypeScript interfaces
├── components/
│   └── Layout.tsx            # Header, Footer, Navigation (uses JSON data)
└── pages/
    ├── Home.tsx              # Hero, service times, latest sermon, CTAs
    ├── About.tsx             # Vision, mission, history
    ├── Beliefs.tsx           # All 13 doctrines from JSON
    ├── Give.tsx              # Donation form with multiple methods
    ├── Contact.tsx           # Contact form with validation & localStorage
    ├── Leadership.tsx        # Bishop profile & books
    ├── Sermons.tsx           # Sermon list with YouTube embeds
    ├── Services.tsx          # Service times page
    └── Events.tsx            # Upcoming events
```

## Configuration

### CHURCH_DATA.json

Edit `CHURCH_DATA.json` to customize:
- Church name, tagline, location, contact
- Vision, mission statements
- Leadership (bishop profile, books, charity)
- Service times and formats
- Beliefs/doctrines (13 items)
- Sermon list with YouTube video IDs
- Giving options and methods
- Social media links
- Navigation menu items

All changes auto-reload when `npm run dev` is running.

## Pages & Routes

| Route | Page | Content |
|-------|------|---------|
| `/` | Home | Hero, service times, latest sermon |
| `/about` | About | Vision, mission, history |
| `/belief` | Beliefs | 13 doctrines & declaration of faith |
| `/give` | Give | Donation form, giving methods |
| `/contact` | Contact | Contact form with validation |
| `/sermons` | Sermons | Full sermon library with YouTube embeds |
| `/ourPastor` | Leadership | Bishop profile, biography, books |
| `/leadership` | Leadership | Alias for `/ourPastor` |
| `/services` | Services | Service times & formats |
| `/events` | Events | Upcoming events |

## Key Features

### YouTube Integration
- Sermons are embedded directly from YouTube video IDs in CHURCH_DATA.json
- Click any sermon in the grid to switch playback on the Sermons page
- Home page displays latest sermon with auto-embedding

### Forms with Validation
- **Contact Form**: Name, email, message required; localStorage persistence
- **Giving Form**: Amount, designation, payment method; ready for payment gateway integration

### Dark Mode
- Automatic via Tailwind `dark:` classes
- Persists across pages

### Accessibility
- Semantic HTML, ARIA labels, keyboard navigation
- WCAG AA color contrast
- Material Symbols icons

## Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
netlify deploy --prod --dir=dist
```

### GitHub Pages
Update `vite.config.ts` with repository name, push to GitHub, enable Pages.

### Self-Hosted
Upload contents of `dist/` folder to any web server (configure SPA fallback to index.html).

## Development

### Edit Church Information
1. Open `CHURCH_DATA.json`
2. Update fields (name, address, sermon list, etc.)
3. Save; changes appear immediately in dev mode

### Add a New Page
1. Create new file in `pages/`
2. Add route in `App.tsx`
3. Import data from `data.ts` as needed
4. Update navigation in `CHURCH_DATA.json`

### Styling
- Global styles in `index.css` (Tailwind imports)
- Tailwind config in `index.html` (lines 15–26)
- Component styles use Tailwind utility classes
- Custom colors: primary (#2b68ee), accent-gold (#D4AF37)

## API Integration (Future)

Currently, forms save to client-side localStorage. For production:

1. Create backend API (Node, Python, etc.)
2. Update `Contact.tsx` and `Give.tsx` to POST to `/api/contact` and `/api/give`
3. Add `.env` for API URL:
   ```
   VITE_API_URL=https://api.yoursite.com
   ```

## Browser Support
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers

## Performance
- Vite optimized bundles (~150KB gzipped)
- Code splitting on routes
- Recommended: Optimize images (WebP), compress SVGs

## Known TODOs
- [ ] Replace placeholder images
- [ ] Integrate real payment gateway (Paystack, Stripe)
- [ ] Build backend API
- [ ] Add blog/news section
- [ ] Prayer request form
- [ ] Event registration system

## Contact

- **Email**: wellofsalvation@gmail.com
- **Phone**: +233 542 068 078
- **Location**: Abesim, Sunyani, Ghana

---

**Updated**: February 4, 2026
