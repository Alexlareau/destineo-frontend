import { getOrCreateInstallationToken } from "./installation-profile";
import * as SecureStore from 'expo-secure-store';

export const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

if (!API_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not defined');
}

const SESSION_TOKEN_KEY = 'destineo.access-token';

type SignupInput = {
    username: string;
    email: string;
    password: string;
};

type SignupResponse = {
    access_token: string;
    token_type: 'bearer';
    expires_in: number
};

type LoginResponse = {
    access_token: string;
    token_type: 'bearer';
    expires_in: number
};

export async function singUp(
    input: SignupInput
): Promise<SignupResponse> {
    const installationToken = await getOrCreateInstallationToken();
    const url = `${API_URL}/accounts/signup`;
    
    console.info('[singUp] Request send')

    let response: Response;
    
    try {
        response = await fetch(url, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-Installation-Token': installationToken,
            },
            body: JSON.stringify(input),
        });
    } catch (error) {
        console.error('[singUp] Network error:', error);
        throw error;
    }
    
    console.info(`[singUp] HTTP response : ${response.status}`);
    
    const body = (await response.json()) as {
        access_token: string;
        token_type: 'bearer';
        expires_in: number;
        detail?:
        | string
        | { loc: (string | number) []; msg : string }[];
    };
    console.error('[singUp] Error detail:', body.detail);
    
    if (!response.ok) {
        if (response.status === 422 && Array.isArray(body.detail)) {
            const errors = body.detail.map(
                (issue) => `${issue.loc.slice(1).join('.')} : ${issue.msg}`,
            );

            console.error('[singUp] Validation errors:', errors);
            throw new Error(errors.join('\n'));
        }

        throw new Error(
            typeof body.detail === 'string'
                ? body.detail
                : 'An error occurred during sign-up (HTTP ${response.status})',
        );
    }
    
    if (!body.access_token) {
        throw new Error('Answer doees not contain session token.');
    }

    const session = body as SignupResponse;
    await SecureStore.setItemAsync(SESSION_TOKEN_KEY, session.access_token);

    console.info('[singUp] Session token saved in secure storage');
    return session;
}

type LoginInput = {
    username: string;
    password: string;
};

export async function singIn(
    input: LoginInput
): Promise<LoginResponse> {
    const installationToken = await getOrCreateInstallationToken();
    const url = `${API_URL}/accounts/login`;

    let response: Response;

    console.info('[singIn] Request send')

    try {
        response = await fetch(url, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-Installation-Token': installationToken,
            },
            body: JSON.stringify(input),
        });
    } catch (error) {
        console.error('[singIn] Network error:', error);
        throw error;
    }

    console.info(`[singIn] HTTP response : ${response.status}`);

    const body = (await response.json()) as {
        access_token: string;
        token_type: 'bearer';
        expires_in: number;
        detail?:
        | string
        | { loc: (string | number) []; msg : string }[];
    };

    if (!response.ok) {
        if (response.status === 422 && Array.isArray(body.detail)) {
            const errors = body.detail.map(
                (issue) => `${issue.loc.slice(1).join('.')} : ${issue.msg}`,
            );

            console.error('[singIn] Validation errors:', errors);
            throw new Error(errors.join('\n'));
        }

        throw new Error(
            typeof body.detail === 'string'
                ? body.detail
                : 'An error occurred during sign-in (HTTP ${response.status})',
        );
    }
    
    if (!body.access_token || !body.token_type || !body.expires_in) {
        throw new Error('Answer doees not contain session token.');
    }

    const session: LoginResponse = {
        access_token: body.access_token,
        token_type: body.token_type,
        expires_in: body.expires_in
    };

    await SecureStore.setItemAsync(SESSION_TOKEN_KEY, session.access_token);

    console.info('[singIn] Session token saved in secure storage');
    return session;
}