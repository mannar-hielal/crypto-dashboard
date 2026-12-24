import { describe, it, expect } from 'vitest';

import { CHAPTERS, nodeTitle } from '@/learn/path';
import {
  CHAPTER_PAUSE,
  PATH_WALK_CHAPTERS,
  PathRun,
  STOP_R,
  WIDE_FROM,
  chapterEnds,
  rowLabelsBottom,
  layoutWalk,
  measureRoad,
  pointAt,
  roadSegments,
  segmentsPath,
  wrapText,
  type RunEvent,
} from '../pathWalk';

describe('the walk content', () => {
  it('should list the same chapters and stops as the real path, so the page never drifts from the app', () => {
    expect(PATH_WALK_CHAPTERS).toHaveLength(CHAPTERS.length);
    CHAPTERS.forEach((chapter, ci) => {
      const walk = PATH_WALK_CHAPTERS[ci];
      expect(walk.number).toBe(chapter.number);
      expect(walk.title).toBe(chapter.title);
      if (chapter.status !== 'open') throw new Error('The walk draws open chapters only');
      expect(walk.stops.map((s) => s.title)).toEqual(chapter.nodes.map(nodeTitle));
      expect(walk.stops.map((s) => s.kind)).toEqual(
        chapter.nodes.map((n) => (n.kind === 'tour' ? 'practice' : n.kind))
      );
      expect(walk.soon.map((s) => s.title)).toEqual((chapter.soon ?? []).map((s) => s.title));
    });
  });
});

describe('wrapText', () => {
  it('should break at word ends, never inside a word, and never lose a word', () => {
    const lines = wrapText('Trader or investor? Find your style', 14);
    expect(lines.join(' ')).toBe('Trader or investor? Find your style');
    expect(lines.length).toBeGreaterThan(1);
  });
});

describe('layoutWalk', () => {
  it('should lay two chapter rows out on a wide screen: the second runs back, right to left', () => {
    const l = layoutWalk(1100);
    expect(l.wide).toBe(true);
    const ch1 = l.nodes.filter((n) => n.chapter === 0);
    const ch2 = l.nodes.filter((n) => n.chapter === 1);
    expect(ch1).toHaveLength(7);
    expect(ch2).toHaveLength(10);
    expect(ch1[6].x).toBeGreaterThan(ch1[0].x);
    expect(ch2[9].x).toBeLessThan(ch2[0].x);
    expect(ch2[0].y).toBeGreaterThan(ch1[0].y + STOP_R * 2);
  });

  it('should keep every stop, card and dot inside the drawing', () => {
    for (const w of [WIDE_FROM, 1100, 375, 320]) {
      const l = layoutWalk(w);
      for (const n of l.nodes) {
        expect(n.x - STOP_R).toBeGreaterThanOrEqual(0);
        expect(n.x + STOP_R).toBeLessThanOrEqual(w);
        expect(n.y + STOP_R).toBeLessThanOrEqual(l.height);
      }
      for (const c of l.cards) {
        expect(c.box.x).toBeGreaterThanOrEqual(0);
        expect(c.box.x + c.box.w).toBeLessThanOrEqual(w);
      }
      for (const d of l.dots) {
        expect(d.x - d.r).toBeGreaterThanOrEqual(0);
        expect(d.x + d.r).toBeLessThanOrEqual(w);
      }
    }
  });

  it('should lean the cards 10 degrees on a wide screen, the second the other way, and keep them upright on a phone', () => {
    const angles = layoutWalk(1100).cards.map((c) => c.angle);
    expect(angles).toEqual([
      -10, 10, -10, 10, -10, 10, -10, 10, -10, 10, -10, 10, -10, 10, -10, 10, -10, 10, -10, 10, -10,
      10, -10, 10, -10, 10, -10,
    ]);
    for (const c of layoutWalk(1100).cards) {
      // Tilted, a card takes more room than it is: the layout leaves it
      expect(c.box.h).toBeGreaterThan(c.h);
    }
    for (const c of layoutWalk(375).cards) expect(c.angle).toBe(0);
  });

  it('should leave each row clear of its tilted card, with room for the guides between', () => {
    const l = layoutWalk(1100);
    l.cards.forEach((c, ci) => {
      const first = l.nodes.find((n) => n.chapter === ci)!;
      expect(first.y - STOP_R - (c.box.y + c.box.h)).toBeGreaterThanOrEqual(60);
    });
  });

  it('should keep every row’s labels above the next chapter’s card, at any wide width', () => {
    for (let w = WIDE_FROM; w <= 1440; w += 4) {
      const l = layoutWalk(w);
      for (let ci = 0; ci < l.cards.length - 1; ci++) {
        expect(rowLabelsBottom(l.nodes, ci), `${w}: row ${ci + 1}`).toBeLessThanOrEqual(
          l.cards[ci + 1].box.y
        );
      }
    }
  });

  it('should lay one column out on a phone, in walking order from the top', () => {
    const l = layoutWalk(375);
    expect(l.wide).toBe(false);
    for (let i = 1; i < l.nodes.length; i++) expect(l.nodes[i].y).toBeGreaterThan(l.nodes[i - 1].y);
  });

  it('should walk the open stops only, and leave the coming-soon ones locked', () => {
    // Every chapter is written in full (chapter 27 on 2026-12-23), so a stop still to write is added to the last here
    const chapters = PATH_WALK_CHAPTERS.map((c, i) =>
      i === 26 ? { ...c, soon: [{ kind: 'practice' as const, title: 'Later' }] } : c
    );
    const l = layoutWalk(1100, chapters);
    const open = chapters.reduce((n, c) => n + c.stops.length, 0);
    const soon = chapters.reduce((n, c) => n + c.soon.length, 0);
    expect(soon).toBeGreaterThan(0);
    expect(l.built).toHaveLength(open);
    expect(l.nodes.filter((n) => n.soon)).toHaveLength(soon);
    expect(l.nodes[l.built[l.built.length - 1] + 1].soon).toBe(true);
  });

  it('should flash only a finished chapter as passed (2026-11-30)', () => {
    // Every chapter is written in full (chapter 27 on 2026-12-23)
    expect(Object.values(chapterEnds())).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25,
      26,
    ]);
    // One with a stop still to write does not: reaching its last open stop ticks nothing
    const partly = PATH_WALK_CHAPTERS.map((c, i) =>
      i === 26 ? { ...c, soon: [{ kind: 'practice' as const, title: 'Later' }] } : c
    );
    expect(Object.values(chapterEnds(partly))).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25,
    ]);
  });

  it('should carry the dots and the caption on the way the last row runs', () => {
    // Twenty-seven rows: the twenty-seventh runs left to right, so they sit right of its last stop
    const twentySeven = layoutWalk(1100);
    const twentySeventh = twentySeven.nodes[twentySeven.nodes.length - 1];
    for (const d of twentySeven.dots) expect(d.x).toBeGreaterThan(twentySeventh.x + STOP_R);
    expect(twentySeven.caption.x).toBeGreaterThan(twentySeventh.x);
    // Twenty-six rows: the twenty-sixth runs back, so they sit left of its last stop
    const twentySix = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 26));
    const twentySixth = twentySix.nodes[twentySix.nodes.length - 1];
    for (const d of twentySix.dots) expect(d.x).toBeLessThan(twentySixth.x - STOP_R);
    expect(twentySix.caption.x).toBeLessThan(twentySixth.x);
    // Twenty-five rows: the twenty-fifth runs left to right, so they sit right of its last stop
    const twentyFive = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 25));
    const twentyFifth = twentyFive.nodes[twentyFive.nodes.length - 1];
    for (const d of twentyFive.dots) expect(d.x).toBeGreaterThan(twentyFifth.x + STOP_R);
    expect(twentyFive.caption.x).toBeGreaterThan(twentyFifth.x);
    // Twenty-four rows: the twenty-fourth runs back, so they sit left of its last stop
    const twentyFour = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 24));
    const twentyFourth = twentyFour.nodes[twentyFour.nodes.length - 1];
    for (const d of twentyFour.dots) expect(d.x).toBeLessThan(twentyFourth.x - STOP_R);
    expect(twentyFour.caption.x).toBeLessThan(twentyFourth.x);
    // Twenty-three rows: the twenty-third runs left to right, so they sit right of its last stop
    const twentyThree = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 23));
    const twentyThird = twentyThree.nodes[twentyThree.nodes.length - 1];
    for (const d of twentyThree.dots) expect(d.x).toBeGreaterThan(twentyThird.x + STOP_R);
    expect(twentyThree.caption.x).toBeGreaterThan(twentyThird.x);
    // Twenty-two rows: the twenty-second runs back, so they sit left of its last stop
    const twentyTwo = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 22));
    const twentySecond = twentyTwo.nodes[twentyTwo.nodes.length - 1];
    for (const d of twentyTwo.dots) expect(d.x).toBeLessThan(twentySecond.x - STOP_R);
    expect(twentyTwo.caption.x).toBeLessThan(twentySecond.x);
    // Twenty-one rows: the twenty-first runs left to right, so they sit right of its last stop
    const twentyOne = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 21));
    const twentyFirst = twentyOne.nodes[twentyOne.nodes.length - 1];
    for (const d of twentyOne.dots) expect(d.x).toBeGreaterThan(twentyFirst.x + STOP_R);
    expect(twentyOne.caption.x).toBeGreaterThan(twentyFirst.x);
    // Twenty rows: the twentieth runs back, so they sit left of its last stop
    const twenty = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 20));
    const twentieth = twenty.nodes[twenty.nodes.length - 1];
    for (const d of twenty.dots) expect(d.x).toBeLessThan(twentieth.x - STOP_R);
    expect(twenty.caption.x).toBeLessThan(twentieth.x);
    // Nineteen rows: the nineteenth runs left to right, so they sit right of its last stop
    const nineteen = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 19));
    const nineteenth = nineteen.nodes[nineteen.nodes.length - 1];
    for (const d of nineteen.dots) expect(d.x).toBeGreaterThan(nineteenth.x + STOP_R);
    expect(nineteen.caption.x).toBeGreaterThan(nineteenth.x);
    // Eighteen rows: the eighteenth runs back, so they sit left of its last stop
    const eighteen = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 18));
    const eighteenth = eighteen.nodes[eighteen.nodes.length - 1];
    for (const d of eighteen.dots) expect(d.x).toBeLessThan(eighteenth.x - STOP_R);
    expect(eighteen.caption.x).toBeLessThan(eighteenth.x);
    // Seventeen rows: the seventeenth runs left to right, so they sit right of its last stop
    const seventeen = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 17));
    const seventeenth = seventeen.nodes[seventeen.nodes.length - 1];
    for (const d of seventeen.dots) expect(d.x).toBeGreaterThan(seventeenth.x + STOP_R);
    expect(seventeen.caption.x).toBeGreaterThan(seventeenth.x);
    // Sixteen rows: the sixteenth runs back, so they sit left of its last stop
    const sixteen = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 16));
    const sixteenth = sixteen.nodes[sixteen.nodes.length - 1];
    for (const d of sixteen.dots) expect(d.x).toBeLessThan(sixteenth.x - STOP_R);
    expect(sixteen.caption.x).toBeLessThan(sixteenth.x);
    // Fifteen rows: the fifteenth runs left to right, so they sit right of its last stop
    const fifteen = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 15));
    const fifteenth = fifteen.nodes[fifteen.nodes.length - 1];
    for (const d of fifteen.dots) expect(d.x).toBeGreaterThan(fifteenth.x + STOP_R);
    expect(fifteen.caption.x).toBeGreaterThan(fifteenth.x);
    // Fourteen rows: the fourteenth runs back, so they sit left of its last stop
    const fourteen = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 14));
    const fourteenth = fourteen.nodes[fourteen.nodes.length - 1];
    for (const d of fourteen.dots) expect(d.x).toBeLessThan(fourteenth.x - STOP_R);
    expect(fourteen.caption.x).toBeLessThan(fourteenth.x);
    // Thirteen rows: the thirteenth runs left to right, so they sit right of its last stop
    const thirteen = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 13));
    const thirteenth = thirteen.nodes[thirteen.nodes.length - 1];
    for (const d of thirteen.dots) expect(d.x).toBeGreaterThan(thirteenth.x + STOP_R);
    expect(thirteen.caption.x).toBeGreaterThan(thirteenth.x);
    // Twelve rows: the twelfth runs back, so they sit left of its last stop
    const twelve = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 12));
    const twelfth = twelve.nodes[twelve.nodes.length - 1];
    for (const d of twelve.dots) expect(d.x).toBeLessThan(twelfth.x - STOP_R);
    expect(twelve.caption.x).toBeLessThan(twelfth.x);
    // Eleven rows: the eleventh runs left to right, so they sit right of its last stop
    const eleven = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 11));
    const eleventh = eleven.nodes[eleven.nodes.length - 1];
    for (const d of eleven.dots) expect(d.x).toBeGreaterThan(eleventh.x + STOP_R);
    expect(eleven.caption.x).toBeGreaterThan(eleventh.x);
    // Ten rows: the tenth runs back, so they sit left of its last stop
    const ten = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 10));
    const tenth = ten.nodes[ten.nodes.length - 1];
    for (const d of ten.dots) expect(d.x).toBeLessThan(tenth.x - STOP_R);
    expect(ten.caption.x).toBeLessThan(tenth.x);
    // Nine rows: the ninth runs left to right, so they sit right of its last stop
    const nine = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 9));
    const ninth = nine.nodes[nine.nodes.length - 1];
    for (const d of nine.dots) expect(d.x).toBeGreaterThan(ninth.x + STOP_R);
    expect(nine.caption.x).toBeGreaterThan(ninth.x);
    // Eight rows: the eighth runs back, so they sit left of its last stop
    const eight = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 8));
    const eighth = eight.nodes[eight.nodes.length - 1];
    for (const d of eight.dots) expect(d.x).toBeLessThan(eighth.x - STOP_R);
    expect(eight.caption.x).toBeLessThan(eighth.x);
    // Seven rows: the seventh runs left to right, so they sit right of its last stop
    const seven = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 7));
    const seventh = seven.nodes[seven.nodes.length - 1];
    for (const d of seven.dots) expect(d.x).toBeGreaterThan(seventh.x + STOP_R);
    expect(seven.caption.x).toBeGreaterThan(seventh.x);
    // Six rows: the sixth runs back, so they sit left of its last stop
    const six = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 6));
    const sixth = six.nodes[six.nodes.length - 1];
    for (const d of six.dots) expect(d.x).toBeLessThan(sixth.x - STOP_R);
    expect(six.caption.x).toBeLessThan(sixth.x);
    // Five rows: the fifth runs left to right, so they sit right of its last stop
    const five = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 5));
    const fifth = five.nodes[five.nodes.length - 1];
    for (const d of five.dots) expect(d.x).toBeGreaterThan(fifth.x + STOP_R);
    expect(five.caption.x).toBeGreaterThan(fifth.x);
    // Four rows: the fourth runs back, so they sit left of its last stop
    const four = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 4));
    const after = four.nodes[four.nodes.length - 1];
    for (const d of four.dots) expect(d.x).toBeLessThan(after.x - STOP_R);
    expect(four.caption.x).toBeLessThan(after.x);
    // Three rows: the third runs left to right, so they sit right of its last stop
    const three = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 3));
    const end = three.nodes[three.nodes.length - 1];
    for (const d of three.dots) expect(d.x).toBeGreaterThan(end.x + STOP_R);
    expect(three.caption.x).toBeGreaterThan(end.x);
    // Two rows: the second runs back, so they sit left of it
    const two = layoutWalk(1100, PATH_WALK_CHAPTERS.slice(0, 2));
    const last = two.nodes[two.nodes.length - 1];
    for (const d of two.dots) expect(d.x).toBeLessThan(last.x - STOP_R);
    expect(two.caption.x).toBeLessThan(last.x);
  });

  it('should keep the caption under the dots inside the drawing, on every width', () => {
    for (const w of [320, 360, 375, 412, 768, 820, 1100, 1440]) {
      const l = layoutWalk(w);
      // About 6.6 px a character at 13 px: the widest line, half each side of the middle
      const half = (Math.max(...l.caption.lines.map((x) => x.length)) * 6.6) / 2;
      expect(l.caption.anchor).toBe('middle');
      expect(l.caption.x - half, `${w}: left`).toBeGreaterThanOrEqual(0);
      expect(l.caption.x + half, `${w}: right`).toBeLessThanOrEqual(w);
      expect(l.caption.y, `${w}: bottom`).toBeLessThanOrEqual(l.height);
    }
  });

  it('should carry the road on past the last stop as fading dots, each fainter than the one before', () => {
    for (const w of [1100, 375]) {
      const { dots } = layoutWalk(w);
      expect(dots.length).toBeGreaterThanOrEqual(3);
      for (let i = 1; i < dots.length; i++) {
        expect(dots[i].opacity).toBeLessThan(dots[i - 1].opacity);
        expect(dots[i].r).toBeLessThanOrEqual(dots[i - 1].r);
      }
    }
  });
});

describe('the road', () => {
  const pts = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: 100 },
  ];
  const road = measureRoad(roadSegments(pts));

  it('should measure each point along the curve, in order, from zero', () => {
    expect(road.at[0]).toBe(0);
    expect(road.at).toHaveLength(pts.length);
    expect(road.at[1]).toBeGreaterThanOrEqual(100);
    expect(road.at[2]).toBeGreaterThan(road.at[1]);
    expect(road.total).toBe(road.at[2]);
  });

  it('should find the point at a distance: the stops themselves, and a place between', () => {
    expect(pointAt(road, road.at[1])).toMatchObject({
      x: expect.closeTo(100, 0),
      y: expect.closeTo(0, 0),
    });
    const mid = pointAt(road, road.at[1] / 2);
    expect(mid.x).toBeGreaterThan(0);
    expect(mid.x).toBeLessThan(100);
  });

  it('should carry straight back before the start, and stop at the end', () => {
    expect(pointAt(road, -10).x).toBeLessThan(0);
    expect(pointAt(road, road.total + 50)).toMatchObject({ x: 100, y: 100 });
  });

  it('should draw as one path through every point', () => {
    const d = segmentsPath(roadSegments(pts));
    expect(d.startsWith('M0 0C')).toBe(true);
    expect(d.match(/C/g)).toHaveLength(2);
    expect(segmentsPath([])).toBe('');
  });
});

describe('PathRun', () => {
  const dists = [0, 300, 600, 900];
  const ends = { 1: 0, 3: 1 };
  const play = (run: PathRun, seconds: number, dt = 0.05): RunEvent[] => {
    const all: RunEvent[] = [];
    for (let t = 0; t < seconds; t += dt) all.push(...run.step(dt));
    return all;
  };

  it('should reach every stop in order, flash each chapter at its last stop, then finish', () => {
    const run = new PathRun(dists, ends);
    const events = play(run, 60);
    expect(
      events.filter((e) => e.type === 'arrive').map((e) => (e as { index: number }).index)
    ).toEqual([0, 1, 2, 3]);
    expect(events.filter((e) => e.type === 'chapter')).toEqual([
      { type: 'chapter', chapter: 0 },
      { type: 'chapter', chapter: 1 },
    ]);
    expect(events[events.length - 1]).toEqual({ type: 'done' });
    expect(run.finished).toBe(true);
    expect(run.dist).toBe(900);
  });

  it('should say a chapter right after its last stop is reached, and wait there for the flash', () => {
    const run = new PathRun(dists, ends);
    const order: string[] = [];
    while (order.length < 3) {
      for (const e of run.step(0.05)) order.push(e.type === 'arrive' ? `stop ${e.index}` : e.type);
    }
    expect(order).toEqual(['stop 0', 'stop 1', 'chapter']);
    // Standing at the chapter's last stop, the walk waits out the pause before it moves on
    const at = run.dist;
    for (let t = 0; t < CHAPTER_PAUSE - 0.2; t += 0.05) run.step(0.05);
    expect(run.moving).toBe(false);
    expect(run.dist).toBe(at);
  });

  it('should never go backward or past the last stop, whatever the frame time', () => {
    for (const dt of [0.005, 0.016, 0.05, 0.5]) {
      const run = new PathRun(dists, ends);
      let prev = 0;
      for (let t = 0; t < 90; t += dt) {
        run.step(dt);
        expect(run.dist).toBeGreaterThanOrEqual(prev);
        expect(run.dist).toBeLessThanOrEqual(900);
        prev = run.dist;
      }
    }
  });

  it('should start over after a reset', () => {
    const run = new PathRun(dists, ends);
    play(run, 60);
    run.reset();
    expect(run.finished).toBe(false);
    expect(run.index).toBe(-1);
    expect(run.dist).toBe(0);
    expect(play(run, 60).some((e) => e.type === 'done')).toBe(true);
  });

  it('should end at once for a path with no stops', () => {
    expect(new PathRun([], {}).step(1)).toEqual([]);
  });

  it('should end a chapter at its last open stop', () => {
    expect(chapterEnds()).toEqual({
      6: 0,
      16: 1,
      23: 2,
      28: 3,
      31: 4,
      34: 5,
      38: 6,
      42: 7,
      47: 8,
      52: 9,
      57: 10,
      62: 11,
      67: 12,
      71: 13,
      75: 14,
      79: 15,
      83: 16,
      88: 17,
      92: 18,
      97: 19,
      102: 20,
      106: 21,
      112: 22,
      117: 23,
      122: 24,
      127: 25,
      131: 26,
    });
  });
});
