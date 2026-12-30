import { createAudio } from "@react-text-game/core/audio";

const music = createAudio("./assets/audio/vesper.mp3", {
    loop: true,
    volume: 0.58,
});
const paper = createAudio("./assets/audio/paper.mp3", {
    volume: 0.56,
    preload: "auto",
});
const chime = createAudio("./assets/audio/chime.mp3", {
    volume: 0.27,
    preload: "auto",
});

export function sound(enabled: boolean) {
    if (enabled) {
        void music.play().catch(() => {});
    } else {
        music.pause();
        paper.stop();
        chime.stop();
    }
}

export function cue(discovery = false) {
    if (!music.getState().isPlaying) return;
    const effect = discovery ? chime : paper;
    effect.stop();
    void effect.play().catch(() => {});
}
