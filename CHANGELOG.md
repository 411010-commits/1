# Changelog

## Unreleased
- Removed Google AI Studio coupling (no `window.aistudio` usage) to keep the app working in normal browsers and on GitHub Pages.
- Enforced BYOK-only Gemini usage: the API key is now stored in `localStorage` and never pulled from build-time env variables.
- Updated documentation to explain the BYOK flow and remove AI Studio/.env.local instructions.
- Moved the ammo meter + super button HUD out of the arena canvas into a right-side panel so it never blocks gameplay or requires scrolling on tablet/desktop.
- Relocated the branding text into the right HUD column and removed the global footer block to keep the page scroll-free.
- Switched layout sizing to `dvh` and capped the arena + HUD row height to fit within the viewport on tablets.
- Added a tablet D-pad under the HUD for touch control without breaking keyboard input or tap-to-shoot.
- Implemented press-and-hold movement for the D-pad with long-press context-menu suppression to prevent download/OS menus.
- Doubled D-pad movement step distance and fixed gem pickup to continue movement while still triggering victory at 20 gems.
