<script lang="ts">
  import { formatUserName } from '#lib/utils/user.js';
  import { userStore } from '#lib/stores/user-store.svelte.js';
  import { getEffectivePermission, canManageCollaborators } from '#lib/utils/accessControl.js';
  import {
    LoadingSpinner,
    ErrorCard,
    EmptyState,
    BackButton,
    PermissionLevelsInfo
  } from '#lib/components/common/index.js';
  import { createParameterizedQuery } from '#lib/utils/query.svelte.js';
  import { getAccessControlInstance } from '#lib/services/index.js';
  import AddCollaboratorButton from './AddCollaboratorButton.svelte';
  import CollaboratorPermissionEditor from './CollaboratorPermissionEditor.svelte';
  import RemoveCollaboratorButton from './RemoveCollaboratorButton.svelte';
  import { collaboratorTexts } from './texts.js';
  import * as Table from '#lib/components/ui/table/index.js';
  import Users from '@lucide/svelte/icons/users';
  import * as m from '#lib/paraglide/messages.js';
  import { formatDistanceToNow } from 'date-fns';
  import { ResourceType } from '#lib/dto/accessControl.js';
  import type { PaginatedData } from '#lib/dto/response.js';
  import type { User } from '#lib/dto/user.js';

  interface Props {
    resourceType: ResourceType;
    resourceId: number;
  }

  let { resourceType, resourceId }: Props = $props();
  const texts = $derived(collaboratorTexts[resourceType]);
  const accessControlService = getAccessControlInstance();

  const collaboratorsQuery = createParameterizedQuery(
    () => resourceId,
    async (id) => {
      if (!accessControlService) throw new Error('Service unavailable');
      const result = await accessControlService.getCollaborators(resourceType, id);
      if (!result.success) throw new Error(result.error || 'Failed to fetch collaborators');
      return result.data ?? [];
    }
  );

  const assignableUsersQuery = createParameterizedQuery(
    () => resourceId,
    async (id): Promise<PaginatedData<User>> => {
      if (!accessControlService) throw new Error('Service unavailable');
      const result = await accessControlService.getAssignableUsers(resourceType, id);
      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to fetch assignable users');
      }
      return result.data;
    }
  );

  const currentUserPermission = $derived(
    getEffectivePermission(collaboratorsQuery.current, userStore.getUserUnsafe())
  );
  const canEditCollaborators = $derived(canManageCollaborators(currentUserPermission));
</script>

<div class="space-y-6">
  <BackButton href={texts.backHref} />
  <div class="flex items-center justify-between">
    <h1 class="text-3xl font-bold text-foreground">
      {texts.pageTitle(resourceId)}
    </h1>
  </div>

  <PermissionLevelsInfo resource={texts.info} />

  <!-- Quick Actions Section -->
  <div class="space-y-4">
    <h2 class="text-2xl font-bold text-foreground">{m.admin_contests_quick_actions()}</h2>

    <div class="flex flex-wrap gap-2">
      <AddCollaboratorButton
        {resourceType}
        {resourceId}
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
    <h2 class="text-2xl font-bold text-foreground">{texts.title()}</h2>

    {#if collaboratorsQuery.error}
      <ErrorCard
        title={m.collaborators_load_error()}
        error={collaboratorsQuery.error}
        onRetry={() => collaboratorsQuery.refresh()}
      />
    {:else if collaboratorsQuery.loading}
      <LoadingSpinner message={m.collaborators_loading()} />
    {:else if collaboratorsQuery.current && collaboratorsQuery.current.length === 0}
      <EmptyState
        title={m.collaborators_no_collaborators_title()}
        description={texts.emptyDescription()}
        icon={Users}
      />
    {:else if collaboratorsQuery.current}
      <Table.Root>
        <Table.Header>
          <Table.Row class="hover:[&,&>svelte-css-wrapper]:[&>th,td]:bg-transparent">
            <Table.Head>{m.collaborators_name()}</Table.Head>
            <Table.Head class="hidden md:table-cell">{m.collaborators_email()}</Table.Head>
            <Table.Head>{m.collaborators_permission()}</Table.Head>
            <Table.Head class="hidden lg:table-cell">{m.collaborators_added()}</Table.Head>
            <Table.Head class="text-right">{m.collaborators_actions()}</Table.Head>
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
                <CollaboratorPermissionEditor
                  {resourceType}
                  {resourceId}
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
                <RemoveCollaboratorButton
                  {resourceType}
                  {resourceId}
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
