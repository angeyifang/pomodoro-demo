// Timer state
let timerInterval = null
let timeLeft = 25 * 60
let isRunning = false
let currentMode = 'work'
let completedPomodoros = 0
let sessionNumber = 1

// Time settings (in seconds)
const WORK_TIME = 25 * 60
const SHORT_BREAK = 5 * 60
const LONG_BREAK = 15 * 60
const POMODOROS_BEFORE_LONG_BREAK = 4

// DOM elements
const timerDisplay = document.getElementById('timerDisplay')
const startBtn = document.getElementById('startBtn')
const resetBtn = document.getElementById('resetBtn')
const modeIndicator = document.getElementById('modeIndicator')
const sessionInfo = document.getElementById('sessionInfo')
const todayCountEl = document.getElementById('todayCount')
const totalCountEl = document.getElementById('totalCount')
const historyList = document.getElementById('historyList')

// Format time as MM:SS
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// Update display
function updateDisplay() {
  timerDisplay.textContent = formatTime(timeLeft)
  sessionInfo.textContent = `第 ${sessionNumber} 个番茄`
}

// Update stats
function updateStats() {
  const data = Store.getData()
  const today = new Date().toISOString().split('T')[0]

  todayCountEl.textContent = data.history[today] || 0

  const total = Object.values(data.history).reduce((sum, count) => sum + count, 0)
  totalCountEl.textContent = total
}

// Update history display
function updateHistory() {
  const data = Store.getData()
  const dates = Object.keys(data.history).sort().reverse().slice(0, 7)

  historyList.innerHTML = dates.map(date => `
    <div class="history-item">
      <span>${date}</span>
      <span>${data.history[date]} 个番茄</span>
    </div>
  `).join('') || '<div style="opacity:0.6">暂无记录</div>'
}

// Switch mode
function switchMode(newMode) {
  currentMode = newMode
  document.body.classList.remove('rest-mode', 'long-rest-mode')

  switch (newMode) {
    case 'work':
      timeLeft = WORK_TIME
      modeIndicator.textContent = '工作时间'
      break
    case 'shortBreak':
      timeLeft = SHORT_BREAK
      modeIndicator.textContent = '短休息'
      document.body.classList.add('rest-mode')
      break
    case 'longBreak':
      timeLeft = LONG_BREAK
      modeIndicator.textContent = '长休息'
      document.body.classList.add('long-rest-mode')
      break
  }

  updateDisplay()
}

// Show notification
function showNotification(title, body) {
  if (window.electronAPI) {
    window.electronAPI.showNotification(title, body)
  } else if (Notification.permission === 'granted') {
    new Notification(title, { body })
  }
}

// Complete pomodoro
function completePomodoro() {
  completedPomodoros++
  Store.addPomodoro()
  updateStats()
  updateHistory()

  showNotification('番茄完成!', `已坚持 ${completedPomodoros} 个番茄`)

  if (completedPomodoros % POMODOROS_BEFORE_LONG_BREAK === 0) {
    switchMode('longBreak')
  } else {
    switchMode('shortBreak')
  }
}

// Complete break
function completeBreak() {
  showNotification('休息结束', '开始下一个番茄吧!')

  sessionNumber = completedPomodoros + 1
  switchMode('work')
}

// Timer tick
function tick() {
  timeLeft--

  if (timeLeft <= 0) {
    clearInterval(timerInterval)
    timerInterval = null
    isRunning = false
    startBtn.textContent = '开始'

    if (currentMode === 'work') {
      completePomodoro()
    } else {
      completeBreak()
    }
  }

  updateDisplay()
}

// Start/pause timer
function toggleTimer() {
  if (isRunning) {
    clearInterval(timerInterval)
    timerInterval = null
    isRunning = false
    startBtn.textContent = '继续'
  } else {
    timerInterval = setInterval(tick, 1000)
    isRunning = true
    startBtn.textContent = '暂停'
  }
}

// Reset timer
function resetTimer() {
  clearInterval(timerInterval)
  timerInterval = null
  isRunning = false
  startBtn.textContent = '开始'

  if (currentMode !== 'work') {
    sessionNumber = completedPomodoros + 1
    switchMode('work')
  } else {
    timeLeft = WORK_TIME
    updateDisplay()
  }
}

// Initialize
function init() {
  updateDisplay()
  updateStats()
  updateHistory()

  startBtn.addEventListener('click', toggleTimer)
  resetBtn.addEventListener('click', resetTimer)

  // Request notification permission for browser
  if (!window.electronAPI && Notification.permission === 'default') {
    Notification.requestPermission()
  }
}

init()
