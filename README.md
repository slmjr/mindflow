# Mindflow

Mindflow is a private canvas for thinking through a project, a decision, or a weekend away. Connect thoughts on a map, then switch to a readable outline to see what you can do next.

**[Live demo](https://slmjr.github.io/mindflow/)** · **[Download the single HTML file](https://github.com/slmjr/mindflow/raw/main/index.html)**

![An editable Kyoto weekend map with ideas, questions, notes and actions](docs/screenshot.png)

*The Kyoto weekend example opens on first use. Choose New space to start with a blank canvas.*


The complete app is a single `index.html` file. There is no build step for users, account, server, analytics, or required AI connection.

## What makes it useful

- Multiple independent thought spaces.
- Infinite-feeling canvas with cursor-centred zoom, panning, fit-to-view, an interactive minimap, and native pinch/two-finger navigation on touch screens.
- Thought cards with tags, details, energy colours and four optional illustrated covers.
- A phone-friendly Outline with filters, linked thoughts and action checkboxes. Completed actions also appear as checked tasks in Markdown.
- Branch from a thought and arrange the map by connection or kind.
- Typed, editable, optionally labelled connections that remain attached while thoughts move.
- Named visual areas for gathering clusters; dragging an area moves every thought inside it, and areas are preserved in backups and exports.
- Thread Lens for quieting unrelated thoughts and following a connected neighbourhood one, two, or three relationship steps at a time.
- Journey Mode for choosing, ordering, and presenting a deliberate path through a space without rearranging the canvas.
- Evolution View for scrubbing or playing through the growth of a canvas, with a private activity trail for meaningful changes made in version 2.3 and later.
- Fast bottom-bar capture, double-click placement, search, filters, and keyboard shortcuts.
- Undo/redo, automatic local saving, filter recovery, and migration from the original `mindflow_data` format.
- Trip, project, decision, and weekly reflection templates.
- Private local reflection: themes, unlinked thoughts, central threads, actions, and possible relationships.
- Optional AI reflection through Venice.ai, the OpenAI API, or another OpenAI-compatible Chat Completions endpoint. Suggested questions and connections require explicit approval.
- Text/Markdown/JSON note import; complete JSON backup/restore; Markdown outline, SVG canvas, and print/PDF export.
- Light, dark, and system themes; reduced-motion preference; responsive touch layout.
- Ko-fi and optional crypto support without locking any feature.

## Use

Download `index.html` and open it in a modern browser. Everything needed to run Mindflow is embedded in that file.

Select **A slow weekend in Kyoto** and press **B**. Type “Book train tickets” and press Enter. The new action and its link appear together. Choose **Outline → Actions** to check it off. The canvas and outline share one space. On a phone, tap a thought in the zoomed-out map to bring it closer.

- Press **Q** to capture a thought. The pencil menu lets you pick a kind or use automatic detection.
- Select a card and choose **Branch** to grow the map, or **Connect** to relate two existing thoughts. Double-click a card to edit it.
- Choose **Arrange thoughts → By connection** to group related cards. Select a card first to use it as the centre of its group. Area boundaries stay in place. Undo returns to the previous layout and zoom.
- Press **O** to switch views, **/** to search or **0** to fit the canvas. Choose **Reflect** for local suggestions.
- Open the space name to switch spaces, rename one, create a blank space, or start from a template. Existing users can find the Kyoto example in Templates.

Open the main menu to build a **Journey** or revisit the space in **Evolution View**. A journey is an ordered presentation path saved with that space. Evolution View reconstructs when thoughts, connections, and areas entered the canvas from their timestamps; from version 2.3 onward it also records a concise local trail of meaningful changes. It is a growth view, not full document version control: editing a card does not retain every previous wording or position.

The app saves journeys and evolution activity to browser storage alongside the canvas. Use **Export & backup → Complete JSON backup** regularly, especially before clearing browser data or moving devices. If another tab changes the saved copy, export any edits in the older tab before reloading. Mindflow cannot merge concurrent edits.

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

Building, running and testing the app with `npm test` require only Node.js. Edit the files under `src/`, run the build, and commit the generated standalone `index.html`.

For the optional browser checks, make Chrome and the `playwright` Node package available, then run `npm run test:browser`. The tests use temporary browser contexts and open the local HTML file. They make no provider calls.

## Privacy

See [PRIVACY.md](PRIVACY.md). In short: local work stays in the browser unless the user deliberately runs an API reflection. No analytics or third-party runtime assets are loaded.

## How it was built

Built by one developer in Japan, working with AI coding assistants (OpenAI Codex and Grok Bot agents). The ideas, scope and review are mine; the assistants wrote most of the code. It is plain HTML, CSS and JavaScript in the browser, with no backend, no account and no analytics, so everything stays on your device unless you choose an AI provider and add your own key.

## License and support

Released under the [MIT License](LICENSE). Every feature remains free. Optional support is available through Ko-fi or the crypto addresses shown inside Mindflow.
