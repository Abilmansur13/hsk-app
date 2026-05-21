"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { hskWords, levelInfo } from "@/lib/hsk-data"

const LEVELS = Object.keys(hskWords).map(Number).sort((a, b) => a - b)

export default function ProgressPage() {
  const [knownCounts, setKnownCounts] = useState<Record<number, number>>({})

  useEffect(() => {
    const counts: Record<number, number> = {}
    for (const level of LEVELS) {
      const saved = localStorage.getItem(`hsk-known-${level}`)
      counts[level] = saved ? JSON.parse(saved).length : 0
    }
    setKnownCounts(counts)
  }, [])

  const totalWords = Object.values(hskWords).reduce((sum, arr) => sum + arr.length, 0)
  const totalKnown = Object.values(knownCounts).reduce((sum, n) => sum + n, 0)

  return (
    <main className="min-h-screen bg-gradient-to-b from-red-50 to-white">
      <div className="max-w-md mx-auto px-4 py-8">
        <div className="flex items-center mb-8">
          <Link href="/" className="text-gray-500 hover:text-gray-700 mr-4">← Назад</Link>
          <h1 className="text-xl font-bold text-gray-800">Мой прогресс</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 text-center">
          <div className="text-4xl font-bold text-red-600 mb-1">{totalKnown}</div>
          <div className="text-gray-500 text-sm">из {totalWords} слов изучено</div>
          <div className="mt-4 bg-gray-100 rounded-full h-3">
            <div
              className="bg-red-500 h-3 rounded-full transition-all"
              style={{ width: `${totalWords > 0 ? (totalKnown / totalWords) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {LEVELS.map((level) => {
            const info = levelInfo[level]
            const words = hskWords[level] ?? []
            const known = knownCounts[level] ?? 0
            const percent = words.length > 0 ? Math.round((known / words.length) * 100) : 0
            return (
              <div key={level} className="bg-white rounded-xl border border-gray-100 p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-800">{info.name}</span>
                  <span className="text-sm text-gray-500">{known}/{words.length} ({percent}%)</span>
                </div>
                <div className="bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-red-400 h-2 rounded-full transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              if (confirm("Сбросить весь прогресс?")) {
                for (const level of LEVELS) {
                  localStorage.removeItem(`hsk-known-${level}`)
                }
                setKnownCounts({})
              }
            }}
            className="text-sm text-gray-400 hover:text-red-500 transition"
          >
            Сбросить прогресс
          </button>
        </div>
      </div>
    </main>
  )
}
