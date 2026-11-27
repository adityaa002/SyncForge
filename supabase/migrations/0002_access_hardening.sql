create or replace function public.is_workspace_member(wid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspaces w
    where w.id = wid
      and (w.expires_at is null or w.expires_at > now())
      and (
        w.owner_id = auth.uid()
        or exists (
          select 1
          from public.workspace_members m
          where m.workspace_id = w.id
            and m.user_id = auth.uid()
        )
      )
  );
$$;

create or replace function public.can_edit_workspace(wid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspaces w
    where w.id = wid
      and (w.expires_at is null or w.expires_at > now())
      and (
        w.owner_id = auth.uid()
        or exists (
          select 1
          from public.workspace_members m
          where m.workspace_id = w.id
            and m.user_id = auth.uid()
            and m.role = 'editor'
        )
      )
  );
$$;

drop policy if exists "workspace members read" on public.workspaces;
create policy "workspace members read"
  on public.workspaces for select
  using (public.is_workspace_member(id));

drop policy if exists "workspace owner update" on public.workspaces;
create policy "workspace owner update"
  on public.workspaces for update
  using (owner_id = auth.uid() and public.is_workspace_member(id))
  with check (owner_id = auth.uid());

drop policy if exists "activity insert" on public.workspace_activity;
create policy "activity insert"
  on public.workspace_activity for insert
  with check (
    public.can_edit_workspace(workspace_id)
    and actor_id = auth.uid()
  );