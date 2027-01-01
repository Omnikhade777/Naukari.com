export default function SearchLandscape() {
  return (
    <svg
      className="landscape"
      viewBox="0 0 1100 220"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#c6e2ff" />
          <stop offset="0.8" stopColor="#fff2dc" />
        </linearGradient>
        <linearGradient id="haze">
          <stop stopColor="#eaf3ff" />
          <stop offset=".32" stopColor="#eaf3ff" stopOpacity=".94" />
          <stop offset=".8" stopColor="#eaf3ff" stopOpacity="0" />
        </linearGradient>
        <path
          id="pine"
          d="M0 0l-5 15 3-1-6 12 4-1-6 11H10L4 25l4 1-6-12 3 1Z"
        />
      </defs>
      <rect width="1100" height="220" fill="url(#sky)" />
      <circle cx="864" cy="79" r="46" fill="#fff9de" />
      <path
        fill="#fff"
        opacity=".75"
        d="M560 65q22-7 45-6 24-25 49-4 21-4 35 4l44 6ZM924 39l43-6q17-15 31-4 32-9 60 10Z"
      />
      <path
        fill="#afccf3"
        d="M350 150L580 82l61 10 56-20 54 14 49-10 79 33 49-13 70-47 127 43v148H350Z"
      />
      <path
        fill="#88afe7"
        d="M430 160l155-44 54-9 89-47 46 25 39 8 44 25 71 6 167-58 14 147H430Z"
      />
      <path fill="#deefff" d="M671 90l57-30 46 25-37-11 7 10-23-12-9 9 1-7Z" />
      <path
        fill="#5989d4"
        d="M480 160l175-39 54-18 73 30 52 5 97-33 68-34 44-6 67-32v200H480Z"
      />
      <path
        fill="#345fac"
        d="M543 190l147-38 74-11 67 15 87-37 45-7 147-47v155H540Z"
      />
      <path fill="#203f82" d="M800 187l97-24 137-57 77-22v140H800Z" />
      {[...Array(49)].map((_, i) => (
        <use
          key={i}
          href="#pine"
          fill="#203f82"
          transform={`translate(${876 + i * 5} ${136 - i * 2 + Math.sin(i * 17) * 9}) scale(${0.75 + (i % 5) * 0.15})`}
        />
      ))}
      <rect width="1100" height="220" fill="url(#haze)" />
      <path
        stroke="#365d90"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        d="M766 42q7-2 12 4 4-7 11-8m-45-10q6-2 9 3 2-5 8-6m35 37q5-1 8 3 2-4 7-5"
      />
    </svg>
  );
}
