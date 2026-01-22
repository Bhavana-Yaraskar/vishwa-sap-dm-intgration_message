<script lang="ts">
    import type { ProcessFlowDescProps } from '$lib/types/ui';
    
    /**
     * Process flow description display
     */
    let { text }: ProcessFlowDescProps = $props();
</script>

{#if text}
    <span class="process-flow-desc">- {text}</span>
{/if}

<style>
    .process-flow-desc {
        margin-left: 6px;
        font-size: 0.9em;
        color: #666;
    }
</style>
