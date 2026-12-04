begin;
alter table public.smkh_testimonials add column testimonial_date date;
grant select (testimonial_date) on public.smkh_testimonials to anon;
commit;
