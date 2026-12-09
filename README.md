# Zoe Soma Mobile

Mobile-first React/Vite/Capacitor extension for the existing Zoe Soma Integrated Consultancy ecosystem.

## Principles

- The Laravel API remains the source of truth for authentication, roles, permissions, financial calculations and approvals.
- This application does not create a second database or duplicate business rules.
- Tokens are stored with Capacitor Preferences (native-backed storage on Android/iOS), not ordinary browser localStorage.
- Buyers remain customer records unless the backend already grants them a portal account.

## Local development

```bash
npm install
npm run dev -- --host
```

Copy `.env.example` to `.env` when using a different API environment. The default API is:

```text
https://api.zoesomaintegratedconsultancy.com/api
```

## Production web build

```bash
npm run build
npm run preview
```

The production build uses the live Zoe Soma API:

```text
https://api.zoesomaintegratedconsultancy.com/api
```

The `.env.production` file is intentionally excluded from Git because deployment configuration should be supplied by the build environment.

## Capacitor preparation

The native platform folders are intentionally generated in the build environment rather than committed during this foundation phase:

```bash
npm run build
npx cap add android
npx cap sync android
```

Android Studio is not required for the planned cloud build workflow. Android signing secrets must be stored in GitHub Actions or Codemagic secrets and never committed.

## Current phase

The foundation includes secure login, role-aware navigation, responsive dashboard shell, API interceptors, Capacitor storage, account/logout, and live data entry points for member, client, project-manager and shop roles. Module-specific screens will be expanded only against existing authorized backend endpoints.
