import { useId, type ReactElement, type SVGProps } from "react";

type MascotSvgProps = SVGProps<SVGSVGElement>;

export const MascotSvg = (props: MascotSvgProps): ReactElement => {
  const maskId = useId();

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -1 100 100" {...props}>
      <defs>
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="100"
          height="100"
        >
          <path
            d="M24 6 L24 80 L40 65 L52 92 L66 86 L54 60 L77 60 Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="10"
            strokeLinejoin="round"
          />
        </mask>
      </defs>
      <path
        d="M24 6 L24 80 L40 65 L52 92 L66 86 L54 60 L77 60 Z"
        fill="#0B0B0C"
        stroke="#0B0B0C"
        strokeWidth="10"
        strokeLinejoin="round"
      />
      <g mask={`url(#${maskId})`}>
        <rect
          x="14"
          y="27"
          width="72"
          height="11"
          fill="#FFFFFF"
          transform="rotate(-7 40 32)"
        />
      </g>
      <path
        d="M28 45.5 L38.5 48.6 Q38.5 53.6 33.3 53.6 Q28 53.6 28 48.8 Z"
        fill="#fff"
      />
      <path
        d="M54.6 45.5 L44.1 48.6 Q44.1 53.6 49.3 53.6 Q54.6 53.6 54.6 48.8 Z"
        fill="#fff"
      />
      <circle cx="34.6" cy="50.6" r="1.5" fill="#0B0B0C" />
      <circle cx="48" cy="50.6" r="1.5" fill="#0B0B0C" />
      <path
        d="M37 58.2 Q42.5 61.8 47.5 57"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
};