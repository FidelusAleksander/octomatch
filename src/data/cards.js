export const CARD_BACK = '/images/card-back.svg'

export const BASE_CARDS = [
  { id: 'original', name: 'Original Octocat', image: '/images/original.png' },
  { id: 'class-act', name: 'Class Act', image: '/images/class-act.png' },
  { id: 'codercat', name: 'Codercat', image: '/images/codercat.png' },
  { id: 'droidtocat', name: 'Droidtocat', image: '/images/droidtocat.png' },
  { id: 'adventure-cat', name: 'Adventure Cat', image: '/images/adventure-cat.png' },
  { id: 'constructocat', name: 'Constructocat', image: '/images/constructocat2.png' },
  { id: 'hula-loop', name: 'Hula Loop', image: '/images/hula-loop-octodex.png' },
  { id: 'surftocat', name: 'Surftocat', image: '/images/surftocat.png' },
]

export function shuffleArray(array) {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function createGameCards(cards = BASE_CARDS) {
  const pairs = cards.flatMap((card) => [
    { ...card, uniqueId: `${card.id}-a` },
    { ...card, uniqueId: `${card.id}-b` },
  ])
  return shuffleArray(pairs)
}
