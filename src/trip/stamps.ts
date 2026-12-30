// The stamps in a child's Nigeria passport, in the order they are won: one for every finished trip.
// After a change to a spoken line, run tools/school-voice.py. The drawings are in public/assets/stamps.
export interface Stamp { id: string; name: string; say: string; /** where it is on the map: degrees east, degrees north */ at?: [number, number] }

export const STAMPS: Stamp[] = [
  { id: 'zuma', name: 'Zuma Rock', say: 'This is Zuma Rock. It is a giant rock near Abuja, and some people see a face on it!', at: [7.23, 9.13] },
  { id: 'danfo', name: 'Danfo', say: 'This is a danfo. It takes people all around Lagos.', at: [3.4, 6.55] },
  { id: 'yankari', name: 'Yankari', say: 'This is Yankari in Bauchi. Elephants live there!', at: [10.5, 9.75] },
  { id: 'rivers', name: 'Two Rivers', say: 'Two big rivers meet at Lokoja. They are the Niger and the Benue.', at: [6.75, 7.8] },
  { id: 'durbar', name: 'Durbar', say: 'This is the Durbar in Kano. Horses and riders wear their finest clothes.', at: [8.52, 12.0] },
  { id: 'falls', name: 'Erin Ijesha Waterfall', say: 'This waterfall is in Osun. It comes down in seven steps.', at: [4.9, 7.57] },
  { id: 'jos', name: 'Jos', say: 'Jos is high up and cool. Strawberries grow there!', at: [8.89, 9.9] },
  { id: 'delta', name: 'Niger Delta', say: 'This is the Niger Delta. People travel by canoe between the trees.', at: [6.1, 4.75] },
  { id: 'falcons', name: 'Super Falcons', say: 'These are the Super Falcons. They play football for Nigeria, and they have won the Africa cup more times than any other team!' },
  { id: 'olumo', name: 'Olumo Rock', say: 'This is Olumo Rock in Abeokuta. Long ago, people hid under it to stay safe.', at: [3.35, 7.16] },
  { id: 'argungu', name: 'Argungu Fishing Festival', say: 'This is the fishing festival in Argungu. Who will catch the biggest fish?', at: [4.52, 12.74] },
  { id: 'benin', name: 'Benin Bronzes', say: 'Artists in Benin City made heads like this from shiny metal, long ago.', at: [5.62, 6.34] },
  { id: 'bridge', name: 'Lekki Bridge', say: 'This big bridge is in Lagos. Strong ropes of steel hold it up.', at: [3.45, 6.45] },
  { id: 'caves', name: 'Ogbunike Caves', say: 'These are the Ogbunike Caves in Anambra. Many bats sleep inside.', at: [6.86, 6.18] },
  { id: 'carnival', name: 'Calabar Carnival', say: 'This is the Calabar Carnival. Everyone dances in the street in December.', at: [8.32, 4.98] },
  { id: 'nok', name: 'Nok Heads', say: 'People in Nok made faces from clay. They are about two thousand years old!', at: [8.02, 9.5] },
  { id: 'chad', name: 'Lake Chad', say: 'This is Lake Chad in Borno. People there make boats from tall grass.', at: [13.6, 13.0] },
  { id: 'kainji', name: 'Kainji Dam', say: 'This is Kainji Dam. The water in the river helps to make our light.', at: [4.61, 9.86] },
  { id: 'obudu', name: 'Obudu Mountain', say: 'This is Obudu. The road goes round and round, up to the clouds.', at: [9.37, 6.39] },
  { id: 'pyramids', name: 'Groundnut Pyramids', say: 'Long ago, farmers in Kano piled up bags of groundnuts as high as a house.', at: [8.52, 12.0] },
];
/** Nigeria's border. One degree is ten units; see spotOn. */
export const NIGERIA = 'M110 3L115 9L116 16L119 17L120 18L120 25L114 28L111 31L107 40L106 44L103 46L101 53L98 54L94 64L92 67L93 69L90 71L89 74L86 76L84 73L80 69L78 71L76 71L75 70L72 72L71 75L65 80L60 92L56 91L57 94L50 95L49 93L47 95L45 93L46 95L43 96L42 93L43 96L40 97L40 95L40 97L37 97L37 96L36 97L35 97L30 94L28 89L29 88L28 88L28 87L29 85L28 86L26 85L29 84L27 83L25 84L23 80L18 77L9 76L11 74L7 76L1 76L2 50L4 49L7 42L10 40L10 36L12 36L11 29L9 25L11 22L10 15L14 11L15 5L20 3L29 1L37 3L43 10L52 7L62 11L70 12L74 8L79 7L88 6L95 9L99 9L103 6z';
export const spotOn = ([east, north]: [number, number]) => ({ x: (east - 2.6) * 10, y: (14 - north) * 10 });

/** Finished trips, from a child's visits. Each one wins the next stamp; after the last they start again from the first. */
export const stampsWon = (visits: Record<string, number>) => [0, 1, 2].reduce((sum, age) => sum + (visits[`trip-${age}`] ?? 0), 0);

export const HOW_OLD = 'How old are you?';
export const LETS_GO = 'Let us go on a trip! Play three games and win a stamp.';
export const GO_ON = 'Welcome back! Let us finish our trip.';
export const NEW_STAMP = 'You finished the trip! Here is your new stamp.';
export const PASSPORT = 'This is your Nigeria passport. Tap a stamp!';
export const EMPTY = 'Your passport is empty. Finish a trip to win a stamp.';
export const allLines = () => [HOW_OLD, LETS_GO, GO_ON, NEW_STAMP, PASSPORT, EMPTY, ...STAMPS.map((stamp) => stamp.say)];
