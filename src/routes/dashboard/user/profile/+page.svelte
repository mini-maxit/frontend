<script lang="ts">
  import UserInfoCard from '#lib/components/dashboard/profile/UserInfoCard.svelte';
  import ChangePasswordDialog from '#lib/components/dashboard/profile/ChangePasswordDialog.svelte';
  import { Button } from '#lib/components/ui/button/index.js';
  import { localizeHref } from '#lib/paraglide/runtime.js';
  import { AppRoutes } from '#lib/routes.js';
  import Lock from '@lucide/svelte/icons/lock';
  import UserCog from '@lucide/svelte/icons/user-cog';
  import { userStore } from '#lib/stores/user-store.svelte.js';
  import * as m from '#lib/paraglide/messages.js';
  import { buildDocumentTitle } from '#lib/title.js';

  let showChangePasswordDialog = $state(false);

  const user = $derived(userStore.getUserUnsafe());
  const documentTitle = $derived(
    user ? buildDocumentTitle(`${user.name} ${user.surname}`, m.title_type_profile()) : ''
  );
</script>

<svelte:head>
  {#if user}
    <title>{documentTitle}</title>
  {/if}
</svelte:head>

<div class="space-y-8 p-4 sm:p-6 lg:p-8">
  <!-- Page Header -->
  <div class="flex flex-wrap items-end justify-between gap-4">
    <div class="space-y-2">
      <h1 class="text-4xl font-bold tracking-tight text-foreground">{m.profile_page_title()}</h1>
      <p class="text-lg text-muted-foreground">{m.profile_page_description()}</p>
    </div>
    <div class="flex flex-wrap gap-2">
      <Button href={localizeHref(AppRoutes.UserProfileEdit)}>
        <UserCog />
        {m.profile_edit_profile()}
      </Button>
      <Button variant="outline" onclick={() => (showChangePasswordDialog = true)}>
        <Lock />
        {m.profile_change_password()}
      </Button>
    </div>
  </div>

  <div class="max-w-2xl">
    <UserInfoCard {user} />
  </div>
</div>

<ChangePasswordDialog
  bind:open={showChangePasswordDialog}
  onOpenChange={(open) => (showChangePasswordDialog = open)}
/>
