"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { hskWords, levelInfo, Word } from "@/lib/hsk-data"
import { useParams } from "next/navigation"

function getOptions(correct: Word, allWords: Word[]): Word[] {
  const others = allWords.filter((w) => w.hanzi !== correct.hanzi)
  const shuffled = others.sort(() => Math.random() - 0.5).slice(0, 3)
  return [...shuffled, correct].sort(() => Math.random() - 0.5)
}

export default function QuizPage() {
  const params = useParams()
  const level = Number(params.level)
  const words = hskWords[level] ?? []
  const info = levelInfo[level]

  const [queue, setQueue] = useState<Word[]>([])
  const [options, setOptions] = useState<Word[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [total, setTotal] = useState(0)
  const [finished, setFinished] = useState(false)
  const [onlyUnknown, setOnlyUnknown] = useState(false)
  const [known, setKnown] = useState<Set<number>>(new Set())

  useEffect(() => {
    const saved = localStorage.getItem(`hsk-known-${level}`)
    if (saved) setKnown(new Set(JSON.parse(saved)))
  }, [level])

  const buildQueue = useCallback(() => {
    const source = onlyUnknown
      ? words.filter((_, i) => !known.has(i))
      : words
    const pool = source.length >= 4 ? source : words
    return [...pool].sort(() => Math.random() - 0.5).slice(0, 20)
  }, [words, onlyUnknown, known])

  useEffect(() => {
    if (words.length === 0) return
    const q = buildQueue()
    setQueue(q)
    setOptions(getOptions(q[0], words))
    setScore(0)
    setTotal(0)
    setSelected(null)
    setFinished(false)
  }, [words, buildQueue])

  const current = queue[total]

  const handleSelect = (word: Word) => {
    if (selected !== null) return
    setSelected(word.hanzi)
    if (word.hanzi === current.hanzi) {
      setScore((s) => s + 1)
    }
    setTimeout(() => {
      const next = total + 1
      if (next >= queue.length) {
        setFinished(true)
      } else {
        setTotal(next)
        setOptions(getOptions(queue[next], words))
        setSelected(null)
      }
    }, 800)
  }

  const restart = () => {
    const q = buildQueue()
    setQueue(q)
    setOptions(getOptions(q[0], words))
    setScore(0)
    setTotal(0)
    setSelected(null)
    setFinished(false)
  }

  if (!info || words.length === 0) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Уровень не найден</p>
      </main>
    )
  }

  if (finished) {
    const percent = Math.round((score / queue.length) * 100)
    return (
      <main className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center">
        <div className="max-w-md w-full mx-auto px-4 text-center">
          <div className="text-6xl mb-4">{percent >= 80 ? "🎉" : percent >= 50 ? "👍" : "📚"}</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Тест завершён!</h2>
          <p className="text-gray-500 mb-6">
            Правильных ответов: <span className="font-bold text-red-600">{score}</span> из {queue.length} ({percent}%)
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={restart}
              className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition"
            >
              Пройти снова
            </button>
            <Link
              href="/"
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition"
            >
              На главную
            </Link>
          </div>
        </div>
      </main>
    )
  }

  if (!current || options.length === 0) {
    return <main className="min-h-screen flex items-center justify-center"><p>Загрузка...</p></main>
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-red-50 to-white">
      <div className="max-w-md mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-gray-500 hover:text-gray-700">← Назад</Link>
          <span className="font-bold text-red-600">{info.name} — Тест</span>
          <span className="text-sm text-gray-400">{total + 1}/{queue.length}</span>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setOnlyUnknown(false)}
            className={`px-3 py-1.5 rounded-lg text-sm transition ${!onlyUnknown ? "bg-red-600 text-white" : "bg-white border border-gray-200 text-gray-600"}`}
          >
            Все слова
          </button>
          <button
            onClick={() => setOnlyUnknown(true)}
            className={`px-3 py-1.5 rounded-lg text-sm transition ${onlyUnknown ? "bg-red-600 text-white" : "bg-white border border-gray-200 text-gray-600"}`}
          >
            Только незнакомые
          </button>
        </div>

        <div className="mb-6 bg-gray-200 rounded-full h-2">
          <div
            className="bg-red-500 h-2 rounded-full transition-all"
            style={{ width: `${((total + 1) / queue.length) * 100}%` }}
          />
        </div>

        <div className="text-sm text-gray-500 mb-4 text-right">
          Счёт: {score}/{total}
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center mb-6">
          <p className="text-gray-500 text-sm mb-2">Что значит это слово?</p>
          <div className="text-7xl font-light mb-2">{current.hanzi}</div>
          <div className="text-gray-400">{current.pinyin}</div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {options.map((opt) => {
            let cls = "p-4 rounded-xl border text-center font-medium transition cursor-pointer "
            if (selected === null) {
              cls += "border-gray-200 bg-white hover:bg-gray-50 text-gray-800"
            } else if (opt.hanzi === current.hanzi) {
              cls += "border-green-400 bg-green-50 text-green-700"
            } else if (selected === opt.hanzi) {
              cls += "border-red-400 bg-red-50 text-red-700"
            } else {
              cls += "border-gray-100 bg-gray-50 text-gray-400"
            }
            return (
              <button key={opt.hanzi} className={cls} onClick={() => handleSelect(opt)}>
                {opt.ru}
              </button>
            )
          })}
        </div>
      </div>
    </main>
  )
}
