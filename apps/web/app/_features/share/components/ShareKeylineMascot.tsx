import { useId, type ReactElement, type SVGProps } from "react";

type ShareKeylineMascotProps = SVGProps<SVGSVGElement>;

export const ShareKeylineMascot = (
  props: ShareKeylineMascotProps,
): ReactElement => {
  const maskId = useId();
  const { width = 32, height = 32, ...svgProps } = props;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 -1 100 100"
      width={width}
      height={height}
      aria-hidden="true"
      focusable="false"
      {...svgProps}
    >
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
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="15"
        strokeLinejoin="round"
      />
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
        <g transform="rotate(-7 40 32)">
          <path
            d="M149 400Q79 400 39.0 436.5Q-1 473 0 535V600Q-1 662 39.5 698.5Q80 735 149 735Q218 735 258.5 698.5Q299 662 300 600V535Q300 473 259.5 436.5Q219 400 149 400ZM-10 0 508 730H610L92 0ZM149 483Q172 483 186.0 497.0Q200 511 201 535V600Q201 624 187.0 638.0Q173 652 150 652Q128 652 114.0 638.0Q100 624 99 600V535Q99 511 112.5 497.0Q126 483 149 483ZM450 -5Q381 -5 340.5 31.5Q300 68 300 130V195Q300 257 340.5 293.5Q381 330 450 330Q519 330 559.5 293.5Q600 257 600 195V130Q600 68 559.5 31.5Q519 -5 450 -5ZM450 79Q473 79 487.0 93.0Q501 107 501 130V195Q501 219 487.0 233.0Q473 247 450 247Q428 247 414.0 233.0Q400 219 399 195V130Q399 107 413.0 93.0Q427 79 450 79Z"
            fill="#0B0B0C"
            transform="translate(35.0400 35.6410) scale(0.008200)"
          />
        </g>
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