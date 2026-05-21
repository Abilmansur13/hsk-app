import Link from "next/link"
import { levelInfo } from "@/lib/hsk-data"

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-red-50 to-white">
      <div className="max-w-2xl mx-auto px-4 py-16 text-center relative">
        <Link
          href="/settings"
          className="absolute top-0 right-4 text-gray-400 hover:text-gray-600 transition text-xl"
          title="Настройки"
        >
          ⚙️
        </Link>
        <div className="text-6xl mb-4">汉</div>
        <h1 className="text-4xl font-bold text-red-600 mb-2">HSK Тренажёр</h1>
        <p className="text-gray-500 mb-12">Учи китайский и готовься к экзамену HSK</p>

        <div className="grid grid-cols-1 gap-4 mb-12">
          {Object.entries(levelInfo).map(([level, info]) => (
            <div key={level} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center justify-between">
              <div className="text-left">
                <div className="font-bold text-gray-800">{info.name}</div>
                <div className="text-sm text-gray-500">{info.description} · {info.wordCount} слов</div>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/words/${level}`}
                  className="px-3 py-2 bg-white border border-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition"
                >
                  Слова
                </Link>
                <Link
                  href={`/flashcards/${level}`}
                  className="px-3 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition"
                >
                  Карточки
                </Link>
                <Link
                  href={`/quiz/${level}`}
                  className="px-3 py-2 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-900 transition"
                >
                  Тест
                </Link>
              </div>
            </div>
          ))}
        </div>

        <Link
          href="/progress"
          className="inline-block px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition"
        >
          Мой прогресс
        </Link>
      </div>
    </main>
  )
}
