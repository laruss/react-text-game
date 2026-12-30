import { de } from "./de";
import { en } from "./en";
import { fr } from "./fr";
import { it } from "./it";
import { ru } from "./ru";
import { zh } from "./zh";

export type CopyKey = keyof typeof en;
export const languages = {
    en: "English",
    ru: "Русский",
    fr: "Français",
    de: "Deutsch",
    it: "Italiano",
    zh: "简体中文",
};

const browserLanguages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language || "en"];

export const translations = {
    defaultLanguage:
        browserLanguages
            .map((locale) => locale.toLowerCase().split("-")[0])
            .find((language) => Object.hasOwn(languages, language)) ?? "en",
    fallbackLanguage: "en",
    resources: {
        en: { passages: en },
        ru: { passages: ru },
        fr: { passages: fr },
        de: { passages: de },
        it: { passages: it },
        zh: { passages: zh },
    },
};
