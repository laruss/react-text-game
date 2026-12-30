import { useGameTranslation } from "@react-text-game/core/i18n";
import { CodeXml } from "lucide-react";
import { useState } from "react";
import { endings } from "@/game/registry";
import registry from "@/game/registry.ts?raw";
import { Dialog } from "./Dialog";

// Show the authored TypeScript even in a minified build. Each registration
// starts at the left margin. The final loop defines all three endings.
const sources = new Map<string, string>();
for (const block of registry.split(
    /(?=^define(?:Story|InteractiveMap)\(|^export const endings\b)/m
)) {
    const id = block.match(/^define\w+\(\s*["']([^"']+)["']/)?.[1];
    if (id) sources.set(id, block.trim());
    if (block.startsWith("export const endings")) {
        for (const ending of endings) sources.set(ending, block.trim());
    }
}

export function PassageSource({ id }: { id: string }) {
    const { t } = useGameTranslation();
    const [open, setOpen] = useState(false);
    const source = sources.get(id);
    if (!source) return null;

    return (
        <>
            <button
                type="button"
                className="icon source-button"
                aria-label={t("behind")}
                title={t("behind")}
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
            >
                <CodeXml />
            </button>
            {open && (
                <Dialog title={t("behind")} close={() => setOpen(false)}>
                    <div className="source-meta">
                        <span>registry.ts</span>
                        <strong>{id}</strong>
                    </div>
                    <pre className="source-code">
                        <code>{source}</code>
                    </pre>
                </Dialog>
            )}
        </>
    );
}
