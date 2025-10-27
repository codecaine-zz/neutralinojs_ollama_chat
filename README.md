
# Ollama Chat - NeutralinoJS Application

## Screenshot

![Ollama Chat Screenshot](screenshot.png)

A comprehensive chat interface for Ollama AI models built with NeutralinoJS, featuring a modern UI and advanced functionality including code block copying.

## Features

### 🤖 **Complete Ollama Integration**
- **Model Management**: Automatically loads and displays all available Ollama models
- **Real-time Chat**: Stream responses from Ollama models with typing indicators
- **Model Selection**: Easy dropdown to switch between different AI models
- **Connection Management**: Configurable Ollama server URL (default: localhost:11434)

### 📝 **Advanced Chat Features**
- **Markdown Support**: Full markdown rendering including headers, lists, links, and formatting
- **Code Highlighting**: Syntax highlighting for 100+ programming languages using Prism.js
- **Copy to Clipboard**: One-click copy button for every code block with visual feedback
- **Message History**: Persistent chat history with timestamps
- **System Prompts**: Configurable system prompts for different use cases
- **Temperature Control**: Adjustable creativity/randomness slider (0.0 - 2.0)

### 🎨 **Modern User Interface**
- **Responsive Design**: Works on different screen sizes and window dimensions
- **Dark Code Blocks**: Beautiful syntax highlighted code blocks with copy functionality
- **Gradient Backgrounds**: Modern gradient design with glassmorphism effects
- **Smooth Animations**: Typing indicators, button hover effects, and transitions
- **Status Bar**: Real-time status updates and token counting
- **Settings Panel**: Slide-out settings panel with all configuration options

### 🛠️ **Productivity Tools**
- **Auto-resize Input**: Smart textarea that grows/shrinks based on content
- **Keyboard Shortcuts**: 
  - `Enter` to send message
  - `Shift+Enter` for new line
- **Stop Generation**: Ability to stop response generation mid-stream
- **Clear Chat**: One-click chat history clearing with confirmation
- **Export Chat**: Export entire conversation as JSON with metadata
- **Model Info**: Display model sizes and information

### 🔧 **Technical Features**
- **Streaming Responses**: Real-time streaming for natural conversation flow
- **Abort Controller**: Proper request cancellation and cleanup
- **Local Storage**: Settings persistence between app sessions
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Token Counting**: Display prompt and completion token usage
- **Cross-platform**: Works on macOS, Windows, and Linux

## Installation & Setup

1. **Prerequisites**:
   - [Ollama](https://ollama.ai) installed and running
   - NeutralinoJS CLI (`npm i -g @neutralinojs/neu`)

2. **Install and Run**:
   ```bash
   git clone <repository>
   cd neutralinojs_ollama_chat
   neu update
   neu run
   ```

3. **Configure Ollama**:
   - Ensure Ollama is running on `http://localhost:11434`
   - Pull some models: `ollama pull llama2`, `ollama pull codellama`, etc.
   - The app will automatically detect available models

## Usage

1. **Select a Model**: Choose from the dropdown in the header
2. **Configure Settings**: Click the gear icon to set system prompts, temperature, etc.
3. **Start Chatting**: Type your message and press Enter
4. **Copy Code**: Click the copy button on any code block
5. **Manage History**: Use clear/export buttons to manage your conversation

## Code Block Features

Every code block in responses includes:
- **Language Detection**: Automatic language detection and syntax highlighting
- **Copy Button**: One-click copying with visual feedback
- **Language Label**: Shows the detected programming language
- **Dark Theme**: Easy-to-read dark theme for code blocks

## Settings

- **Ollama URL**: Configure your Ollama server endpoint
- **System Prompt**: Set custom system instructions for the AI
- **Temperature**: Control response creativity (0.0 = focused, 2.0 = creative)
- **Model Selection**: Easy switching between available models

## Keyboard Shortcuts

- `Enter`: Send message
- `Shift + Enter`: New line in message input
- `Ctrl/Cmd + Enter`: Force send (alternative)

## Export & Import

- **Export**: Save conversations as JSON with full metadata
- **Timestamps**: All messages include precise timestamps  
- **Model Info**: Export includes model and settings information
- **Structured Format**: Easy to parse and analyze exported data

## Development

Built with:
- **NeutralinoJS 6.3.0**: Cross-platform app framework
- **Vanilla JavaScript**: No frameworks, pure ES6+
- **Prism.js**: Code syntax highlighting
- **Marked.js**: Markdown parsing and rendering
- **Font Awesome**: Beautiful icons
- **CSS Grid/Flexbox**: Modern responsive layouts

## License

[MIT](LICENSE)

## Icon credits

- `trayIcon.png` - Made by [Freepik](https://www.freepik.com) and downloaded from [Flaticon](https://www.flaticon.com)
