"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { hskWords, levelInfo } from "@/lib/hsk-data"
import { speak } from "@/lib/speak"
import { useParams } from "next/navigation"

export default function WordsPage() {
  const params = useParams()
  const level = Number(params.level)
  const words = hskWords[level] ?? []
  const info = levelInfo[level]

  const [search, setSearch] = useState("")
  const [known, setKnown] = useState<Set<number>>(new Set())
  const [filter, setFilter] = useState<"all" | "known" | "unknown">("all")

  useEffect(() => {
    const saved = localStorage.getItem(`hsk-known-${level}`)
    if (saved) setKnown(new Set(JSON.parse(saved)))
  }, [level])

  const filtered = words.filter((w, i) => {
    const matchSearch =
      search === "" ||
      w.hanzi.includes(search) ||
      w.pinyin.toLowerCase().includes(search.toLowerCase()) ||
      w.ru.toLowerCase().includes(search.toLowerCase())

    const matchFilter =
      filter === "all" ||
      (filter === "known" && known.has(i)) ||
      (filter === "unknown" && !known.has(i))

    return matchSearch && matchFilter
  })

  if (!info) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Уровень не найден</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-red-50 to-white">
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-gray-500 hover:text-gray-700">← Назад</Link>
          <span className="font-bold text-red-600">{info.name} — Слова</span>
          <span className="text-sm text-gray-400">{words.length} слов</span>
        </div>

        <input
          type="text"
          placeholder="Поиск по иероглифу, пинъиню или переводу..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white mb-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
        />

        <div className="flex gap-2 mb-4">
          {(["all", "known", "unknown"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm transition ${
                filter === f
                  ? "bg-red-600 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {f === "all" ? `Все (${words.length})` : f === "known" ? `Знаю (${known.size})` : `Не знаю (${words.length - known.size})`}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          {filtered.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Ничего не найдено</p>
          ) : (
            filtered.map((word, i) => {
              const originalIndex = words.indexOf(word)
              const isKnown = known.has(originalIndex)
              return (
                <div
                  key={word.hanzi}
                  className={`bg-white rounded-xl border p-4 flex items-center justify-between ${
                    isKnown ? "border-green-200" : "border-gray-100"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-3xl font-light w-12 text-center">{word.hanzi}</span>
                    <div>
                      <div className="text-sm text-gray-400">{word.pinyin}</div>
                      <div className="text-gray-800 font-medium">{word.ru}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isKnown && (
                      <span className="text-green-500 text-xs font-medium">✓ Знаю</span>
                    )}
                    <button
                      onClick={() => speak(word.hanzi)}
                      className="text-gray-300 hover:text-red-500 transition text-base"
                      title="Произнести"
                    >
                      🔊
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </main>
  )
}
