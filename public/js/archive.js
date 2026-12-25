(() => {
  const filters = document.querySelector('.archive-tags');
  const links = Array.from(filters.querySelectorAll('a'));
  const years = document.querySelectorAll('.archive-year');
  const count = document.querySelector('.archive-count');

  // Preserve the original tag fragments even when two tags have identical posts.
  const darts = links.find(link => link.hash === '#darts');
  const reviews = links.find(link => link.hash === '#dartboard-review');
  if (darts && reviews) {
    reviews.hidden = Array.from(document.querySelectorAll('.archive-year li')).every(row =>
      row.dataset.tags.split(' ').includes('darts') === row.dataset.tags.split(' ').includes('dartboard-review')
    );
  }

  function filterPosts() {
    let selected = links.find(link => link.hash === location.hash) || links[0];
    if (selected.hidden) selected = darts;
    for (const link of links) {
      if (link === selected) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }

    const tag = selected.hash.slice(1);
    let total = 0;
    for (const year of years) {
      const start = total;
      for (const row of year.querySelectorAll('li')) {
        row.hidden = tag !== 'all' && !row.dataset.tags.split(' ').includes(tag);
        if (!row.hidden) total++;
      }
      year.hidden = total === start;
    }
    count.textContent = total + (total === 1 ? ' post' : ' posts');
  }

  filters.hidden = false;
  filterPosts();
  window.addEventListener('hashchange', filterPosts);
})();
