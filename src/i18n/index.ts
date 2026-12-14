import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import frAuth from './fr/auth.json';
import enAuth from './en/auth.json';

i18n.use(initReactI18next).init({
    compatibilityJSON: 'v4',
    lng: 'fr',
    fallbackLng: 'fr',
    resources: {
        fr: { auth: frAuth },
        en: { auth: enAuth },
    },
    interpolation: {
        escapeValue: false,
    },
});

export default i18n;