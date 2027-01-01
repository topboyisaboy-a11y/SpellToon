import { CONTACT_EMAIL } from '../shared/plan';
import { TopBar } from './parts';
import './page.css';

export default function Privacy() {
  return (
    <div className="pg">
      <TopBar><a className="pg-link" href="/parents">Sign in</a></TopBar>
      <main className="pg-text">
        <h1>What we keep, and why</h1>
        <p>SpellTune is made for children aged 3 to 7, so we keep as little as we can. Only a parent or guardian can open an account.</p>
        <h2>About you</h2>
        <ul>
          <li>Your name and email, so you can sign in.</li>
          <li>Your phone number, only if you give it, so we can reach you about your account.</li>
          <li>Your password as a scramble. We never see the password itself.</li>
          <li>When your free days started, the plan you picked, and when you paid and how much.</li>
        </ul>
        <h2>About your child</h2>
        <ul>
          <li>The name you type. A nickname is fine.</li>
          <li>Their age group, so the games fit. We do not ask for a date of birth.</li>
          <li>Which games they finished, how many minutes they played each day, and their stars, so you can see how they are doing.</li>
        </ul>
        <p>We do not ask for photos, a school or an address. Drawings and stories your child makes stay on the device they were made on.</p>
        <h2>Who sees it</h2>
        <p>You do, and the people who run SpellTune, so we can help you and see how the games are used. They see your name, email and phone number, your free days, plan and payments, and for each child their age group, how many games they finished and the last day they played. They are not shown your child's name.</p>
        <p>We do not sell it, share it for advertising, or show adverts in the games. It is stored for us by Cloudflare, the company that runs our website, and may be kept outside Nigeria.</p>
        <h2>Paying</h2>
        <p>Payments go through <a href="https://paystack.com">Paystack</a>, a payment company. You pay on Paystack's page, so we never see or keep your card or bank details. We give Paystack your email address and the amount, and nothing about your child.</p>
        <h2>The cinema and YouTube</h2>
        <p>Videos in the Little Cinema play from YouTube, which belongs to Google. Opening the cinema loads pictures from YouTube, and playing a video tells YouTube which video was watched on that device. YouTube may show adverts. We use its privacy-enhanced player, and we never tell YouTube your name or your child's. You can close the cinema in your settings. See <a href="https://policies.google.com/privacy">Google's privacy policy</a> and the <a href="https://www.youtube.com/t/terms">YouTube terms</a>.</p>
        <h2>On this device</h2>
        <p>We save progress on the phone, tablet or computer your child plays on, and one cookie that keeps you signed in. There are no advertising or tracking cookies of ours.</p>
        <p>To see how much SpellTune is used, we also count how many devices open the island each day, which games are finished and for how long. That count has no names in it, and nothing that shows which device or account it came from.</p>
        <h2>Your choices</h2>
        <p>On your page you can see everything above, correct it, take a child out, or delete the whole account. Deleting removes it from our side straight away. A safety copy at Cloudflare can last up to 30 more days.</p>
        {CONTACT_EMAIL && <p>For anything else about your data, write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>}
        <p><a className="pg-button is-plain is-small" href="/welcome">Back to SpellTune</a></p>
      </main>
    </div>
  );
}
