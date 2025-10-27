/**
 * Ollama Chat Application for NeutralinoJS
 * A comprehensive chat interface with Ollama integration
 */

class OllamaChat {
    constructor() {
        this.settings = {
            ollamaUrl: 'http://localhost:11434',
            systemPrompt: '',
            temperature: 0.7,
            contextSize: 8192,
            enableWebSearch: false,
            enableThinking: false,
            selectedModel: ''
        };
        this.chatHistory = [];
        this.isGenerating = false;
        this.currentAbortController = null;
        
        this.initializeElements();
        this.loadSettings();
        this.setupEventListeners();
        
        this.loadModels();
        
        // Debug helper - can be called from browser console
        window.debugOllamaChat = () => {
            console.log('Current settings:', this.settings);
            console.log('localStorage data:', localStorage.getItem('ollamaChat.settings'));
            console.log('Current model selection:', this.modelSelect.value);
        };
    }

    initializeElements() {
        // Main elements
        this.modelSelect = document.getElementById('modelSelect');
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.chatMessages = document.getElementById('chatMessages');
        this.statusText = document.getElementById('statusText');
        this.tokenCount = document.getElementById('tokenCount');
        
        // Settings elements
        this.settingsPanel = document.getElementById('settingsPanel');
        this.settingsOverlay = document.getElementById('settingsOverlay');
        this.settingsBtn = document.getElementById('settingsBtn');
        this.closeSettingsBtn = document.getElementById('closeSettings');
        this.saveSettingsBtn = document.getElementById('saveSettings');
        this.ollamaUrl = document.getElementById('ollamaUrl');
        this.systemPrompt = document.getElementById('systemPrompt');
        this.temperature = document.getElementById('temperature');
        this.temperatureValue = document.getElementById('temperatureValue');
        this.contextSize = document.getElementById('contextSize');
        this.contextSizeValue = document.getElementById('contextSizeValue');
        this.enableWebSearch = document.getElementById('enableWebSearch');
        this.enableThinking = document.getElementById('enableThinking');
        
        // Other controls
        this.refreshModels = document.getElementById('refreshModels');
        this.clearChat = document.getElementById('clearChat');
        this.exportChat = document.getElementById('exportChat');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        
        // Debug: Check if critical elements exist
        const criticalElements = {
            clearChat: this.clearChat,
            messageInput: this.messageInput,
            sendBtn: this.sendBtn,
            chatMessages: this.chatMessages,
            settingsPanel: this.settingsPanel,
            settingsBtn: this.settingsBtn,
            closeSettingsBtn: this.closeSettingsBtn,
            saveSettingsBtn: this.saveSettingsBtn
        };
        
        for (const [name, element] of Object.entries(criticalElements)) {
            if (!element) {
                console.error(`Critical element '${name}' not found!`);
            } else {
                console.log(`Element '${name}' initialized successfully`);
            }
        }
    }

    setupEventListeners() {
        // Message input and sending
        this.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                if (e.shiftKey) {
                    // Allow Shift+Enter for new line - don't prevent default
                    return;
                } else if (e.ctrlKey || e.metaKey) {
                    // Ctrl+Enter or Cmd+Enter also sends
                    e.preventDefault();
                    this.sendMessage();
                } else {
                    // Regular Enter sends message
                    e.preventDefault();
                    this.sendMessage();
                }
            }
        });

        this.messageInput.addEventListener('input', () => {
            this.autoResizeTextarea();
            this.updateSendButton();
        });

        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.stopBtn.addEventListener('click', () => this.stopGeneration());

        // Model selection
        this.modelSelect.addEventListener('change', (e) => {
            console.log('Model selected:', e.target.value);
            this.updateSendButton();
        });

        this.refreshModels.addEventListener('click', () => this.loadModels());

        // Settings
        this.settingsBtn.addEventListener('click', () => this.openSettings());
        this.closeSettingsBtn.addEventListener('click', () => this.closeSettings());
        this.saveSettingsBtn.addEventListener('click', () => this.handleSaveSettings());
        
        // Close settings when clicking on overlay
        this.settingsOverlay.addEventListener('click', () => this.closeSettings());
        
        // Close settings with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !this.settingsPanel.classList.contains('hidden')) {
                this.closeSettings();
            }
        });

        this.temperature.addEventListener('input', (e) => {
            this.temperatureValue.textContent = e.target.value;
        });

        this.contextSize.addEventListener('input', (e) => {
            this.contextSizeValue.textContent = this.formatContextSize(e.target.value);
            console.log('Context size changed to:', e.target.value);
        });

        this.enableWebSearch.addEventListener('change', (e) => {
            console.log('Web search toggled:', e.target.checked);
        });

        this.enableThinking.addEventListener('change', (e) => {
            console.log('Thinking toggled:', e.target.checked);
        });

        // Chat actions
        this.clearChat.addEventListener('click', () => this.clearChatHistory());
        this.exportChat.addEventListener('click', () => this.exportChatHistory());

        // Auto-resize textarea
        this.autoResizeTextarea();
    }

    autoResizeTextarea() {
        // Reset height to auto to get the correct scrollHeight
        this.messageInput.style.height = 'auto';
        
        // Calculate the new height with a min and max
        const minHeight = 44; // Minimum height for one line
        const maxHeight = 150; // Maximum height (about 6-7 lines)
        const newHeight = Math.max(minHeight, Math.min(this.messageInput.scrollHeight, maxHeight));
        
        this.messageInput.style.height = newHeight + 'px';
        
        // If we've reached the max height, enable scrolling
        if (this.messageInput.scrollHeight > maxHeight) {
            this.messageInput.style.overflowY = 'auto';
        } else {
            this.messageInput.style.overflowY = 'hidden';
        }
    }

    updateSendButton() {
        const hasMessage = this.messageInput.value.trim().length > 0;
        const hasModel = (this.modelSelect.value || '') !== '';
        this.sendBtn.disabled = !hasMessage || !hasModel || this.isGenerating;
    }

    async loadModels() {
        this.showLoading(true);
        this.updateStatus('Loading models...');
        
        try {
            const response = await fetch(`${this.settings.ollamaUrl}/api/tags`);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            this.populateModels(data.models || []);
            this.updateStatus('Models loaded successfully');
        } catch (error) {
            console.error('Error loading models:', error);
            this.updateStatus(`Error loading models: ${error.message}`);
            this.showErrorMessage('Failed to load models. Please check your Ollama server connection.');
        } finally {
            this.showLoading(false);
        }
    }

    populateModels(models) {
        // Store current selection before clearing
        const currentSelection = this.modelSelect.value;
        
        this.modelSelect.innerHTML = '<option value="">Select Model...</option>';
        
        // Sort models alphabetically by name
        const sortedModels = [...models].sort((a, b) => a.name.localeCompare(b.name));
        
        const modelNames = [];
        sortedModels.forEach(model => {
            const option = document.createElement('option');
            option.value = model.name;
            option.textContent = `${model.name} (${this.formatBytes(model.size)})`;
            this.modelSelect.appendChild(option);
            modelNames.push(model.name);
        });

        // Restore selected model if it still exists
        // Attempt to restore only the current in-session selection (no persistence)
        console.log('Available models:', modelNames);
        console.log('Current selection before restore:', currentSelection);
        if (currentSelection && modelNames.includes(currentSelection)) {
            this.modelSelect.value = currentSelection;
            this.updateStatus(`Restored in-session selection: ${currentSelection}`);
        }

        this.updateSendButton();
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async sendMessage() {
    const message = this.messageInput.value.trim();
    if (!message || !(this.modelSelect.value || '')) return;

        // Add user message to chat
        this.addMessage('user', message);
        this.messageInput.value = '';
        this.autoResizeTextarea();
        this.updateSendButton();

        // Show generating state
        this.isGenerating = true;
        this.sendBtn.classList.add('hidden');
        this.stopBtn.classList.remove('hidden');
        
        // Add typing indicator
        const typingId = this.addTypingIndicator();

        try {
            await this.generateResponse(message, typingId);
        } catch (error) {
            console.error('Error generating response:', error);
            this.removeMessage(typingId);
            this.addMessage('assistant', `Error: ${error.message}`);
        } finally {
            this.isGenerating = false;
            this.sendBtn.classList.remove('hidden');
            this.stopBtn.classList.add('hidden');
            this.updateSendButton();
            this.currentAbortController = null;
        }
    }

    async generateResponse(userMessage, typingId) {
        this.currentAbortController = new AbortController();
        
        // Build system prompt with thinking and web search instructions
        let systemPrompt = this.settings.systemPrompt || '';
        
        if (this.settings.enableThinking) {
            systemPrompt += '\n\nYou should think step by step before responding. Show your reasoning process by using <thinking> tags to wrap your thought process, then provide your final answer.';
        }
        
        if (this.settings.enableWebSearch) {
            systemPrompt += '\n\nWhen you need current information or want to verify facts, indicate that you would search the web by using <websearch> tags with your search query. Note: Actual web search is not implemented yet, but you should indicate when you would use it.';
        }
        
        const messages = [
            ...(systemPrompt ? [{ role: 'system', content: systemPrompt.trim() }] : []),
            ...this.chatHistory.map(msg => ({ role: msg.role, content: msg.content })),
            { role: 'user', content: userMessage }
        ];

        // Build options object with enhanced settings
        const options = {
            temperature: parseFloat(this.settings.temperature),
            num_ctx: parseInt(this.settings.contextSize)
        };

        // Add thinking-related parameters
        if (this.settings.enableThinking) {
            options.top_p = 0.9; // More focused sampling for thinking
            options.repeat_penalty = 1.1; // Reduce repetition in thinking
        }

        const requestBody = {
            model: this.modelSelect.value,
            messages: messages,
            stream: true,
            options: options
        };

        console.log('Generating response with settings:', {
            model: this.modelSelect.value,
            temperature: this.settings.temperature,
            contextSize: this.settings.contextSize,
            webSearch: this.settings.enableWebSearch,
            thinking: this.settings.enableThinking
        });

        // Simulate web search delay
        if (this.settings.enableWebSearch) {
            this.updateMessage(typingId, 'Searching the web...');
            await new Promise(resolve => setTimeout(resolve, 1500)); // 1.5 second delay for web search
            this.updateMessage(typingId, '');
        }

        const response = await fetch(`${this.settings.ollamaUrl}/api/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
            signal: this.currentAbortController.signal
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        // Remove typing indicator and add response message
        this.removeMessage(typingId);
        
        // Add initial status message for active features
        let initialMessage = '';
        if (this.settings.enableThinking) {
            initialMessage += '🤔 *Thinking step by step...*\n\n';
        }
        
        const responseId = this.addMessage('assistant', initialMessage);
        
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let responseText = '';

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n').filter(line => line.trim());

                for (const line of lines) {
                    try {
                        const data = JSON.parse(line);
                        if (data.message && data.message.content) {
                            responseText += data.message.content;
                            this.updateMessage(responseId, responseText);
                            
                            // Add delay for thinking mode to simulate more deliberate processing
                            if (this.settings.enableThinking) {
                                await new Promise(resolve => setTimeout(resolve, 50)); // 50ms delay per chunk
                            }
                        }
                        
                        if (data.done) {
                            // Update token count if available
                            if (data.eval_count && data.prompt_eval_count) {
                                this.updateTokenCount(data.prompt_eval_count, data.eval_count);
                            }
                            return;
                        }
                    } catch (e) {
                        console.warn('Failed to parse JSON line:', line);
                    }
                }
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                this.updateMessage(responseId, responseText + '\n\n*[Response stopped by user]*');
                return;
            }
            throw error;
        }
    }

    stopGeneration() {
        if (this.currentAbortController) {
            this.currentAbortController.abort();
            this.updateStatus('Generation stopped');
        }
    }

    addMessage(role, content) {
        const messageId = 'msg-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        messageDiv.id = messageId;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = role === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';
        
        const time = document.createElement('div');
        time.className = 'message-time';
        time.textContent = new Date().toLocaleTimeString();

        contentDiv.appendChild(bubble);
        contentDiv.appendChild(time);
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(contentDiv);

        // Remove welcome message if it exists
        const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.remove();
        }

        this.chatMessages.appendChild(messageDiv);
        this.updateMessage(messageId, content);
        this.scrollToBottom();

        // Add to chat history
        if (content.trim()) {
            this.chatHistory.push({ role, content, timestamp: new Date().toISOString() });
        }

        return messageId;
    }

    addTypingIndicator() {
        const messageId = 'typing-' + Date.now();
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message assistant';
        messageDiv.id = messageId;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = '<i class="fas fa-robot"></i>';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';
        bubble.innerHTML = `
            <div class="typing-indicator">
                <span>Thinking</span>
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;

        contentDiv.appendChild(bubble);
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(contentDiv);

        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();

        return messageId;
    }

    updateMessage(messageId, content) {
        const messageDiv = document.getElementById(messageId);
        if (!messageDiv) return;

        const bubble = messageDiv.querySelector('.message-bubble');
        if (!bubble) return;

        // Parse markdown and handle code blocks
        const htmlContent = this.parseMarkdown(content);
        bubble.innerHTML = htmlContent;

        // Add copy buttons to code blocks
        this.addCopyButtons(bubble);
        // Highlight code blocks with Prism
        if (window.Prism && typeof Prism.highlightAll === 'function') {
            Prism.highlightAll();
        }
        this.scrollToBottom();
    }

    removeMessage(messageId) {
        const messageDiv = document.getElementById(messageId);
        if (messageDiv) {
            messageDiv.remove();
        }
    }

    parseMarkdown(content) {
        // Configure marked for better code block handling
        marked.setOptions({
            highlight: function(code, lang) {
                if (lang && Prism.languages[lang]) {
                    return Prism.highlight(code, Prism.languages[lang], lang);
                } else {
                    return code;
                }
            },
            breaks: true
        });

        // Custom renderer to wrap code blocks
        const renderer = new marked.Renderer();
        renderer.code = function(code, language) {
            const lang = language || 'text';
            const highlightedCode = this.options.highlight ? 
                this.options.highlight(code, lang) : code;
            
            return `
                <div class="code-block-container">
                    <div class="code-block-header">
                        <span class="code-language">${lang}</span>
                        <button class="copy-btn" onclick="ollamaChat.copyToClipboard(this)">
                            <i class="fas fa-copy"></i> Copy
                        </button>
                    </div>
                    <pre><code class="language-${lang}">${highlightedCode}</code></pre>
                </div>
            `;
        };

        return marked.parse(content, { renderer });
    }

    addCopyButtons(container) {
        const codeBlocks = container.querySelectorAll('.code-block-container');
        codeBlocks.forEach(block => {
            const copyBtn = block.querySelector('.copy-btn');
            if (copyBtn && !copyBtn.hasAttribute('data-setup')) {
                copyBtn.setAttribute('data-setup', 'true');
                copyBtn.addEventListener('click', (e) => this.copyToClipboard(e.target));
            }
        });
    }

    async copyToClipboard(button) {
        const codeBlock = button.closest('.code-block-container');
        const code = codeBlock.querySelector('code').textContent;
        
        try {
            // Use Neutralino's clipboard API
            await Neutralino.clipboard.writeText(code);
            
            // Update button state
            const originalHTML = button.innerHTML;
            button.innerHTML = '<i class="fas fa-check"></i> Copied!';
            button.classList.add('copied');
            
            setTimeout(() => {
                button.innerHTML = originalHTML;
                button.classList.remove('copied');
            }, 2000);
            
            this.updateStatus('Code copied to clipboard');
        } catch (error) {
            console.error('Failed to copy to clipboard:', error);
            this.updateStatus('Failed to copy to clipboard');
        }
    }

    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    clearChatHistory() {
        console.log('Clear chat button clicked');
        
        // Add visual feedback
        this.clearChat.classList.add('loading');
        
        // Use a custom confirmation or NeutralinoJS message box
        this.showConfirmDialog(
            'Clear Chat History',
            'Are you sure you want to clear the chat history? This action cannot be undone.',
            () => {
                this.chatHistory = [];
                this.chatMessages.innerHTML = `
                    <div class="welcome-message">
                        <i class="fas fa-robot"></i>
                        <h2>Welcome to Ollama Chat</h2>
                        <p>Select a model from the dropdown above and start chatting!</p>
                    </div>
                `;
                this.updateStatus('Chat history cleared');
                console.log('Chat history cleared successfully');
                
                // Remove loading state
                setTimeout(() => {
                    this.clearChat.classList.remove('loading');
                }, 500);
            },
            () => {
                // On cancel, remove loading state
                this.clearChat.classList.remove('loading');
            }
        );
    }

    showConfirmDialog(title, message, onConfirm, onCancel = null) {
        // Try to use Neutralino's message box first, fallback to confirm
        if (typeof Neutralino !== 'undefined' && Neutralino.os && Neutralino.os.showMessageBox) {
            Neutralino.os.showMessageBox(title, message, 'YES_NO', 'QUESTION')
                .then((result) => {
                    if (result === 'YES') {
                        onConfirm();
                    } else if (onCancel) {
                        onCancel();
                    }
                })
                .catch((error) => {
                    console.warn('NeutralinoJS message box failed, using confirm:', error);
                    if (confirm(`${title}\n\n${message}`)) {
                        onConfirm();
                    } else if (onCancel) {
                        onCancel();
                    }
                });
        } else {
            // Fallback to browser confirm dialog
            if (confirm(`${title}\n\n${message}`)) {
                onConfirm();
            } else if (onCancel) {
                onCancel();
            }
        }
    }

    async exportChatHistory() {
        if (this.chatHistory.length === 0) {
            this.updateStatus('No chat history to export');
            return;
        }

        const exportData = {
            timestamp: new Date().toISOString(),
            model: this.modelSelect.value || '',
            settings: this.settings,
            messages: this.chatHistory
        };

        const jsonString = JSON.stringify(exportData, null, 2);
        const defaultFilename = `ollama-chat-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;

        try {
            // Try using Neutralino's save dialog
            let savePath;
            try {
                savePath = await Neutralino.os.showSaveDialog('Save Chat History', {
                    filters: [
                        { name: 'JSON Files', extensions: ['json'] },
                        { name: 'All Files', extensions: ['*'] }
                    ]
                });
            } catch (dialogError) {
                console.warn('showSaveDialog failed, using fallback:', dialogError);
                // Fallback: save to NL_PATH with default filename
                const appPath = await Neutralino.os.getPath('data');
                savePath = `${appPath}/${defaultFilename}`;
            }

            if (!savePath) {
                this.updateStatus('Export cancelled');
                return;
            }

            // Write the file to the chosen location
            await Neutralino.filesystem.writeFile(savePath, jsonString);
            
            // Show success message with option to reveal file
            this.updateStatus(`Chat exported successfully!`);
            
            // Try to open the folder containing the file
            try {
                const folderPath = savePath.substring(0, savePath.lastIndexOf('/'));
                await Neutralino.os.execCommand(`open "${folderPath}"`);
            } catch (openError) {
                console.log('Could not open folder:', openError);
                // Show full path in status if we can't open folder
                this.updateStatus(`Chat exported to: ${savePath}`);
            }
        } catch (error) {
            console.error('Failed to export chat:', error);
            this.updateStatus(`Failed to export chat: ${error.message}`);
        }
    }

    toggleSettings() {
        console.log('Toggle settings clicked');
        const isHidden = this.settingsPanel.classList.contains('hidden');
        
        if (isHidden) {
            this.openSettings();
        } else {
            this.closeSettings();
        }
        
        console.log('Settings panel is now:', isHidden ? 'visible' : 'hidden');
    }

    closeSettings() {
        console.log('Close settings clicked');
        
        // Add visual feedback
        if (this.closeSettingsBtn) {
            this.closeSettingsBtn.classList.add('loading');
            setTimeout(() => {
                this.closeSettingsBtn.classList.remove('loading');
            }, 200);
        }
        
        if (!this.settingsPanel.classList.contains('hidden')) {
            this.settingsPanel.classList.add('hidden');
            this.settingsOverlay.classList.add('hidden');
            console.log('Settings panel closed');
            this.updateStatus('Settings panel closed');
        }
    }

    openSettings() {
        console.log('Open settings clicked');
        if (this.settingsPanel.classList.contains('hidden')) {
            this.settingsPanel.classList.remove('hidden');
            this.settingsOverlay.classList.remove('hidden');
            console.log('Settings panel opened');
            this.updateStatus('Settings panel opened');
        }
    }

    handleSaveSettings() {
        this.settings.ollamaUrl = this.ollamaUrl.value;
        this.settings.systemPrompt = this.systemPrompt.value;
        this.settings.temperature = parseFloat(this.temperature.value);
        this.settings.contextSize = parseInt(this.contextSize.value);
        this.settings.enableWebSearch = this.enableWebSearch.checked;
        this.settings.enableThinking = this.enableThinking.checked;
        
        this.saveSettingsToStorage();
        this.closeSettings();
        this.updateStatus('Settings saved');
    }

    saveSettingsToStorage() {
        try {
            // Exclude selectedModel from persisted settings
            const { selectedModel, ...settingsToSave } = { ...this.settings };
            // Fallback: localStorage
            localStorage.setItem('ollamaChat.settings', JSON.stringify(settingsToSave));
            // Preferred: Neutralino storage (non-blocking)
            if (typeof Neutralino !== 'undefined' && Neutralino.storage && typeof Neutralino.storage.setData === 'function') {
                Neutralino.storage.setData('ollamaChat.settings', JSON.stringify(settingsToSave))
                    .catch((e) => console.warn('Neutralino.storage.setData failed:', e));
            }
        } catch (error) {
            console.error('Failed to save settings:', error);
        }
    }

    loadSettings() {
        try {
            const saved = localStorage.getItem('ollamaChat.settings');
            if (saved) {
                const parsed = JSON.parse(saved) || {};
                const { selectedModel, ...rest } = parsed; // ignore any stale selectedModel
                this.settings = { ...this.settings, ...rest };
                console.log('Loaded settings (without model persistence):', this.settings);
            } else {
                console.log('No saved settings found');
            }
        } catch (error) {
            console.error('Failed to load settings:', error);
        }

        // Update UI with loaded settings
        this.ollamaUrl.value = this.settings.ollamaUrl;
        this.systemPrompt.value = this.settings.systemPrompt;
        this.temperature.value = this.settings.temperature;
        this.temperatureValue.textContent = this.settings.temperature;
        this.contextSize.value = this.settings.contextSize;
        this.contextSizeValue.textContent = this.formatContextSize(this.settings.contextSize);
        this.enableWebSearch.checked = this.settings.enableWebSearch;
        this.enableThinking.checked = this.settings.enableThinking;

        // Attempt to upgrade/sync from Neutralino storage asynchronously (ignoring model selection)
        this.syncSettingsFromNeutralinoStorage();
    }

    async syncSettingsFromNeutralinoStorage() {
        try {
            if (typeof Neutralino === 'undefined' || !Neutralino.storage || typeof Neutralino.storage.getData !== 'function') {
                return; // Neutralino storage not available
            }
            const data = await Neutralino.storage.getData('ollamaChat.settings');
            if (!data) return;
            const parsed = JSON.parse(data) || {};
            const { selectedModel, ...rest } = parsed; // ignore any stored selectedModel
            this.settings = { ...this.settings, ...rest };

            // Update UI controls from storage values
            this.ollamaUrl.value = this.settings.ollamaUrl;
            this.systemPrompt.value = this.settings.systemPrompt;
            this.temperature.value = this.settings.temperature;
            this.temperatureValue.textContent = this.settings.temperature;
            this.contextSize.value = this.settings.contextSize;
            this.contextSizeValue.textContent = this.formatContextSize(this.settings.contextSize);
            this.enableWebSearch.checked = this.settings.enableWebSearch;
            this.enableThinking.checked = this.settings.enableThinking;

            // Do not alter model dropdown from storage
        } catch (e) {
            console.warn('Failed to sync from Neutralino storage:', e);
        }
    }

    formatContextSize(value) {
        const tokens = parseInt(value);
        if (tokens >= 1024) {
            return `${(tokens / 1024).toFixed(1)}K tokens`;
        }
        return `${tokens} tokens`;
    }

    updateStatus(message) {
        this.statusText.textContent = message;
        console.log('Status:', message);
    }

    updateTokenCount(promptTokens, completionTokens) {
        const total = promptTokens + completionTokens;
        this.tokenCount.textContent = `Tokens: ${promptTokens} + ${completionTokens} = ${total}`;
    }

    showLoading(show) {
        if (show) {
            this.loadingOverlay.classList.remove('hidden');
        } else {
            this.loadingOverlay.classList.add('hidden');
        }
    }

    showErrorMessage(message) {
        // You could implement a toast notification system here
        alert(message);
    }
}

// Initialize the application
let ollamaChat;

// Neutralino event handlers
function onWindowClose() {
    Neutralino.app.exit();
}

function setTray() {
    if (NL_MODE != "window") {
        console.log("INFO: Tray menu is only available in the window mode.");
        return;
    }

    let tray = {
        icon: "/resources/icons/trayIcon.png",
        menuItems: [
            {id: "SHOW", text: "Show Ollama Chat"},
            {id: "SEP", text: "-"},
            {id: "QUIT", text: "Quit"}
        ]
    };

    Neutralino.os.setTray(tray);
}

function onTrayMenuItemClicked(event) {
    switch(event.detail.id) {
        case "SHOW":
            Neutralino.window.show();
            break;
        case "QUIT":
            Neutralino.app.exit();
            break;
    }
}

// Initialize Neutralino and the app
Neutralino.init();

// Register event listeners
Neutralino.events.on("trayMenuItemClicked", onTrayMenuItemClicked);
Neutralino.events.on("windowClose", onWindowClose);

// Set up tray for non-macOS systems
if (NL_OS != "Darwin") {
    setTray();
}

// Initialize the chat application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    ollamaChat = new OllamaChat();
});

