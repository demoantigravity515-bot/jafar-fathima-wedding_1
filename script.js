const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const motionTargets = document.querySelectorAll('.invitation > *, .section-heading, .person, .countdown > *, .event-card, .moments-heading, .moments-photos, .rsvp > *');

if (!reducedMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('motion-ready');
  motionTargets.forEach((element, index) => {
    element.classList.add('motion-target');
    if (element.matches('.event-card, .person')) element.style.transitionDelay = `${index % 2 ? 120 : 0}ms`;
  });
  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        activeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -4% 0px' });
  motionTargets.forEach(element => observer.observe(element));
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', link.getAttribute('href'));
  });
});

const countdownTarget = new Date('2027-01-03T11:00:00+05:30').getTime();
const countdownFields = Object.fromEntries(['days','hours','minutes','seconds'].map(unit => [unit, document.querySelector(`[data-count="${unit}"]`)]));
function updateCountdown() {
  const remaining = Math.max(0, countdownTarget - Date.now());
  const values = {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor(remaining / 3600000 % 24),
    minutes: Math.floor(remaining / 60000 % 60),
    seconds: Math.floor(remaining / 1000 % 60)
  };
  Object.entries(countdownFields).forEach(([unit, field]) => {
    if (field) field.textContent = String(values[unit]).padStart(2, '0');
  });
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

const rsvpNote = document.querySelector('.rsvp-note');
document.querySelectorAll('[data-rsvp]').forEach(button => {
  button.addEventListener('click', () => {
    if (rsvpNote) rsvpNote.textContent = button.dataset.rsvp === 'yes'
      ? "Thank you — we can't wait to celebrate with you."
      : "Thank you for letting us know. We'll miss you and send our love.";
  });
});

const progress = document.querySelector('.reading-progress');
let framePending = false;
function updateProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const amount = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, amount))})`;
  framePending = false;
}
window.addEventListener('scroll', () => {
  if (!framePending) {
    window.requestAnimationFrame(updateProgress);
    framePending = true;
  }
}, { passive: true });
updateProgress();
