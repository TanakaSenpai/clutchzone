"use client";

import { Howl } from "howler";

/**
 * Game sound effects
 * Note: These paths are placeholders, usually you'd have real mp3/wav files.
 * For this demo, I'll use some publicly available UI sound URLs or just logic.
 */
class SoundManager {
  private sounds: Record<string, Howl> = {};

  constructor() {
    if (typeof window !== "undefined") {
      this.sounds = {
        tick: new Howl({ src: ["https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3"], volume: 0.5 }),
        go: new Howl({ src: ["https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3"], volume: 0.8 }),
        click: new Howl({ src: ["https://assets.mixkit.co/active_storage/sfx/2569/2569-preview.mp3"], volume: 0.6 }),
        win: new Howl({ src: ["https://assets.mixkit.co/active_storage/sfx/2020/2020-preview.mp3"], volume: 0.7 }),
      };
    }
  }

  play(sound: "tick" | "go" | "click" | "win") {
    this.sounds[sound]?.play();
  }
}

export const sounds = new SoundManager();
