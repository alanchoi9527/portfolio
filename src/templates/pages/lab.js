import { esc } from "../url.js";
import { folio, mediaSlot, slotSpec } from "../components.js";

function failureItem(failure, index) {
  return `<li class="failure">
  <div class="failure__head">
    <span class="failure__stamp" aria-hidden="true">Failed</span>
    <h3 class="failure__title">${esc(failure.label.en)}</h3>
    <span class="failure__no">${String(index + 1).padStart(2, "0")}</span>
  </div>
  <dl class="failure__body">
    <div><dt>Assumed</dt><dd>${esc(failure.assumed.en)}</dd></div>
    <div><dt>Why it failed</dt><dd>${esc(failure.why.en)}</dd></div>
    <div><dt>Kept</dt><dd>${esc(failure.learned.en)}</dd></div>
  </dl>
</li>`;
}

function noteItem(note) {
  return `<details class="note">
  <summary class="note__summary">
    <span class="note__date">${esc(note.date)}</span>
    <span class="note__title">${esc(note.title.en)}</span>
    <span class="note__more" aria-hidden="true">Open</span>
  </summary>
  <div class="note__body">
    <p>${esc(note.excerpt.en)}</p>
  </div>
</details>`;
}

export function labPage({ site }) {
  const lab = site.lab;
  const sketch = lab.sketches[0];
  const experiment = lab.experiments[0];

  const hasSketch = sketch?.status === "filled";
  const hasExperiment = experiment?.status === "filled";
  const failures = lab.failures.map(failureItem).join("\n        ");
  const notes = lab.notes.map(noteItem).join("\n      ");

  const body = `<div class="lab">
  <div class="container">
    ${folio({ no: "§02", title: "Lab", meta: "Sketches · Experiments" })}
    <h1 class="lab__lede">${esc(lab.lede.en)}</h1>

    <div class="labfield" data-labfield>
      <canvas class="labfield__canvas" data-lab-canvas width="1200" height="360" aria-hidden="true"></canvas>
      <span class="labfield__fallback" aria-hidden="true"></span>
    </div>
    <p class="labfield__note">A hairline field of 288 nodes. The drift is decorative: it pauses off screen and stops for reduced motion.</p>

    ${(!hasSketch && !hasExperiment) ? `<p class="lab__empty">In progress — nothing to show yet.</p>` : ""}
    <section class="sec" id="sketches" aria-labelledby="h-sketches"${hasSketch ? "" : " hidden"}>
      <div class="sec__head">
        <span class="sec__no">01</span>
        <h2 class="sec__title" id="h-sketches">Sketches</h2>
        <p class="sec__meta">${esc(slotSpec(sketch.slot))}</p>
      </div>
      <div class="sec__body">
        <div class="gallery">
          ${mediaSlot(sketch, { className: "gallery__slot", depth: 1 })}
          <p class="gallery__note">Scans on paper, 4:3, each keeping its own caption.</p>
        </div>
      </div>
    </section>

    <section class="sec" id="experiments" aria-labelledby="h-experiments"${hasExperiment ? "" : " hidden"}>
      <div class="sec__head">
        <span class="sec__no">02</span>
        <h2 class="sec__title" id="h-experiments">Experiments</h2>
        <p class="sec__meta">${esc(slotSpec(experiment.slot))}</p>
      </div>
      <div class="sec__body">
        <div class="file">
          ${mediaSlot(experiment, { className: "file__slot", depth: 1 })}
          <div class="file__row">
            <p class="file__label">02.1 · Loop</p>
            <button class="btn btn--quiet" type="button" disabled>Play loop</button>
          </div>
          <p class="file__note">Silent, under 10 seconds, plays only when asked.</p>
        </div>
      </div>
    </section>

    <section class="sec" id="failures" aria-labelledby="h-failures"${lab.failures.length ? "" : " hidden"}>
      <div class="sec__head">
        <span class="sec__no">03</span>
        <h2 class="sec__title" id="h-failures">Failures</h2>
        <p class="sec__meta">${lab.failures.length} kept</p>
      </div>
      <div class="sec__body">
        <ul class="failures">
        ${failures}
        </ul>
      </div>
    </section>

    <section class="sec" id="notes" aria-labelledby="h-notes"${lab.notes.length ? "" : " hidden"}>
      <div class="sec__head">
        <span class="sec__no">04</span>
        <h2 class="sec__title" id="h-notes">Tech notes</h2>
        <p class="sec__meta">${lab.notes.length} note${lab.notes.length === 1 ? "" : "s"}</p>
      </div>
      <div class="sec__body">
      ${notes}
      </div>
    </section>
  </div>
</div>`;

  return {
    url: "/lab/",
    title: site.meta.lab.title,
    description: site.meta.lab.description,
    active: "lab",
    body,
  };
}
