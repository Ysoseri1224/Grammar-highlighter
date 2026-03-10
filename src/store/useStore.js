import { create } from 'zustand'

export const useStore = create((set, get) => ({
  // Editor
  rawText: '',
  setRawText: (text) => set({ rawText: text }),

  // Analysis result: array of sentence analysis objects
  analysisResult: [],
  setAnalysisResult: (result) => set({ analysisResult: result }),

  // Theme
  darkMode: false,
  toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),

  // Highlight visibility per role
  visibleRoles: {
    subject: true,
    predicate: true,
    object: true,
    complement: true,
    attributive: true,
    adverbial: true,
    parenthetical: true,
    conjunction: true,
    infinitive: true,
    participial: true,
  },
  toggleRole: (role) =>
    set((s) => ({
      visibleRoles: { ...s.visibleRoles, [role]: !s.visibleRoles[role] },
    })),

  // Highlight opacity
  highlightOpacity: 0.28,
  setHighlightOpacity: (v) => set({ highlightOpacity: v }),

  // Grammar check errors from LanguageTool
  ltErrors: [],
  setLtErrors: (errs) => set({ ltErrors: errs }),

  // DeepSeek suggestions
  dsErrors: [],
  setDsErrors: (errs) => set({ dsErrors: errs }),

  // DeepSeek corrected syntax analysis (word-level spans for highlighting)
  dsAnalysis: [],
  setDsAnalysis: (spans) => set({ dsAnalysis: spans }),
  // DeepSeek phrase-level syntax tree (for TreeViewPanel)
  dsTree: null,
  setDsTree: (tree) => set({ dsTree: tree }),
  dsAnalyzing: false,
  setDsAnalyzing: (v) => set({ dsAnalyzing: v }),

  // API Keys (stored in memory only, not persisted)
  ltApiKey: '',
  setLtApiKey: (k) => set({ ltApiKey: k }),
  dsApiKey: 'sk-0276f4e1979642e19872cac49c607ce1',
  setDsApiKey: (k) => set({ dsApiKey: k }),

  // Grammar check status
  ltLoading: false,
  setLtLoading: (v) => set({ ltLoading: v }),
  dsLoading: false,
  setDsLoading: (v) => set({ dsLoading: v }),

  // Preprocessing modal state
  // { original: string, cleaned: string } | null
  preprocessPending: null,
  setPreprocessPending: (v) => set({ preprocessPending: v }),

  // Active tooltip
  tooltip: null, // { x, y, data }
  setTooltip: (t) => set({ tooltip: t }),

  // Editor mode: 'editing' = no highlight, free edit; 'analyzed' = highlight shown
  editorMode: 'editing',
  setEditorMode: (mode) => set({ editorMode: mode }),

  // Tree view visible
  treeViewOpen: false,
  toggleTreeView: () => set((s) => ({ treeViewOpen: !s.treeViewOpen })),

  // Settings panel open
  settingsOpen: false,
  toggleSettings: () => set((s) => ({ settingsOpen: !s.settingsOpen })),
}))
