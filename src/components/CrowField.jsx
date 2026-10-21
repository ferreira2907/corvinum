const CROW_PATH =
  'M60,18 C40,2 20,4 2,20 C22,18 40,20 54,30 C36,30 16,36 0,48 C20,42 40,34 54,26 C57,32 57,38 52,46 C60,40 62,34 60,26 C58,34 62,40 68,46 C63,38 63,32 66,26 C80,34 100,42 120,48 C104,36 84,30 66,30 C80,20 98,18 118,20 C100,4 80,2 60,18 Z';

const CROWS = [
  { top: 140, left: '6%', width: 42, opacity: 0.15, parallax: 0.06 },
  { top: 480, left: '82%', width: 30, opacity: 0.1, parallax: -0.09 },
  { top: 1050, left: '18%', width: 52, opacity: 0.13, parallax: 0.11 },
  { top: 1900, left: '70%', width: 36, opacity: 0.12, parallax: -0.07 },
  { top: 2850, left: '10%', width: 46, opacity: 0.14, parallax: 0.08 },
  { top: 3900, left: '85%', width: 34, opacity: 0.11, parallax: -0.1 },
  { top: 5000, left: '28%', width: 44, opacity: 0.13, parallax: 0.07 },
];

// Corvos em silhueta que derivam de profundidade conforme o scroll (via [data-parallax], ver useScrollFx).
export default function CrowField() {
  return (
    <div className="crow-field" aria-hidden="true">
      {CROWS.map((crow, index) => (
        <svg
          key={index}
          className="crow"
          viewBox="0 0 120 60"
          data-parallax={crow.parallax}
          style={{ top: crow.top, left: crow.left, width: crow.width, opacity: crow.opacity }}
        >
          <path d={CROW_PATH} />
        </svg>
      ))}
    </div>
  );
}
