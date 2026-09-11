const vscode = require('vscode');
const cp = require('child_process');

const legend = new vscode.SemanticTokensLegend(
  ['class', 'function', 'property', 'variable', 'parameter', 'type', 'keyword', 'string', 'number', 'comment'],
  ['declaration', 'readonly', 'static']
);

function activate(context) {
  const diagnostics = vscode.languages.createDiagnosticCollection('star');
  context.subscriptions.push(diagnostics);
  const refresh = document => document.languageId === 'star' && diagnostics.set(document.uri, analyze(document));
  context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(refresh), vscode.workspace.onDidChangeTextDocument(event => refresh(event.document)), vscode.workspace.onDidCloseTextDocument(document => diagnostics.delete(document.uri)));
  vscode.workspace.textDocuments.forEach(refresh);

  context.subscriptions.push(vscode.languages.registerDocumentSemanticTokensProvider({ language: 'star' }, { provideDocumentSemanticTokens: provideTokens }, legend));
  context.subscriptions.push(
    vscode.commands.registerCommand('starStudio.newConsole', () => createProject('console')),
    vscode.commands.registerCommand('starStudio.newWeb', () => createProject('web')),
    vscode.commands.registerCommand('starStudio.newDesktop', () => createProject('desktop')),
    vscode.commands.registerCommand('starStudio.build', () => runStar('build')),
    vscode.commands.registerCommand('starStudio.run', () => runStar('run'))
  );
  applyThemeOnce(context);
}

function analyze(document) {
  const diagnostics = [];
  const text = document.getText();
  const braceStack = [];
  for (let index = 0; index < text.length; index++) {
    if (text[index] === '{') braceStack.push(index);
    if (text[index] === '}') {
      if (braceStack.length === 0) diagnostics.push(diagnostic(document, index, 1, "Unexpected closing '}'.", vscode.DiagnosticSeverity.Error));
      else braceStack.pop();
    }
  }
  braceStack.forEach(index => diagnostics.push(diagnostic(document, index, 1, "Unterminated block; expected '}'.", vscode.DiagnosticSeverity.Error)));
  for (const match of text.matchAll(/\b(Read)\s+(?!Property\b)/g)) diagnostics.push(diagnostic(document, match.index, match[1].length, "'Read' must be followed by 'Property'.", vscode.DiagnosticSeverity.Warning));
  for (const match of text.matchAll(/\bProperty\s+(?!Int\b|String\b|Bool\b|Double\b|Float\b|Char\b|Nova\b|Object\b|Galaxy\b|[A-Z][A-Za-z0-9_]*\b)/g)) diagnostics.push(diagnostic(document, match.index, 'Property'.length, "Property requires a Star type and a name.", vscode.DiagnosticSeverity.Error));
  return diagnostics;
}

function diagnostic(document, offset, length, message, severity) {
  return new vscode.Diagnostic(new vscode.Range(document.positionAt(offset), document.positionAt(offset + length)), message, severity);
}

function provideTokens(document) {
  const builder = new vscode.SemanticTokensBuilder(legend);
  const declarations = [
    { regex: /\bConstellation\s+([A-Za-z_][A-Za-z0-9_]*)/g, token: 0 },
    { regex: /\bStarFunction\s+([A-Za-z_][A-Za-z0-9_]*)/g, token: 1 },
    { regex: /\bProperty\s+(?:Int|String|Bool|Double|Float|Char|Nova|Object|Galaxy|[A-Z][A-Za-z0-9_]*)\s+([A-Za-z_][A-Za-z0-9_]*)/g, token: 2 }
  ];
  const modifiers = /\b(Public|Private|Protected|Static|Read)\b/g;
  const types = /\b(Int|String|Bool|Double|Float|Char|Nova|Object|Galaxy)\b/g;
  const add = (regex, token, modifier = 0) => {
    for (const match of document.getText().matchAll(regex)) {
      const start = match.index + (match[0].lastIndexOf(match[1] || match[2]));
      const value = match[2] || match[1];
      const position = document.positionAt(start);
      builder.push(position.line, position.character, value.length, token, modifier);
    }
  };
  add(modifiers, 6);
  add(types, 5);
  for (const declaration of declarations) {
    for (const match of document.getText().matchAll(declaration.regex)) {
      const start = match.index + match[0].lastIndexOf(match[1]);
      const pos = document.positionAt(start);
      builder.push(pos.line, pos.character, match[1].length, declaration.token, 1);
    }
  }
  return builder.build();
}

async function createProject(target) {
  const name = await vscode.window.showInputBox({ prompt: `Name for the new Star ${target} project`, validateInput: value => value.trim() ? null : 'A project name is required.' });
  if (!name) return;
  const terminal = vscode.window.createTerminal('Star Studio');
  terminal.show();
  terminal.sendText(`${compilerCommand()} new ${target} ${shellQuote(name)}`);
}

function runStar(action) {
  const terminal = vscode.window.createTerminal('Star Studio');
  terminal.show();
  terminal.sendText(`${compilerCommand()} ${action}`);
}

function compilerCommand() {
  const configured = vscode.workspace.getConfiguration('starStudio').get('compilerPath') || 'star';
  return configured.endsWith('.dll') ? `dotnet ${shellQuote(configured)}` : shellQuote(configured);
}

function shellQuote(value) { return `'${String(value).replace(/'/g, "'\\''")}'`; }

async function applyThemeOnce(context) {
  const enabled = vscode.workspace.getConfiguration('starStudio').get('applyThemeOnFirstRun');
  if (enabled && !context.globalState.get('starStudio.themeApplied')) {
    await vscode.workspace.getConfiguration().update('workbench.colorTheme', 'Star Nebula', vscode.ConfigurationTarget.Global);
    await context.globalState.update('starStudio.themeApplied', true);
  }
}

function deactivate() {}
module.exports = { activate, deactivate };
