# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome browser extension called "Flomo Sender" that allows users to save web content to Flomo (a note-taking service) with AI-powered summarization capabilities. The extension supports both light and dark themes, tag management, and intelligent content extraction.

## Architecture

### Core Files Structure
- `manifest.json` - Extension configuration with Manifest V3
- `background.js` - Service worker for extension initialization and icon setup
- `popup.html` - Main UI popup HTML structure
- `popup.js` - Main popup controller using class-based architecture
- `options.html` - Settings page HTML
- `options.js` - Settings page controller
- `styles.css` - Unified styling with CSS variables for theme support
  - Popup styles (lines 1-614)
  - Options page styles (lines 616-977)
- `images/` - Extension icons in various sizes (16x16 to 256x256)

### Modular JavaScript Architecture

The extension uses a modular architecture with separate concerns:

#### Core Modules (`js/` directory)
- **`config.js`** - Centralized configuration constants
  - Storage keys definitions
  - API configuration:
    - Default URL: `https://api.deepseek.com/v1/chat/completions`
    - Request timeout: 15 seconds
    - Max content length: 15,000 characters
  - UI configuration (tag limits, notification durations)
  - Default AI models:
    - DeepSeek Chat (`deepseek-chat`)
    - DeepSeek Reasoner (`deepseek-reasoner`)
  - AI prompt template for insight generation

- **`utils.js`** - Utility functions module
  - Logging utilities (info, error, warn)
  - Storage operations wrapper (get, set with Promise-based API)
  - DOM manipulation helpers ($, $$, createElement, show, hide)
  - Debounce function for performance
  - Input validation (URL, API key, sanitization)
  - Error handling utilities
  - Tag formatting and content truncation

- **`api.js`** - API management module
  - OpenAI API integration for content summarization
  - Flomo API integration for content submission
  - Error handling with user-friendly messages
  - Request timeout management
  - HTTP status code handling (401, 429, 500)

- **`notification.js`** - Notification management module
  - Toast-style notification system
  - Success/error message display
  - Auto-dismiss with configurable duration
  - Fade-in/fade-out animations

#### Main Application (`popup.js`)
- **Class-based Architecture**: `FlomoSenderPopup` class encapsulates all popup functionality
- **Initialization Flow**: Element caching → Tab loading → Tag history → Event listeners → Theme
- **Content Extraction**: Uses `chrome.scripting.executeScript()` with `func` parameter (CSP-compliant)
- **AI Integration**:
  - Calls `ApiManager.getSummary()` with extracted page content
  - Parses structured response with `parseAIInsight()` method
  - Separates summary and thinking prompt into distinct UI sections
  - Displays results in dual-section layout with visual hierarchy
- **Tag Management**: History storage, duplicate detection, click-to-add, deletion
- **Theme Support**: Manual toggle with persistent storage, dynamic icon switching
- **Form Management**: Data collection, content building, validation, submission

#### Settings Management (`options.js`)
- **Unified Design**: Uses same Japanese wabi-sabi aesthetic as main interface
- **Card-based Layout**: Settings organized in visual cards with icons
- **API Configuration**:
  - Default API: DeepSeek (`https://api.deepseek.com/v1/chat/completions`)
  - Supports OpenAI-compatible APIs
  - Secure password input for API keys
- **Model Management**:
  - Default models: DeepSeek Chat and DeepSeek Reasoner
  - Dynamic model list with CRUD operations
  - Custom model support
- **Theme Support**: Synchronized dark/light mode with main interface
- **Toast Notifications**: Slide-in success/error messages
- **Form Validation**: URL and API key validation before saving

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
- `scripting` - Inject content extraction scripts
- `host_permissions: ["https://*/*"]` - Access HTTPS websites for API calls

CSP Configuration:
- `script-src 'self'` - Only allow scripts from extension itself
- `object-src 'self'` - Restrict object sources
- Uses `func` parameter in `executeScript()` instead of `function` to comply with CSP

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

### AI Insight (AI洞察)
The extension features an intelligent "AI Insight" system that goes beyond simple summarization to help users internalize web content as personal knowledge.

**Core Functionality**:
- **Article Type Analysis**: Automatically categorizes content (technical tutorial/industry news/deep opinion/life reflection)
- **3-Sentence Summary**: Generates concise core summary
- **Deep Thinking Questions**: Provides context-aware questions based on article type:
  - **Technical tutorials**: Boundary conditions or principle migration (e.g., "In what scenarios would this technical solution fail?")
  - **Industry news**: Second-order effects (e.g., "Who would be the biggest beneficiary/loser after this event, and why?")
  - **Deep opinions**: Opposite perspectives (e.g., "What reasonable logic would emerge if we thought about this problem in reverse?")
  - **Life reflections**: Resonance and action (e.g., "Which recent experience of yours validates this principle?")

**Technical Implementation**:
- Configurable AI models through options page
- Role-based structured prompt with workflow instructions
- Content truncation at 15,000 characters to avoid token limits
- 15-second request timeout with AbortSignal
- Comprehensive error handling for API failures (401, 429, 500 status codes)
- Structured output format: `[摘要]` section + `[思考契机]` section
- Regex-based parsing with fallback to raw content

**UI/UX Design Philosophy**:
- **Visual Hierarchy**: Clear separation between summary (informational) and thinking prompt (inspirational)
- **Color Semantics**: Accent color (朱红) emphasizes thinking prompt importance
- **Micro-interactions**:
  - Smooth fade-in animation (0.4s) on content reveal
  - Hover effects with gradient border transitions
  - Subtle background color changes on hover
- **Typography**: Line-height 1.7 for comfortable reading, 14px font size
- **Spacing**: Generous padding and gaps following Japanese aesthetic principles
- **Responsive Design**: Adapts to content length with word-wrap and pre-wrap

### Tag System
- Automatic `#` prefix handling
- Case-insensitive duplicate detection
- Recent tags bubble to top of history
- Click-to-add functionality from tag history

### API Integration
- Uses modern `fetch()` API for both OpenAI and Flomo API calls
- OpenAI API: POST to `/v1/chat/completions` with Bearer token authentication
- Flomo API: POST with JSON body containing `content` field
- Structured content format: tags → AI summary → personal thoughts → title/URL
- Request timeout management using `AbortSignal.timeout()`
- Error handling with user-friendly notifications via `NotificationManager`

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

## Design Patterns

### Theme System
- CSS variables for all colors and spacing
- Separate variable sets for light and dark themes
- Manual theme toggle overrides system preference
- Theme state persisted in Chrome sync storage
- Dynamic SVG icon switching (moon ↔ sun)

### Error Handling Strategy
- All async operations wrapped in try-catch blocks
- Centralized error handling via `Utils.handleError()`
- User-friendly error messages for common HTTP status codes
- Logging at multiple levels (info, warn, error)
- Processing state management to prevent duplicate operations

### State Management
- No external state management library
- Class instance properties for component state
- Chrome sync storage for persistent data
- `isProcessing` flag to prevent concurrent operations
- Element caching in constructor for performance

## Development Tips

### Local Testing
1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" and select project directory
4. Test on various websites with different content structures
5. Check browser console for detailed logs with `[Flomo Sender]` prefix

### Configuration
- Set up test Flomo and OpenAI API credentials in options page
- Test with different AI models to ensure compatibility
- Verify content extraction on news sites, blogs, and documentation pages
- Test theme switching in both light and dark environments

### Common Issues
- **Content extraction fails**: Check if page is a special page (chrome://, PDF, etc.)
- **API errors**: Verify API keys start with `sk-` and URLs are correct
- **CSP violations**: Ensure using `func` parameter, not `function` in executeScript
- **Theme not persisting**: Check Chrome sync storage quota and permissions

### Code Style Guidelines
- Use ES6+ features (async/await, arrow functions, template literals)
- Add `// Reason:` comments for non-obvious implementation choices
- Prefer `const` over `let`, avoid `var`
- Use Promise-based APIs over callbacks
- Keep functions focused and single-purpose
- Use descriptive variable names (avoid abbreviations)