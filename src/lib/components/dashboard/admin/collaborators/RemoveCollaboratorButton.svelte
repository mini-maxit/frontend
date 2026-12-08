<script lang="ts">
  import * as Dialog from '#lib/components/ui/dialog/index.js';
  import { showApiError } from '#lib/errors/backend-error.js';
  import { Button } from '#lib/components/ui/button/index.js';
  import X from '@lucide/svelte/icons/x';
  import { toast } from 'svelte-sonner';
  import * as m from '#lib/paraglide/messages.js';
  import { Permission, ResourceType } from '#lib/dto/accessControl.js';
  import { getAccessControlInstance } from '#lib/services/index.js';
  import { collaboratorTexts } from './texts.js';

  interface Props {
    resourceType: ResourceType;
    resourceId: number;
    userId: number;
    userName: string;
    targetPermission: Permission;
    currentUserPermission: Permission;
    onSuccess?: () => void;
  }

  let {
    resourceType,
    resourceId,
    userId,
    userName,
    targetPermission,
    currentUserPermission,
    onSuccess
  }: Props = $props();

  const accessControlService = getAccessControlInstance();

  let dialogOpen = $state(false);
  let isRemoving = $state(false);

  /**
   * Determines if the current user can remove the target collaborator.
   * - Editors cannot see or use this button at all
   * - Managers can remove editors and other managers (not owners)
   * - Owners can remove editors and managers (not other owners)
   */
  const canRemove = $derived.by(() => {
    // Editors cannot remove anyone
    if (currentUserPermission === Permission.Edit) {
      return false;
    }

    // Cannot remove owners
    if (targetPermission === Permission.Owner) {
      return false;
    }

    // Managers and owners can remove editors and managers
    return (
      currentUserPermission === Permission.Manage || currentUserPermission === Permission.Owner
    );
  });

  function handleCancel() {
    dialogOpen = false;
  }

  async function handleRemove(event: Event) {
    event.preventDefault();

    if (!accessControlService) {
      toast.error(m.collaborators_remove_error());
      return;
    }

    isRemoving = true;
    try {
      await accessControlService.deleteCollaborator(resourceType, resourceId, userId);
      toast.success(m.collaborators_remove_success());
      dialogOpen = false;
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Remove collaborator error:', error);
      showApiError(error, m.collaborators_remove_error());
    } finally {
      isRemoving = false;
    }
  }
</script>

{#if canRemove}
  <Button
    variant="ghost"
    size="icon"
    class="h-6 w-6 text-muted-foreground hover:text-foreground"
    onclick={() => (dialogOpen = true)}
    title={m.collaborators_remove_title()}
  >
    <X class="h-4 w-4" />
  </Button>

  <Dialog.Root bind:open={dialogOpen}>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>{m.collaborators_remove_confirm_title()}</Dialog.Title>
        <Dialog.Description>
          {collaboratorTexts[resourceType].removeConfirmDescription({ userName })}
        </Dialog.Description>
      </Dialog.Header>

      <form onsubmit={handleRemove}>
        <Dialog.Footer>
          <Button type="button" variant="outline" onclick={handleCancel} disabled={isRemoving}>
            {m.collaborators_remove_cancel()}
          </Button>
          <Button type="submit" variant="default" disabled={isRemoving}>
            {isRemoving ? 'Removing...' : m.collaborators_remove_confirm()}
          </Button>
        </Dialog.Footer>
      </form>
    </Dialog.Content>
  </Dialog.Root>
{/if}
