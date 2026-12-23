import { useSpeaking } from './voice';

/** The class teacher. Her mouth moves while a clip is playing. */
export default function AuntyAda({ happy = false }: { happy?: boolean }) {
  const speaking = useSpeaking();
  return (
    <svg className={`ada${speaking ? ' is-speaking' : ''}${happy ? ' is-happy' : ''}`} viewBox="0 0 200 220" aria-hidden="true">
      <g stroke="#0e3b5c" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        {/* dress, with an ankara print */}
        <path d="M30 220C30 172 62 158 100 158s70 14 70 62Z" fill="#16a56b" />
        <g fill="#ffd84d" strokeWidth="3">
          <circle cx="66" cy="196" r="9" /><circle cx="134" cy="196" r="9" /><circle cx="100" cy="204" r="9" />
        </g>
        <path d="M82 138v22c0 14 36 14 36 0v-22Z" fill="#7a4526" />
        <g className="ada-head">
          <circle cx="45" cy="104" r="11" fill="#7a4526" /><circle cx="155" cy="104" r="11" fill="#7a4526" />
          <circle cx="45" cy="121" r="6" fill="#ffd84d" strokeWidth="3" /><circle cx="155" cy="121" r="6" fill="#ffd84d" strokeWidth="3" />
          <path d="M46 92c0-34 24-50 54-50s54 16 54 50c0 40-24 62-54 62S46 132 46 92Z" fill="#8c5230" />
          {/* gele */}
          <path d="M40 82C20 52 30 18 62 20 74 2 112 0 124 14c36-8 54 26 36 68-22-20-98-20-120 0Z" fill="#f47745" />
          <path d="M62 20c10 14 14 26 14 44M124 14c-14 12-20 28-20 46M160 40c-14 4-24 12-30 24" fill="none" strokeWidth="4" />
          <g className="ada-eyes" stroke="none">
            <ellipse cx="78" cy="100" rx="10" ry="12" fill="#fff" /><ellipse cx="122" cy="100" rx="10" ry="12" fill="#fff" />
            <circle cx="79" cy="102" r="6.5" fill="#0e3b5c" /><circle cx="121" cy="102" r="6.5" fill="#0e3b5c" />
            <circle cx="81" cy="99" r="2.2" fill="#fff" /><circle cx="123" cy="99" r="2.2" fill="#fff" />
          </g>
          <path d="M68 83q10-7 19-2M113 81q9-5 19 2" fill="none" strokeWidth="4" />
          <g fill="#e07a5f" opacity=".55" stroke="none"><circle cx="64" cy="119" r="8" /><circle cx="136" cy="119" r="8" /></g>
          <path className="ada-smile" d="M82 124q18 17 36 0" fill="none" />
          <path className="ada-mouth" d="M84 123h32c0 24-32 24-32 0Z" fill="#7d1f2b" strokeWidth="4" />
        </g>
      </g>
    </svg>
  );
}
