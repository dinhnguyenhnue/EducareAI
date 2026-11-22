import test from "node:test";
import assert from "node:assert/strict";
import {
  SEMANTIC_PALETTES,
  ROLE_THEMES,
  DATA_VIZ_PALETTE,
  type ResolvedTheme,
  type RoleThemeKey,
} from "../src/lib/theme";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  assert.ok(
    /^[0-9a-fA-F]{6}$/.test(clean),
    `Expected 6-digit hex color, got: ${hex}`
  );
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const srgb = [r / 255, g / 255, b / 255].map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexToRgb(hexA));
  const lumB = relativeLuminance(hexToRgb(hexB));
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

test("Phase V: Semantic tokens pass WCAG 2.2 AA contrast thresholds in both Light and Dark modes", () => {
  const themes: ResolvedTheme[] = ["light", "dark"];

  for (const mode of themes) {
    const p = SEMANTIC_PALETTES[mode];
    const surfaces = [
      { name: "bg", hex: p.bg },
      { name: "bgSubtle", hex: p.bgSubtle },
      { name: "surface1", hex: p.surface1 },
      { name: "surface2", hex: p.surface2 },
      { name: "surface3", hex: p.surface3 },
    ];

    for (const s of surfaces) {
      const primaryRatio = contrastRatio(p.text, s.hex);
      assert.ok(
        primaryRatio >= 4.5,
        `[${mode}] Primary text (${p.text}) on ${s.name} (${s.hex}) contrast ${primaryRatio}:1 < 4.5:1`
      );

      const mutedRatio = contrastRatio(p.textMuted, s.hex);
      assert.ok(
        mutedRatio >= 4.5,
        `[${mode}] Muted text (${p.textMuted}) on ${s.name} (${s.hex}) contrast ${mutedRatio}:1 < 4.5:1`
      );
    }

    // Text on accent button must be >= 4.5:1
    const onAccentRatio = contrastRatio(p.textOnAccent, p.accent);
    assert.ok(
      onAccentRatio >= 4.5,
      `[${mode}] textOnAccent (${p.textOnAccent}) on accent (${p.accent}) contrast ${onAccentRatio}:1 < 4.5:1`
    );

    // Focus ring and strong control border on bg & surface1 must be >= 3.0:1 (WCAG 1.4.11 Non-text contrast)
    for (const base of [
      { name: "bg", hex: p.bg },
      { name: "surface1", hex: p.surface1 },
    ]) {
      const focusRatio = contrastRatio(p.focusRing, base.hex);
      assert.ok(
        focusRatio >= 3.0,
        `[${mode}] focusRing (${p.focusRing}) on ${base.name} (${base.hex}) contrast ${focusRatio}:1 < 3.0:1`
      );

      const controlBorderRatio = contrastRatio(p.borderStrong, base.hex);
      assert.ok(
        controlBorderRatio >= 3.0,
        `[${mode}] borderStrong (${p.borderStrong}) on ${base.name} (${base.hex}) contrast ${controlBorderRatio}:1 < 3.0:1`
      );
    }

    // All 4 semantic status tokens: fg on bg >= 4.5:1, border on bg >= 3.0:1
    for (const [statusName, st] of Object.entries(p.status)) {
      const fgRatio = contrastRatio(st.fg, st.bg);
      assert.ok(
        fgRatio >= 4.5,
        `[${mode}] status.${statusName}.fg (${st.fg}) on bg (${st.bg}) contrast ${fgRatio}:1 < 4.5:1`
      );

      const borderRatio = contrastRatio(st.border, st.bg);
      assert.ok(
        borderRatio >= 3.0,
        `[${mode}] status.${statusName}.border (${st.border}) on bg (${st.bg}) contrast ${borderRatio}:1 < 3.0:1`
      );
    }
  }
});

test("Phase V: All 4 Role themes (student, teacher, parent, admin) pass WCAG 2.2 AA contrast in Light & Dark modes", () => {
  const roles: RoleThemeKey[] = ["student", "teacher", "parent", "admin"];

  for (const roleKey of roles) {
    const roleTheme = ROLE_THEMES[roleKey];

    // Light mode checks
    const lightTextOnAccent = contrastRatio("#FFFFFF", roleTheme.light.accent);
    assert.ok(
      lightTextOnAccent >= 4.5,
      `[light/${roleKey}] #FFFFFF on accent (${roleTheme.light.accent}) contrast ${lightTextOnAccent}:1 < 4.5:1`
    );

    const lightAccentOnBg = contrastRatio(
      roleTheme.light.accent,
      SEMANTIC_PALETTES.light.bg
    );
    assert.ok(
      lightAccentOnBg >= 3.0,
      `[light/${roleKey}] accent (${roleTheme.light.accent}) on light bg contrast ${lightAccentOnBg}:1 < 3.0:1`
    );

    const lightFocusOnSurface = contrastRatio(
      roleTheme.light.focusRing,
      SEMANTIC_PALETTES.light.surface1
    );
    assert.ok(
      lightFocusOnSurface >= 3.0,
      `[light/${roleKey}] focusRing (${roleTheme.light.focusRing}) on light surface1 contrast ${lightFocusOnSurface}:1 < 3.0:1`
    );

    // Dark mode checks
    const darkTextOnAccent = contrastRatio("#FFFFFF", roleTheme.dark.accent);
    assert.ok(
      darkTextOnAccent >= 4.5,
      `[dark/${roleKey}] #FFFFFF on accent (${roleTheme.dark.accent}) contrast ${darkTextOnAccent}:1 < 4.5:1`
    );

    const darkControlOnBg = contrastRatio(
      roleTheme.dark.accentControl,
      SEMANTIC_PALETTES.dark.bg
    );
    assert.ok(
      darkControlOnBg >= 3.0,
      `[dark/${roleKey}] accentControl (${roleTheme.dark.accentControl}) on dark bg contrast ${darkControlOnBg}:1 < 3.0:1`
    );

    const darkFocusOnSurface = contrastRatio(
      roleTheme.dark.focusRing,
      SEMANTIC_PALETTES.dark.surface1
    );
    assert.ok(
      darkFocusOnSurface >= 3.0,
      `[dark/${roleKey}] focusRing (${roleTheme.dark.focusRing}) on dark surface1 contrast ${darkFocusOnSurface}:1 < 3.0:1`
    );
  }
});

test("Phase V: Colorblind-safe Data-Viz palette provides >= 3.0:1 graphical contrast and distinct patterns", () => {
  assert.ok(
    DATA_VIZ_PALETTE.length >= 6,
    "DATA_VIZ_PALETTE must provide at least 6 colorblind-distinguishable series"
  );
  const patterns = new Set(DATA_VIZ_PALETTE.map((d) => d.pattern));
  assert.equal(
    patterns.size,
    DATA_VIZ_PALETTE.length,
    "Every data-viz series must have a unique non-color pattern identifier"
  );

  for (const item of DATA_VIZ_PALETTE) {
    const lightRatio = contrastRatio(item.hex, SEMANTIC_PALETTES.light.surface1);
    assert.ok(
      lightRatio >= 3.0,
      `Data-viz [${item.key}] light hex (${item.hex}) on light surface1 contrast ${lightRatio}:1 < 3.0:1`
    );

    const darkRatio = contrastRatio(item.darkHex, SEMANTIC_PALETTES.dark.surface1);
    assert.ok(
      darkRatio >= 3.0,
      `Data-viz [${item.key}] darkHex (${item.darkHex}) on dark surface1 contrast ${darkRatio}:1 < 3.0:1`
    );
  }
});
