# BlockEngine Local Testing Guide

**Status:** ✅ Running with Mock Database  
**Last Updated:** 2026-04-20

---

## 🚀 Quick Start

### 1. Environment is Ready
```bash
✅ npm dependencies installed
✅ Mock database configured
✅ Remix dev server running on http://localhost:3000
```

### 2. Access the App
```
http://localhost:3000
```

### 3. View Logs
```bash
# In a new terminal, watch the dev server logs
tail -f /tmp/remix.log
```

---

## 📋 Test Results

### ✅ All Tests Passing

| Test | Status |
|------|--------|
| Home page loads | ✅ |
| Navigation links | ✅ |
| Login page | ✅ |
| Register page | ✅ |
| Features display | ✅ |
| Tailwind styling | ✅ |
| HTTP status codes | ✅ |

### Test Summary
```
Homepage: ✅ 200
Auth/Login: ✅ 200
Auth/Register: ✅ 200
All features: ✅ Displayed
Styling: ✅ Applied
Mock DB: ✅ Enabled
```

---

## 🔍 Testing Pages

### Home Page
```
URL: http://localhost:3000
Shows: Landing page with hero, features, and CTA
Includes: Navigation, branding, feature cards
```

### Authentication Pages
```
Login:    http://localhost:3000/auth/login
Register: http://localhost:3000/auth/register
Validate: http://localhost:3000/auth/validate (email verification)
```

### User Profile (Protected)
```
URL: http://localhost:3000/user/profile
Note: Requires login (will redirect if not authenticated)
```

### Blog Routes (Nested - if implemented)
```
Blog list:     http://localhost:3000/blog
Blog post:     http://localhost:3000/blog/en/post-slug
Translate:     http://localhost:3000/blog/en/post-slug/translate
```

---

## 🗄️ Mock Database

The app uses a mock database for local testing. This allows testing without PostgreSQL.

### Features
- ✅ In-memory data store
- ✅ Automatic routing on connection failure
- ✅ Pre-populated forum channels
- ✅ Simulates basic CRUD operations
- ✅ No data persistence (cleared on restart)

### Behavior
```
NODE_ENV=development + DATABASE_URL=mock:*
  ↓
Automatically uses mock database
  ↓
No "connection refused" errors
  ↓
App works for UI testing
```

### Sample Mock Data
```javascript
Forum Channels (pre-populated):
- general: General Discussion
- ideas: Ideas & Feature Requests
- support: Support & Help
- off-topic: Off-Topic
```

---

## 🧪 Manual Testing Checklist

### Navigation
- [ ] Home page has title "BlockEngine"
- [ ] Home page has "Log In" link
- [ ] Home page has "Sign Up" link
- [ ] Login page title says "Log In"
- [ ] Register page title says "Create Account"

### Features Section
- [ ] "Blog Posts" feature shown
- [ ] "Photo Albums" feature shown
- [ ] "Forum" feature shown
- [ ] Feature descriptions are visible

### Buttons & Links
- [ ] "Get Started" button exists on home
- [ ] "Log In" button exists on home
- [ ] "Sign Up" link in navigation
- [ ] All links are clickable

### Form Fields (Login)
- [ ] Email input field exists
- [ ] Password input field exists
- [ ] Submit button exists
- [ ] Form styling looks good

### Form Fields (Register)
- [ ] Email input field exists
- [ ] Password input field exists
- [ ] Confirm password field exists
- [ ] Submit button exists
- [ ] Form styling looks good

### Responsive Design
- [ ] Resize browser window
- [ ] Layout adjusts for mobile (test at 375px)
- [ ] Layout adjusts for tablet (test at 768px)
- [ ] Layout adjusts for desktop (test at 1024px+)

### Dark Mode
- [ ] Light mode displays correctly
- [ ] Text colors are readable
- [ ] Backgrounds have good contrast

---

## 💻 Development Commands

### Start Dev Server
```bash
npm run dev
```
Starts server on http://localhost:3000 with hot reload

### Build for Production
```bash
npm run build
```
Creates optimized production build in `build/` directory

### Type Check
```bash
npm run typecheck
```
Checks TypeScript types without emitting code

### Lint Code
```bash
npm run lint
```
Checks code quality with ESLint

---

## 📊 What Works & What Doesn't

### ✅ Working (UI Testing)
- Navigation and routing
- Page rendering and styling
- Form layouts
- Responsive design
- Dark mode support
- Component display

### ⚠️ Limited (Mock Database)
- User authentication (routes work, backend logic limited)
- Data persistence (cleared on server restart)
- Real database queries (return empty/mock data)
- File uploads (routes work, not actually uploaded)
- Email sending (routes work, not actually sent)

### ❌ Not Available
- Real database operations
- File storage
- Google OAuth login
- Email verification
- AI translation (Gemini)
- S3 file uploads

---

## 🔧 Troubleshooting

### Issue: Server won't start
```bash
# Kill any existing process
pkill -f "remix dev"

# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Restart
npm run dev
```

### Issue: Changes not reflecting
```bash
# Remix should auto-reload, but if not:
pkill -f "remix dev"
npm run dev
```

### Issue: Port 3000 already in use
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use a different port
PORT=3001 npm run dev
```

### Issue: Mock database not working
```bash
# Check .env file
cat .env | grep DATABASE_URL

# Should show: DATABASE_URL=mock:development

# Check that NODE_ENV is development
cat .env | grep NODE_ENV
```

### Issue: Routes returning 404
```bash
# Verify routes exist in flat naming convention
ls app/routes/

# Should show:
# _index.tsx
# auth.login.tsx
# auth.register.tsx
# auth.validate.tsx
# auth.google.callback.tsx
# user.profile.tsx
```

---

## 📚 Next Steps for Full Testing

To test with a real database (when PostgreSQL is available):

1. **Install PostgreSQL**
   ```bash
   # On Mac with Homebrew
   brew install postgresql@15
   brew services start postgresql@15
   ```

2. **Update .env**
   ```bash
   DATABASE_URL=postgresql://user:password@localhost:5432/blockengine
   NODE_ENV=development
   ```

3. **Create database**
   ```bash
   createdb blockengine
   ```

4. **Run migrations**
   ```bash
   ./scripts/migrate.sh up
   ```

5. **Restart dev server**
   ```bash
   npm run dev
   ```

Then you can test:
- ✅ User registration with real database
- ✅ Login and session management
- ✅ Blog post creation and retrieval
- ✅ Comment system
- ✅ Forum functionality
- ✅ Album management

---

## 🎯 Testing Scenarios

### Scenario 1: New User Flow (UI Only)
1. Visit http://localhost:3000
2. Click "Sign Up"
3. Fill registration form
4. Submit (will fail without real backend, but UI validates)
5. View error messages (mocked)

### Scenario 2: Responsive Design
1. Open http://localhost:3000 on desktop
2. Open DevTools (F12)
3. Toggle device toolbar (Ctrl+Shift+M)
4. Test at 375px (mobile)
5. Test at 768px (tablet)
6. Test at 1024px (desktop)

### Scenario 3: Navigation
1. Verify all links work
2. Check page titles update
3. Test back button behavior
4. Check URL changes appropriately

### Scenario 4: Form Validation
1. Try submitting login with empty fields
2. Try invalid email format
3. Check error messages display
4. Verify required field indicators

---

## 📖 File Structure

```
blockengine/
├── app/
│   ├── routes/
│   │   ├── _index.tsx           ← Home page
│   │   ├── auth.login.tsx       ← Login route
│   │   ├── auth.register.tsx    ← Register route
│   │   ├── auth.validate.tsx    ← Email validation
│   │   ├── auth.google.callback.tsx ← OAuth callback
│   │   ├── user.profile.tsx     ← User profile
│   │   └── blog/                ← Blog routes (if exists)
│   ├── components/
│   │   ├── ui/                  ← Base components
│   │   ├── layout/              ← Layout components
│   │   └── blog/                ← Blog components
│   ├── lib/
│   │   ├── db/                  ← Database functions
│   │   ├── auth/                ← Auth helpers
│   │   ├── storage/             ← File storage
│   │   └── translation/         ← AI translation
│   └── styles/
│       └── globals.css          ← Global styles
├── .env                         ← Environment config
└── package.json
```

---

## 🚀 Performance Tips

### Development
- Use fast refresh for instant reloads
- DevTools for debugging
- Network tab to inspect requests
- Console for error messages

### Hot Reload
Changes to files automatically reload:
- Route files
- Components
- Styles (Tailwind CSS)
- Server-side loaders

---

## 📞 Support

### Check These Files
- `README.md` — Project overview
- `CLAUDE.md` — Architecture & conventions
- `DEPLOYMENT.md` — Production deployment
- `DEPLOY.md` — Quick deployment reference

### Common Issues
See troubleshooting section above

---

## ✅ Verification Checklist

Before considering local testing complete:

- [ ] Dev server starts without errors
- [ ] Home page loads at http://localhost:3000
- [ ] All routes are accessible
- [ ] Forms render correctly
- [ ] Styling is applied (Tailwind CSS)
- [ ] Responsive design works
- [ ] Navigation works
- [ ] No console errors (F12)
- [ ] Mock database is enabled
- [ ] All tests in suite pass

---

## 📈 Next Phase

Once UI testing is complete:

1. **Set up PostgreSQL** for database testing
2. **Run migrations** to create schema
3. **Test authentication** flow
4. **Test CRUD operations** (create, read, update, delete)
5. **Test relationships** between data
6. **Prepare for staging deployment**

---

*Last Updated: 2026-04-20*  
*BlockEngine Local Testing*
