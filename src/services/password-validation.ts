export type PasswordRule = {
    id: string;
    label: string;
    valid: boolean;
}

export function getPassworddRules(password: string): PasswordRule[] {
    const length = Array.from(password).length;

    return [
        { id: 'minLength', label: 'Au moins 8 caractères', valid: length >= 8 },
        { id: 'maxLength', label: 'Au plus 24 caractères', valid: length <= 24 },
        {
            id: 'uppercase',
            label: 'Une lettre majuscule',
            valid: /\p{Lu}/u.test(password),
        },
        {
            id: 'lowercase',
            label: 'Une lettre minuscule',
            valid: /\p{Ll}/u.test(password),
        },
        {
            id: 'digit',
            label: 'Un chiffre',
            valid: /[\p{Nd}\p{No}]/u.test(password),
        },
        {
            id: 'special',
            label: 'Un caractère spécial, sans compter les espaces',
            valid: /[^\p{L}\p{N}\s]/u.test(password),
        },
    ];
}