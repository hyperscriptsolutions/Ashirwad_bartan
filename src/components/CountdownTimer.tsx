'use client';
import React, { useEffect, useState } from 'react';

/**
 * Live ticking daily deal countdown styled as crisp white rounded digit tiles
 * inside the sage-green "Discounted Products" spotlight card.
 */
export const CountdownTimer: React.FC = () => {
  const getSecondsUntilMidnight = () => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
  };

  const [secondsLeft, setSecondsLeft] = useState(getSecondsUntilMidnight);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft(getSecondsUntilMidnight());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const tiles = [
    { value: secs, label: 'Sec' },
    { value: mins, label: 'Min' },
    { value: hours, label: 'Hrs' },
  ];

  return (
    <div
      className="flex items-center justify-center gap-2 rounded-2xl bg-white px-3.5 py-3 shadow-sm"
      aria-label={`Daily offer ends in ${hours} hours ${mins} minutes ${secs} seconds`}
    >
      {tiles.map((tile, i) => (
        <React.Fragment key={tile.label}>
          <div className="flex min-w-[48px] flex-col items-center">
            <span className="font-sans text-xl leading-none font-bold tabular-nums text-[#D99B38]">
              {tile.value}
            </span>
            <span className="mt-1 text-[10px] font-medium tracking-wider text-[#707C75] uppercase">
              {tile.label}
            </span>
          </div>
          {i < tiles.length - 1 && (
            <span className="-mt-3 text-base font-bold text-[#C8D0C9]" aria-hidden="true">
              :
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
