-- Remove disposable acceptance records from public discovery without deleting
-- their audit history. This is intentionally exact and is a no-op on a clean
-- database or when a legitimate record does not use both placeholder values.
update public.blog_articles
set status = 'archived',
    published_at = null
where slug = 'test'
  and lower(trim(title)) = 'test'
  and status = 'published';

update public.portfolio_projects
set status = 'archived',
    published_at = null
where slug = 'test'
  and lower(trim(title)) = 'test'
  and status = 'published';

update public.team_members
set status = 'draft'
where slug = 'test'
  and lower(trim(name)) = 'test'
  and status = 'published';
