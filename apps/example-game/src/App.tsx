import {
    Game,
    SYSTEM_PASSAGE_NAMES,
    useCurrentPassage,
} from "@react-text-game/core";
import { useGameTranslation } from "@react-text-game/core/i18n";
import { useLastLoadGame, useSaveGame } from "@react-text-game/core/saves";
import { PassageController, RTGLogo } from "@react-text-game/ui";
import {
    ArrowUpRight,
    Backpack,
    Globe2,
    KeyRound,
    Menu,
    Volume2,
    VolumeX,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Dialog } from "./components/Dialog";
import { PassageSource } from "./components/PassageSource";
import { sound } from "./game/audio";
import { languages } from "./game/locales";
import { endings, heroine, treasures, vesper } from "./game/registry";

function Inventory() {
    const { t } = useGameTranslation();
    return (
        <div className="inventory">
            <div className="portrait">
                <img alt="Vesper" src={heroine} />
            </div>
            <ul>
                {(["watch", "seal", "scale", "amulet"] as const).map(
                    (item) =>
                        (item === "watch" || vesper[item]) &&
                        !(item === "scale" && vesper.amulet) && (
                            <li key={item}>
                                <span
                                    className={`treasure ${item}`}
                                    style={{
                                        backgroundImage: `url(${treasures})`,
                                    }}
                                />
                                {t(item)}
                            </li>
                        )
                )}
                {vesper.secret && (
                    <li>
                        <KeyRound />
                        {t("secret")} · {t("name")}
                    </li>
                )}
            </ul>
        </div>
    );
}

function Pause({ close }: { close: () => void }) {
    const { t } = useGameTranslation();
    const saveGame = useSaveGame();
    const { hasLastSave, loadLastGame } = useLastLoadGame();
    const [status, setStatus] = useState("");
    const [busy, setBusy] = useState(false);
    async function run(action: "save" | "leave" | "load") {
        setBusy(true);
        const result = await (action === "load" ? loadLastGame() : saveGame(1));
        setBusy(false);
        if (!result.success) {
            setStatus("error");
            return;
        }
        if (action === "save") {
            setStatus("saved");
            return;
        }
        if (action === "leave") Game.jumpTo(SYSTEM_PASSAGE_NAMES.START_MENU);
        close();
    }
    return (
        <div className="pause-actions">
            <button className="choice primary" type="button" onClick={close}>
                {t("resume")}
            </button>
            <button
                className="choice"
                disabled={busy}
                type="button"
                onClick={() => run("save")}
            >
                {t("save")}
            </button>
            <button
                className="choice"
                disabled={busy || !hasLastSave}
                type="button"
                onClick={() => run("load")}
            >
                {t("load")}
            </button>
            <button
                className="choice"
                disabled={busy}
                type="button"
                onClick={() => run("leave")}
            >
                {t("leave")}
            </button>
            {status && <p role="status">{t(status)}</p>}
        </div>
    );
}

export function App() {
    const [passage] = useCurrentPassage();
    const inGame = passage?.id !== SYSTEM_PASSAGE_NAMES.START_MENU;
    const { t, changeLanguage, currentLanguage } = useGameTranslation();
    const [panel, setPanel] = useState<"inventory" | "pause" | null>(null);
    const [enabled, setEnabled] = useState(
        localStorage.getItem("vesper-sound") !== "off"
    );
    useEffect(() => {
        document.documentElement.lang = currentLanguage;
        document.title = `Vesper · ${t("subtitle")}`;
    }, [currentLanguage, t]);
    useEffect(() => {
        if (!enabled) return;
        const begin = (event: MouseEvent) => {
            if (
                !(
                    event.target instanceof Element &&
                    event.target.closest("[aria-pressed]")
                )
            )
                sound(true);
        };
        window.addEventListener("click", begin, { once: true, capture: true });
        return () => window.removeEventListener("click", begin, true);
    }, [enabled]);
    return (
        <>
            <header className={inGame ? "bar playing" : "bar"}>
                <a
                    className="engine"
                    href="https://reacttextgame.dev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="React Text Game"
                    title="React Text Game"
                >
                    <RTGLogo />
                    {!inGame && (
                        <>
                            React Text Game <ArrowUpRight />
                        </>
                    )}
                </a>
                {inGame && !endings.some((id) => id === passage?.id) && (
                    <button
                        type="button"
                        className="bag"
                        aria-label={t("inventory")}
                        onClick={() => setPanel("inventory")}
                    >
                        <span>
                            <img alt="" src={heroine} />
                        </span>
                        Vesper
                        <Backpack />
                    </button>
                )}
                <label className="language">
                    <Globe2 />
                    {currentLanguage}
                    <select
                        aria-label={t("language")}
                        value={currentLanguage}
                        onChange={(e) => void changeLanguage(e.target.value)}
                    >
                        {Object.entries(languages).map(([id, label]) => (
                            <option key={id} value={id}>
                                {label}
                            </option>
                        ))}
                    </select>
                </label>
                <button
                    className="icon"
                    type="button"
                    aria-pressed={enabled}
                    aria-label={t("sound")}
                    onClick={() => {
                        sound(!enabled);
                        localStorage.setItem(
                            "vesper-sound",
                            enabled ? "off" : "on"
                        );
                        setEnabled(!enabled);
                    }}
                >
                    {enabled ? <Volume2 /> : <VolumeX />}
                </button>
                {inGame && (
                    <button
                        className="icon"
                        type="button"
                        aria-label={t("pause")}
                        onClick={() => setPanel("pause")}
                    >
                        <Menu />
                    </button>
                )}
            </header>
            <PassageController />
            {inGame && passage && (
                <PassageSource key={passage.id} id={passage.id} />
            )}
            {panel && (
                <Dialog title={t(panel)} close={() => setPanel(null)}>
                    {panel === "pause" ? (
                        <Pause close={() => setPanel(null)} />
                    ) : (
                        <Inventory />
                    )}
                </Dialog>
            )}
        </>
    );
}
