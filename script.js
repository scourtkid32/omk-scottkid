const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  nav.classList.toggle('open', !isOpen);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}));

// Keep the mobile menu accessible and prevent it staying open after navigation.
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    menuButton.setAttribute('aria-expanded', 'false');
    nav.classList.remove('open');
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (nav.classList.contains('open') && !nav.contains(event.target) && !menuButton.contains(event.target)) {
    menuButton.setAttribute('aria-expanded', 'false');
    nav.classList.remove('open');
  }
});
document.querySelector('#year').textContent = new Date().getFullYear();

const makeLink = (label, url, className = '') => {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.className = className;
  link.append(document.createTextNode(label + ' '));
  const arrow = document.createElement('span');
  arrow.textContent = '↗';
  link.append(arrow);
  return link;
};

fetch('data/site.json')
  .then(response => response.ok ? response.json() : Promise.reject())
  .then(site => {
    const setText = (selector, value) => {
      const element = document.querySelector(selector);
      if (element && value) element.textContent = value;
    };
    setText('#artist-tagline', site.tagline);
    setText('#artist-bio', site.bio);
    setText('#release-eyebrow', site.release?.eyebrow);
    setText('#release-title', site.release?.title);
    setText('#release-description', site.release?.description);

    document.querySelectorAll('.nav-contact, .booking-link').forEach(link => {
      link.href = `mailto:${site.contactEmail}`;
    });

    if (site.announcement) {
      const notice = document.createElement('aside');
      notice.className = 'site-announcement';
      notice.textContent = site.announcement;
      document.body.prepend(notice);
      const updateAnnouncementOffset = () => {
        document.documentElement.style.setProperty('--announcement-offset', `${notice.getBoundingClientRect().height}px`);
      };
      updateAnnouncementOffset();
      if ('ResizeObserver' in window) new ResizeObserver(updateAnnouncementOffset).observe(notice);
      window.addEventListener('resize', updateAnnouncementOffset, { passive: true });
    }

    const catalog = site.release?.links?.[0];
    if (catalog?.url) {
      document.querySelector('#catalog-link').href = catalog.url;
      document.querySelector('#about-music-link').href = catalog.url;
    }

    const platforms = document.querySelector('#music-links');
    platforms.replaceChildren();
    (site.release?.links || []).forEach(item => {
      const link = makeLink(item.label, item.url, 'music-platform-link');
      const icon = document.createElement('span');
      icon.className = 'platform-icon';
      icon.textContent = '♫';
      link.prepend(icon, document.createTextNode(' '));
      platforms.append(link);
    });

    if (site.release?.cover) {
      document.querySelector('.cover-art').style.backgroundImage =
        `linear-gradient(0deg, #11110f55, #11110f22), url("${site.release.cover}")`;
      document.querySelector('.cover-art').style.backgroundSize = 'cover';
      document.querySelector('.cover-art').style.backgroundPosition = 'center';
    }

    const showList = document.querySelector('#show-list');
    const bookingLink = showList.querySelector('.booking-link');
    showList.replaceChildren();
    if (site.shows?.length) {
      site.shows.forEach(show => {
        const row = document.createElement('article');
        row.className = 'show-row';
        const date = document.createElement('div');
        date.className = 'show-date';
        const dateText = document.createElement('b');
        dateText.textContent = show.date;
        date.append(dateText);
        const venue = document.createElement('div');
        venue.className = 'show-venue';
        const venueText = document.createElement('b');
        venueText.textContent = show.venue;
        const location = document.createElement('span');
        location.textContent = show.location;
        venue.append(venueText, location);
        row.append(date, venue);
        if (show.ticketUrl) row.append(makeLink('Tickets', show.ticketUrl, 'show-tag'));
        showList.append(row);
      });
    } else {
      const empty = document.createElement('p');
      empty.className = 'no-shows';
      empty.textContent = 'No show dates announced right now. Check back soon for updates.';
      showList.append(empty);
    }
    showList.append(bookingLink);

    const socialLinks = document.querySelector('#social-links');
    socialLinks.replaceChildren();
    (site.socials || []).forEach(item => socialLinks.append(makeLink(item.label, item.url)));

    const photoGrid = document.querySelector('#photo-grid');
    (site.photos || []).filter(photo => photo.image).forEach(photo => {
      const figure = document.createElement('figure');
      const image = document.createElement('img');
      image.src = photo.image;
      image.alt = photo.caption || 'Photo of Omk Scottkid';
      image.loading = 'lazy';
      figure.append(image);
      if (photo.caption) {
        const caption = document.createElement('figcaption');
        caption.textContent = photo.caption;
        figure.append(caption);
      }
      photoGrid.append(figure);
    });
    if (photoGrid.children.length) document.querySelector('#photos-section').hidden = false;

    const videoList = document.querySelector('#video-list');
    (site.videos || []).filter(video => video.url).forEach(video => {
      const link = makeLink(video.title || 'Watch video', video.url, 'video-link');
      videoList.append(link);
    });
    if (videoList.children.length) document.querySelector('#videos-section').hidden = false;
  })
  .catch(() => {
    // Keep the built-in page content visible if the editable data file is unavailable.
  });
