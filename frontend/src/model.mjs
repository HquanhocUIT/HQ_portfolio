export function resolveLanguage(search, saved) {
  const requested = new URLSearchParams(search).get('lang');
  return ['vi', 'en'].includes(requested) ? requested : ['vi', 'en'].includes(saved) ? saved : 'vi';
}

export function filterProjects(projects, category) {
  return category === 'all' ? projects : projects.filter(project => project.categories.includes(category));
}
