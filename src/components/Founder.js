import React from 'react';
import portrait from '../assets/Founder.png';
import './Founder.css';

export default function Founder() {
  return (
    <div className="footer-founder">
      <img src={portrait} alt="V. K. Sah" width="68" height="80" loading="lazy" />
      <div>
        <div><span>Founder: </span><strong>V. K. SAH</strong></div>
        <div><span>Organisation: </span><b>X-WORLD</b></div>
        <div>Software Engineer</div>
      </div>
    </div>
  );
}
