import test from 'node:test';
import assert from 'node:assert/strict';
import { copy, projects } from '../backend/src/content.mjs';
import { resolveLanguage, filterProjects } from '../frontend/src/model.mjs';

test('locale selection prioritizes a supported URL, then preference, then Vietnamese', () => {
  assert.equal(resolveLanguage('?lang=en', 'vi'), 'en');
  assert.equal(resolveLanguage('?lang=vi', 'en'), 'vi');
  assert.equal(resolveLanguage('?lang=invalid', 'en'), 'en');
  assert.equal(resolveLanguage('', 'invalid'), 'vi');
});

test('both versions provide the same nonempty interface and project content', () => {
  assert.deepEqual(Object.keys(copy.vi).sort(), Object.keys(copy.en).sort());
  for (const locale of ['vi', 'en']) {
    for (const value of Object.values(copy[locale])) assert.ok(value.trim());
    for (const project of projects) {
      for (const field of ['title', 'description', 'role', 'outcome', 'categoryLabel']) {
        assert.ok(project[field][locale].trim(), `${project.id}.${field}.${locale}`);
      }
      assert.ok(project.details[locale].length >= 2);
    }
  }
});

test('discipline filters retain the relevant projects and an all-projects reset', () => {
  assert.equal(filterProjects(projects, 'all').length, 5);
  assert.ok(filterProjects(projects, 'data').some(project => project.id === 'superstore'));
  assert.ok(filterProjects(projects, 'web').some(project => project.id === 'battery'));
  assert.ok(filterProjects(projects, 'ai').some(project => project.id === 'travel'));
  assert.deepEqual(filterProjects(projects, 'invalid'), []);
});

test('project links are secure and the selected award projects are mapped correctly', () => {
  for (const project of projects) {
    assert.equal(new URL(project.source).protocol, 'https:');
    if (project.demo) assert.equal(new URL(project.demo).protocol, 'https:');
  }
  assert.match(projects.find(project => project.id === 'ganh').source, /HquanhocUIT\/GanhMuuSinh/);
  assert.match(projects.find(project => project.id === 'area').source, /icebearhoho\/Cellaxnet/);
});
