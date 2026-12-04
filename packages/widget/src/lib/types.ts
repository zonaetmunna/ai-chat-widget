export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
	role: ChatRole;
	content: string;
};

export type WidgetConfig = {
	apiUrl: string;
	title: string;
};
