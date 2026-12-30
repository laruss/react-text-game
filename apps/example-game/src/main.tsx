import "@fontsource/alegreya/400.css";
import "@fontsource/alegreya/600.css";
import "@fontsource/cinzel-decorative/latin-700.css";
import "./main.css";

import { GameProvider, RTGLogo } from "@react-text-game/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { MainMenu } from "./components/MainMenu";
import { MapView, StoryView } from "./components/Scenes";
import { translations } from "./game/locales";
import { preload } from "./game/registry";

const root = document.getElementById("root");
if (!root) throw new Error("Missing game root");
createRoot(root).render(
    <StrictMode>
        <GameProvider
            options={{ gameName: "vesper-the-stolen-hour", translations }}
            preload={preload}
            showSplashScreen={false}
            components={{
                MainMenu,
                LoadingScreen: ({ progress }) => (
                    <div className="loading">
                        <RTGLogo className="loading-logo" />
                        Vesper
                        <progress
                            aria-label="Vesper"
                            value={progress.progress}
                            max={1}
                        />
                    </div>
                ),
                passages: { Story: StoryView, InteractiveMap: MapView },
            }}
        >
            <App />
        </GameProvider>
    </StrictMode>
);
