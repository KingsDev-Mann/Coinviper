export function createAlternateAdapter() {
  return {
    driver: 'alternate',
    async ping() { throw new Error('The alternate database adapter is reserved for a future implementation.'); },
    async close() {}
  };
}
