import React, { useId, useState } from 'react';
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from 'libphonenumber-js/max';
import './MobileField.css';

const names = typeof Intl.DisplayNames === 'function' && new Intl.DisplayNames(['en'], { type: 'region' });
const countries = getCountries().map(code => ({
  code, name: names ? names.of(code) : code, prefix: '+' + getCountryCallingCode(code),
})).sort((a,b) => a.name.localeCompare(b.name, 'en'));

function splitNumber(value) {
  const phone = parsePhoneNumberFromString(value, { defaultCountry: 'IN', extract: false });
  if (phone?.country && phone.isValid() && !phone.ext) {
    return { country: phone.country, digits: phone.nationalNumber };
  }
  return { country: 'IN', digits: value };
}

export function useMobile(initial = '') {
  const [field, setField] = useState(() => splitNumber(initial || ''));
  const { country, digits } = field;
  const value = digits.trim();
  const phone = parsePhoneNumberFromString(value, { defaultCountry: country, extract: false });
  const local = value.replace(/\D/g, '');
  const valid = /^[\d ()-]+$/.test(value) && phone?.country === country && phone.isValid()
    && (local === phone.nationalNumber || local === phone.formatNational().replace(/\D/g, ''))
    && ['MOBILE', 'FIXED_LINE_OR_MOBILE'].includes(phone.getType());
  const error = value && !valid ? 'Enter a valid mobile number for ' + (names ? names.of(country) : country) + ' without the country code.' : '';
  return { country, digits, setField, error, number: valid ? phone.number : '' };
}

export default function MobileField({ mobile, required = false, dark = false }) {
  const id = useId();
  const [touched, setTouched] = useState(false);
  const { country, digits, setField, error } = mobile;
  function change(event) {
    const raw = event.target.value;
    if (raw.trim().startsWith('+')) {
      const pasted = splitNumber(raw.trim());
      if (!pasted.digits.startsWith('+')) return setField(pasted);
    }
    setField({country, digits: raw});
  }
  return <div className={'mobile-field' + (dark ? ' mobile-dark' : '')}>
    <label htmlFor={id}>Mobile number{required ? ' *' : ''}</label>
    <div className="mobile-controls">
      <div className="mobile-code">
        <span aria-hidden="true">{country} +{getCountryCallingCode(country)} ▾</span>
        <select aria-label="Country calling code" value={country}
          onChange={e=>setField({country:e.target.value, digits})}>
          {countries.map(c=><option key={c.code} value={c.code}>{c.name} ({c.prefix})</option>)}
        </select>
      </div>
      <input id={id} name="mobile" type="tel" autoComplete="tel-national" required={required}
        placeholder="Mobile number" value={digits} onChange={change} onBlur={()=>setTouched(true)}
        aria-invalid={!!(touched && error)} aria-describedby={id+'-error'} />
    </div>
    <span id={id+'-error'} aria-live="polite">{touched && error}</span>
  </div>;
}
