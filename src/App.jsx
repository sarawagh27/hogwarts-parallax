import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef } from 'react';
import castle from './layers/castle.webp';
import cliff from './layers/cliff.webp';
import lights from './layers/lights.webp';
import mountains from './layers/mountains.webp';
import sky from './layers/sky.webp';
import { useSmoothScroll } from './useSmoothScroll';

gsap.registerPlugin(useGSAP, ScrollTrigger);

// How each layer answers.
// mouse: drift as a share of the screen. Negative goes with the pointer. Keep under the layers' 7% overhang.
// zoom: growth by the end of the scroll. rise: how far below its place it starts, in percent.
const DEPTH = {
  sky: { mouse: -0.03, zoom: 0.08, rise: 0 },
  title: { mouse: 0.014, zoom: 0.12, rise: 0 },
  mountains: { mouse: 0.022, zoom: 0.2, rise: 18 },
  castle: { mouse: 0.04, zoom: 0.3, rise: 45 },
  cliff: { mouse: 0.062, zoom: 0.1, rise: 70 },
};
const LAYERS = Object.entries(DEPTH);

// from / to: share of the scroll during which the words are on screen.
const BEATS = [
  { id: 'lake', from: 0.16, to: 0.4, title: 'First, the lake', text: 'Black water, one lantern, and nobody in the boat saying a word.' },
  { id: 'windows', from: 0.44, to: 0.68, title: 'Then, the lights', text: 'Hundreds of windows, all of them warm. Someone has stayed up for you.' },
];

const FILL = 'absolute size-full max-w-none object-cover object-[44%_50%]';
const LINK =
  'inline-block p-[.6em] text-[1.15rem] text-gold italic underline decoration-1 underline-offset-[.3em] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moon';
const BEAT = 'absolute invisible opacity-0 [text-shadow:0_1px_14px_#000,0_0_3px_#000]';

// Three nested boxes, so scroll, mouse and entrance never fight over one transform.
function Layer({ name, className = '-inset-[7%]', children }) {
  return (
    <div id={name} className={`absolute will-change-transform ${className}`}>
      <div className="drift size-full will-change-transform">
        <div className="rise size-full">{children}</div>
      </div>
    </div>
  );
}

export default function App() {
  const journey = useRef(null);
  useSmoothScroll();

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add({ moves: '(prefers-reduced-motion: no-preference)', still: '(prefers-reduced-motion: reduce)' }, (context) => {
        const moves = Boolean(context.conditions.moves);
        const shift = moves ? 28 : 0;

        // The walk up to the castle. The timeline is 1 long, so times are shares of the scroll.
        const walk = gsap.timeline({
          defaults: { ease: 'sine.inOut' },
          scrollTrigger: { trigger: journey.current, start: 'top top', end: 'bottom bottom', scrub: moves ? 0.6 : true, invalidateOnRefresh: true },
        });
        walk
          .to('#title', { autoAlpha: 0, duration: 0.11, ease: 'none' }, 0.07) // gone as the first words settle
          .to('#blaze', { opacity: 1, duration: 0.5 }, 0.45)
          .to('#shade', { opacity: 1, duration: 0.3 }, 0.6);
        for (const { id, from, to } of BEATS) {
          walk
            .fromTo(`#${id}`, { autoAlpha: 0, y: shift }, { autoAlpha: 1, y: 0, duration: 0.07 }, from)
            .to(`#${id}`, { autoAlpha: 0, y: -shift, duration: 0.06 }, to - 0.06);
        }
        walk.fromTo('#home', { autoAlpha: 0, y: shift }, { autoAlpha: 1, y: 0, duration: 0.07 }, 0.78);
        walk.set({}, {}, 1);
        if (!moves) return;

        for (const [name, { zoom }] of LAYERS) walk.to(`#${name}`, { scale: 1 + zoom, duration: 1, ease: 'none' }, 0);
        walk.to('#title', { y: () => -0.55 * innerHeight, duration: 1, ease: 'none' }, 0);

        // The curtain-raiser: each layer climbs into place, nearest last.
        LAYERS.filter(([, { rise }]) => rise).forEach(([name, { rise }], i) => {
          gsap.from(`#${name} .rise`, { yPercent: rise, duration: 2, delay: i * 0.12, ease: 'expo.out' });
        });
        gsap.from('#title .rise', { autoAlpha: 0, yPercent: 35, duration: 2, delay: 0.5, ease: 'power2.out' });

        gsap.to('#lights', { opacity: 0.65, duration: 0.9, ease: 'sine.inOut', repeat: -1, yoyo: true });
        gsap.fromTo('.mist', { xPercent: -12 }, { xPercent: 14, duration: 34, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: { each: 9 } });

        const drifts = LAYERS.map(([name, { mouse }]) => {
          const options = { duration: 0.7, ease: 'power3.out' };
          return { mouse, x: gsap.quickTo(`#${name} .drift`, 'x', options), y: gsap.quickTo(`#${name} .drift`, 'y', options) };
        });
        const onMove = (event) => {
          if (event.pointerType !== 'mouse') return;
          for (const { mouse, x, y } of drifts) {
            x((1 - (event.clientX / innerWidth) * 2) * mouse * innerWidth);
            y((1 - (event.clientY / innerHeight) * 2) * mouse * innerHeight);
          }
        };
        window.addEventListener('pointermove', onMove);
        return () => window.removeEventListener('pointermove', onMove);
      });
    },
    { scope: journey },
  );

  return (
    <main id="journey" ref={journey} className="h-[480vh] font-body text-moon">
      <div className="sticky top-0 h-svh overflow-hidden">
        <Layer name="sky">
          <img src={sky} alt="" className={FILL} />
        </Layer>
        {/* Nudged left so the tall spire falls between G and W. */}
        <Layer name="title" className="top-[13%] right-0 -left-[6.5vw] text-center portrait:top-[7%] portrait:left-0">
          <h1 className="text-gilded font-title text-[13.2vw] leading-none font-bold tracking-[.01em]">Hogwarts</h1>
        </Layer>
        <Layer name="mountains" className="-inset-[7%] origin-bottom-left">
          <img src={mountains} alt="" className={FILL} />
        </Layer>
        <div className="mist bottom-[6%]" />
        <Layer name="castle" className="-inset-[7%] origin-[44%_26%]">
          <img src={castle} alt="Hogwarts castle on its cliff above the lake at night, windows lit" className={FILL} />
          <img id="lights" src={lights} alt="" className={`${FILL} opacity-35 mix-blend-screen`} />
          <img id="blaze" src={lights} alt="" className={`${FILL} opacity-0 mix-blend-screen`} />
        </Layer>
        <Layer name="cliff" className="-inset-[7%] origin-bottom-right">
          <img src={cliff} alt="" className={FILL} />
        </Layer>
        <div className="mist -bottom-[14%]" />
        <div
          id="shade"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(transparent_64%,rgb(1_4_10/.9)_84%)] opacity-0"
        />

        {BEATS.map(({ id, title, text }) => (
          <section key={id} id={id} className={`${BEAT} bottom-[13%] left-[clamp(1.25rem,6vw,6rem)] w-[min(25rem,100%-2.5rem)]`}>
            <h2 className="mb-[.3em] text-[clamp(2.1rem,3.4vw,3.25rem)] leading-none text-balance text-gold">{title}</h2>
            <p className="text-[clamp(1.05rem,1.25vw,1.2rem)] leading-[1.45]">{text}</p>
          </section>
        ))}
        <section id="home" className={`${BEAT} inset-x-0 bottom-[7%] mx-auto w-[min(56rem,100%-2.5rem)] text-center`}>
          <h2 className="mb-[.1em] text-[clamp(2.5rem,4.4vw,4.25rem)] leading-none text-gold">Welcome home</h2>
          <a
            href="#journey"
            className={LINK}
          >
            Row back across
          </a>
          <a href="https://github.com/sarawagh27/hogwarts-parallax" className={LINK}>
            View code
          </a>
        </section>
      </div>
    </main>
  );
}
