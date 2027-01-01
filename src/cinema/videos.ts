// The videos in the Little Cinema. They stay on YouTube and play in YouTube's own player.
// To add one, use the code after "watch?v=" in its address. Pick only videos marked as made for children,
// and watch the whole video first. After a change to a spoken line, run tools/school-voice.py.
export interface Video { id: string; title: string; by: string; /** in seconds */ length: number }

const BINO = 'Bino and Fino';
const AKILI = 'Akili and Me';
const PROUDLY = 'Proudly Naija';

export const SHELVES: { title: string; color: string; videos: Video[] }[] = [
  { title: 'Sing and dance', color: '#e0489c', videos: [
    { id: 'D0vrtPrJ-3s', title: 'Counting My Puff-Puff', by: BINO, length: 297 },
    { id: '0MNPpH5nX2g', title: 'Pounded Yam Is Sweet', by: BINO, length: 300 },
    { id: '5lfFf_0AQ24', title: 'I Love to Dance', by: BINO, length: 287 },
    { id: '3X-pfrN5SFg', title: 'I Love My Fruits', by: BINO, length: 241 },
    { id: 'Ibie83W9C1k', title: 'Rain, Rain, Come Again', by: BINO, length: 299 },
    { id: 'V6sMIJ9uQtU', title: 'I Love My Vegetables', by: BINO, length: 300 },
  ] },
  { title: 'Letters and numbers', color: '#477deb', videos: [
    { id: 'Pp-ynphl1Mg', title: 'The Alphabet Song', by: AKILI, length: 157 },
    { id: 'blBJfAb0Bbk', title: 'One, Two, Three', by: AKILI, length: 144 },
    { id: '8w6pdryt_dg', title: 'One, Two, Buckle My Shoe', by: PROUDLY, length: 48 },
    { id: 'RteCYQ3BKp8', title: 'Many Things Have a Shape', by: BINO, length: 290 },
    { id: 'sTNL0UKE3Pw', title: 'Days of the Week', by: BINO, length: 321 },
    { id: 'nVVqMk8pytU', title: 'Months of the Year', by: BINO, length: 319 },
  ] },
  { title: 'Our country and our world', color: '#11804f', videos: [
    { id: '0IDi5qzCj9E', title: 'States and Capitals', by: PROUDLY, length: 103 },
    { id: 'kVbc_V6EWPg', title: 'All About Abuja', by: PROUDLY, length: 92 },
    { id: 't2QEa7VySBs', title: 'The Planets Song', by: BINO, length: 314 },
  ] },
  { title: 'Taking care of me', color: '#f28c28', videos: [
    { id: 'uTTWjucCDZU', title: 'Parts of My Body', by: BINO, length: 319 },
    { id: 'xvdOUqBXKy4', title: 'Why We Wash Our Hands', by: AKILI, length: 155 },
    { id: 'Ddmw_XxAvF8', title: 'I Cross the Road Carefully', by: AKILI, length: 161 },
    { id: 'FdLbTSVYwms', title: 'Sharing Is Caring', by: AKILI, length: 104 },
  ] },
];
export const VIDEOS = SHELVES.flatMap((shelf) => shelf.videos);

export const WELCOME = 'Welcome to the cinema! Pick a video to watch.';
export const MORE = 'That was fun! Pick another one, or go and play.';
export const CLOSED = 'The cinema is closed today. Let us go and play!';
export const NO_INTERNET = 'The cinema needs the internet. Let us go and play!';
export const allLines = () => [WELCOME, MORE, CLOSED, NO_INTERNET];
