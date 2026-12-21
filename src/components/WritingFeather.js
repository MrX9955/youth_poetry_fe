import React, { useId, useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

// Match the distance travelled by the nib to the length of visible ink.
const flourish = 'M18 84 C36 88 69 47 61 67 S30 102 49 82 S90 65 76 81 S67 99 92 80 C119 56 107 93 92 89 S138 64 123 80 Q112 96 138 81 T165 78 Q175 82 184 72';
const loop = { dur: '5s', repeatCount: 'indefinite', calcMode: 'linear' };
const timing = { ...loop, keyTimes: '0;0.08;0.76;1' };

export default function WritingFeather() {
  const ref = useRef(null);
  const visible = useInView(ref);
  const reduced = useReducedMotion();
  const gradient = useId();
  const writing = visible && !reduced;

  return (
    <svg ref={ref} viewBox="0 0 250 110" aria-hidden="true" focusable="false"
      style={{ display: 'block', width: 'min(100%, 250px)', margin: '0 auto 16px' }}>
      <defs>
        <linearGradient id={gradient} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#f0a486" />
          <stop offset=".54" stopColor="#ffda89" />
          <stop offset="1" stopColor="#cf8148" />
        </linearGradient>
      </defs>
      <g key={writing ? 'writing' : 'still'}>
        {writing && (
          <animate {...loop} attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.07;.88;.98;1" />
        )}
        <path d={flourish} fill="none" stroke="#f3cd77" strokeWidth="1.8"
          strokeLinecap="round" pathLength="1" strokeDasharray="1 1">
          {writing && <animate {...timing} attributeName="stroke-dashoffset" values="1;1;0;0" />}
        </path>
        <g transform={writing ? undefined : 'translate(184 72)'}>
          {writing && <animateMotion {...timing} path={flourish} keyPoints="0;0;1;1" />}
          <g>
            {writing && <>
              <animateTransform {...loop} attributeName="transform" type="translate"
                values="0 -6;0 0;0 0;0 -8;0 -8" keyTimes="0;.08;.76;.84;1" />
              <animateTransform {...loop} attributeName="transform" type="rotate" additive="sum"
                values="0;-7;4;-6;3;-5;4;-6;3;0" />
            </>}
            <path fill={`url(#${gradient})`}
              d="M4 -10 Q5 -31 22 -44 L21 -34 L25 -46 Q38 -55 56 -54 Q49 -47 43 -35 L32 -34 L41 -31 Q37 -22 29 -18 L18 -19 L25 -15 Q15 -9 4 -10Z" />
            <path fill="#ad542e" opacity=".36"
              d="M4 -10 Q22 -43 56 -54 Q49 -47 43 -35 L32 -34 L41 -31 Q37 -22 29 -18 L18 -19 L25 -15 Q15 -9 4 -10Z" />
            <path d="M0 0 Q14 -37 51 -52" fill="none" stroke="#ffdf99" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}
