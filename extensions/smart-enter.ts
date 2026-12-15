import {
	CustomEditor,
	type ExtensionAPI,
	type ExtensionUIContext,
} from "@earendil-works/pi-coding-agent";
import { matchesKey } from "@earendil-works/pi-tui";

type EditorFactory = NonNullable<ReturnType<ExtensionUIContext["getEditorComponent"]>>;

function isCommandInput(text: string): boolean {
	if (text.includes("\n")) return false;
	const trimmed = text.trimStart();
	return trimmed.startsWith("/") || trimmed.startsWith("!");
}

class SmartEnterEditor extends CustomEditor {
	handleInput(data: string): void {
		// Ctrl+Enter always submits, even with a completion menu open.
		if (matchesKey(data, "ctrl+enter")) {
			if (this.isShowingAutocomplete()) {
				this.confirmAutocomplete();
			}
			this.submitNow();
			return;
		}

		if (matchesKey(data, "enter")) {
			if (isCommandInput(this.getText())) {
				// Commands keep the editor's normal Enter behavior.
				super.handleInput(data);
				return;
			}

			if (this.isShowingAutocomplete()) {
				const result = this.confirmAutocomplete();
				if (result !== "none") {
					return;
				}
			}

			// Normal prompt input: Enter inserts a newline, like Ctrl+J.
			this.insertTextAtCursor("\n");
			return;
		}

		super.handleInput(data);
	}

	private submitNow(): void {
		const text = this.getExpandedText().trim();
		this.setText("");
		this.onSubmit?.(text);
	}
}

export default function smartEnterExtension(pi: ExtensionAPI) {
	let previousFactory: EditorFactory | undefined;
	let ownFactory: EditorFactory | undefined;

	pi.on("session_start", (_event, ctx) => {
		if (ctx.mode !== "tui") return;
		previousFactory = ctx.ui.getEditorComponent();
		ownFactory = (tui, theme, keybindings) => new SmartEnterEditor(tui, theme, keybindings);
		ctx.ui.setEditorComponent(ownFactory);
	});

	pi.on("session_shutdown", (_event, ctx) => {
		if (ctx.mode !== "tui") return;
		if (ownFactory && ctx.ui.getEditorComponent() === ownFactory) {
			ctx.ui.setEditorComponent(previousFactory);
		}
		previousFactory = undefined;
		ownFactory = undefined;
	});
}
