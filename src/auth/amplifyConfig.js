import { Amplify } from 'aws-amplify'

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
