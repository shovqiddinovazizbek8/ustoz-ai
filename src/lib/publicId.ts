const PUBLIC_ID_REGEX = /^[1-9][0-9]{11}$/;

export function isValidPublicId(value: string): boolean {
  return PUBLIC_ID_REGEX.test(value);
}

export function generatePublicId(randomFloat?: () => number): string {
  const nextDigit = (min: number, max: number): number => {
    if (randomFloat) {
      return min + Math.floor(randomFloat() * (max - min + 1));
    }
    if (typeof globalThis.crypto?.getRandomValues === 'function') {
      const arr = new Uint32Array(1);
      globalThis.crypto.getRandomValues(arr);
      return min + (arr[0] % (max - min + 1));
    }
    return min + Math.floor(Math.random() * (max - min + 1));
  };

  let result = String(nextDigit(1, 9));
  for (let i = 1; i < 12; i += 1) {
    result += String(nextDigit(0, 9));
  }
  return result;
}

export async function allocateUniquePublicId(
  existsFn: (candidate: string) => Promise<boolean>,
  maxAttempts = 15,
  randomFloat?: () => number
): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const candidate = generatePublicId(randomFloat);
    const taken = await existsFn(candidate);
    if (!taken) {
      return candidate;
    }
  }
  throw new Error('Could not allocate a unique 12-digit public ID after retries.');
}
