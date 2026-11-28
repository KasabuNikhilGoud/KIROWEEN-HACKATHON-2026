import { describe, expect, it } from "vitest";
import {
  isAmbienceOn,
  isMuted,
  playExorcise,
  playHaunting,
  playSpiritHover,
  playSummon,
  toggleAmbience,
  toggleMute,
} from "./audio";

describe("audio module", () => {
  it("exposes a boolean mute state", () => {
    expect(typeof isMuted()).toBe("boolean");
  });

  it("toggles mute and restores the previous state", () => {
    const before = isMuted();
    expect(toggleMute()).toBe(!before);
    expect(isMuted()).toBe(!before);
    expect(toggleMute()).toBe(before);
  });

  it("keeps ambience off without a Web Audio context", () => {
    expect(isAmbienceOn()).toBe(false);
    expect(toggleAmbience()).toBe(false);
    expect(toggleAmbience(false)).toBe(false);
  });

  it("sound effects are safe no-ops without a Web Audio context", () => {
    expect(() => {
      playExorcise();
      playSummon();
      playHaunting();
      playSpiritHover();
    }).not.toThrow();
  });
});
