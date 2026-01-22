<script lang="ts">
    import type { ProcessFlowNameProps } from '$lib/types/ui';
    
    /**
     * Process flow name display
     */
    let { name }: ProcessFlowNameProps = $props();
</script>

<span class="process-flow-name">{name}</span>

<style>
    .process-flow-name {
        font-weight: 500;
    }
</style>
