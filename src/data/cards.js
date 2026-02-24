export const CARD_BACK = '/images/original.png'

export const BASE_CARDS = [
  { id: 'adventure-cat', name: 'Adventure Cat', image: '/images/adventure-cat.png' },
  { id: 'class-act', name: 'Class Act', image: '/images/class-act.png' },
  { id: 'welcometocat', name: 'Welcometocat', image: '/images/welcometocat.png' },
  { id: 'spidertocat', name: 'Spidertocat', image: '/images/spidertocat.png' },
  { id: 'pythocat', name: 'Pythocat', image: '/images/pythocat.png' },
  { id: 'skatetocat', name: 'Skatetocat', image: '/images/skatetocat.png' },
  { id: 'femalecodertocat', name: 'Femalecodertocat', image: '/images/femalecodertocat.png' },
  { id: 'jetpacktocat', name: 'Jetpacktocat', image: '/images/jetpacktocat.png' },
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
