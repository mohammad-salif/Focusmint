import { useEffect, useRef, useState } from 'react'
import Auth from './components/Auth'
import { INITIAL_GROUPS } from './initialGroups'

const STORAGE_KEY = 'study-timer-history'
const INITIAL_SUBJECTS = [
  { id: 'math', name: 'Math', color: 'from-rose-400 to-orange-300' },
  { id: 'coding', name: 'Coding', color: 'from-cyan-400 to-blue-500' },
  { id: 'reading', name: 'Reading', color: 'from-emerald-400 to-lime-500' },
  { id: 'writing', name: 'Writing', color: 'from-violet-400 to-fuchsia-500' },
  { id: 'review', name: 'Review', color: 'from-amber-300 to-yellow-400' },
]
const COLOR_OPTIONS = [
  { id: 'rose', value: 'from-rose-400 to-orange-300' },
  { id: 'cyan', value: 'from-cyan-400 to-blue-500' },
  { id: 'emerald', value: 'from-emerald-400 to-lime-500' },
  { id: 'violet', value: 'from-violet-400 to-fuchsia-500' },
  { id: 'amber', value: 'from-amber-300 to-yellow-400' },
  { id: 'sky', value: 'from-sky-400 to-indigo-500' },
]

const TABS = [
  { id: 'timer', label: 'Timer', icon: '•' },
  { id: 'group', label: 'Group', icon: '•' },
  { id: 'profile', label: 'Profile', icon: '•' },
]

function getDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDuration(totalSeconds) {
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

function formatHoursMinutes(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const hh = String(hours).padStart(2, '0')
  const mm = String(minutes).padStart(2, '0')
  return `${hh}h ${mm}m`
}

function App() {
  const [activeTab, setActiveTab] = useState('timer')
  const [elapsedMs, setElapsedMs] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [subject, setSubject] = useState('Coding')
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS)
  const [history, setHistory] = useState([])

  const [isCreateSubjectOpen, setIsCreateSubjectOpen] = useState(false)
  const [newSubjectName, setNewSubjectName] = useState('')
  const [newSubjectColor, setNewSubjectColor] = useState(COLOR_OPTIONS[0].value)
  const [groups, setGroups] = useState(INITIAL_GROUPS)
  const [selectedGroup, setSelectedGroup] = useState(null)
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false)
  const [groupInviteInput, setGroupInviteInput] = useState('')
  const startedAtRef = useRef(null)
  const accumulatedMsRef = useRef(0)
  const startedSubjectRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) setHistory(JSON.parse(saved))
    } catch {
      setHistory([])
    }
  }, [])

  useEffect(() => {
    if (!isRunning || startedAtRef.current === null) return undefined
    const intervalId = window.setInterval(() => {
      const now = Date.now()
      setElapsedMs(accumulatedMsRef.current + (now - startedAtRef.current))
    }, 250)
    return () => window.clearInterval(intervalId)
  }, [isRunning])

  

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
  }, [history])

  const handleStart = (subjectName) => {
    if (isRunning) return

    const nextSubject = typeof subjectName === 'string' ? subjectName : subject
    startedSubjectRef.current = nextSubject
    setSubject(nextSubject)
    startedAtRef.current = Date.now()
    setIsRunning(true)
  }

  const handlePause = () => {
    if (!isRunning || startedAtRef.current === null) return
    const now = Date.now()
    accumulatedMsRef.current += now - startedAtRef.current
    startedAtRef.current = null
    setElapsedMs(accumulatedMsRef.current)
    setIsRunning(false)
  }

  const handleStop = () => {
    if (isRunning && startedAtRef.current !== null) {
      const now = Date.now()
      accumulatedMsRef.current += now - startedAtRef.current
      startedAtRef.current = null
    }
    const finalSeconds = Math.floor(accumulatedMsRef.current / 1000)
    setIsRunning(false)

    if (finalSeconds > 0) {
      const entrySubject = startedSubjectRef.current ?? subject
      const entry = { id: Date.now(), subject: entrySubject, duration: finalSeconds, dateKey: getDateKey() }
      setHistory((previous) => [entry, ...previous])
    }

    // reset timer state
    setElapsedMs(0)
    accumulatedMsRef.current = 0
    startedSubjectRef.current = null
  }

  const handleSaveSubject = () => {
    const trimmedName = newSubjectName.trim()

    if (!trimmedName) {
      return
    }

    const newSubject = {
      id: `${trimmedName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      name: trimmedName,
      color: newSubjectColor,
    }

    setSubjects((previous) => [...previous, newSubject])
    setSubject(trimmedName)
    setNewSubjectName('')
    setNewSubjectColor(COLOR_OPTIONS[0].value)
    setIsCreateSubjectOpen(false)
  }

  const activeSubject = subjects.find((item) => item.name === subject) ?? subjects[0]
  const activeGroup = selectedGroup ? groups.find((group) => group.id === selectedGroup.id) ?? null : null
  const todayHistory = history.filter((entry) => entry.dateKey === getDateKey())
  const elapsedSeconds = Math.floor(elapsedMs / 1000)
  const totalTodaySeconds = todayHistory.reduce((sum, entry) => sum + entry.duration, 0)
  const heatmapCells = Array.from({ length: 35 }, (_, index) => (index + 2) % 5 === 0)
  // aggregated totals per subject for today (includes running session if any)
  const subjectTotals = subjects.map((s) => {
    const fromHistory = todayHistory.reduce((sum, e) => (e.subject === s.name ? sum + e.duration : sum), 0)
    const running = isRunning && startedSubjectRef.current === s.name ? elapsedSeconds : 0
    return { ...s, totalSeconds: fromHistory + running }
  })

  const handleCreateOrJoinGroup = () => {
    const trimmedName = groupInviteInput.trim()

    if (!trimmedName) {
      return
    }

    const newGroup = {
      id: `${trimmedName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      name: trimmedName,
      memberCount: 1,
      maxMembers: 10,
      accent: COLOR_OPTIONS[groups.length % COLOR_OPTIONS.length].value,
      users: [
        {
          id: Date.now(),
          name: 'You',
          subject: 'Focus',
          seconds: 1200,
          color: 'from-cyan-400 to-blue-500',
        },
      ],
    }

    setGroups((previous) => [newGroup, ...previous])
    setSelectedGroup(newGroup)
    setGroupInviteInput('')
    setIsGroupModalOpen(false)
  }

  return (
    <main className="min-h-screen bg-transparent px-3 py-3 text-zinc-100 sm:px-4 lg:px-6 lg:py-6">
      <div className="mx-auto flex min-h-[calc(100vh-1.5rem)] w-full max-w-7xl flex-col overflow-hidden rounded-[34px] border border-zinc-800/80 bg-[#0f0f10]/95 shadow-[0_30px_120px_rgba(0,0,0,0.65)] backdrop-blur-xl lg:flex-row">
        <aside className="w-full border-b border-zinc-800/80 bg-[#060606]/80 p-5 lg:w-72 lg:border-b-0 lg:border-r lg:p-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-sm font-semibold uppercase tracking-[0.35em] text-orange-300">
              <span className="h-2 w-2 rounded-full bg-orange-400" />
              FocusMint
            </div>
            <div className="mt-8 space-y-2">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                      isActive ? 'bg-zinc-900 text-white ring-1 ring-orange-500/20' : 'text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-200'
                    }`}
                  >
                    <span className={`text-[10px] tracking-[0.35em] ${isActive ? 'text-orange-300' : 'text-slate-500'}`}>
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-6 rounded-[24px] border border-zinc-800/80 bg-zinc-950/70 p-4">
            <p className="text-sm text-zinc-500">Today</p>
            <p className="mt-2 text-2xl font-semibold text-white">{formatDuration(totalTodaySeconds)}</p>
            <p className="mt-1 text-sm text-zinc-400">focus time tracked</p>
          </div>
        </aside>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <header className="flex flex-col gap-4 rounded-[28px] border border-zinc-800/70 bg-[#171717]/90 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-zinc-500">Study timer</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Stay focused with calm, deliberate sessions.
              </h1>
            </div>
            <div className="flex flex-col gap-3 sm:items-end">
              <div className="rounded-full border border-zinc-800 bg-black/60 px-4 py-2 text-sm text-zinc-400">
                Focus mode • Dark mode • Minimal UI
              </div>
              <Auth />
            </div>
          </header>

          <div className="mt-4 flex gap-2 overflow-x-auto rounded-full border border-zinc-800/70 bg-[#171717]/90 p-1.5 lg:hidden">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive ? 'bg-zinc-800 text-white ring-1 ring-orange-500/20' : 'text-zinc-400'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {activeTab === 'timer' && (
            <section className="mt-6 space-y-4">
              <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
                <div className="rounded-[28px] border border-zinc-800/80 bg-[radial-gradient(circle_at_top,_rgba(255,122,24,0.16),_transparent_32%),linear-gradient(135deg,_#151515_0%,_#1b1b1d_100%)] p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">Current focus block</p>
                      <p className="mt-2 text-xl font-semibold text-white">{activeSubject?.name}</p>
                    </div>
                    <div className="rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-sm font-medium text-orange-300">
                      Live
                    </div>
                  </div>

                  <div className="mt-8 text-center">
                    <div className="font-mono text-[4.6rem] font-semibold tracking-[0.16em] text-white sm:text-[6.4rem] lg:text-[8rem]">
                      {formatDuration(elapsedSeconds)}
                    </div>
                    <div className="mt-4 flex justify-center">
                      {activeSubject ? (
                        <span className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-sm font-semibold text-black ${activeSubject.color}`}>
                          {activeSubject.name}
                        </span>
                      ) : (
                        <span className="text-sm text-zinc-500">No subject selected</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <button onClick={handleStart} disabled={isRunning} className="rounded-full bg-orange-500 px-5 py-2.5 font-semibold text-black transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60">
                      Start
                    </button>
                    <button onClick={handlePause} disabled={!isRunning} className="rounded-full border border-zinc-700 bg-zinc-900/80 px-5 py-2.5 font-semibold text-zinc-200 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50">
                      Pause
                    </button>
                    <button onClick={handleStop} className="rounded-full border border-zinc-700 bg-zinc-900/80 px-5 py-2.5 font-semibold text-zinc-300 transition hover:bg-zinc-800">
                      Stop
                    </button>
                  </div>
                </div>

                <div className="rounded-[28px] border border-zinc-800/80 bg-[#171717]/90 p-6">
                  <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">Today</p>
                  <div className="mt-4 text-4xl font-semibold text-white">{formatDuration(totalTodaySeconds)}</div>
                  <p className="mt-2 text-sm text-zinc-400">Accumulated focus time</p>
                  <div className="mt-6 rounded-[22px] border border-zinc-800 bg-black/50 p-4">
                    <div className="flex items-center justify-between text-sm text-zinc-400">
                      <span>Session goal</span>
                      <span className="text-orange-300">2h 30m</span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800">
                      <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-orange-500 to-amber-400" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] border border-zinc-800/80 bg-[#171717]/90 p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">Subjects</p>
                  <button
                    type="button"
                    onClick={() => { setNewSubjectName(''); setNewSubjectColor(COLOR_OPTIONS[0].value); setIsCreateSubjectOpen(true) }}
                    className="rounded-full border border-zinc-700 bg-zinc-900/70 px-3 py-1.5 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800"
                  >
                    + New
                  </button>
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {subjects.map((s) => {
                    const isActive = subject === s.name && isRunning
                    const total = subjectTotals.find((x) => x.id === s.id)?.totalSeconds ?? 0
                    return (
                      <div
                        key={s.id}
                        className={`rounded-[20px] border px-4 py-3 text-left transition ${isActive ? `border-transparent bg-gradient-to-r ${s.color} text-white shadow-lg shadow-black/20` : 'border-zinc-800 bg-zinc-950/70 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900/80'}`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => setSubject(s.name)}
                            className="flex flex-1 items-center gap-3 text-left"
                          >
                            <span className={`h-3 w-3 rounded-full ${`bg-gradient-to-br ${s.color}`}`} />
                            <div>
                              <div className="text-sm font-semibold">{s.name}</div>
                              <div className="text-xs opacity-80">{formatHoursMinutes(total)}</div>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => (isActive ? handlePause() : handleStart(s.name))}
                            className={`rounded-full px-3 py-1 text-sm font-semibold ${isActive ? 'bg-black/20 text-white' : 'bg-zinc-900/80 text-zinc-200 hover:bg-zinc-800'}`}
                          >
                            {isActive ? 'Pause' : 'Play'}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="rounded-[28px] border border-zinc-800/80 bg-[#171717]/90 p-4 sm:p-5">
                <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">Today — Per Subject</p>
                <div className="mt-3 space-y-2">
                  {subjectTotals.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-[16px] border border-zinc-800 bg-zinc-950/60 px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className={`h-3 w-3 rounded-full ${`bg-gradient-to-br ${s.color}`}`} />
                        <span className="text-sm font-medium text-white">{s.name}</span>
                      </div>
                      <span className="text-sm text-zinc-300">{formatHoursMinutes(s.totalSeconds)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {activeTab === 'group' && (
            <section className="mt-6 rounded-[28px] border border-zinc-800/80 bg-[#171717]/90 p-4 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">Study circles</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Join the rhythm of your groups</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsGroupModalOpen(true)}
                  className="rounded-full border border-zinc-700 bg-zinc-900/80 px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800"
                >
                  Join / Create
                </button>
              </div>

              {!selectedGroup ? (
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                  {groups.map((group) => (
                    <div key={group.id} className="rounded-[24px] border border-zinc-800 bg-zinc-950/70 p-5 transition hover:border-zinc-700 hover:bg-zinc-900/80">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm text-zinc-500">Group</p>
                          <h3 className="mt-1 text-xl font-semibold text-white">{group.name}</h3>
                        </div>
                        <div className={`rounded-full bg-gradient-to-r ${group.accent} px-3 py-1 text-sm font-semibold text-black`}>
                          {group.memberCount}/{group.maxMembers}
                        </div>
                      </div>
                      <p className="mt-4 text-sm text-zinc-500">A calm circle for shared study momentum and steady progress.</p>
                      <div className="mt-5 flex items-center justify-between">
                        <span className="text-sm text-zinc-500">{group.users.length} members</span>
                        <button
                          type="button"
                          onClick={() => setSelectedGroup(group)}
                          className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800"
                        >
                          Enter
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-6 space-y-6">
                  <button
                    type="button"
                    onClick={() => setSelectedGroup(null)}
                    className="flex items-center gap-2 text-sm font-medium text-zinc-400 transition hover:text-white"
                  >
                    <span className="text-base">←</span>
                    <span>Back to groups</span>
                  </button>

                  <div className="rounded-[24px] border border-zinc-800 bg-zinc-950/70 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-zinc-500">Active group</p>
                        <h3 className="mt-1 text-xl font-semibold text-white">{activeGroup?.name}</h3>
                      </div>
                      <div className={`rounded-full bg-gradient-to-r ${activeGroup?.accent} px-3 py-1 text-sm font-semibold text-black`}>
                        {activeGroup?.memberCount}/{activeGroup?.maxMembers} members
                      </div>
                    </div>

                    <div className="mt-6 grid gap-4 lg:grid-cols-2">
                      {activeGroup?.users.map((user) => {
                        const isActive = Boolean(user.isActive)
                        return (
                          <div key={user.id} className="rounded-[22px] border border-zinc-800 bg-zinc-900/80 p-4">
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${user.color} text-lg font-semibold text-white`}>
                                  {user.name.slice(0, 1)}
                                </div>
                                <div>
                                  <p className="font-semibold text-white">{user.name}</p>
                                  <p className="text-sm text-zinc-500">{user.subject}</p>
                                </div>
                              </div>
                              <div className={`flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium ${isActive ? 'bg-orange-500/10 text-orange-300' : 'bg-zinc-800/80 text-zinc-400'}`}>
                                {isActive ? <span className="text-sm">●</span> : <span className="text-sm">◌</span>}
                                <span>{isActive ? 'Studying' : 'Resting'}</span>
                              </div>
                            </div>
                            <div className="mt-4 rounded-2xl border border-zinc-800 bg-black/70 p-3">
                              <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-600">Active time</p>
                              <p className={`mt-2 font-mono text-xl ${isActive ? 'text-orange-300' : 'text-zinc-400'}`}>{formatDuration(user.seconds)}</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {activeTab === 'profile' && (
            <section className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="rounded-[28px] border border-zinc-800/80 bg-[#171717]/90 p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-400 text-2xl font-semibold text-black">
                    A
                  </div>
                  <div>
                    <p className="text-xl font-semibold text-white">Ari Chen</p>
                    <p className="text-sm text-zinc-400">Focused builder</p>
                  </div>
                </div>

                <div className="mt-6 rounded-[24px] border border-zinc-800 bg-zinc-950/70 p-4">
                  <p className="text-sm text-zinc-400">Total time studied today</p>
                  <p className="mt-2 text-4xl font-semibold text-orange-300">{formatDuration(totalTodaySeconds)}</p>
                </div>
              </div>

              <div className="rounded-[28px] border border-zinc-800/80 bg-[#171717]/90 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-zinc-400">Study streak</p>
                    <h2 className="mt-1 text-2xl font-semibold text-white">12 day streak</h2>
                  </div>
                  <div className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-sm text-emerald-200">
                    On fire
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-7 gap-2">
                  {heatmapCells.map((active, index) => (
                    <div key={index} className={`h-7 rounded-md ${active ? 'bg-orange-500/80' : 'bg-zinc-800/70'}`} />
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      {isGroupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] border border-zinc-800 bg-zinc-900/95 p-5 shadow-2xl shadow-black/50">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-orange-300">Join or create</p>
                <h3 className="mt-1 text-xl font-semibold text-white">Enter a group code or name</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsGroupModalOpen(false)}
                className="rounded-full border border-zinc-700 p-2 text-zinc-300 transition hover:bg-zinc-800"
                aria-label="Close group modal"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <label className="block text-sm text-zinc-300">
                <span className="mb-2 block text-zinc-400">Group name or invite code</span>
                <input
                  value={groupInviteInput}
                  onChange={(event) => setGroupInviteInput(event.target.value)}
                  placeholder="e.g. Night Owls"
                  className="w-full rounded-2xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-zinc-100 outline-none ring-0 placeholder:text-zinc-500"
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsGroupModalOpen(false)}
                  className="rounded-full border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateOrJoinGroup}
                  disabled={!groupInviteInput.trim()}
                  className="rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isCreateSubjectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] border border-zinc-800 bg-zinc-900/95 p-5 shadow-2xl shadow-black/50">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-orange-300">New subject</p>
                <h3 className="mt-1 text-xl font-semibold text-white">Create a custom focus subject</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateSubjectOpen(false)}
                className="rounded-full border border-zinc-700 p-2 text-zinc-300 transition hover:bg-zinc-800"
                aria-label="Close subject creator"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <label className="block text-sm text-zinc-300">
                <span className="mb-2 block text-zinc-400">Subject Name</span>
                <input
                  value={newSubjectName}
                  onChange={(event) => setNewSubjectName(event.target.value)}
                  placeholder="e.g. Physics"
                  className="w-full rounded-2xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-zinc-100 outline-none ring-0 placeholder:text-zinc-500"
                />
              </label>

              <div>
                <p className="mb-3 text-sm text-zinc-400">Choose a color</p>
                <div className="grid grid-cols-4 gap-3">
                  {COLOR_OPTIONS.map((colorOption) => {
                    const isSelected = newSubjectColor === colorOption.value

                    return (
                      <button
                        key={colorOption.id}
                        type="button"
                        onClick={() => setNewSubjectColor(colorOption.value)}
                        className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 transition ${isSelected ? 'scale-105 border-white' : 'border-transparent'}`}
                        aria-label={`Select ${colorOption.id} color`}
                      >
                        <span className={`h-9 w-9 rounded-full bg-gradient-to-br ${colorOption.value}`} />
                        {isSelected && <span className="absolute text-xs font-semibold text-white">✓</span>}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateSubjectOpen(false)}
                  className="rounded-full border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveSubject}
                  disabled={!newSubjectName.trim()}
                  className="rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default App
