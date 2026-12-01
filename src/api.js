import { fetchAuthSession } from 'aws-amplify/auth'

// Where the API lives, e.g. 'https://3-250-122-29.sslip.io' when the site is on Amplify.
// Empty in local dev: '/api/...' then goes through Vite's proxy.
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

/** Reads { error } from an API response, falling back to a generic message. */
export async function errorMessage(response, fallback) {
    try {
        const body = await response.json();
        return body.error || fallback;
    } catch {
        return fallback;
    }
}

/**
 * fetch() for our API, signed in as the current Cognito user.
 * Amplify keeps the tokens and refreshes them when they expire; the API checks
 * the ID token sent in the Authorization header.
 */
export async function apiFetch(url, { method = 'GET', body } = {}) {
    const { tokens } = await fetchAuthSession();
    const headers = {};
    if (tokens?.idToken) headers.Authorization = `Bearer ${tokens.idToken}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    return fetch(`${API_URL}${url}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
    });
}

/**
 * apiFetch() for JSON: returns the parsed response, and throws an Error
 * with the server's message if the request failed.
 */
export async function apiJson(url, options) {
    const response = await apiFetch(url, options);
    if (!response.ok) {
        throw new Error(await errorMessage(response, 'Something went wrong, please try again'));
    }
    if (response.status === 204) return null;   // e.g. DELETE: success with no body
    return response.json();
}
