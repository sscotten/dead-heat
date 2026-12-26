# Stampede! tutorial review

Whenever the tutorial changes, refresh the interactive slideshow and link it again in the handoff. This includes text, art, layout, hand order, actions, scoring examples and contextual tips. Include a direct link to the changed section when practical.

- Canonical slideshow: https://sscotten.github.io/dead-heat/wiki/tutorial/
- Run `node tools/library/build.cjs` from the Stampede project. This plays the real tutorial offline and generates the self-contained `_site/wiki/tutorial/index.html`. Keep the capture steps in `tools/library/tour.cjs` in sync with the playthrough. Use `tools/library/tour.html` for the viewer.
- Check the affected slides, navigation and mobile layout. Confirm every tutorial step is represented. When publishing, verify the live slideshow after deployment. For an unpublished change, link the locally generated slideshow and describe it as a preview. Do not imply an unpublished version is live.
- Keep saved copies of the slideshow current when syncing Stampede. Preserve unrelated work and player data.

# Stampede! public launch checklist

Keep the `noindex` tags during development, playtests and routine deployments. When preparing Stampede! for public launch, remove them from the game, About, privacy policy, wiki, finishes gallery and tutorial slideshow template. Check any new public pages too.

Rebuild the site and verify that the generated HTML allows indexing. After launch deployment, check the live pages for both robots meta tags and X-Robots-Tag headers that block indexing.
