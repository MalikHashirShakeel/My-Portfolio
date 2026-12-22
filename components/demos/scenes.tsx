/* Flat drawings for the caption demo, lit from the upper right. */

export function BoatScene() {
  return (
    <svg viewBox="0 0 480 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A white sailing boat on the sea in front of a setting sun">
      <defs>
        <linearGradient id="b-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d5bd0" /><stop offset=".6" stopColor="#ff9eaf" /><stop offset="1" stopColor="#ffdd8a" /></linearGradient>
        <linearGradient id="b-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e58aa8" /><stop offset="1" stopColor="#3b2f86" /></linearGradient>
      </defs>
      <rect width="480" height="400" fill="url(#b-sky)" />
      <circle cx="350" cy="226" r="62" fill="#ffe9a8" />
      <path d="M0 236q70-34 150-10t150 6v14H0z" fill="#8a6bc4" />
      <rect y="240" width="480" height="160" fill="url(#b-sea)" />
      <path d="M300 256h104M316 274h72M288 294h122M326 314h50" stroke="#ffe9a8" strokeWidth="6" strokeLinecap="round" />
      <path d="M196 84v196" stroke="#2a1f4f" strokeWidth="6" strokeLinecap="round" />
      <path d="M206 92q86 78 92 166h-92z" fill="#fff" />
      <path d="M206 92q40 78 34 166h-34z" fill="#e9defc" />
      <path d="M186 120q-52 62-60 138h60z" fill="#fff" />
      <path d="M96 276h224q-14 44-52 48H142q-34-6-46-48z" fill="#2a1f4f" />
      <path d="M96 276h224l-4 12H100z" fill="#ff7f97" />
      <path d="M66 334h110M196 348h150M60 372h80" stroke="#fff" strokeOpacity=".45" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function KiteScene() {
  return (
    <svg viewBox="0 0 480 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A red kite and a yellow kite flying above city rooftops">
      <defs>
        <linearGradient id="k-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4c9df0" /><stop offset="1" stopColor="#d4ecff" /></linearGradient>
      </defs>
      <rect width="480" height="400" fill="url(#k-sky)" />
      <path d="M40 116q10-28 40-24 14-30 48-18 32-4 34 26 24 2 22 24H40z" fill="#fff" fillOpacity=".85" />
      <path d="M322 166q-20 90-98 172" fill="none" stroke="#fff" strokeWidth="2.5" />
      <path d="M176 196q30 70 24 148" fill="none" stroke="#fff" strokeWidth="2.5" />
      <path d="M346 40l58 62-82 66-34-74z" fill="#f0465f" />
      <path d="M346 40l-24 128-34-74z" fill="#c92f49" />
      <path d="M322 168q-22 14-10 32t-12 30" fill="none" stroke="#f0465f" strokeWidth="6" strokeLinecap="round" />
      <path d="M186 108l44 44-54 46-28-50z" fill="#ffdd33" />
      <path d="M186 108l-10 90-28-50z" fill="#e6b800" />
      <path d="M0 316h60v-28h70v40h54v-20h78v32h56v-50h66v34h96v76H0z" fill="#b9a7ee" />
      <path d="M0 348h92v-24h84v36h64v-14h96v-30h78v28h66v56H0z" fill="#5b4a9c" />
      <path d="M110 340h16v18h-16zM144 340h16v18h-16zM356 332h14v18h-14zM384 332h14v18h-14zM262 362h16v18h-16zM296 362h16v18h-16zM28 364h16v18H28z" fill="#ffdd8a" />
    </svg>
  );
}

export function TeaScene() {
  return (
    <svg viewBox="0 0 480 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A steaming cup of tea on a wooden table beside two biscuits">
      <rect width="480" height="400" fill="#7fe3b0" />
      <circle cx="390" cy="70" r="150" fill="#a5efca" />
      <rect y="268" width="480" height="132" fill="#b9713f" />
      <rect y="268" width="480" height="12" fill="#d68f58" />
      <path d="M0 316h210M250 316h230M0 360h120M160 360h320" stroke="#9c5c30" strokeWidth="4" />
      <ellipse cx="196" cy="322" rx="156" ry="20" fill="#7d4522" fillOpacity=".55" />
      <ellipse cx="206" cy="308" rx="140" ry="20" fill="#e6ecff" />
      <ellipse cx="206" cy="304" rx="104" ry="12" fill="#c3cdf0" />
      <path d="M296 190q66-10 62 38t-84 50" fill="none" stroke="#fff" strokeWidth="18" strokeLinecap="round" />
      <path d="M108 168h196q0 132-62 138h-72q-62-6-62-138z" fill="#fff" />
      <path d="M108 168h54q0 110 34 138h-26q-62-6-62-138z" fill="#dbe2fa" />
      <ellipse cx="206" cy="168" rx="98" ry="20" fill="#eef1ff" />
      <ellipse cx="206" cy="170" rx="84" ry="14" fill="#c0713a" />
      <path d="M170 132q-22-26 0-48t0-48M212 126q-22-26 0-48t0-48M254 132q-22-26 0-48t0-48" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="9" strokeLinecap="round" />
      <rect x="372" y="288" width="86" height="22" rx="8" fill="#8f5326" />
      <rect x="364" y="268" width="86" height="22" rx="8" fill="#e9b26a" />
      <path d="M380 279h.1M398 279h.1M416 279h.1M434 279h.1" stroke="#8f5326" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
