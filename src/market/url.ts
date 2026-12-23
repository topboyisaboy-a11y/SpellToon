/** The address of a picture: a file in the market's folder, or one with its own folder, such as 'farm/goat.webp'. */
export const url = (file: string) => `${import.meta.env.BASE_URL}assets/${file.includes('/') ? '' : 'market/'}${file}`;
