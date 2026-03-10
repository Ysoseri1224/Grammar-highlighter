import React, { useEffect, useRef } from 'react'
import { useStore } from './store/useStore'
import { analyzeText } from './engine/grammarEngine'
import { checkWithLanguageTool } from './engine/languageTool'
import { checkWithDeepSeek } from './engine/deepseek'
import { analyzeWithDeepSeek } from './engine/deepseekAnalyze'
import { needsPreprocessing, preprocessWithDeepSeek } from './engine/preprocessText'
import EditorPanel from './components/EditorPanel'
import ControlPanel from './components/ControlPanel'
import TreeViewPanel from './components/TreeViewPanel'
import Legend from './components/Legend'
import PreprocessModal from './components/PreprocessModal'
import GrammarTooltip from './components/GrammarTooltip'
import { GitBranch, Layers, HelpCircle, Github } from 'lucide-react'

const ANALYSIS_DEBOUNCE = 500
const LT_DEBOUNCE = 1200
const DS_DEBOUNCE = 2000

export default function App() {
  const darkMode = useStore((s) => s.darkMode)
  const rawText = useStore((s) => s.rawText)
  const setAnalysisResult = useStore((s) => s.setAnalysisResult)
  const setLtErrors = useStore((s) => s.setLtErrors)
  const setDsErrors = useStore((s) => s.setDsErrors)
  const setLtLoading = useStore((s) => s.setLtLoading)
  const setDsLoading = useStore((s) => s.setDsLoading)
  const ltApiKey = useStore((s) => s.ltApiKey)
  const dsApiKey = useStore((s) => s.dsApiKey)
  const analysisResult = useStore((s) => s.analysisResult)
  const setDsAnalysis = useStore((s) => s.setDsAnalysis)
  const setDsTree = useStore((s) => s.setDsTree)
  const setDsAnalyzing = useStore((s) => s.setDsAnalyzing)
  const treeViewOpen = useStore((s) => s.treeViewOpen)
  const toggleTreeView = useStore((s) => s.toggleTreeView)
  const preprocessPending = useStore((s) => s.preprocessPending)
  const setPreprocessPending = useStore((s) => s.setPreprocessPending)
  const setRawText = useStore((s) => s.setRawText)

  const analysisTimer = useRef(null)
  const ltTimer = useRef(null)
  const dsTimer = useRef(null)
  const dsAnalyzeTimer = useRef(null)
  const preprocessTimer = useRef(null)

  // Preprocessing: detect non-English / markdown, send to DS for cleanup, show modal
  useEffect(() => {
    clearTimeout(preprocessTimer.current)
    if (!rawText.trim() || !dsApiKey) return
    if (!needsPreprocessing(rawText)) return
    preprocessTimer.current = setTimeout(async () => {
      const { clean, changed } = await preprocessWithDeepSeek(rawText, dsApiKey)
      if (changed && clean && clean !== rawText.trim()) {
        setPreprocessPending({ original: rawText, cleaned: clean })
      }
    }, 800)
    return () => clearTimeout(preprocessTimer.current)
  }, [rawText, dsApiKey, setPreprocessPending])

  // Grammar structure analysis
  // Clear immediately on text change to prevent stale offsets causing misaligned highlights
  useEffect(() => {
    clearTimeout(analysisTimer.current)
    setAnalysisResult([])
    setDsAnalysis([])
    setDsTree(null)
    if (!rawText.trim()) return
    analysisTimer.current = setTimeout(() => {
      const result = analyzeText(rawText)
      setAnalysisResult(result)
    }, ANALYSIS_DEBOUNCE)
    return () => clearTimeout(analysisTimer.current)
  }, [rawText, setAnalysisResult, setDsAnalysis, setDsTree])

  // LanguageTool check
  useEffect(() => {
    clearTimeout(ltTimer.current)
    if (!rawText.trim()) {
      setLtErrors([])
      return
    }
    ltTimer.current = setTimeout(async () => {
      setLtLoading(true)
      try {
        const errors = await checkWithLanguageTool(rawText, ltApiKey)
        setLtErrors(errors)
      } catch (err) {
        console.warn('LanguageTool error:', err.message)
        setLtErrors([])
      } finally {
        setLtLoading(false)
      }
    }, LT_DEBOUNCE)
    return () => clearTimeout(ltTimer.current)
  }, [rawText, ltApiKey, setLtErrors, setLtLoading])

  // DeepSeek syntax correction — runs after compromise analysis finishes
  useEffect(() => {
    clearTimeout(dsAnalyzeTimer.current)
    if (!rawText.trim() || !dsApiKey) {
      setDsAnalysis([])
      return
    }
    if (analysisResult.length === 0) return // wait for compromise result
    dsAnalyzeTimer.current = setTimeout(async () => {
      setDsAnalyzing(true)
      try {
        const { spans, tree } = await analyzeWithDeepSeek(rawText, analysisResult, dsApiKey)
        setDsAnalysis(spans)
        setDsTree(tree)
      } catch (err) {
        console.warn('[DS analyze] error:', err.message)
        setDsAnalysis([])
        setDsTree(null)
      } finally {
        setDsAnalyzing(false)
      }
    }, 300) // short delay after compromise finishes
    return () => clearTimeout(dsAnalyzeTimer.current)
  }, [analysisResult, rawText, dsApiKey, setDsAnalysis, setDsTree, setDsAnalyzing])

  // DeepSeek grammar error check
  useEffect(() => {
    clearTimeout(dsTimer.current)
    if (!rawText.trim() || !dsApiKey) {
      setDsErrors([])
      return
    }
    dsTimer.current = setTimeout(async () => {
      setDsLoading(true)
      try {
        const errors = await checkWithDeepSeek(rawText, dsApiKey)
        setDsErrors(errors)
      } catch (err) {
        console.warn('DeepSeek error:', err.message)
        setDsErrors([])
      } finally {
        setDsLoading(false)
      }
    }, DS_DEBOUNCE)
    return () => clearTimeout(dsTimer.current)
  }, [rawText, dsApiKey, setDsErrors, setDsLoading])

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors">
        {/* Header */}
        <header className="flex items-center gap-3 px-5 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">En</span>
            </div>
            <div>
              <h1 className="font-bold text-base text-slate-800 dark:text-slate-100 leading-tight">
                English Grammar Highlighter
              </h1>
              <p className="text-xs text-slate-400 dark:text-slate-500 leading-tight">
                英语语法结构化高亮器
              </p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={toggleTreeView}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                ${treeViewOpen
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              <Layers size={13} />
              语法结构
            </button>
          </div>
        </header>

        {/* Main layout */}
        <div className="flex flex-1 overflow-hidden">
          {/* Editor area */}
          <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
            <div className="p-4 flex-shrink-0">
              <EditorPanel />
            </div>

            {/* Tree view — flex-1 fills remaining vertical space */}
            <TreeViewPanel />

            {/* Legend — pinned to bottom */}
            <div className="flex-shrink-0">
              <Legend />
            </div>
          </main>

          {/* Right control panel */}
          <aside className="w-64 flex-shrink-0 border-l border-slate-200 dark:border-slate-800 overflow-y-auto">
            <ControlPanel />
          </aside>
        </div>

        {/* Floating tooltip */}
        <GrammarTooltip />

        {/* Preprocessing confirmation modal */}
        {preprocessPending && (
          <PreprocessModal
            original={preprocessPending.original}
            cleaned={preprocessPending.cleaned}
            onConfirm={(text) => {
              setPreprocessPending(null)
              setRawText(text)
            }}
            onDismiss={() => setPreprocessPending(null)}
          />
        )}
      </div>
    </div>
  )
}
