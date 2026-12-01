import { Amplify } from 'aws-amplify'
import { I18n } from 'aws-amplify/utils'

// The Cognito user pool and app client, from .env.local (see .env.example).
// These ids are public (they're in every sign-in request), so they aren't secrets.
const userPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID;
const userPoolClientId = import.meta.env.VITE_COGNITO_CLIENT_ID;

if (!userPoolId || !userPoolClientId) {
    console.error('Set VITE_COGNITO_USER_POOL_ID and VITE_COGNITO_CLIENT_ID in .env.local, then restart Vite.');
}

Amplify.configure({
    Auth: {
        Cognito: { userPoolId, userPoolClientId, loginWith: { email: true } },
    },
});

// Friendlier wording on the sign-in screens: say "MFA" (multi-factor authentication)
// instead of "TOTP" (the technical name for authenticator-app codes)
I18n.putVocabularies({
    en: {
        'Setup TOTP': 'Set up MFA',
        'Confirm TOTP Code': 'Enter your MFA code',
        'Authenticator App (TOTP)': 'Authenticator app (MFA)',
    },
});
I18n.setLanguage('en');   // browsers report e.g. 'en-IE', which wouldn't pick up the 'en' words above
