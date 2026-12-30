import { useGameTranslation } from "@react-text-game/core/i18n";
import { useLastLoadGame } from "@react-text-game/core/saves";
import { BookOpen, CodeXml, RotateCcw, Sword } from "lucide-react";
import { useState } from "react";
import { clouds, foreground, start, sunset, sunsetTall } from "@/game/registry";
import { Dialog } from "../Dialog";

const example = `defineInteractiveMap("garden", h => [
  h.label("vault", {
    position: { x: 85.4, y: 34 },
    isDisabled: !vesper.seal,
    action: h.jump("vault")
  })
], { image: art.garden });`;

export function MainMenu() {
    const { t } = useGameTranslation();
    const { hasLastSave, loadLastGame } = useLastLoadGame();
    const [info, setInfo] = useState(false);
    const [failed, setFailed] = useState(false);
    return (
        <main className="cover">
            <div className="sky" aria-hidden="true">
                <picture>
                    <source
                        media="(max-aspect-ratio: 4/5)"
                        srcSet={sunsetTall}
                    />
                    <img src={sunset} alt="" />
                </picture>
                <div
                    className="clouds"
                    style={{ backgroundImage: `url(${clouds})` }}
                />
            </div>
            <img className="foreground" src={foreground} alt="" />
            <div className="sparks" aria-hidden="true" />
            <section className="title">
                <div className="timepiece" aria-hidden="true">
                    <i />
                    <b />
                </div>
                <h1>Vesper</h1>
                <div className="subtitle">{t("subtitle")}</div>
                <div className="menu-actions">
                    {hasLastSave && (
                        <button
                            type="button"
                            className="choice primary"
                            onClick={async () => {
                                const result = await loadLastGame();
                                if (!result.success) setFailed(true);
                            }}
                        >
                            <BookOpen />
                            {t("continue")}
                        </button>
                    )}
                    <button
                        type="button"
                        className={hasLastSave ? "choice" : "choice primary"}
                        onClick={start}
                    >
                        {hasLastSave ? <RotateCcw /> : <Sword />}
                        {t("newGame")}
                    </button>
                    {failed && <span role="alert">{t("error")}</span>}
                </div>
            </section>
            <button
                className="behind"
                type="button"
                onClick={() => setInfo(true)}
            >
                <CodeXml />
                {t("behind")}
            </button>
            {info && (
                <Dialog title={t("behind")} close={() => setInfo(false)}>
                    <section className="sample">
                        <div>
                            <small>React Text Game</small>
                            <h3>{t("mapDemo")}</h3>
                            <p>{t("how")}</p>
                        </div>
                        <pre>{example}</pre>
                    </section>
                </Dialog>
            )}
        </main>
    );
}
