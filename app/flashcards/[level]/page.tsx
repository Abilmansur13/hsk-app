"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { hskWords, levelInfo } from "@/lib/hsk-data"
import { speak } from "@/lib/speak"
import { useParams } from "next/navigation"

export default function FlashcardsPage() {
  const params = useParams()
  const level = Number(params.level)
  const words = hskWords[level] ?? []
  const info = levelInfo[level]

  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState<Set<number>>(new Set())
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(`hsk-known-${level}`)
    if (saved) setKnown(new Set(JSON.parse(saved)))
  }, [level])

  const saveKnown = (newKnown: Set<number>) => {
    localStorage.setItem(`hsk-known-${level}`, JSON.stringify([...newKnown]))
    setKnown(newKnown)
  }

  const current = words[index]

  const handleKnow = () => {
    const next = new Set(known)
    next.add(index)
    saveKnown(next)
    goNext()
  }

  const handleDontKnow = () => {
    const next = new Set(known)
    next.delete(index)
    saveKnown(next)
    goNext()
  }

  const goNext = () => {
    setFlipped(false)
    if (index + 1 >= words.length) {
      setFinished(true)
    } else {
      setIndex((i) => i + 1)
    }
  }

  useEffect(() => {
    if (words[index]) speak(words[index].hanzi)
  }, [index, words])

  const restart = () => {
    setIndex(0)
    setFlipped(false)
    setFinished(false)
  }

  const goPrev = () => {
    setFlipped(false)
    setIndex((i) => (i - 1 + words.length) % words.length)
  }

  if (!info || words.length === 0) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Уровень не найден</p>
      </main>
    )
  }

  if (finished) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center">
        <div className="max-w-md w-full mx-auto px-4 text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Колода пройдена!</h2>
          <p className="text-gray-500 mb-6">
            Знаю: <span className="font-bold text-green-600">{known.size}</span> из {words.length} слов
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

  return (
    <main className="min-h-screen bg-gradient-to-b from-red-50 to-white">
      <div className="max-w-md mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-gray-500 hover:text-gray-700">← Назад</Link>
          <span className="font-bold text-red-600">{info.name} — Карточки</span>
          <span className="text-sm text-gray-400">{index + 1}/{words.length}</span>
        </div>

        <div className="mb-4 bg-gray-200 rounded-full h-2">
          <div
            className="bg-red-500 h-2 rounded-full transition-all"
            style={{ width: `${((index + 1) / words.length) * 100}%` }}
          />
        </div>

        <div className="mb-2 text-sm text-gray-500 text-right">
          Знаю: {known.size} из {words.length}
        </div>

        <div
          className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center cursor-pointer select-none mb-6 min-h-48 flex flex-col items-center justify-center"
          onClick={() => setFlipped(!flipped)}
        >
          {!flipped ? (
            <>
              <div className="text-7xl font-light mb-4">{current.hanzi}</div>
              <button
                onClick={(e) => { e.stopPropagation(); speak(current.hanzi) }}
                className="text-gray-400 hover:text-red-500 transition text-lg mb-2"
                title="Произнести"
              >
                🔊
              </button>
              <div className="text-gray-400 text-sm">Нажми чтобы увидеть перевод</div>
            </>
          ) : (
            <>
              <div className="text-5xl font-light mb-3 text-red-600">{current.hanzi}</div>
              <button
                onClick={(e) => { e.stopPropagation(); speak(current.hanzi) }}
                className="text-gray-400 hover:text-red-500 transition text-lg mb-2"
                title="Произнести"
              >
                🔊
              </button>
              <div className="text-xl text-gray-600 mb-1">{current.pinyin}</div>
              <div className="text-2xl font-medium text-gray-800">{current.ru}</div>
            </>
          )}
        </div>

        {flipped && (
          <div className="flex gap-3 mb-4">
            <button
              onClick={handleDontKnow}
              className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition font-medium"
            >
              Не знаю
            </button>
            <button
              onClick={handleKnow}
              className="flex-1 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition font-medium"
            >
              Знаю!
            </button>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={goPrev}
            className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition"
          >
            ← Назад
          </button>
          <button
            onClick={goNext}
            className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition"
          >
            Вперёд →
          </button>
        </div>
      </div>
    </main>
  )
}
