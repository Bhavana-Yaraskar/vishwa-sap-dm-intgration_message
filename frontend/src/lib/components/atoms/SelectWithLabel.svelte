<script lang="ts">
    import type { SelectProps } from '$lib/types/ui';
    
    /**
     * Select dropdown with associated label
     */
    let { id, value = $bindable(), label, options }: SelectProps = $props();
</script>

<div class="select-with-label">
    <label for={id}>{label}</label>
    <select {id} bind:value>
        {#each options as option}
            <option value={option.value}>{option.label}</option>
        {/each}
    </select>
</div>

<style>
    .select-with-label {
        display: flex;
        align-items: center;
        gap: 6px;
    }

    select {
        margin: 0;
    }

    label {
        margin: 0;
    }
</style>
