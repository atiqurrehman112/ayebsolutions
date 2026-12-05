begin;

alter table public.founder_profile
  add column if not exists cta_label text,
  add column if not exists cta_url text;

alter table public.founder_profile
  add constraint founder_profile_cta_label_length check (cta_label is null or char_length(cta_label) <= 80),
  add constraint founder_profile_cta_url_length check (cta_url is null or char_length(cta_url) <= 500);

alter table public.portfolio_projects
  add column if not exists client_name text,
  add column if not exists client_industry text,
  add column if not exists client_location text,
  add column if not exists is_confidential boolean not null default false,
  add column if not exists live_url text,
  add column if not exists github_url text,
  add column if not exists case_study_url text,
  add column if not exists demo_video_url text,
  add column if not exists client_challenge text,
  add column if not exists our_solution text,
  add column if not exists development_process text,
  add column if not exists key_features text[] not null default '{}',
  add column if not exists technical_highlights text[] not null default '{}',
  add column if not exists integrations text[] not null default '{}',
  add column if not exists security_considerations text,
  add column if not exists services_delivered text[] not null default '{}',
  add column if not exists result_metrics jsonb not null default '[]'::jsonb,
  add column if not exists start_date date,
  add column if not exists completion_date date,
  add column if not exists duration text,
  add column if not exists canonical_url text,
  add column if not exists featured_media_id uuid references public.media_library(id) on delete set null,
  add column if not exists hero_media_id uuid references public.media_library(id) on delete set null,
  add column if not exists open_graph_media_id uuid references public.media_library(id) on delete set null;

update public.portfolio_projects set client_challenge = challenge where client_challenge is null and challenge is not null;
update public.portfolio_projects set our_solution = solution where our_solution is null and solution is not null;

alter table public.portfolio_projects
  add constraint portfolio_client_name_length check (client_name is null or char_length(client_name) <= 180),
  add constraint portfolio_client_industry_length check (client_industry is null or char_length(client_industry) <= 140),
  add constraint portfolio_client_location_length check (client_location is null or char_length(client_location) <= 180),
  add constraint portfolio_urls_length check ((live_url is null or char_length(live_url) <= 500) and (github_url is null or char_length(github_url) <= 500) and (case_study_url is null or char_length(case_study_url) <= 500) and (demo_video_url is null or char_length(demo_video_url) <= 500) and (canonical_url is null or char_length(canonical_url) <= 500)),
  add constraint portfolio_story_length check ((client_challenge is null or char_length(client_challenge) <= 10000) and (our_solution is null or char_length(our_solution) <= 10000) and (development_process is null or char_length(development_process) <= 10000) and (security_considerations is null or char_length(security_considerations) <= 5000)),
  add constraint portfolio_result_metrics_array check (jsonb_typeof(result_metrics) = 'array'),
  add constraint portfolio_duration_length check (duration is null or char_length(duration) <= 120),
  add constraint portfolio_dates_order check (start_date is null or completion_date is null or completion_date >= start_date);

alter table public.portfolio_project_media add column if not exists media_role text not null default 'gallery';
alter table public.portfolio_project_media add constraint portfolio_media_role_check check (media_role in ('gallery', 'screenshot', 'mobile', 'desktop', 'before', 'after'));

create index if not exists portfolio_featured_media_idx on public.portfolio_projects(featured_media_id) where featured_media_id is not null;
create index if not exists portfolio_hero_media_idx on public.portfolio_projects(hero_media_id) where hero_media_id is not null;
create index if not exists portfolio_og_media_idx on public.portfolio_projects(open_graph_media_id) where open_graph_media_id is not null;
create index if not exists portfolio_media_role_order_idx on public.portfolio_project_media(project_id, media_role, sort_order);

commit;
