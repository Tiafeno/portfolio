/**
 * Majuscules et chiffres qui ne se confondent pas une fois écrits à la main. Écartés :
 * O 0 D Q, I J L 1, S 5, B 8, Z 2, G 9, U V, Y 4, 7 (proche du T), et M W, trop larges.
 */
const READABLE = 'ACEFHKNPRTX36'
const PASSWORD_LENGTH = 6

/**
 * Mot de passe écrit sur le sticky note, tiré au sort à chaque chargement de la page.
 * C'est un élément de jeu, pas une protection.
 */
export const PASSWORD = Array.from(
  crypto.getRandomValues(new Uint8Array(PASSWORD_LENGTH)),
  (byte) => READABLE[byte % READABLE.length],
).join('')
