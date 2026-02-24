export function withBasePath(path, basePath = import.meta.env.BASE_URL ?? '/') {
  const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path
  return `${normalizedBase}${normalizedPath}`
}

export const CARD_BACK = withBasePath('images/original.png')

export const BASE_CARDS = [
  { id: 'adventure-cat', name: 'Adventure Cat', image: withBasePath('images/adventure-cat.png') },
  { id: 'class-act', name: 'Class Act', image: withBasePath('images/class-act.png') },
  { id: 'welcometocat', name: 'Welcometocat', image: withBasePath('images/welcometocat.png') },
  { id: 'spidertocat', name: 'Spidertocat', image: withBasePath('images/spidertocat.png') },
  { id: 'pythocat', name: 'Pythocat', image: withBasePath('images/pythocat.png') },
  { id: 'skatetocat', name: 'Skatetocat', image: withBasePath('images/skatetocat.png') },
  { id: 'femalecodertocat', name: 'Femalecodertocat', image: withBasePath('images/femalecodertocat.png') },
  { id: 'jetpacktocat', name: 'Jetpacktocat', image: withBasePath('images/jetpacktocat.png') },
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
