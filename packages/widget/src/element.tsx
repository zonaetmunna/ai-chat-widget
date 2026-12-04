import 'regenerator-runtime/runtime';

import { StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import ChatWidget from './components/features/chatWidget';
import styles from './index.css?inline';

const DEFAULT_TITLE = 'AI assistant';

class AiChatWidgetElement extends HTMLElement {
	static observedAttributes = ['api-url', 'title', 'accent'];

	private root: Root | null = null;

	connectedCallback() {
		const shadow = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
		const style = document.createElement('style');
		style.textContent = styles;
		const mount = document.createElement('div');
		shadow.replaceChildren(style, mount);

		this.root = createRoot(mount);
		this.render();
	}

	disconnectedCallback() {
		this.root?.unmount();
		this.root = null;
	}

	attributeChangedCallback() {
		this.render();
	}

	private render() {
		if (!this.root) return;

		const apiUrl = this.getAttribute('api-url');
		if (!apiUrl) {
			console.error('ai-chat-widget: missing api-url attribute');
			return;
		}

		const accent = this.getAttribute('accent');
		if (accent) this.style.setProperty('--widget-accent', accent);
		else this.style.removeProperty('--widget-accent');

		this.root.render(
			<StrictMode>
				<ChatWidget apiUrl={apiUrl} title={this.getAttribute('title') ?? DEFAULT_TITLE} />
			</StrictMode>,
		);
	}
}

if (!customElements.get('ai-chat-widget')) {
	customElements.define('ai-chat-widget', AiChatWidgetElement);
}
