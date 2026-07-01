export const INITIAL_GROUPS = [
  {
    id: 'university-friends',
    name: 'University Friends',
    memberCount: 4,
    maxMembers: 10,
    accent: 'from-cyan-400 to-blue-500',
    users: [
      { id: 1, name: 'Alex', subject: 'Math', seconds: 7400, color: 'from-cyan-400 to-blue-500', isActive: true },
      { id: 2, name: 'Sarah', subject: 'Reading', seconds: 5600, color: 'from-fuchsia-500 to-violet-600', isActive: false },
    ],
  },
  {
    id: 'web-dev-bootcamp',
    name: 'Web Dev Bootcamp',
    memberCount: 4,
    maxMembers: 12,
    accent: 'from-fuchsia-500 to-violet-600',
    users: [
      { id: 3, name: 'John', subject: 'Coding', seconds: 9300, color: 'from-emerald-400 to-lime-500', isActive: true },
      { id: 4, name: 'Emma', subject: 'Design', seconds: 6100, color: 'from-amber-300 to-yellow-400', isActive: false },
    ],
  },
  {
    id: 'morning-club',
    name: 'Morning Club',
    memberCount: 3,
    maxMembers: 8,
    accent: 'from-emerald-400 to-lime-500',
    users: [
      { id: 5, name: 'Mina', subject: 'Review', seconds: 4800, color: 'from-sky-400 to-indigo-500', isActive: false },
      { id: 6, name: 'Noah', subject: 'Writing', seconds: 7200, color: 'from-rose-400 to-orange-300', isActive: true },
    ],
  },
]
