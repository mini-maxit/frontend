<script lang="ts">
  import { CollaboratorsManager } from '#lib/components/dashboard/admin/collaborators/index.js';
  import { ResourceType } from '#lib/dto/accessControl.js';

  interface Props {
    data: {
      contestId: number;
    };
  }

  let { data }: Props = $props();
</script>

<CollaboratorsManager resourceType={ResourceType.Contests} resourceId={data.contestId} />
