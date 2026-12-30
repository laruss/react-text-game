import {
    createEntity,
    defineInteractiveMap,
    defineStory,
    Game,
    SYSTEM_PASSAGE_NAMES,
} from "@react-text-game/core";
import { getGameTranslation } from "@react-text-game/core/i18n";
import { cue } from "./audio";
import type { CopyKey } from "./locales";

const scene = (name: string) => `./assets/vesper/${name}.webp`;
export const heroine = scene("portrait");
export const sunset = scene("harbor");
export const sunsetTall = scene("harbor-tall");
export const clouds = scene("clouds");
export const foreground = scene("cutout");
export const treasures = scene("items");
export type Item = "seal" | "scale" | "amulet";
const art = {
    intro: scene("intro"),
    garden: scene("garden"),
    banner: scene("banner"),
    water: scene("water"),
    vault: scene("vault"),
    cell: scene("cell"),
    forge: scene("forge"),
    dragon: scene("dragon"),
    crown: scene("crown"),
    bargain: scene("bargain"),
    freedom: scene("freedom"),
};
type Place = keyof typeof art;
export const portraitMaps: Record<string, string> = {
    garden: scene("garden-tall"),
    vault: scene("vault-tall"),
};
export const preload = [
    sunset,
    sunsetTall,
    clouds,
    foreground,
    heroine,
    treasures,
    ...Object.values(art),
    ...Object.values(portraitMaps),
];
const initial = { seal: false, scale: false, amulet: false, secret: false };
export const vesper = createEntity("vesper", { ...initial });
export function start() {
    Object.assign(vesper, initial);
    Game.jumpTo("intro");
}

const choice = (label: CopyKey, to: Place, take?: Item | "secret") => ({
    label: getGameTranslation()(label),
    action: () => {
        if (take) vesper[take] = true;
        cue(!!take);
        Game.jumpTo(to);
    },
});

defineStory("intro", (h) => {
    const t = getGameTranslation();
    return [
        h.image(art.intro),
        h.header(t("intro")),
        h.text(t("introText")),
        h.actions([choice("enter", "garden")]),
    ];
});

defineInteractiveMap(
    "garden",
    (h) => [
        h.label("banner", {
            position: { x: 25.6, y: 29 },
            action: h.jump("banner"),
        }),
        h.label("water", {
            position: { x: 48, y: 58 },
            action: h.jump("water"),
        }),
        h.label("vault", {
            position: { x: 85.4, y: 34 },
            isDisabled: !vesper.seal,
            action: h.jump("vault"),
        }),
    ],
    { image: art.garden }
);

defineStory("banner", (h) => {
    const t = getGameTranslation();
    return [
        h.image(art.banner),
        h.header(t("banner")),
        h.text(t("bannerText")),
        h.actions([
            vesper.seal
                ? choice("garden", "garden")
                : choice("takeSeal", "garden", "seal"),
        ]),
    ];
});

defineStory("water", (h) => {
    const t = getGameTranslation();
    return [
        h.image(art.water),
        h.header(t("water")),
        h.text(t("waterText")),
        h.actions([
            vesper.scale
                ? choice("garden", "garden")
                : choice("takeScale", "garden", "scale"),
        ]),
    ];
});

defineInteractiveMap(
    "vault",
    (h) => [
        h.label("cell", {
            position: { x: 15.7, y: 47 },
            action: h.jump("cell"),
        }),
        h.label("forge", {
            position: { x: 49, y: 51 },
            action: h.jump("forge"),
        }),
        h.label("dragon", {
            position: { x: 85.2, y: 37 },
            action: h.jump("dragon"),
        }),
        h.label("garden", { position: "bottom", action: h.jump("garden") }),
    ],
    { image: art.vault }
);

defineStory("cell", (h) => {
    const t = getGameTranslation();
    return [
        h.image(art.cell),
        h.header(t("cell")),
        h.text(t("cellText")),
        h.actions([
            vesper.secret
                ? choice("vault", "vault")
                : choice("learn", "vault", "secret"),
        ]),
    ];
});

defineStory("forge", (h) => {
    const t = getGameTranslation();
    const ready = vesper.scale && vesper.secret && !vesper.amulet;
    return [
        h.image(art.forge),
        h.header(t("forge")),
        h.text(t(vesper.amulet ? "forged" : ready ? "forgeText" : "recipe")),
        h.actions([
            ready
                ? choice("make", "vault", "amulet")
                : choice("vault", "vault"),
        ]),
    ];
});

defineStory("dragon", (h) => {
    const t = getGameTranslation();
    return [
        h.image(art.dragon),
        h.header(t("dragon")),
        h.text(t("dragonText")),
        h.actions([
            choice("give", "crown"),
            choice("sell", "bargain"),
            ...(vesper.amulet ? [choice("release", "freedom")] : []),
            choice("vault", "vault"),
        ]),
    ];
});

export const endings = ["crown", "bargain", "freedom"] as const;
for (const id of endings) {
    defineStory(id, (h) => {
        const t = getGameTranslation();
        return [
            h.image(art[id]),
            h.header(t(id)),
            h.text(t(`${id}Text`)),
            h.actions([
                { label: t("replay"), action: start },
                {
                    label: t("menu"),
                    action: h.jump(SYSTEM_PASSAGE_NAMES.START_MENU),
                },
            ]),
        ];
    });
}
