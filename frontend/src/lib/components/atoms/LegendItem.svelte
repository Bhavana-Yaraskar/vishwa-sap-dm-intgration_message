<script lang="ts">
    import type { LegendItemProps } from '$lib/types/ui';
    
    /**
     * Legend item with different status variants
     */
    let { text, variant = 'default' }: LegendItemProps = $props();
</script>

<span class="legend-item {variant}">{text}</span>

<style>
    .legend-item {
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 0.85em;
    }

    .missing {
        background-color: #ffcccc;
        color: #cc0000;
    }

    .count-differs {
        background-color: #ffe0cc;
        color: #cc5500;
    }

    .component-differs {
        background-color: #e8f4f8;
        color: #0c5460;
        border-left: 3px solid #17a2b8;
    }

    .different {
        background-color: #fff3cd;
        color: #856404;
        border-left: 3px solid #ffc107;
    }
</style>
