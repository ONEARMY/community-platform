const DESIGN_GUIDE_URL = 'https://storybook.onearmy.earth';

export function OurDesignGuide() {
  return (
    <>
      <p>
        <a href={DESIGN_GUIDE_URL} target="_blank" rel="noopener noreferrer">
          The design guide<span className="sr-only"> (opens in a new tab)</span>
        </a>{' '}
        shows everything our sites are built from: buttons, colours, icons, emails and whole pages.
        It's made with a tool called Storybook, so you might hear people call it that. It's public,
        so you can share a link with anyone.
      </p>

      <h2>When it helps</h2>
      <ul>
        <li>
          <strong>You're writing something.</strong> Look at Tone of voice for how we write, and the
          words we use.
        </li>
        <li>
          <strong>You're choosing colours.</strong> Look at Colour before you change your colour
          theme.
        </li>
        <li>
          <strong>You want to see an email.</strong> Look at Emails for what people get from us.
        </li>
        <li>
          <strong>You're suggesting a change.</strong> Find the part you mean and send its link, so
          everyone is looking at the same thing.
        </li>
      </ul>

      <h2>Finding your way around</h2>
      <ul>
        <li>
          Start with <strong>Foundations</strong> for our rules, and <strong>Layouts</strong> for
          whole pages.
        </li>
        <li>Use the paintbrush at the top to switch between our communities.</li>
      </ul>

      <h2>Good to know</h2>
      <ul>
        <li>Nothing you click there changes your site. It only shows examples.</li>
        <li>The names, photos and numbers are made up.</li>
        <li>To change something on your site, go to Settings, or ask a developer.</li>
      </ul>
    </>
  );
}
