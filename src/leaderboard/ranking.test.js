import { describe, it, expect } from 'vitest'
import { rankEntries } from './ranking'

describe('rankEntries', () => {
  it('returns an empty array for empty input', () => {
    expect(rankEntries([])).toEqual([])
  })

  it('sorts by moves ascending', () => {
    const entries = [
      { username: 'b', moves: 10, damage: 0, completedAt: '2024-01-01T00:00:00Z' },
      { username: 'a', moves: 5, damage: 0, completedAt: '2024-01-01T00:00:00Z' },
    ]
    const result = rankEntries(entries)
    expect(result[0].username).toBe('a')
    expect(result[1].username).toBe('b')
  })

  it('breaks move ties by damage ascending', () => {
    const entries = [
      { username: 'b', moves: 8, damage: 3, completedAt: '2024-01-01T00:00:00Z' },
      { username: 'a', moves: 8, damage: 1, completedAt: '2024-01-01T00:00:00Z' },
    ]
    const result = rankEntries(entries)
    expect(result[0].username).toBe('a')
    expect(result[1].username).toBe('b')
  })

  it('breaks move+damage ties by completedAt ascending', () => {
    const entries = [
      { username: 'b', moves: 8, damage: 1, completedAt: '2024-01-02T00:00:00Z' },
      { username: 'a', moves: 8, damage: 1, completedAt: '2024-01-01T00:00:00Z' },
    ]
    const result = rankEntries(entries)
    expect(result[0].username).toBe('a')
    expect(result[1].username).toBe('b')
  })

  it('does not mutate the original array', () => {
    const entries = [
      { username: 'b', moves: 10, damage: 0, completedAt: '2024-01-01T00:00:00Z' },
      { username: 'a', moves: 5, damage: 0, completedAt: '2024-01-01T00:00:00Z' },
    ]
    const copy = [...entries]
    rankEntries(entries)
    expect(entries).toEqual(copy)
  })

  it('applies ranking parity identical to local mode for multiple entries', () => {
    const entries = [
      { username: 'alice', moves: 12, damage: 4, completedAt: '2024-01-03T00:00:00Z' },
      { username: 'bob', moves: 8, damage: 2, completedAt: '2024-01-02T00:00:00Z' },
      { username: 'carol', moves: 8, damage: 2, completedAt: '2024-01-01T00:00:00Z' },
      { username: 'dave', moves: 8, damage: 0, completedAt: '2024-01-01T00:00:00Z' },
    ]
    const result = rankEntries(entries)
    expect(result.map((e) => e.username)).toEqual(['dave', 'carol', 'bob', 'alice'])
  })
})
