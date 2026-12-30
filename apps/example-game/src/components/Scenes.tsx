import type { InteractiveMap, Story } from "@react-text-game/core";
import { useGameTranslation } from "@react-text-game/core/i18n";
import { ArrowLeft, ArrowRight, Check, LockKeyhole } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cue } from "@/game/audio";
import { endings, portraitMaps, vesper } from "@/game/registry";

function useScene() {
    const translation = useGameTranslation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);
    return translation;
}

export function StoryView({ story }: { story: Story }) {
    const { t } = useScene();
    const { components } = story.display();
    const image = components.find((c) => c.type === "image");
    const title = components.find((c) => c.type === "header");
    const body = components.find((c) => c.type === "text");
    const choices = components.find((c) => c.type === "actions");
    const ending = (endings as readonly string[]).indexOf(story.id);
    const chapter =
        story.id === "intro"
            ? "I"
            : ["banner", "water"].includes(story.id)
              ? "II"
              : story.id === "dragon"
                ? "IV"
                : "III";
    return (
        <main className="stage" data-scene={story.id}>
            <div className="plate">
                <img src={image?.content} alt="" />
            </div>
            <article>
                <small>
                    {ending < 0
                        ? `${t("chapter")} · ${chapter}`
                        : `${t("ending")} · ${ending + 1} / ${endings.length}`}
                </small>
                <h1>{title?.content}</h1>
                <p>{body?.content}</p>
                <div className="choices">
                    {choices?.content.map(({ action, label }) => (
                        <button
                            type="button"
                            className="choice"
                            key={label}
                            onClick={action}
                        >
                            {label}
                            <ArrowRight />
                        </button>
                    ))}
                </div>
            </article>
        </main>
    );
}

function objective(garden: boolean) {
    if (garden) {
        if (!vesper.seal) return "gardenText";
        return vesper.scale ? "ready" : "open";
    }
    if (vesper.amulet) return "door";
    return vesper.secret ? "hint" : "vaultText";
}

export function MapView({
    interactiveMap,
}: {
    interactiveMap: InteractiveMap;
}) {
    const { t } = useScene();
    const { image, hotspots } = interactiveMap.display();
    const [active, setActive] = useState("");
    const touch = useRef(false);
    const visited: Record<string, boolean> = {
        banner: vesper.seal,
        water: vesper.scale,
        cell: vesper.secret,
        forge: vesper.amulet,
    };

    return (
        <main
            className="map"
            data-scene={interactiveMap.id}
            aria-label={t(interactiveMap.id)}
            onPointerDown={(event) => {
                if (!(event.target as Element).closest("button")) setActive("");
            }}
        >
            <div className="panorama">
                <picture>
                    <source
                        media="(orientation:portrait)"
                        srcSet={portraitMaps[interactiveMap.id]}
                    />
                    <img src={image} alt={t(interactiveMap.id)} />
                </picture>
                {hotspots.map((spot) => {
                    if (
                        spot.type !== "label" ||
                        typeof spot.content !== "string"
                    )
                        return null;
                    const id = spot.content;
                    const go = () => {
                        cue();
                        spot.action();
                    };
                    if (spot.position === "bottom") return null;
                    const point =
                        typeof spot.position === "function"
                            ? spot.position()
                            : spot.position;
                    if (typeof point === "string") return null;
                    const locked =
                        typeof spot.isDisabled === "function"
                            ? spot.isDisabled()
                            : spot.isDisabled;
                    const visible = active === id;
                    return (
                        <button
                            key={id}
                            type="button"
                            data-place={id}
                            className="pin"
                            aria-disabled={locked}
                            aria-label={t(id)}
                            aria-describedby={visible ? "place-tip" : undefined}
                            style={{
                                left: `var(--x, ${point.x}%)`,
                                top: `var(--y, ${point.y}%)`,
                            }}
                            onPointerEnter={(event) => {
                                if (event.pointerType === "mouse")
                                    setActive(id);
                            }}
                            onPointerLeave={(event) => {
                                if (event.pointerType === "mouse")
                                    setActive("");
                            }}
                            onPointerDown={(event) => {
                                touch.current = event.pointerType !== "mouse";
                            }}
                            onFocus={(event) => {
                                if (
                                    event.currentTarget.matches(
                                        ":focus-visible"
                                    )
                                )
                                    setActive(id);
                            }}
                            onBlur={() =>
                                setActive((current) =>
                                    current === id ? "" : current
                                )
                            }
                            onKeyDown={(event) => {
                                if (event.key === "Escape") setActive("");
                            }}
                            onClick={(event) => {
                                if (
                                    locked ||
                                    (touch.current &&
                                        event.detail !== 0 &&
                                        !visible)
                                ) {
                                    setActive(id);
                                    return;
                                }
                                go();
                            }}
                        >
                            <span className="glint" aria-hidden="true" />
                            {visible && (
                                <span
                                    id="place-tip"
                                    role="tooltip"
                                    className="tip"
                                >
                                    {locked ? (
                                        <LockKeyhole />
                                    ) : visited[id] ? (
                                        <Check />
                                    ) : (
                                        <ArrowRight />
                                    )}
                                    <span>
                                        {t(id)}
                                        <em>
                                            {t(
                                                locked
                                                    ? "locked"
                                                    : visited[id]
                                                      ? "visited"
                                                      : `tip_${id}`
                                            )}
                                        </em>
                                    </span>
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
            <div className="map-caption">
                <h1>{t(interactiveMap.id)}</h1>
                <p>{t(objective(interactiveMap.id === "garden"))}</p>
            </div>
            {hotspots.map(
                (spot) =>
                    spot.type === "label" &&
                    spot.position === "bottom" &&
                    typeof spot.content === "string" && (
                        <button
                            type="button"
                            key={spot.content}
                            className="back"
                            aria-label={t(spot.content)}
                            onClick={() => {
                                cue();
                                spot.action();
                            }}
                        >
                            <ArrowLeft />
                            {t(spot.content)}
                        </button>
                    )
            )}
        </main>
    );
}
