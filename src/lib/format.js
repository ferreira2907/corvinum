export function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Suporte simples a formatação estilo Discord: **negrito**, *itálico*/_itálico_, ~~riscado~~, código entre crases e blocos de código.
export function renderFormattedText(text) {
  const blockParts = text.split(/(```[\s\S]*?```)/g);
  return blockParts.map(part => {
    if (part.startsWith('```') && part.endsWith('```') && part.length >= 6) {
      const code = part.slice(3, -3).replace(/^[^\n]*\n/, '').replace(/\n$/, '');
      return '<pre><code>' + escapeHtml(code) + '</code></pre>';
    }
    const inlineParts = part.split(/(`[^`\n]+`)/g);
    return inlineParts.map(piece => {
      if (piece.startsWith('`') && piece.endsWith('`') && piece.length >= 2) {
        return '<code>' + escapeHtml(piece.slice(1, -1)) + '</code>';
      }
      return escapeHtml(piece)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em>$1</em>')
        .replace(/(?<!_)_([^_\n]+)_(?!_)/g, '<em>$1</em>')
        .replace(/~~([^~]+)~~/g, '<s>$1</s>');
    }).join('');
  }).join('');
}
