export function speak(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return
  if (localStorage.getItem("hsk-sounds") === "off") return
  speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = "zh-CN"
  utter.rate = 0.8
  speechSynthesis.speak(utter)
}
