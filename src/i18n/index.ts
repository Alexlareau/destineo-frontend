import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';

import frAuth from './fr/auth.json';
import enAuth from './en/auth.json';

const deviceLanguage = getLocales()[0].languageCode;
const initialLanguage = deviceLanguage === 'fr' ? 'fr' : 'en';

i18n.use(initReactI18next).init({
    compatibilityJSON: 'v4',
    lng: initialLanguage,
    fallbackLng: 'en',
    supportedLngs: ['en', 'fr'],
    resources: {
        fr: { auth: frAuth },
        en: { auth: enAuth },
    },
    interpolation: {
        escapeValue: false,
    },
});

export default i18n;