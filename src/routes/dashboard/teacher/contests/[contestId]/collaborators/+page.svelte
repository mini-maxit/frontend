<script lang="ts">
  import { formatUserName } from '#lib/utils/user.js';
  import { userStore } from '#lib/stores/user-store.svelte.js';
  import { UserRole } from '#lib/dto/jwt.js';
  import {
    LoadingSpinner,
    ErrorCard,
    EmptyState,
    BackButton,
    PermissionLevelsInfo
  } from '#lib/components/common/index.js';
  import { createParameterizedQuery } from '#lib/utils/query.svelte.js';
  import { getAccessControlInstance } from '#lib/services/index.js';
  import {
    AddContestCollaboratorButton,
    ContestCollaboratorPermissionEditor,
    RemoveContestCollaboratorButton
  } from '#lib/components/dashboard/admin/contests/index.js';
  import * as Table from '#lib/components/ui/table/index.js';
  import Users from '@lucide/svelte/icons/users';
  import * as m from '#lib/paraglide/messages.js';
  import { formatDistanceToNow } from 'date-fns';
  import { Permission, ResourceType, type Collaborator } from '#lib/dto/accessControl.js';
  import type { PaginatedData } from '#lib/dto/response.js';
  import type { User } from '#lib/dto/user.js';

  interface Props {
    data: {
      contestId: number;
    };
  }

  let { data }: Props = $props();
  const contestId = $derived(data.contestId);
  const currentUser = $derived(userStore.getUserUnsafe());
  const accessControlService = getAccessControlInstance();

  const collaboratorsQuery = createParameterizedQuery(
    () => contestId,
    async (id) => {
      if (!accessControlService) throw new Error('Service unavailable');
      const result = await accessControlService.getCollaborators(ResourceType.Contests, id);
      if (!result.success) throw new Error(result.error || 'Failed to fetch collaborators');
      return result.data ?? [];
    }
  );

  const assignableUsersQuery = createParameterizedQuery(
    () => contestId,
    async (id): Promise<PaginatedData<User>> => {
      if (!accessControlService) throw new Error('Service unavailable');
      const result = await accessControlService.getAssignableUsers(ResourceType.Contests, id);
      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to fetch assignable users');
      }
      return result.data;
    }
  );

  // Get current user's permission level
  const currentUserPermission = $derived.by(() => {
    if (!collaboratorsQuery.current) return Permission.Edit;
    const currentUserCollaborator = collaboratorsQuery.current.find(
      (c: Collaborator) => c.userId === currentUser.id
    );
    const own = currentUserCollaborator?.permission;
    if (own === Permission.Owner) return Permission.Owner;
    // Admins pass every Manage check on the backend, collaborator or not
    if (currentUser.role === UserRole.Admin) return Permission.Manage;
    return own ?? Permission.Edit;
  });

  // Check if current user has manage or owner permission (can edit other collaborators)
  const canEditCollaborators = $derived(
    currentUserPermission === Permission.Manage || currentUserPermission === Permission.Owner
  );
</script>

<div class="space-y-6">
  <BackButton href="/dashboard/teacher/contests" />
  <div class="flex items-center justify-between">
    <h1 class="text-3xl font-bold text-foreground">
      {m.contest_collaborators_page_title({ contestId: data.contestId.toString() })}
    </h1>
  </div>

  <PermissionLevelsInfo resource="contest" />

  <!-- Quick Actions Section -->
  <div class="space-y-4">
    <h2 class="text-2xl font-bold text-foreground">{m.admin_contests_quick_actions()}</h2>

    <div class="flex flex-wrap gap-2">
      <AddContestCollaboratorButton
        {contestId}
        users={assignableUsersQuery.current ?? undefined}
        usersLoading={assignableUsersQuery.loading}
        usersError={assignableUsersQuery.error}
        onSuccess={() => {
          collaboratorsQuery.refresh();
          assignableUsersQuery.refresh();
        }}
      />
    </div>
  </div>

  <!-- Collaborators List Section -->
  <div class="space-y-4">
    <h2 class="text-2xl font-bold text-foreground">{m.contest_collaborators_title()}</h2>

    {#if collaboratorsQuery.error}
      <ErrorCard
        title={m.contest_collaborators_load_error()}
        error={collaboratorsQuery.error}
        onRetry={() => collaboratorsQuery.refresh()}
      />
    {:else if collaboratorsQuery.loading}
      <LoadingSpinner message={m.contest_collaborators_loading()} />
    {:else if collaboratorsQuery.current && collaboratorsQuery.current.length === 0}
      <EmptyState
        title={m.contest_collaborators_no_collaborators_title()}
        description={m.contest_collaborators_no_collaborators_description()}
        icon={Users}
      />
    {:else if collaboratorsQuery.current}
      <Table.Root>
        <Table.Header>
          <Table.Row class="hover:[&,&>svelte-css-wrapper]:[&>th,td]:bg-transparent">
            <Table.Head>{m.contest_collaborators_name()}</Table.Head>
            <Table.Head class="hidden md:table-cell">{m.contest_collaborators_email()}</Table.Head>
            <Table.Head>{m.contest_collaborators_permission()}</Table.Head>
            <Table.Head class="hidden lg:table-cell">{m.contest_collaborators_added()}</Table.Head>
            <Table.Head class="text-right">{m.contest_collaborators_actions()}</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {#each collaboratorsQuery.current as collaborator (collaborator.userId)}
            {@const userName = formatUserName({
              name: collaborator.firstName,
              surname: collaborator.lastName
            })}
            <Table.Row class="hover:[&,&>svelte-css-wrapper]:[&>th,td]:bg-transparent">
              <Table.Cell>
                <span class="block max-w-[240px] truncate font-medium" title={userName}
                  >{userName}</span
                >
              </Table.Cell>
              <Table.Cell class="hidden md:table-cell">
                <span
                  class="block max-w-[240px] truncate text-muted-foreground"
                  title={collaborator.userEmail}>{collaborator.userEmail}</span
                >
              </Table.Cell>
              <Table.Cell>
                <ContestCollaboratorPermissionEditor
                  {contestId}
                  userId={collaborator.userId}
                  {userName}
                  currentPermission={collaborator.permission}
                  canEdit={canEditCollaborators}
                  onSuccess={() => collaboratorsQuery.refresh()}
                />
              </Table.Cell>
              <Table.Cell class="hidden text-muted-foreground lg:table-cell">
                {formatDistanceToNow(new Date(collaborator.addedAt), { addSuffix: true })}
              </Table.Cell>
              <Table.Cell class="text-right">
                <RemoveContestCollaboratorButton
                  {contestId}
                  userId={collaborator.userId}
                  {userName}
                  targetPermission={collaborator.permission}
                  {currentUserPermission}
                  onSuccess={() => {
                    collaboratorsQuery.refresh();
                    assignableUsersQuery.refresh();
                  }}
                />
              </Table.Cell>
            </Table.Row>
          {/each}
        </Table.Body>
      </Table.Root>
    {/if}
  </div>
</div>
