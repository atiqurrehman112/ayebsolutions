create or replace function public.search_public_content(
  p_query text,
  p_types text[] default null,
  p_limit integer default 12,
  p_offset integer default 0
)
returns jsonb
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
with public_content as (
  select
    article.id,
    'blog'::text as result_type,
    article.title,
    '/blog/' || article.slug as url,
    article.excerpt as excerpt,
    concat_ws(' ', article.title, article.description, article.excerpt, article.search_text, array_to_string(article.keywords, ' ')) as searchable_text,
    media.secure_url as image_url,
    media.alt as image_alt,
    media.width as image_width,
    media.height as image_height,
    article.published_at,
    1 as type_rank
  from public.blog_articles article
  left join public.media_library media
    on media.id = article.featured_media_id
    and media.status = 'published'
    and media.visibility = 'public'
  where article.status = 'published'

  union all

  select
    project.id,
    'portfolio'::text,
    project.title,
    '/portfolio/' || project.slug,
    project.summary,
    concat_ws(' ', project.title, project.summary, project.challenge, project.solution, array_to_string(project.technologies, ' '), project.content::text, array_to_string(project.results, ' ')),
    project_image.secure_url,
    project_image.alt,
    project_image.width,
    project_image.height,
    project.published_at,
    2
  from public.portfolio_projects project
  left join lateral (
    select media.secure_url, media.alt, media.width, media.height
    from public.portfolio_project_media link
    join public.media_library media on media.id = link.media_id
    where link.project_id = project.id
      and media.status = 'published'
      and media.visibility = 'public'
    order by link.sort_order, media.id
    limit 1
  ) project_image on true
  where project.status = 'published'

  union all

  select
    service.id,
    'service'::text,
    service.title,
    '/services/' || service.slug,
    service.summary,
    concat_ws(' ', service.title, service.summary, service.description, array_to_string(service.keywords, ' '), array_to_string(service.features, ' '), array_to_string(service.technologies, ' ')),
    service_image.secure_url,
    service_image.alt,
    service_image.width,
    service_image.height,
    null::timestamptz,
    3
  from public.services service
  left join lateral (
    select media.secure_url, media.alt, media.width, media.height
    from public.service_media link
    join public.media_library media on media.id = link.media_id
    where link.service_id = service.id
      and media.status = 'published'
      and media.visibility = 'public'
    order by link.sort_order, media.id
    limit 1
  ) service_image on true
  where service.status = 'published'

  union all

  select
    member.id,
    'team'::text,
    member.name,
    '/team#member-' || member.slug,
    member.short_bio,
    concat_ws(' ', member.name, member.role, member.department, member.short_bio, member.full_bio, array_to_string(member.skills, ' ')),
    media.secure_url,
    media.alt,
    media.width,
    media.height,
    null::timestamptz,
    4
  from public.team_members member
  left join public.media_library media
    on media.id = member.profile_image
    and media.status = 'published'
    and media.visibility = 'public'
  where member.status = 'published'

  union all

  select
    founder.id,
    'founder'::text,
    founder.full_name,
    '/team#founder',
    founder.short_introduction,
    concat_ws(' ', founder.full_name, founder.role_title, founder.professional_headline, founder.short_introduction, founder.biography, array_to_string(founder.skills, ' '), array_to_string(founder.technologies, ' '), founder.vision_statement, founder.mission_statement),
    media.secure_url,
    media.alt,
    media.width,
    media.height,
    null::timestamptz,
    5
  from public.founder_profile founder
  left join public.media_library media
    on media.id = founder.profile_photo
    and media.status = 'published'
    and media.visibility = 'public'
  where founder.singleton_key = true
    and founder.status = 'published'

  union all

  select
    testimonial.id,
    'testimonial'::text,
    coalesce(testimonial.company_name, testimonial.reviewer_name),
    '/testimonials#testimonial-' || testimonial.id,
    testimonial.quote,
    concat_ws(' ', testimonial.reviewer_name, testimonial.company_name, testimonial.reviewer_role, testimonial.quote, testimonial.industry),
    media.secure_url,
    media.alt,
    media.width,
    media.height,
    testimonial.published_at,
    6
  from public.testimonials testimonial
  left join public.media_library media
    on media.id = coalesce(testimonial.company_logo_media_id, testimonial.avatar_media_id)
    and media.status = 'published'
    and media.visibility = 'public'
  where testimonial.status = 'published'
    and testimonial.approval_status = 'approved'
    and testimonial.consent_verified = true
),
matched as (
  select *
  from public_content
  where char_length(trim(coalesce(p_query, ''))) >= 2
    and position(lower(trim(p_query)) in lower(searchable_text)) > 0
),
filtered as (
  select *
  from matched
  where p_types is null or result_type = any(p_types)
),
paged as (
  select *
  from filtered
  order by type_rank, published_at desc nulls last, title, id
  limit least(greatest(p_limit, 1), 48)
  offset greatest(p_offset, 0)
),
top_ranked as (
  select *, row_number() over (
    partition by result_type
    order by published_at desc nulls last, title, id
  ) as result_rank
  from matched
),
top_results as (
  select * from top_ranked where result_rank <= 2
),
type_counts as (
  select result_type, count(*)::integer as result_count
  from matched
  group by result_type
)
select jsonb_build_object(
  'results', coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', id,
        'type', result_type,
        'title', title,
        'url', url,
        'excerpt', excerpt,
        'image', case when image_url is null then null else jsonb_build_object(
          'url', image_url,
          'alt', coalesce(image_alt, title),
          'width', image_width,
          'height', image_height
        ) end,
        'publishedAt', published_at
      )
      order by type_rank, published_at desc nulls last, title, id
    )
    from paged
  ), '[]'::jsonb),
  'topResults', coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', id,
        'type', result_type,
        'title', title,
        'url', url,
        'excerpt', excerpt,
        'image', case when image_url is null then null else jsonb_build_object(
          'url', image_url,
          'alt', coalesce(image_alt, title),
          'width', image_width,
          'height', image_height
        ) end,
        'publishedAt', published_at
      )
      order by type_rank, published_at desc nulls last, title, id
    )
    from top_results
  ), '[]'::jsonb),
  'counts', coalesce((
    select jsonb_object_agg(result_type, result_count)
    from type_counts
  ), '{}'::jsonb),
  'total', (select count(*)::integer from filtered)
);
$$;

revoke all on function public.search_public_content(text, text[], integer, integer) from public;
grant execute on function public.search_public_content(text, text[], integer, integer) to anon, authenticated;

comment on function public.search_public_content(text, text[], integer, integer) is
  'Bounded security-invoker public search across published CMS projections only.';
