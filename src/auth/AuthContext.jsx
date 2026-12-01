import { createContext, useContext, useEffect, useState } from 'react';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { apiJson } from '../api.js';

const AuthContext = createContext(null);

/**
 * Cognito (through Amplify's Authenticator) decides whether someone is signed in.
 * This adds who they are here: their staff record from /api/auth/me.
 */
export function AuthProvider({ children }) {
    const { authStatus, user: cognitoUser, signOut } = useAuthenticator(context => [context.authStatus, context.user]);
    const userId = authStatus === 'authenticated' ? cognitoUser?.userId : undefined;
    // The answer from /me, tagged with the Cognito user it's for: { userId, user } or { userId, error }
    const [result, setResult] = useState(null);

    useEffect(() => {
        if (!userId) return;
        let ignore = false;
        apiJson('/api/auth/me')
            .then(user => { if (!ignore) setResult({ userId, user }); })
            .catch(err => { if (!ignore) setResult({ userId, error: err.message }); });
        return () => { ignore = true; };
    }, [userId]);

    // Only trust an answer for whoever is signed in now
    const current = userId && result?.userId === userId ? result : null;
    const value = {
        authStatus,                                    // 'configuring' | 'unauthenticated' | 'authenticated'
        user: current?.user ?? null,
        error: current?.error ?? '',                   // e.g. signed in to Cognito but not active staff
        loading: authStatus === 'configuring' || (authStatus === 'authenticated' && !current),
        logout: signOut,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}
