<script lang="ts">
    import type { CheckboxProps } from '$lib/types/ui';
    
    /**
     * Checkbox with associated label
     */
    let { id, checked = $bindable(), label }: CheckboxProps = $props();
</script>

<div class="checkbox-with-label">
    <input type="checkbox" {id} bind:checked>
    <label for={id}>{label}</label>
</div>

<style>
    .checkbox-with-label {
        display: flex;
        align-items: center;
        gap: 6px;
    }

    input[type="checkbox"] {
        margin: 0;
    }

    label {
        margin: 0;
    }
</style>
