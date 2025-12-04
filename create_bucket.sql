insert into storage.buckets (id, name, public)
values ('files', 'files', true)
on conflict (id) do nothing;

