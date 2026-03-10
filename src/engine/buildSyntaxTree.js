/**
 * buildSyntaxTree.js
 *
 * Takes the flat span array from grammarEngine and assembles a nested
 * syntax tree that mirrors the "function-call nesting" structure shown
 * in the screenshot:
 *
 *   predicate(
 *       subject_noun(
 *           modifier(…)
 *       ),
 *       object_noun(
 *           modifier(…)
 *       ),
 *       adverbial
 *   )
 *
 * Strategy
 * --------
 * 1. Group consecutive tokens into *phrase chunks* by role similarity.
 * 2. Identify the main predicate phrase as the root node.
 * 3. Attach subject / object / complement as direct children of the root.
 * 4. Attach attributive / adverbial / infinitive / participial phrases
 *    as children of the nearest preceding content phrase.
 * 5. Parentheticals become sibling children of the root.
 */

// ── helpers ──────────────────────────────────────────────────────────────────

/** Create a tree node */
function makeNode(role, words, children = []) {
  return { role, words, children }
}

// ── phrase grouping ───────────────────────────────────────────────────────────

/**
 * Merge consecutive spans of the same role into phrase chunks.
 * Returns: Array<{ role, words: string[] }>
 */
function groupPhrases(spans) {
  const chunks = []
  for (const span of spans) {
    const last = chunks[chunks.length - 1]
    if (last && last.role === span.role) {
      last.words.push(span.text)
    } else {
      chunks.push({ role: span.role, words: [span.text] })
    }
  }
  return chunks
}

// ── tree assembly ─────────────────────────────────────────────────────────────

/**
 * "Modifier-attaches-to-preceding-content" heuristic:
 * roles that attach as children of the nearest non-modifier phrase
 */
const MODIFIER_ROLES = new Set([
  'attributive', 'adverbial', 'infinitive', 'participial',
  'parenthetical', 'determiner', 'conjunction', 'auxiliary',
])

// Modifiers that nest deeper into the previous node (noun-level modifiers)
const DEEP_MODIFIER_ROLES = new Set([
  'attributive', 'infinitive', 'participial', 'determiner',
])

// Modifiers that always attach to the nearest content node (verb-level modifiers)
const FLAT_MODIFIER_ROLES = new Set([
  'adverbial', 'parenthetical', 'conjunction', 'auxiliary',
])

const CONTENT_ROLES = new Set([
  'subject', 'predicate', 'object', 'complement',
])

/**
 * Build a syntax tree from a flat array of phrase chunks.
 *
 * Returns a single root node (predicate), or a synthetic "sentence" root
 * if no predicate is found.
 */
export function buildSyntaxTree(spans) {
  if (!spans || spans.length === 0) return null

  const chunks = groupPhrases(spans)

  // Find predicate chunk(s) — merge them into one root
  const predicateChunks = chunks.filter((c) => c.role === 'predicate')
  const predicateWords = predicateChunks.flatMap((c) => c.words)

  // We build the tree with a simple attachment heuristic:
  //
  //   - Content nodes (subject / object / complement) always attach to root.
  //   - The first modifier after a content node attaches to that content node.
  //   - Subsequent modifiers attach to the previous modifier (deeper nesting),
  //     unless a new content node is seen (which resets the depth).
  //
  // This produces the "contains( A( B( C ) ) )" style shown in the screenshot.

  const rootChildren = []

  // attachment stack: top = current deepest node that can receive children
  // [0] = root placeholder, pushed/popped as we encounter content/modifier nodes
  let attachStack = []   // stack of nodes; new modifiers go into attachStack[-1].children

  const pushAttach = (node) => attachStack.push(node)
  const peekAttach = () => attachStack[attachStack.length - 1] ?? null
  const attachTo   = (parent, node) => parent.children.push(node)

  // Track whether we've passed the predicate yet
  // - Before predicate: modifiers nest inside the most recent content/modifier node
  // - After predicate: adverbials attach to root directly (as siblings of subject/object)
  let pastPredicate = false

  for (const chunk of chunks) {
    if (chunk.role === 'predicate') {
      pastPredicate = true
      continue // root itself
    }

    const node = makeNode(chunk.role, chunk.words, [])

    if (CONTENT_ROLES.has(chunk.role)) {
      // Content phrase (subject/object/complement) → always root child
      rootChildren.push(node)
      attachStack = [node]

    } else if (DEEP_MODIFIER_ROLES.has(chunk.role)) {
      if (!pastPredicate) {
        // Pre-predicate: noun-level modifier nests deep inside previous node
        const parent = peekAttach()
        if (parent) {
          attachTo(parent, node)
        } else {
          rootChildren.push(node)
        }
        pushAttach(node)
      } else {
        // Post-predicate attributive/infinitive → attach to most recent content child
        const parent = peekAttach()
        if (parent) {
          attachTo(parent, node)
          pushAttach(node)
        } else {
          rootChildren.push(node)
          attachStack = [node]
        }
      }

    } else if (FLAT_MODIFIER_ROLES.has(chunk.role)) {
      // Adverbials and parentheticals always attach directly to root
      // (they are top-level arguments of the predicate, not nested in subject/object)
      rootChildren.push(node)
      attachStack = [node]
    }
  }

  // If no predicate found, synthesise a "sentence" root
  if (predicateWords.length === 0) {
    return makeNode('sentence', [], rootChildren)
  }

  return makeNode('predicate', predicateWords, rootChildren)
}

/**
 * Split analysisResult into per-sentence span groups.
 * (same logic as TreeViewPanel)
 */
export function splitIntoSentences(spans) {
  const sentences = []
  let current = []
  let lastEnd = -1
  for (const span of spans) {
    if (lastEnd !== -1 && span.start - lastEnd > 3) {
      if (current.length) sentences.push([...current])
      current = []
    }
    current.push(span)
    lastEnd = span.end
  }
  if (current.length) sentences.push(current)
  return sentences
}
