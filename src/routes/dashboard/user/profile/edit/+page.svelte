<script lang="ts">
  import { goto } from '$app/navigation';
  import { superForm, defaults } from 'sveltekit-superforms';
  import { valibot } from 'sveltekit-superforms/adapters';
  import { toast } from 'svelte-sonner';
  import { UpdateProfileSchema } from '#lib/schemas/index.js';
  import { getUserManagementInstance } from '#lib/services/index.js';
  import { showApiError } from '#lib/errors/backend-error.js';
  import { userStore } from '#lib/stores/user-store.svelte.js';
  import { localizeHref } from '#lib/paraglide/runtime.js';
  import { AppRoutes } from '#lib/routes.js';
  import { buildDocumentTitle } from '#lib/title.js';
  import * as m from '#lib/paraglide/messages.js';
  import { Button } from '#lib/components/ui/button/index.js';
  import { Input } from '#lib/components/ui/input/index.js';
  import { Label } from '#lib/components/ui/label/index.js';
  import * as Card from '#lib/components/ui/card/index.js';

  // Dashboard layout renders children only once the user is loaded.
  const user = userStore.getUserUnsafe();
  const userManagementService = getUserManagementInstance();
  const profileHref = localizeHref(AppRoutes.UserProfile);

  const { form, errors, enhance, submitting } = superForm(
    defaults(
      { name: user.name, surname: user.surname, email: user.email },
      valibot(UpdateProfileSchema)
    ),
    {
      id: 'edit-profile',
      validators: valibot(UpdateProfileSchema),
      SPA: true,
      dataType: 'json',
      resetForm: false,
      async onUpdate({ form }) {
        if (!userManagementService || !form.valid) return;
        try {
          const result = await userManagementService.updateUser(user.id, form.data);
          if (result.success) {
            userStore.setUser({ ...user, ...form.data });
            toast.success(m.profile_edit_success());
            await goto(profileHref);
          } else {
            toast.error(result.error || m.profile_edit_error());
          }
        } catch (error) {
          showApiError(error, m.profile_edit_error());
        }
      }
    }
  );
</script>

<svelte:head>
  <title>{buildDocumentTitle(m.profile_edit_profile(), m.title_type_profile())}</title>
</svelte:head>

<div class="space-y-8 p-4 sm:p-6 lg:p-8">
  <div class="space-y-2">
    <h1 class="text-4xl font-bold tracking-tight text-foreground">{m.profile_edit_profile()}</h1>
    <p class="text-lg text-muted-foreground">{m.profile_edit_page_description()}</p>
  </div>

  <Card.Root class="max-w-2xl">
    <Card.Content>
      <form method="POST" use:enhance class="space-y-4">
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-2">
            <Label for="name">{m.register_name_label()}</Label>
            <Input
              id="name"
              name="name"
              type="text"
              bind:value={$form.name}
              disabled={$submitting}
              aria-invalid={$errors.name ? 'true' : undefined}
              placeholder={m.register_name_placeholder()}
            />
            {#if $errors.name}
              <p class="text-sm text-destructive">{$errors.name}</p>
            {/if}
          </div>

          <div class="space-y-2">
            <Label for="surname">{m.register_surname_label()}</Label>
            <Input
              id="surname"
              name="surname"
              type="text"
              bind:value={$form.surname}
              disabled={$submitting}
              aria-invalid={$errors.surname ? 'true' : undefined}
              placeholder={m.register_surname_placeholder()}
            />
            {#if $errors.surname}
              <p class="text-sm text-destructive">{$errors.surname}</p>
            {/if}
          </div>
        </div>

        <div class="space-y-2">
          <Label for="email">{m.register_email_label()}</Label>
          <Input
            id="email"
            name="email"
            type="email"
            bind:value={$form.email}
            disabled={$submitting}
            aria-invalid={$errors.email ? 'true' : undefined}
            placeholder={m.register_email_placeholder()}
          />
          {#if $errors.email}
            <p class="text-sm text-destructive">{$errors.email}</p>
          {/if}
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <Button href={profileHref} variant="outline">{m.profile_edit_cancel()}</Button>
          <Button type="submit" disabled={$submitting}>
            {$submitting ? m.profile_edit_saving() : m.profile_edit_save()}
          </Button>
        </div>
      </form>
    </Card.Content>
  </Card.Root>
</div>
