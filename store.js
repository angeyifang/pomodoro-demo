const Store = {
  getDefaultData() {
    return {
      history: {}
    }
  },

  getData() {
    try {
      const data = localStorage.getItem('pomodoroData')
      if (data) {
        return JSON.parse(data)
      }
    } catch (e) {
      console.error('Failed to load data:', e)
    }
    return this.getDefaultData()
  },

  saveData(data) {
    try {
      localStorage.setItem('pomodoroData', JSON.stringify(data))
    } catch (e) {
      console.error('Failed to save data:', e)
    }
  },

  addPomodoro() {
    const data = this.getData()
    const today = new Date().toISOString().split('T')[0]

    if (!data.history[today]) {
      data.history[today] = 0
    }
    data.history[today]++

    this.saveData(data)
    return data
  },

  getTodayCount() {
    const data = this.getData()
    const today = new Date().toISOString().split('T')[0]
    return data.history[today] || 0
  },

  getTotalCount() {
    const data = this.getData()
    return Object.values(data.history).reduce((sum, count) => sum + count, 0)
  }
}
