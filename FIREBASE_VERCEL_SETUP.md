# Firebase and Cloudinary setup

RoadGuard uses Firebase Authentication for official sign-in, Cloud Firestore for road and report records, and Cloudinary for before/after photos. Server-side Firestore access uses the Firebase Admin SDK; browser clients cannot read or write Firestore directly.

## Firebase project

1. In Firebase Console, create or select a project.
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Create official accounts and complete email verification for each one.
4. Create a **Cloud Firestore** database in production mode.
5. In **Project settings → General → Your apps**, register a Web app and copy its API key, auth domain, project ID, and app ID.
6. Create a service-account key for the server from **Project settings → Service accounts**. Keep it private; do not commit the JSON file or paste it into chat.
7. In Firestore Rules, deploy the contents of `firestore.rules`. The server Admin SDK uses the service account; browser access remains denied.

The first server request seeds the small synthetic Nellore road registry into the `roads` collection if it is empty. New reports are written individually to `complaints`. The Firestore database starts with fresh reports; existing local JSON reports are not imported.

## Cloudinary

Create or use a Cloudinary product environment. Find the cloud name, API key, and API secret in the Cloudinary Console. The secret is used only by the server to sign uploads. Road photos are uploaded to `roadguard/<report-id>/before.jpg` and `after.jpg`; Firestore stores the returned HTTPS URL and report metadata.

These photos are intentionally displayable in the public dashboard. Do not upload images containing sensitive personal information.

## Vercel environment variables

Add the following values in **Vercel → Project → Settings → Environment Variables** for Preview and Production, then redeploy:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase Web app API key (public client configuration) |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Usually `<project-id>.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase Web app ID |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Entire service-account JSON, stored as a private server variable |
| `OFFICER_EMAILS` | Comma-separated, verified official account emails allowed to access staff tools |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret; private server variable |
| `ANALYSIS_TOKEN_SECRET` | Random secret of at least 32 characters |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | SMTP sender configuration, if email notices are enabled |
| `DEMO_CONTRACTOR_EMAIL` | Demo notice recipient configured for this project |

The same `OFFICER_EMAILS` list is checked by the server after Firebase verifies the session. An authenticated Firebase account outside this list cannot use staff APIs.

## Local development

Copy `.env.example` to `.env.local` and enter values there. Never put credentials in `.env.example`, commit `.env.local`, or expose the service-account JSON, Cloudinary secret, SMTP app password, or analysis-token secret in client code. Restart Next.js after changing environment variables.

Vercel Functions limit request bodies, so report and repair photos are capped at 4 MB. Photos are compressed before Cloudinary upload; Firestore does not store image bytes.
