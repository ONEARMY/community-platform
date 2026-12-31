import { describe, expect, it } from 'vitest';
import { addHeadingLinks } from './headingLinks';

const getHeadings = (html: string, pageTitle = 'Build a shredder') => {
  const box = document.createElement('div');
  box.innerHTML = addHeadingLinks(html, pageTitle);

  return [...box.querySelectorAll('h1, h2, h3, h4, h5, h6')];
};

const getIds = (html: string, pageTitle?: string) =>
  getHeadings(html, pageTitle).map(({ id }) => id);

describe('addHeadingLinks', () => {
  it('links every level of heading to itself', () => {
    const headings = getHeadings(
      '<h2>What is this machine?</h2><p>Text</p><blockquote><h4 style="text-align: center;">Changing <strong>plastic</strong></h4></blockquote>',
    );

    expect(headings.map(({ id }) => id)).toEqual(['what-is-this-machine', 'changing-plastic']);
    expect(headings.map((heading) => heading.querySelector('a')?.getAttribute('href'))).toEqual([
      '#what-is-this-machine',
      '#changing-plastic',
    ]);
    expect(headings[1]).toHaveProperty('style.textAlign', 'center');
    expect(headings[1].textContent).toBe('Changing plastic');
  });

  it('gives repeated headings, and headings that match the title, their own id', () => {
    expect(
      getIds('<h2>Tips</h2><h2>Tips</h2><h2>Tips 1</h2><h2>Build a shredder</h2>'),
    ).toEqual(['tips', 'tips-1', 'tips-1-1', 'build-a-shredder-1']);
  });

  it('leaves out emoji and symbols, and keeps other alphabets', () => {
    expect(getIds('<h2>⚙️ Run &amp; maintain</h2><h2>Añadir 塑料</h2><h2>👍</h2>')).toEqual([
      'run-maintain',
      'añadir-塑料',
      'section',
    ]);
  });

  it('names the link after the heading, without letting quotes break out', () => {
    const [heading] = getHeadings('<h2>The "big" one &lt;b&gt;</h2>');

    expect(heading.querySelector('a')?.getAttribute('aria-label')).toBe(
      'Link to The "big" one <b>',
    );
  });

  it('never lets a quote break out of the id', () => {
    const [heading] = getHeadings('<h2>Hi" onclick="alert(1)</h2>');

    expect(heading.id).toBe('hi-onclickalert1');
    expect(heading.getAttributeNames()).toEqual(['id', 'class']);
    expect(heading.querySelector('a')?.getAttributeNames()).toEqual([
      'href',
      'class',
      'aria-label',
    ]);
  });

  it('keeps words whole when part of one is bold', () => {
    expect(getIds('<h2>Pre<strong>cious</strong><br>Plastic</h2>')).toEqual(['precious-plastic']);
  });

  it('never lets a tag through to the link name', () => {
    const html = addHeadingLinks('<h2>Hi <scr<b>ipt>alert(1)</h2><h2>Bye <script</h2>', 'Title');
    const labels = [...html.matchAll(/aria-label="([^"]*)"/g)].map(([, label]) => label);

    expect(labels).toEqual(['Link to Hi iptalert(1)', 'Link to Bye script']);
  });

  it('leaves the new tab note out of the link name', () => {
    const [heading] = getHeadings('<h2><a href="/a">Tools<span class="sr-only"> (new tab)</span></a></h2>');

    expect(heading.id).toBe('tools');
    expect(heading.querySelector('.heading-link')?.getAttribute('aria-label')).toBe('Link to Tools');
  });

  it('skips empty headings', () => {
    expect(getHeadings('<h2></h2>')[0].querySelector('a')).toBeNull();
  });
});
