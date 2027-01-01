Code for my personal website.

## Bass map

The [Bass map](/bass/) loads a snapshot from the
[National Bass Directory scraper](https://github.com/fred-cook/Bass-map).
Pages copies `pub_locations/locations.json` from the scraper's main branch
after each build. Publish that file in Bass-map before deploying the page.
For a local build with the repositories side by side, run
`cp ../Bass-map/pub_locations/locations.json _site/bass/` after Jekyll builds.

## Darts Scorer

The [Darts Scorer](https://fredcook.co.uk/darts/scorer/) is maintained in
[fred-cook/darts-scorer](https://github.com/fred-cook/darts-scorer).
GitHub Actions checks out the scorer into a temporary `_darts-scorer/`
directory and copies the listed files into `darts/scorer/` before building.
The scorer layout inserts the shared link preview into each HTML page.
A local Jekyll build alone omits the app.

The workflow tracks `main`. To use another branch, change `SCORER_BRANCH`
in `.github/workflows/jekyll-gh-pages.yml`. Keep the scorer files together
so the service worker stays scoped to `/darts/scorer/`. Update the copy
list if the scorer adds assets.

Pushes to the website's `main` branch and the daily build at 06:17 UTC
pick up the latest scorer.

To deploy sooner, open **Actions** in the website repository, select
**Build and Deploy Jekyll to GitHub Pages**, click **Run workflow**,
choose the website's `main` branch and click **Run workflow** again.

## Link previews

The shared preview uses `/images/preview.jpg` by default. For dartboard
reviews, the title uses `pub` and the photo comes from the same figure
as the blog and map. Use `board.jpg`, `dartboard.jpg` or `board-close.jpg`
for that photo. An optional `preview` supplies a short description in
place of the excerpt.

## Theme examples

Below are some hooks that may  be useful for reference.

<div class="message">
  Howdy! This is an example blog post that shows several types of HTML content supported in this theme.
</div>

Cum sociis natoque penatibus et magnis <a href="#">dis parturient montes</a>, nascetur ridiculus mus. *Aenean eu leo quam.* Pellentesque ornare sem lacinia quam venenatis vestibulum. Sed posuere consectetur est at lobortis. Cras mattis consectetur purus sit amet fermentum.

> Curabitur blandit tempus porttitor. Nullam quis risus eget urna mollis ornare vel eu leo. Nullam id dolor id nibh ultricies vehicula ut id elit.

Etiam porta **sem malesuada magna** mollis euismod. Cras mattis consectetur purus sit amet fermentum. Aenean lacinia bibendum nulla sed consectetur.

## Inline HTML elements

HTML defines a long list of available inline tags, a complete list of which can be found on the [Mozilla Developer Network](https://developer.mozilla.org/en-US/docs/Web/HTML/Element).

- **To bold text**, use `<strong>`.
- *To italicize text*, use `<em>`.
- Abbreviations, like <abbr title="HyperText Markup Langage">HTML</abbr> should use `<abbr>`, with an optional `title` attribute for the full phrase.
- Citations, like <cite>&mdash; Mark otto</cite>, should use `<cite>`.
- <del>Deleted</del> text should use `<del>` and <ins>inserted</ins> text should use `<ins>`.
- Superscript <sup>text</sup> uses `<sup>` and subscript <sub>text</sub> uses `<sub>`.

Most of these elements are styled by browsers with few modifications on our part.

### Code

Cum sociis natoque penatibus et magnis dis `code element` montes, nascetur ridiculus mus.

{% highlight js %}
// Example can be run directly in your JavaScript console

// Create a function that takes two arguments and returns the sum of those arguments
var adder = new Function("a", "b", "return a + b");

// Call the function
adder(2, 6);
// > 8
{% endhighlight %}

Aenean lacinia bibendum nulla sed consectetur. Etiam porta sem malesuada magna mollis euismod. Fusce dapibus, tellus ac cursus commodo, tortor mauris condimentum nibh, ut fermentum massa.


<dl>
  <dt>HyperText Markup Language (HTML)</dt>
  <dd>The language used to describe and define the content of a Web page</dd>

  <dt>Cascading Style Sheets (CSS)</dt>
  <dd>Used to describe the appearance of Web content</dd>

  <dt>JavaScript (JS)</dt>
  <dd>The programming language used to build advanced Web sites and applications</dd>
</dl>

Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Morbi leo risus, porta ac consectetur ac, vestibulum at eros. Nullam quis risus eget urna mollis ornare vel eu leo.



## Pub dartboard reviews

Copy `_posts/_pub_review_template.md` to a dated post. Set `bristol: true`
for the Bristol league and map or `bristol: false` for Away Days. Use a
numeric rating out of ten, a neighbourhood or town in `location`, and
decimal coordinates in `lat` and `lon`. The blog and map look for a photo
named `board.jpg`, `dartboard.jpg` or `board-close.jpg` in the post.

Keep Bristol boards awaiting review in `_data/unreviewed_pubs.yml`. Each
entry needs a name, lat and lon. Add `area` for the neighbourhood filter
and `notes` for the popup if known. Remove the entry when publishing the
review. To retire a Bristol pub from the league and map while preserving
its review, add `archived: true` to the post.

For the Bass popup label, add `bass: true` to an unreviewed pub or add `bass`
to a review's tags. The label reflects recorded visits, not live availability.

## Wordslide

The game is available directly at `/wordslide/` without a navigation entry.
Each Pages build checks out the public `fred-cook/wordslide` main branch
and copies its `dist/` contents into `_site/wordslide/` after Jekyll runs.
The build stops if the checkout or required files are unavailable.

Local Jekyll builds omit the game. For a local preview, open
`../wordslide/dist/index.html` from a sibling checkout.
