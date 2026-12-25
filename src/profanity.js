import filter from 'leo-profanity'

filter.add(filter.getDictionary('ru'))

export function cleanText(text) {
  return text.replace(/[\p{L}\p{M}\p{N}]+/gu, word => filter.clean(word))
}
