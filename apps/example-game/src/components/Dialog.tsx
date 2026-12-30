import { useGameTranslation } from "@react-text-game/core/i18n";
import { RTGLogo } from "@react-text-game/ui";
import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";

export function Dialog({
    children,
    title,
    close,
}: {
    children: ReactNode;
    title: string;
    close: () => void;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    const { t } = useGameTranslation();
    useEffect(() => {
        const dialog = ref.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);
    return (
        <dialog ref={ref} aria-label={title} onCancel={close}>
            <button
                className="icon dismiss"
                type="button"
                aria-label={t("close")}
                onClick={close}
            >
                <X />
            </button>
            <h2>
                <RTGLogo />
                {title}
            </h2>
            {children}
        </dialog>
    );
}
