<script lang="ts">
  import { untrack } from 'svelte';
  import { superForm, defaults } from 'sveltekit-superforms';
  import { showApiError } from '#lib/errors/backend-error.js';
  import { valibot } from 'sveltekit-superforms/adapters';
  import { UpdateUserSchema } from '#lib/schemas/index.js';
  import { getUserManagementInstance } from '#lib/services/index.js';
  import { toast } from 'svelte-sonner';
  import * as m from '#lib/paraglide/messages.js';
  import type { User } from '#lib/dto/user.js';
  import { UserRole } from '#lib/dto/jwt.js';
  import { Button } from '#lib/components/ui/button/index.js';
  import { Input } from '#lib/components/ui/input/index.js';
  import { Label } from '#lib/components/ui/label/index.js';
  import * as Dialog from '#lib/components/ui/dialog/index.js';
  import * as Select from '#lib/components/ui/select/index.js';

  interface Props {
    open: boolean;
    user: User | null;
    onSuccess: () => void;
  }

  let { open = $bindable(), user, onSuccess }: Props = $props();

  const userManagementService = getUserManagementInstance();

  // Initialize superform for SPA mode with client-side validation
  const { form, errors, enhance, submitting, reset } = superForm(
    defaults(valibot(UpdateUserSchema)),
    {
      id: 'edit-user',
      validators: valibot(UpdateUserSchema),
      SPA: true,
      dataType: 'json',
      resetForm: false,
      async onUpdate({ form }) {
        if (!userManagementService || !form.valid) return;

        try {
          const result = await userManagementService.updateUser(form.data.userId, {
            name: form.data.name,
            surname: form.data.surname,
            email: form.data.email,
            role: form.data.role as UserRole
          });

          if (result.success) {
            toast.success(m.admin_users_edit_success());
            open = false;
            onSuccess();
          } else {
            toast.error(result.error || m.admin_users_edit_error());
          }
        } catch (error) {
          console.error('Update user error:', error);
          showApiError(error, m.admin_users_edit_error());
        }
      }
    }
  );

  // The dialog is mounted before any user is picked, so load the selected user's
  // current values every time it opens.
  $effect(() => {
    if (open && user) {
      const current = {
        userId: user.id,
        name: user.name,
        surname: user.surname,
        email: user.email,
        role: user.role
      };
      untrack(() => reset({ newState: current }));
    }
  });

  const roleOptions = [
    { value: UserRole.Student, label: m.admin_users_role_student() },
    { value: UserRole.Teacher, label: m.admin_users_role_teacher() },
    { value: UserRole.Admin, label: m.admin_users_role_admin() }
  ];

  const selectedRoleLabel = $derived.by(() => {
    const option = roleOptions.find((opt) => opt.value === $form.role);
    return option?.label || m.admin_users_filter_role_label();
  });

  function handleCancel() {
    open = false;
  }

  // Generated password lives only in memory and is dropped when the dialog closes.
  let newPassword = $state<string | null>(null);
  let resetting = $state(false);

  $effect(() => {
    if (!open) newPassword = null;
  });

  async function handleResetPassword() {
    if (!userManagementService || !user) return;
    if (!confirm(m.admin_users_reset_password_confirm())) return;
    resetting = true;
    try {
      const result = await userManagementService.resetPassword(user.id);
      if (result.success && result.data) {
        newPassword = result.data;
        toast.success(m.admin_users_reset_password_success());
      } else {
        toast.error(result.error || m.admin_users_reset_password_error());
      }
    } catch (error) {
      showApiError(error, m.admin_users_reset_password_error());
    } finally {
      resetting = false;
    }
  }

  async function copyPassword() {
    if (!newPassword) return;
    await navigator.clipboard.writeText(newPassword);
    toast.success(m.admin_users_reset_password_copied());
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{m.admin_users_edit_dialog_title()}</Dialog.Title>
      <Dialog.Description>
        {m.admin_users_edit_dialog_description()}
      </Dialog.Description>
    </Dialog.Header>

    {#if user}
      <form method="POST" use:enhance class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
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

        <div class="space-y-2">
          <Label for="role">{m.admin_registration_requests_role()}</Label>
          <Select.Root
            type="single"
            value={$form.role}
            onValueChange={(value) => {
              if (value) {
                $form.role = value as UserRole;
              }
            }}
            disabled={$submitting}
          >
            <Select.Trigger id="role" class="w-full">
              {selectedRoleLabel}
            </Select.Trigger>
            <Select.Content>
              {#each roleOptions as role (role.value)}
                <Select.Item value={role.value}>
                  {role.label}
                </Select.Item>
              {/each}
            </Select.Content>
          </Select.Root>
          {#if $errors.role}
            <p class="text-sm text-destructive">{$errors.role}</p>
          {/if}
        </div>

        <div class="space-y-2 border-t pt-4">
          <Label>{m.admin_users_reset_password_title()}</Label>
          {#if newPassword}
            <p class="text-sm text-muted-foreground">{m.admin_users_reset_password_once()}</p>
            <div class="flex gap-2">
              <Input
                readonly
                value={newPassword}
                class="font-mono"
                onfocus={(e) => e.currentTarget.select()}
              />
              <Button type="button" variant="outline" onclick={copyPassword}>
                {m.admin_users_reset_password_copy()}
              </Button>
            </div>
          {:else}
            <p class="text-sm text-muted-foreground">
              {m.admin_users_reset_password_description()}
            </p>
            <Button
              type="button"
              variant="destructive"
              onclick={handleResetPassword}
              disabled={resetting || $submitting}
            >
              {m.admin_users_reset_password_button()}
            </Button>
          {/if}
        </div>

        <Dialog.Footer>
          <Button type="button" variant="outline" onclick={handleCancel} disabled={$submitting}>
            {m.admin_contests_form_cancel()}
          </Button>
          <Button type="submit" disabled={$submitting}>
            {$submitting ? 'Saving...' : m.admin_tasks_save_changes()}
          </Button>
        </Dialog.Footer>
      </form>
    {/if}
  </Dialog.Content>
</Dialog.Root>
