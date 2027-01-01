import { useState } from 'react';
import { AGE_GROUPS, PLANS, TRIAL_DAYS, YEARLY_SAVING, naira } from '../shared/plan';
import { STAMPS } from '../trip/stamps';
import { TopBar } from './parts';
import './page.css';
import './landing.css';

const START = '/parents?start';

/** The same three rooms, as they look at each age. The pictures are taken from the app itself. */
const AGES = [
  { does: ['Traces lines, then the first letters.', 'Counts a few things at a time by touching each one.', 'Finds things that float and things that sink.'], shows: ['Following a line with a finger', 'Putting children on the bus'] },
  { does: ['Writes every letter and hunts for it in a crowd.', 'Adds small numbers with things they can move.', 'Pays for tomatoes with the right naira notes.'], shows: ['Writing a letter', 'Paying at the market'] },
  { does: ['Spells whole words.', 'Works out the change from a purchase.', 'Reads a story and puts it back in order.'], shows: ['Spelling a word', 'Working out the change'] },
];

const PLACES = [
  { picture: 'knowledge', name: 'Knowledge Village', about: 'A school with Aunty Ada. ABC, 123, first science, and facts about Nigeria and the world.' },
  { picture: 'market', name: 'Market Square', about: 'Buy, sell, measure and cook. Counting and money, with prices in naira.' },
  { picture: 'farm', name: 'Green Farm', about: 'Plant a seed, water it, and see where food comes from.' },
  { picture: 'safari', name: 'Safari Land', about: 'Listen for animals, follow their tracks, and learn to care for them.' },
  { picture: 'story', name: 'Storyland', about: 'Picture books read aloud. Rhymes, first reading, and naming how we feel.' },
  { picture: 'funpark', name: 'Fun Park', about: 'Puzzles, drums and hopscotch, with a drawing board and a colouring book.' },
];

const QUESTIONS = [
  { ask: `What happens after ${TRIAL_DAYS} days?`, answer: `To keep playing, you pay for one month or one year at a time on your own page. Nothing is charged by itself. Your child's stars and progress are kept.` },
  { ask: 'Do I need a card to start?', answer: 'No. You need an email, a password, and a name and age group for your child. A nickname is fine.' },
  { ask: 'Can my other children use it too?', answer: 'Yes. One account holds up to four children. Each has their own age, stars and progress.' },
  { ask: 'Which phone or computer does it need?', answer: 'It opens in the browser of most phones, tablets and computers. You can also put it on your home screen like an app.' },
  { ask: 'Does it work without internet?', answer: 'Yes, once you have saved the games. Sign in on your page and tap Save all games, on Wi-Fi if you can. After that your child can play with no internet and no data. Only the Little Cinema still needs internet.' },
  { ask: 'Are there adverts?', answer: 'Not in the games. The Little Cinema plays videos from YouTube, and YouTube may show adverts there. You can close the cinema on your page.' },
  { ask: 'Does my child have to read?', answer: 'No. Aunty Ada says every instruction out loud, and your child can tap to hear it again.' },
];

const Start = () => <a className="pg-button" href={START}>Start {TRIAL_DAYS} days free</a>;

export default function Landing() {
  const [age, setAge] = useState(0);
  return (
    <div className="pg land">
      <TopBar><a className="pg-link" href="/parents">Sign in</a></TopBar>
      <main>
        <section className="land-hero">
          <div>
            <h1>A learning island shaped like Nigeria, for ages 3 to 7</h1>
            <p>Your child counts puff-puff, pays in naira, plants a seed and learns to read. You see what they learned.</p>
            <div className="land-go"><Start /><a className="pg-link" href="#price">See the prices</a></div>
            <p className="land-small">No card needed.</p>
          </div>
          <img src="/loader/island.webp" width="1000" height="696" alt="The SpellTune island, in the shape of Nigeria, with a school, a market, a farm, animals, story books and a fun park on it" fetchPriority="high" />
        </section>

        <section className="land-ages">
          <div>
            <h2>The games grow with your child</h2>
            <div className="land-tabs" role="group" aria-label="Age">
              {AGE_GROUPS.map((label, i) => <button type="button" key={label} aria-pressed={age === i} onClick={() => setAge(i)}>Age {label}</button>)}
            </div>
            <ul aria-live="polite">{AGES[age].does.map((line) => <li key={line}>{line}</li>)}</ul>
          </div>
          <div className="land-phones">
            {AGES[age].shows.map((alt, i) => <img key={`${age}${i}`} src={`/landing/age${age}-${i + 1}.webp`} width="390" height="652" alt={alt} loading="lazy" />)}
          </div>
        </section>

        <section className="land-places">
          <h2>Six places to play and learn</h2>
          <ul>
            {PLACES.map((place) => (
              <li key={place.name}><img src={`/loader/${place.picture}.webp`} width="150" height="150" alt="" loading="lazy" /><h3>{place.name}</h3><p>{place.about}</p></li>
            ))}
          </ul>
          <p>There is also a Little Cinema, with songs and cartoons from African children's shows on YouTube.</p>
        </section>

        <section className="land-trip">
          <div>
            <h2>A short trip every day</h2>
            <p>Aunty Ada picks three games around the island. Finishing them wins a stamp for your child’s Nigeria passport, and that is a good place to stop for the day.</p>
            <p>There are {STAMPS.length} stamps to win, and each one tells your child about a place, a festival or a team.</p>
          </div>
          <ul>{['zuma', 'durbar', 'falls', 'argungu', 'carnival', 'falcons'].map((id) => <li key={id}><img src={`/assets/stamps/${id}.svg`} alt={STAMPS.find((stamp) => stamp.id === id)!.name} width="150" height="150" loading="lazy" /></li>)}</ul>
        </section>

        <section className="land-parents">
          <img src="/landing/dashboard.webp" width="1400" height="1168" alt="A parent's page: minutes played each day, and the games finished in each place" loading="lazy" />
          <div>
            <h2>You see what they learned</h2>
            <p>Your own page shows how long your child played, which games they finished, and a small thing to try together at home.</p>
            <p>It is kept behind a grown-ups' question, away from the games.</p>
          </div>
        </section>

        <section className="land-price" id="price">
          <h2>{TRIAL_DAYS} days free, then choose</h2>
          <div className="land-plans">
            <div>
              <h3>{PLANS.yearly.name}</h3>
              <p className="land-cost"><b>{naira(PLANS.yearly.monthly)}</b> a month</p>
              <p>{naira(PLANS.yearly.total)} paid for the whole year. You save {naira(YEARLY_SAVING)}.</p>
              <a className="pg-button is-plain" href={`${START}&plan=yearly`}>Choose yearly</a>
            </div>
            <div>
              <h3>{PLANS.monthly.name}</h3>
              <p className="land-cost"><b>{naira(PLANS.monthly.monthly)}</b> a month</p>
              <p>Paid one month at a time.</p>
              <a className="pg-button is-plain" href={`${START}&plan=monthly`}>Choose monthly</a>
            </div>
          </div>
          <p>Both plans open every game, for up to four children.</p>
          <Start />
        </section>

        <section className="land-asks">
          <h2>Questions parents ask</h2>
          {QUESTIONS.map(({ ask, answer }) => <details key={ask}><summary>{ask}</summary><p>{answer}</p></details>)}
        </section>
      </main>
      <footer className="land-foot">
        <img src="/brand/spelltune-tagline.svg" width="209" height="80" alt="SpellTune. Learn, play, grow" loading="lazy" />
        <nav><a href="/play">Open the island</a><a href="/parents">For parents</a><a href="/privacy">Privacy</a></nav>
      </footer>
    </div>
  );
}
