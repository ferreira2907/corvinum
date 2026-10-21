import { buildContextReferences } from '../lib/contextReferences.js';

function ConceptDrawing({ kind }) {
  return (
    <svg
      viewBox="0 0 320 225"
      fill="none"
      aria-hidden="true"
      className={`concept-drawing concept-${kind}`}
    >
      <path d="M22 195H298M32 25V204" stroke="currentColor" opacity=".22" />
      {kind === 'planes' && (
        <>
          <path d="M63 181V60L154 33V157L63 181Z" fill="currentColor" opacity=".12" />
          <path d="M154 33L264 65V183L154 157V33Z" stroke="currentColor" />
          <path
            d="M63 60L154 33L264 65M63 181L154 157L264 183M63 60V181M154 33V157"
            stroke="currentColor"
          />
          <path d="M182 74L234 89V144L182 131V74Z" fill="currentColor" opacity=".45" />
          <circle cx="93" cy="143" r="18" stroke="currentColor" />
        </>
      )}
      {kind === 'modules' && (
        <>
          <rect x="62" y="43" width="94" height="65" fill="currentColor" opacity=".16" />
          <rect x="166" y="43" width="88" height="137" stroke="currentColor" />
          <rect x="62" y="118" width="94" height="62" stroke="currentColor" />
          <path d="M179 112H241M210 56V168M75 148H143" stroke="currentColor" opacity=".5" />
          <circle cx="110" cy="77" r="19" stroke="currentColor" />
        </>
      )}
      {kind === 'layers' && (
        <>
          <path d="M71 144L152 104L260 147L178 187L71 144Z" stroke="currentColor" />
          <path d="M71 111L152 71L260 114L178 154L71 111Z" fill="currentColor" opacity=".16" />
          <path d="M71 79L152 39L260 82L178 122L71 79Z" stroke="currentColor" />
          <path
            d="M92 80L171 112M113 70L193 101M135 60L214 91M157 50L236 81"
            stroke="currentColor"
            opacity=".3"
          />
        </>
      )}
      {kind === 'grain' && (
        <>
          <path d="M72 42H251V180H72V42Z" fill="currentColor" opacity=".1" />
          <path d="M72 42H251V180H72V42Z" stroke="currentColor" />
          {[0, 1, 2, 3, 4, 5, 6].map((line) => (
            <path
              key={line}
              d={`M${84 + line * 24} 42C${64 + line * 24} 91 ${110 + line * 24} 119 ${84 + line * 24} 180`}
              stroke="currentColor"
              opacity=".4"
            />
          ))}
          <path d="M55 190H268M55 186V194M268 186V194" stroke="currentColor" opacity=".35" />
        </>
      )}
      {kind === 'light' && (
        <>
          <path d="M64 46H153V153H64V46Z" stroke="currentColor" />
          <path d="M108 46V153M64 99H153" stroke="currentColor" opacity=".5" />
          <path d="M153 47L265 129V184L153 153V47Z" fill="currentColor" opacity=".15" />
          <path
            d="M153 47L265 129M153 82L265 151M153 117L265 174"
            stroke="currentColor"
            opacity=".35"
          />
        </>
      )}
      {kind === 'curves' && (
        <>
          <path
            d="M67 169C111 161 58 72 123 49C188 26 262 71 239 121C216 171 132 119 114 178"
            stroke="currentColor"
          />
          <path
            d="M100 150C126 140 97 87 141 74C183 63 220 84 207 112C193 141 151 120 139 155"
            fill="currentColor"
            opacity=".2"
          />
          <path
            d="M60 184C91 178 91 191 119 184C147 177 190 184 258 177"
            stroke="currentColor"
            opacity=".4"
          />
        </>
      )}
      <path d="M278 27H296M287 18V36" stroke="currentColor" />
    </svg>
  );
}

export default function ContextReferences({ context, isExample = false }) {
  const references = buildContextReferences(context);
  return (
    <section className="context-references" aria-label="Painel de referências conceituais">
      <p className="muted">
        {isExample ? 'Neste exemplo, as' : 'As'} informações da conversa orientam este painel para
        discutir com o arquiteto. As composições são abstratas, sem escala.
      </p>
      {references.length ? (
        <div className="reference-grid">
          {references.map((reference, index) => (
            <article className="reference-card" key={reference.key}>
              <div className="reference-art">
                <span className="reference-index">0{index + 1}</span>
                <ConceptDrawing kind={reference.kind} />
              </div>
              <div className="reference-caption">
                <p className="eyebrow">{reference.label}</p>
                <h3>{reference.title}</h3>
                <blockquote>“{reference.source}”</blockquote>
                <p className="reference-footnote">Composição conceitual de apoio à conversa.</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="reference-empty">
          <span aria-hidden="true">↗</span>
          <h3>O seu repertório começa na conversa.</h3>
          <p>
            Conte um estilo de que gosta, uma prioridade para o espaço ou uma referência que queira
            explorar. O painel usará apenas o que você informar.
          </p>
        </div>
      )}
      <p className="reference-limit">
        Referências conceituais para discussão. Materiais, cores, medidas e soluções de projeto
        precisam ser definidos e validados com o arquiteto.
      </p>
    </section>
  );
}
