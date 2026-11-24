import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState
} from "react";

import translations from "../locales/translations";


// ============================================================
// 🌍 LANGUAGE CONTEXT
// ============================================================

const LanguageContext = createContext(null);


// ============================================================
// 🌍 LANGUAGES AVAILABLE
// ============================================================

const availableLanguages = [
    {
        code: "fr",
        name: "Français",
        flag: "🇫🇷"
    },
    {
        code: "ar",
        name: "العربية",
        flag: "🇹🇳"
    },
    {
        code: "en",
        name: "English",
        flag: "🇬🇧"
    }
];


// ============================================================
// 🌍 LANGUAGE PROVIDER
// ============================================================

export function LanguageProvider({ children }) {

    // ========================================================
    // INITIAL LANGUAGE
    // ========================================================

    const [language, setLanguageState] = useState(() => {

        const savedLanguage =
            localStorage.getItem("language");

        // Vérifier que la langue existe
        if (
            savedLanguage &&
            translations[savedLanguage]
        ) {
            return savedLanguage;
        }

        // Langue par défaut
        return "fr";
    });


    // ========================================================
    // 🔄 CHANGE LANGUAGE
    // ========================================================

    const changeLanguage = (newLanguage) => {

        // Vérifier que la langue existe
        if (!translations[newLanguage]) {

            console.error(
                "Langue inconnue :",
                newLanguage
            );

            return;
        }


        // Changer la langue
        setLanguageState(newLanguage);


        // Sauvegarder
        localStorage.setItem(
            "language",
            newLanguage
        );
    };


    // ========================================================
    // 🔤 TRANSLATION FUNCTION
    // ========================================================

    const t = (key) => {

        // Traduction dans la langue actuelle
        const currentTranslation =
            translations[language]?.[key];


        // Si elle existe
        if (
            currentTranslation !== undefined &&
            currentTranslation !== null &&
            currentTranslation !== ""
        ) {
            return currentTranslation;
        }


        // Fallback français
        const frenchTranslation =
            translations.fr?.[key];


        if (
            frenchTranslation !== undefined &&
            frenchTranslation !== null &&
            frenchTranslation !== ""
        ) {
            return frenchTranslation;
        }


        // Dernier fallback = key
        return key;
    };


    // ========================================================
    // 🌍 RTL / LTR
    // ========================================================

    useEffect(() => {

        const isArabic =
            language === "ar";

        const direction =
            isArabic
                ? "rtl"
                : "ltr";


        // HTML
        document.documentElement.lang =
            language;

        document.documentElement.dir =
            direction;


        // BODY
        document.body.dir =
            direction;


        // Classe CSS globale
        document.documentElement.classList.toggle(
            "rtl",
            isArabic
        );

        document.documentElement.classList.toggle(
            "ltr",
            !isArabic
        );


    }, [language]);


    // ========================================================
    // 📦 CONTEXT VALUE
    // ========================================================

    const contextValue = useMemo(() => {

        return {

            // Langue actuelle
            language,

            // Modifier langue
            changeLanguage,

            // Alias
            setLanguage: changeLanguage,

            // Traduction
            t,

            // RTL
            isRTL: language === "ar",

            // Langues disponibles
            availableLanguages

        };

    }, [language]);


    // ========================================================
    // PROVIDER
    // ========================================================

    return (

        <LanguageContext.Provider
            value={contextValue}
        >

            {children}

        </LanguageContext.Provider>

    );
}


// ============================================================
// 🪝 USE LANGUAGE
// ============================================================

export function useLanguage() {

    const context =
        useContext(LanguageContext);


    if (!context) {

        throw new Error(
            "useLanguage doit être utilisé à l'intérieur de LanguageProvider"
        );
    }


    return context;
}


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default LanguageContext;