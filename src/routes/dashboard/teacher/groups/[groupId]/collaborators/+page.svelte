<script lang="ts">
  import { page } from '$app/state';
  import { CollaboratorsManager } from '#lib/components/dashboard/admin/collaborators/index.js';
  import { ResourceType } from '#lib/dto/accessControl.js';
</script>

<CollaboratorsManager resourceType={ResourceType.Groups} resourceId={Number(page.params.groupId)} />
