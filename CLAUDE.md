# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome browser extension called "Flomo Sender" that allows users to save web content to Flomo (a note-taking service) with AI-powered summarization capabilities. The extension supports both light and dark themes, tag management, and intelligent content extraction.

## Architecture

### Core Files Structure
- `manifest.json` - Extension configuration with Manifest V3
- `background.js` - Service worker for extension initialization and icon setup
- `popup.html/popup.js` - Main UI popup for content saving and AI summarization
- `options.html/options.js` - Settings page for API configuration and model management
- `styles.css` - Styling for both popup and options pages
- `images/` - Extension icons in various sizes (16x16 to 256x256)

### Key Components

#### Popup Interface (`popup.js`)
- **Content Extraction**: Uses intelligent content parsing to extract main article content from web pages
- **AI Integration**: Connects to OpenAI API for content summarization using configurable models
- **Tag Management**: Maintains tag history with autocomplete and deletion functionality
- **Theme Support**: Light/dark mode toggle with persistent preferences
- **Flomo Integration**: Sends formatted content to Flomo via API

#### Settings Management (`options.js`)
- **API Configuration**: Manages Flomo API URL and OpenAI API credentials
- **Model Management**: Dynamic model list with CRUD operations for AI models
- **Default Model Selection**: Configurable default AI model for summarization

#### Storage Schema
The extension uses Chrome's sync storage with these keys:
- `flomoApiUrl` - Flomo API endpoint URL
- `openaiApiUrl` - OpenAI API endpoint URL  
- `openaiApiKey` - OpenAI API key
- `models` - Array of AI model configurations `[{name, id}]`
- `defaultModel` - Selected default model ID
- `tagsHistory` - Array of recently used tags (max 30)
- `darkTheme` - Boolean for theme preference

## Development Workflow

### No Build Process
This extension uses vanilla JavaScript without any build tools or package managers. All files are directly loaded by the browser.

### Content Security Policy
The extension uses Manifest V3 with the following permissions:
- `activeTab` - Access current tab content
- `storage` - Persist user settings and preferences
- `tabs` - Query tab information
- `scripting` - Inject content extraction scripts
- `<all_urls>` - Access any website for content extraction

### Testing Approach
- Load extension in Chrome Developer mode from the project directory
- Test popup functionality on various website types
- Verify API integrations with valid credentials
- Test content extraction on different page structures
- Validate theme switching and setting persistence

## Key Technical Details

### Content Extraction Algorithm
The extension uses a hierarchical approach to extract main content:
1. Look for `<article>` tags first
2. Try `<main>`, `.content`, `.article`, `.post` selectors
3. Extract all `<p>` elements as fallback
4. Use `document.body.innerText` as last resort

### AI Summarization
- Configurable AI models through options page
- Structured prompt for consistent output format using bullet points
- 100-200 character limit with markdown-like formatting
- Error handling for API failures and timeouts

### Tag System
- Automatic `#` prefix handling
- Case-insensitive duplicate detection
- Recent tags bubble to top of history
- Click-to-add functionality from tag history

### API Integration
- Uses XMLHttpRequest for Flomo API calls (fetch may be blocked by CSP)
- Structured content format with tags, AI summary, personal thoughts, and source
- Error handling with user-friendly notifications

## Chrome Extension Specific Notes

### Manifest V3 Service Worker
- `background.js` uses service worker architecture (not persistent background page)
- Icon generation is done programmatically to ensure opacity
- Opens options page automatically on first install

### Content Script Injection
- Uses `chrome.scripting.executeScript()` for content extraction
- Handles special pages (chrome://, extension pages, PDFs) gracefully
- No persistent content scripts - injection on demand only

### Cross-Origin Requests  
- Extension can make requests to external APIs via `host_permissions`
- Handles CORS through extension privileges
- API keys stored securely in Chrome sync storage

## Development Tips

### Local Testing
1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" and select project directory
4. Test on various websites with different content structures

### Configuration
- Set up test Flomo and OpenAI API credentials in options page
- Test with different AI models to ensure compatibility
- Verify content extraction on news sites, blogs, and documentation pages