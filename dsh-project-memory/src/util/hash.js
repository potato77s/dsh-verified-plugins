import { createHash } from 'node:crypto'

/**
 * short hash（8 bit hex）：project id、Task id Inenough，not even put full digest into id。
 * SingleuniquebecomeModuleisforletpureMap/pure function（such as setup/team-task.js）need notfordoneonehashgo import
 * willpullinto store Of taskbridge —— withafterinCommandlayerrepeatuseMaptimenot willsmoothwithputholdlonglayerdragintocome。
 * @param {unknown} text
 * @returns {string}
 */
export function hash8(text) {
  return createHash('sha256').update(String(text)).digest('hex').slice(0, 8)
}
