# Mindflow

Mindflow is a private, local-first spatial thinking canvas. Capture ideas quickly, arrange them freely, draw meaningful relationships, and step back to notice what is forming.

**[Live demo](https://slmjr.github.io/mindflow/)** · **[Download the single HTML file](https://github.com/slmjr/mindflow/raw/main/index.html)**

![Mindflow sample space: linked thought cards on a canvas](docs/screenshot.png)

*Screenshot of the running app with sample content.*


The complete app is a single `index.html` file. There is no build step for users, account, server, analytics, or required AI connection.

## What makes it useful

- Multiple independent thought spaces.
- Infinite-feeling canvas with cursor-centred zoom, panning, fit-to-view, an interactive minimap, and native pinch/two-finger navigation on touch screens.
- Rich thought cards with kinds, energy colours, tags, details, timestamps, drag-and-drop, duplication, and deletion.
- Typed, editable, optionally labelled connections that remain attached while thoughts move.
- Named visual areas for gathering clusters; dragging an area moves every thought inside it, and areas are preserved in backups and exports.
- Thread Lens for quieting unrelated thoughts and following a connected neighbourhood one, two, or three relationship steps at a time.
- Journey Mode for choosing, ordering, and presenting a deliberate path through a space without rearranging the canvas.
- Evolution View for scrubbing or playing through the growth of a canvas, with a private activity trail for meaningful changes made in version 2.3 and later.
- Fast bottom-bar capture, double-click placement, search, filters, and keyboard shortcuts.
- Undo/redo, automatic local saving, filter recovery, and migration from the original `mindflow_data` format.
- Project, decision, and weekly-reflection templates.
- Private local reflection: themes, unlinked thoughts, central threads, actions, and possible relationships.
- Optional AI reflection through Venice.ai, the OpenAI API, or another OpenAI-compatible Chat Completions endpoint. Suggested questions and connections require explicit approval.
- Text/Markdown/JSON note import; complete JSON backup/restore; Markdown outline, SVG canvas, and print/PDF export.
- Light, dark, and system themes; reduced-motion preference; responsive touch layout.
- Ko-fi and optional crypto support without locking any feature.

## Use

Download `index.html` and open it in a modern browser. Everything needed to run Mindflow is embedded in that file.

Start by typing into **Catch a thought…** or double-clicking the canvas. Drag cards to arrange them, choose the connect tool to relate two thoughts, and open **Reflect** when you want a wider view. Add a named area when a cluster begins to form. Select a thought and choose **Thread Lens** when the full canvas feels noisy.

Open the main menu to build a **Journey** or revisit the space in **Evolution View**. A journey is an ordered presentation path saved with that space. Evolution View reconstructs when thoughts, connections, and areas entered the canvas from their timestamps; from version 2.3 onward it also records a concise local trail of meaningful changes. It is a growth view, not full document version control: editing a card does not retain every previous wording or position.

The app saves journeys and evolution activity to browser storage alongside the canvas. Use **Export & backup → Complete JSON backup** regularly, especially before clearing browser data or moving devices.

## Optional AI

Mindflow is complete in Local mode. API features are optional and send a limited snapshot of the active space directly from the browser to the selected provider.

Supported configurations:

- Venice.ai Chat Completions
- OpenAI API Chat Completions
- A configurable OpenAI-compatible HTTPS endpoint (HTTP is allowed only on localhost)

API keys default to session-only storage. **Remember this key** is an explicit opt-in to persistent browser storage. The app never includes keys in exports.

Important: OpenAI’s official guidance says API keys should not be exposed in client-side applications. This standalone app therefore gives a prominent warning; use a restricted, revocable key where possible. OpenAI API billing is separate from a ChatGPT subscription. A small server-side proxy is the safer architecture for a hosted multi-user deployment.

Real provider calls are not included in automated tests and should be tested by each user with their own endpoint, model access, browser CORS behavior, and key.

## Development

```text
npm run build
npm test
npm start
```

There are no package dependencies. Edit the files under `src/`, run the build, and commit the generated standalone `index.html`.

## Privacy

See [PRIVACY.md](PRIVACY.md). In short: local work stays in the browser unless the user deliberately runs an API reflection. No analytics or third-party runtime assets are loaded.

## How it was built

Built by one developer in Japan, working with AI coding assistants (OpenAI Codex and Grok Bot agents). The ideas, scope and review are mine; the assistants wrote most of the code. It is plain HTML, CSS and JavaScript in the browser, with no backend, no account and no analytics, so everything stays on your device unless you choose an AI provider and add your own key.

## License and support

Released under the [MIT License](LICENSE). Every feature remains free. Optional support is available through Ko-fi or the crypto addresses shown inside Mindflow.
