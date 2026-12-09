# Unified Mobile Application — Phase 1 Audit

This audit records the integration points discovered before expanding the mobile UI. The Laravel API remains the source of truth; the mobile app does not duplicate business calculations or create parallel records.

## Existing authenticated portals

| Portal / capability | Existing API area | Mobile status |
| --- | --- | --- |
| Universal authentication | `/login`, `/user`, `/logout` | Connected |
| Member dashboard | `/member-portal/*` | Foundation connected; screens being expanded |
| Client portal | `/client-portal/*` | Foundation connected; screens being expanded |
| Client Corner | `/admin/client-corner/*` | API available; mobile screen pending |
| Project Manager | `/project-manager/*` | API available; mobile screen pending |
| Admin dashboard | `/admin/dashboard` | Foundation connected; screens pending |
| Shop / buyer operations | `/shop/*` | Foundation connected; checkout and buyer screens pending |
| Membership cards | `/member-portal/membership-card*` | API available; card screen pending |
| Buyer cards | `/shop/buyers/{buyer}/card*` | API available; card screen pending |
| Notifications | `/member-portal/notifications`, `/client-portal/notifications`, `/admin/notifications` | Role-specific screen pending |
| Public verification | `/public/membership-cards/verify/*`, `/public/buying-cards/verify/*` | Backend available; mobile sharing pending |

## Preserved responsibilities

- Authentication, authorization, approvals, network relationships, commissions, project terms, card issuance and buyer rewards stay on the backend.
- Client Corner and Client Portal remain separate areas.
- Existing web portals and production records are not replaced by the mobile application.
- The mobile application only requests data permitted for the authenticated account.

## Remaining integration phases

1. Replace generic data views with role-specific mobile screens.
2. Add account activation and password recovery only after confirming the existing backend contracts.
3. Add secure multiple-account sessions without merging member and client records.
4. Add native notifications, PDF sharing and card flows.
5. Add automated tests and cloud Android builds.

This is an implementation inventory, not a claim that the remaining features are complete.
