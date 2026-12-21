const encoder = new TextEncoder();

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function solveRegistrationChallenge({ salt, nonce, challenge }) {
  if (!salt || nonce === undefined || !challenge) throw new Error("Défi d'inscription invalide.");
  for (let number = 0; ; number += 1) {
    const hash = await crypto.subtle.digest("SHA-256", encoder.encode(`${salt}${number}${nonce}`));
    if (toHex(new Uint8Array(hash)) === challenge.toLowerCase()) return number;
    if (number % 1_000 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
  }
}
