# Star Studio for VS Code 🌟

Official VS Code support for **Star**. The compiler and language implementation live in [StarLang](https://github.com/Moon-TechnologiesCO/StarLang); this repository contains the editor extension.

## Features

- **Syntax and semantic highlighting**: Recognizes Star keywords, types, `Constellation`, `StarFunction`, `Property`, `Read`, comments, strings, and numbers.
- **Live diagnostics**: Detects unmatched blocks and malformed `Read Property` declarations while typing.
- **Project commands**: Create console, web, and desktop projects, then build or run them from the Command Palette.
- **Star Nebula theme**: A dark space theme activates once on the extension's first run; it can be changed normally in VS Code afterward.

## Visual Identity (Automatic) 🌟

The extension automatically configures **SF Mono** as the default font for Star language files to ensure the best galactic experience. 

1. Simply make sure you have installed the fonts from the `Fonts/` directory of your Star installation.
2. The extension does the rest!

## Installation

This extension can be installed via the Visual Studio Code Marketplace or from a locally generated `.vsix` file.

1. Open VS Code.
2. Go to the Extensions view (`Ctrl+Shift+X`).
3. Click on the three dots (...) and select **Install from VSIX...**.
4. Select the generated `star-language-1.1.0.vsix` file.

### Build a VSIX

Requires Node.js 20 or newer. From this repository run:

```bash
npm run package
```

The command creates a `.vsix` file ready to install or publish.

## Galactic Project Structure

When you create a project with `star new console`, `star new web`, or `star new desktop`, the extension recognizes `.starproj` and `.st` files. Configure `starStudio.compilerPath` if `star` is not already in your terminal PATH.

---
## Related repositories

- [StarLang](https://github.com/Moon-TechnologiesCO/StarLang) — compiler and language implementation.
- [StarStudio](https://github.com/Moon-TechnologiesCO/StarStudio) — this VS Code extension.

*May your code shine as bright as a supernova.*
