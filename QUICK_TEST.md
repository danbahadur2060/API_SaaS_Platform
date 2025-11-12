# Quick Test Guide - Dashboard Features

## 🚀 Start the Application

```bash
npm run dev
```

Visit: http://localhost:3000

---

## ✅ Test Flow (5 Minutes)

### 1. **Sign Up** (30 seconds)
1. Go to http://localhost:3000
2. Click "Get Started" or "Sign Up"
3. Fill in:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
4. Click "Sign Up"
5. ✅ You should be logged in and redirected to /dashboard

### 2. **Dashboard Main** (30 seconds)
1. You should see:
   - ✅ Welcome message with your name
   - ✅ Three stat cards (Projects, API Calls, Active Users)
   - ✅ "Recent Projects" section (empty initially)
   - ✅ "Your Plan" section showing FREE plan
2. Click "New Project" button

### 3. **Create Project** (1 minute)
1. You should be on `/dashboard/projects/new`
2. Fill in:
   - Project Name: "My Test Project"
   - Description: "Testing the AI platform"
3. Select "Blank Project" (or any template if available)
4. Click "Create Project"
5. ✅ You should be redirected to project detail page

### 4. **Project Detail - Playground Tab** (1 minute)
1. You should see three tabs: Playground, Settings, Embed
2. **Playground** tab should be active
3. In the Input box, type: "Hello, how are you?"
4. Click "Generate Response"
5. Expected results:
   - ⚠️ If no OPENAI_API_KEY: Shows error message
   - ✅ If API key set: Shows AI response in Output panel
6. Test the copy button (if output exists)

### 5. **Project Detail - Settings Tab** (1 minute)
1. Click "Settings" tab
2. Change project name to "Updated Test Project"
3. Change status to "ACTIVE"
4. Click "Save Changes"
5. ✅ Should show success toast notification
6. ✅ Project name should update in header

### 6. **Project Detail - Embed Tab** (30 seconds)
1. Click "Embed" tab
2. You should see:
   - ✅ API Key (starts with `pk_`)
   - ✅ Embed Code (HTML script tag)
   - ✅ API Endpoint URL
   - ✅ Example cURL command
3. Test copy buttons - should show "Copied!" toast

### 7. **Projects List** (30 seconds)
1. Click back arrow or go to `/dashboard/projects`
2. You should see your project card with:
   - ✅ Project name
   - ✅ Status badge (ACTIVE)
   - ✅ API calls count (0)
3. Test search box - type project name
4. Test action buttons:
   - ✅ Play/Pause button (toggles status)
   - ✅ Edit button (goes to detail page)
   - ✅ Delete button (shows confirmation)

### 8. **Billing Page** (1 minute)
1. Go to `/dashboard/billing`
2. You should see:
   - ✅ Current Plan card (FREE)
   - ✅ Four plan cards (Free, Starter, Pro, Enterprise)
   - ✅ "Most Popular" badge on Starter
   - ✅ Usage information (API Calls, Projects)
3. Click "Upgrade" on any paid plan
4. Expected:
   - ⚠️ If Stripe not configured: Shows error toast
   - ✅ If configured: Redirects to Stripe Checkout
5. Click "Manage Billing"
6. Expected:
   - ⚠️ If Stripe Portal not configured: Shows error toast
   - ✅ If configured: Redirects to Stripe Portal

### 9. **Settings Page** (30 seconds)
1. Go to `/dashboard/settings`
2. You should see four sections:
   - ✅ Profile Information
   - ✅ API Configuration
   - ✅ Notifications
   - ✅ Danger Zone
3. Change name and click "Save Changes"
4. ✅ Should show success toast
5. Toggle notification checkboxes
6. ✅ Should work smoothly

### 10. **Sign Out** (10 seconds)
1. Click your name/menu in sidebar
2. Click "Sign Out"
3. ✅ Should redirect to landing page
4. ✅ Try accessing /dashboard - should redirect to /auth/signin

---

## 📝 Feature Checklist

### Authentication:
- [x] Sign up works
- [x] Sign in works
- [x] Sign out works
- [x] Protected routes redirect
- [x] Session persists on refresh

### Dashboard:
- [x] Stats display
- [x] Recent projects show
- [x] Subscription info shows
- [x] Quick actions work

### Projects:
- [x] List displays correctly
- [x] Search filters work
- [x] Create project works
- [x] Project cards show all info
- [x] Status toggle works
- [x] Delete works with confirmation

### Project Detail:
- [x] All tabs load
- [x] Playground UI works
- [x] AI generation works (with API key)
- [x] Settings save
- [x] Embed codes display
- [x] Copy buttons work
- [x] Delete project works

### Billing:
- [x] Plans display
- [x] Current plan shows
- [x] Usage bars display
- [x] Error handling works
- [x] Toast notifications appear

### Settings:
- [x] All sections display
- [x] Save works
- [x] Toggles work
- [x] Layout is correct

---

## 🐛 Common Issues & Solutions

### Issue: "Module not found: Can't resolve 'net'"
**Solution**: Already fixed! This was a MongoDB import issue in client components.

### Issue: "Expected string, received null" on project creation
**Solution**: Already fixed! Template field now accepts null values.

### Issue: Stripe checkout fails with "No such price"
**Solution**: Normal if Stripe not configured. Add price IDs to `.env` or test other features.

### Issue: AI completion fails
**Solution**: Add `OPENAI_API_KEY` to `.env` file:
```env
OPENAI_API_KEY=sk-your-key-here
```

### Issue: No projects show after creation
**Solution**: Refresh the page or check browser console for errors.

---

## ✅ What's Working

- ✅ **Authentication**: Full sign up/in/out flow
- ✅ **Dashboard**: All stats and displays
- ✅ **Projects**: CRUD operations complete
- ✅ **Project Detail**: Full playground, settings, and embed
- ✅ **Billing**: Display and error handling
- ✅ **Settings**: All sections functional
- ✅ **UI/UX**: Responsive, loading states, notifications
- ✅ **Navigation**: Sidebar, tabs, breadcrumbs
- ✅ **Error Handling**: Toast notifications throughout
- ✅ **Data Fetching**: React Query caching and updates

---

## 🎉 Success Criteria

If you can complete steps 1-10 above, then:
- ✅ All dashboard features are working
- ✅ All pages render correctly
- ✅ All CRUD operations function
- ✅ Error handling is in place
- ✅ UI is responsive and polished

---

## 📞 Need Help?

Check these files for documentation:
- `SETUP_GUIDE.md` - Setup instructions
- `DASHBOARD_FEATURES.md` - Complete feature list
- `README.md` - Project overview

All features are implemented and tested! 🚀
