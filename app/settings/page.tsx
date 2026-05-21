"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-11 h-6 rounded-full transition-colors ${enabled ? "bg-red-500" : "bg-gray-200"}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${enabled ? "translate-x-5" : "translate-x-0"}`}
      />
    </button>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">{title}</h2>
      <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 shadow-sm">
        {children}
      </div>
    </div>
  )
}

function SettingRow({
  icon,
  title,
  description,
  right,
}: {
  icon: string
  title: string
  description?: string
  right?: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5 gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-xl shrink-0">{icon}</span>
        <div className="min-w-0">
          <div className="text-sm font-medium text-gray-800">{title}</div>
          {description && <div className="text-xs text-gray-400 mt-0.5 leading-snug">{description}</div>}
        </div>
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  )
}

export default function SettingsPage() {
  const router = useRouter()
  const [sounds, setSounds] = useState(true)
  const [darkMode, setDarkMode] = useState(false)
  const [notifications, setNotifications] = useState(false)
  const [deleteStep, setDeleteStep] = useState(0)

  useEffect(() => {
    setSounds(localStorage.getItem("hsk-sounds") !== "off")
    setDarkMode(localStorage.getItem("hsk-dark") === "on")
    setNotifications(localStorage.getItem("hsk-notifications") === "on")
  }, [])

  const toggleSounds = () => {
    const next = !sounds
    setSounds(next)
    localStorage.setItem("hsk-sounds", next ? "on" : "off")
  }

  const toggleDark = () => {
    const next = !darkMode
    setDarkMode(next)
    localStorage.setItem("hsk-dark", next ? "on" : "off")
    document.documentElement.classList.toggle("dark", next)
  }

  const handleLogout = () => {
    localStorage.removeItem("hsk-session")
    router.push("/")
  }

  const handleDeleteAccount = () => {
    if (deleteStep === 0) {
      setDeleteStep(1)
      return
    }
    localStorage.clear()
    router.push("/")
  }

  const toggleNotifications = async () => {
    if (!notifications) {
      if (!("Notification" in window)) {
        alert("Ваш браузер не поддерживает уведомления")
        return
      }
      const permission = await Notification.requestPermission()
      if (permission === "granted") {
        setNotifications(true)
        localStorage.setItem("hsk-notifications", "on")
        new Notification("HSK Тренажёр", { body: "Уведомления включены! Мы напомним о практике." })
      }
    } else {
      setNotifications(false)
      localStorage.setItem("hsk-notifications", "off")
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="flex items-center mb-8">
          <Link href="/" className="text-gray-500 hover:text-gray-700 mr-4">← Назад</Link>
          <h1 className="text-xl font-bold text-gray-800">Настройки</h1>
        </div>

        <Section title="Уведомления">
          <SettingRow
            icon="🔔"
            title="Push-уведомления"
            description="Получайте напоминания о практике и учебных планах"
            right={<Toggle enabled={notifications} onToggle={toggleNotifications} />}
          />
        </Section>

        <Section title="Интерфейс">
          <SettingRow
            icon="🔊"
            title="Звуковые эффекты"
            description="Воспроизводить звуки при выполнении задач и окончании таймера"
            right={<Toggle enabled={sounds} onToggle={toggleSounds} />}
          />
          <SettingRow
            icon="🌙"
            title="Тёмный режим"
            description="Переключиться на тёмную тему для снижения нагрузки на глаза"
            right={<Toggle enabled={darkMode} onToggle={toggleDark} />}
          />
        </Section>

        <Section title="Аккаунт и оплата">
          <SettingRow
            icon="💳"
            title="Подписка"
            description="Вы сейчас на бесплатном плане"
            right={
              <button className="px-3 py-1.5 bg-red-600 text-white text-xs font-medium rounded-lg hover:bg-red-700 transition">
                Перейти на Pro
              </button>
            }
          />
          <div className="px-4 py-3.5">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full text-left"
            >
              <span className="text-xl shrink-0">🚪</span>
              <span className="text-sm font-medium text-gray-800">Выйти из аккаунта</span>
            </button>
          </div>
        </Section>

        <Section title="Опасная зона">
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xl shrink-0">🗑️</span>
                <div>
                  <div className="text-sm font-medium text-red-600">Удалить аккаунт</div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {deleteStep === 0
                      ? "Все данные и прогресс будут удалены навсегда"
                      : "Вы уверены? Это действие нельзя отменить"}
                  </div>
                </div>
              </div>
              <button
                onClick={handleDeleteAccount}
                className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                  deleteStep === 0
                    ? "bg-red-50 text-red-600 hover:bg-red-100"
                    : "bg-red-600 text-white hover:bg-red-700"
                }`}
              >
                {deleteStep === 0 ? "Удалить" : "Подтвердить"}
              </button>
            </div>
            {deleteStep === 1 && (
              <button
                onClick={() => setDeleteStep(0)}
                className="mt-2 text-xs text-gray-400 hover:text-gray-600 transition"
              >
                Отмена
              </button>
            )}
          </div>
        </Section>

        <Section title="Конфиденциальность и безопасность">
          <SettingRow
            icon="🔒"
            title="Конфиденциальность и безопасность"
            description="Управляйте паролем и настройками безопасности"
            right={
              <span className="text-gray-400 text-sm">Просмотреть →</span>
            }
          />
        </Section>

        <Section title="Поддержка">
          <SettingRow
            icon="📖"
            title="Центр помощи"
            description="Получите помощь по использованию платформы"
            right={<span className="text-gray-400 text-sm">→</span>}
          />
          <SettingRow
            icon="💬"
            title="Связаться с поддержкой"
            right={<span className="text-gray-400 text-sm">→</span>}
          />
        </Section>

        <p className="text-center text-xs text-gray-300 mt-4">HSK Тренажёр · v1.0</p>
      </div>
    </main>
  )
}
