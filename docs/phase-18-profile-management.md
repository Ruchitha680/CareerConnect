# Phase 18 - Profile management

## Goal

Let signed-in users view and update their own profile from the web and mobile apps, using the existing Node profile API.

## Delivered

- Web `/profile` page loads the current user's profile and saves updates through `PUT /api/profiles/:id`.
- Dashboard links to the profile editor.
- Mobile profile screen supports inline editing and saves through the same Node API.
- Profile fields covered: headline, summary, location, years of experience, skills, links (web), with existing salary/links preserved on mobile saves.
- Access control remains server-side: users can only read/update their own profile (admins may read others via API).

## Key files

- `services/node-api/src/routes/profile-routes.ts` - authenticated profile routes.
- `services/node-api/src/services/profile-service.ts` - owner/admin access rule.
- `apps/web/src/features/profile/ProfilePage.tsx` - web profile editor.
- `apps/web/src/app/routes.tsx` - `/profile` route.
- `apps/mobile-react-native/app/(app)/profile.tsx` - mobile profile view/edit.
- `apps/mobile-react-native/src/features/profile/profile-api.ts` - mobile profile API calls.

## Verify

```bash
npm run -w apps/web typecheck
npm run -w apps/web test -- --runInBand profile-page.test.tsx
npm run -w apps/mobile-react-native typecheck
npm run -w apps/mobile-react-native test -- --runInBand profile-screen.test.tsx
npm run node:test -- --runInBand profile.test.ts
```
