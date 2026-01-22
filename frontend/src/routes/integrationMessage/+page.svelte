<script lang="ts">
    import type { PageData } from './$types';
    import { onMount } from 'svelte';
    import 'flatpickr/dist/flatpickr.min.css';
    
    let { data }: { data: PageData } = $props();

    // Message type options
    const messageTypeOptions = [
        'Production Order Yield Confirmation',
        'Production Order Scrap Confirmation',
        'Order Download'
    ];

    // Status options
    const statusOptions = ['COMPLETED', 'FAILED'];

    // Plant options
    const plantOptions = ['7081', '7201', '7202', '7210', '7260', '7800', 'DCMLP', 'MX20', 'TR10', '7261'];

    // Selected filters
    let selectedMessageTypes = $state<string[]>([...messageTypeOptions]);
    let selectedStatuses = $state<string[]>([...statusOptions]);
    let selectedPlants = $state<string[]>([...plantOptions]);
    let showMessageTypeDropdown = $state(false);
    let showStatusDropdown = $state(false);
    let showPlantDropdown = $state(false);

    // Date filters
    let createdFrom = $state('');
    let createdTo = $state('');

    // Parse date-time in formats like DD-MM-YYYY HH:mm or DD/MM/YYYY HH:mm
    function parseCustomDateTime(input: string): Date | null {
        if (!input) return null;
        const trimmed = input.trim();
        // Accept separators '-', '/', or ' '
        const match = trimmed.match(/^(\d{2})[\-\/\s](\d{2})[\-\/\s](\d{4})\s+(\d{2}):(\d{2})$/);
        if (!match) return null;
        const [, dd, mm, yyyy, HH, MM] = match;
        const day = Number(dd);
        const month = Number(mm);
        const year = Number(yyyy);
        const hour = Number(HH);
        const minute = Number(MM);
        if (
            month < 1 || month > 12 ||
            day < 1 || day > 31 ||
            hour > 23 || minute > 59
        ) {
            return null;
        }
        const d = new Date(year, month - 1, day, hour, minute);
        return isNaN(d.getTime()) ? null : d;
    }
    
    // Validation error message
    let validationError = $state('');
    
    // Loading state
    let isLoading = $state(false);
    
    // Dynamic data state
    let allMessages = $state<any[]>([]);
    let displayedMessages = $state<any[]>([]);
    let currentPage = $state(0);
    let pageSize = $state(100);
    let totalPages = $state(0);
    
    // Statistics
    let totalMessages = $state(0);
    let completedCount = $state(0);
    let failedCount = $state(0);
    let completedPercentage = $state(0);
    let failedPercentage = $state(0);
    let messageTypeStats = $state<Record<string, { total: number; completed: number; failed: number }>>({});
    let plantMessageTypeStats = $state<Record<string, Record<string, { total: number; completed: number; failed: number }>>>({});

    // Toggle message type selection
    function toggleMessageType(type: string) {
        if (selectedMessageTypes.includes(type)) {
            selectedMessageTypes = selectedMessageTypes.filter(t => t !== type);
        } else {
            selectedMessageTypes = [...selectedMessageTypes, type];
        }
    }

    // Toggle status selection
    function toggleStatus(status: string) {
        if (selectedStatuses.includes(status)) {
            selectedStatuses = selectedStatuses.filter(s => s !== status);
        } else {
            selectedStatuses = [...selectedStatuses, status];
        }
    }

    // Toggle plant selection
    function togglePlant(plant: string) {
        if (selectedPlants.includes(plant)) {
            selectedPlants = selectedPlants.filter(p => p !== plant);
        } else {
            selectedPlants = [...selectedPlants, plant];
        }
    }

    // Calculate statistics from messages
    function calculateStatistics(messages: any[]) {
        totalMessages = messages.length;
        completedCount = messages.filter(m => m.overallStatus === 'COMPLETED').length;
        failedCount = messages.filter(m => m.overallStatus === 'FAILED').length;
        
        completedPercentage = totalMessages > 0 ? (completedCount / totalMessages) * 100 : 0;
        failedPercentage = totalMessages > 0 ? (failedCount / totalMessages) * 100 : 0;
        
        // Calculate message type breakdown with status breakdown
        messageTypeStats = {};
        messages.forEach(m => {
            const type = m.messageType || 'Unknown';
            if (!messageTypeStats[type]) {
                messageTypeStats[type] = { total: 0, completed: 0, failed: 0 };
            }
            messageTypeStats[type].total++;
            if (m.overallStatus === 'COMPLETED') {
                messageTypeStats[type].completed++;
            } else if (m.overallStatus === 'FAILED') {
                messageTypeStats[type].failed++;
            }
        });

        // Calculate plant-wise message type breakdown
        plantMessageTypeStats = {};
        messages.forEach(m => {
            const plant = m.plant || 'Unknown';
            const type = m.messageType || 'Unknown';
            if (!plantMessageTypeStats[plant]) {
                plantMessageTypeStats[plant] = {};
            }
            if (!plantMessageTypeStats[plant][type]) {
                plantMessageTypeStats[plant][type] = { total: 0, completed: 0, failed: 0 };
            }
            plantMessageTypeStats[plant][type].total++;
            if (m.overallStatus === 'COMPLETED') {
                plantMessageTypeStats[plant][type].completed++;
            } else if (m.overallStatus === 'FAILED') {
                plantMessageTypeStats[plant][type].failed++;
            }
        });
    }

    // Helper to compute total across a plant's entries
    function getPlantTotal(plant: string): number {
        const entries = plantMessageTypeStats[plant];
        if (!entries) return 0;
        return Object.values(entries).reduce((sum, s) => sum + s.total, 0);
    }

    // Update displayed messages for pagination
    function updateDisplayedMessages() {
        const startIndex = currentPage * pageSize;
        const endIndex = startIndex + pageSize;
        displayedMessages = allMessages.slice(startIndex, endIndex);
        totalPages = Math.ceil(allMessages.length / pageSize);
    }

    // Apply filters and load all data - matches oauth-api-client.js pattern
    async function applyFilters() {
        // Reset validation error
        validationError = '';
        // Close filter dropdowns
        showMessageTypeDropdown = false;
        showStatusDropdown = false;
        showPlantDropdown = false;
        
        // Validate all required fields
        const errors: string[] = [];
        
        if (selectedMessageTypes.length === 0) {
            errors.push('Please select at least one Message Type');
        }
        
        if (selectedStatuses.length === 0) {
            errors.push('Please select at least one Status');
        }
        
        if (selectedPlants.length === 0) {
            errors.push('Please select at least one Plant');
        }
        
        if (!createdFrom) {
            errors.push('Please enter Created From (DD-MM-YYYY HH:mm)');
        } else if (!parseCustomDateTime(createdFrom)) {
            errors.push('Invalid Created From format. Use DD-MM-YYYY HH:mm');
        }
        
        if (!createdTo) {
            errors.push('Please enter Created To (DD-MM-YYYY HH:mm)');
        } else if (!parseCustomDateTime(createdTo)) {
            errors.push('Invalid Created To format. Use DD-MM-YYYY HH:mm');
        }
        
        // If there are validation errors, display them and return
        if (errors.length > 0) {
            validationError = errors.join(', ');
            return;
        }
        
        // Validate date range
        if (createdFrom && createdTo) {
            const fromDate = parseCustomDateTime(createdFrom)!;
            const toDate = parseCustomDateTime(createdTo)!;
            if (fromDate > toDate) {
                validationError = 'Created From date must be before Created To date';
                return;
            }
        }
        
        // All validations passed, load all data
        isLoading = true;
        validationError = '';
        
        try {
            // Convert custom formatted strings to ISO format
            const fromDateObj = parseCustomDateTime(createdFrom)!;
            const toDateObj = parseCustomDateTime(createdTo)!;
            const fromISO = fromDateObj.toISOString();
            const toISO = toDateObj.toISOString();
            
            console.log('📡 Fetching messages with filters:', {
                messageTypes: selectedMessageTypes.join(','),
                statuses: selectedStatuses.join(','),
                createdFrom: fromISO,
                createdTo: toISO,
                plants: selectedPlants.join(',')
            });
            
            // Fetch all messages from our server-side API (matches oauth-api-client.js flow)
            const params = new URLSearchParams({
                messageTypes: selectedMessageTypes.join(','),
                overallStatuses: selectedStatuses.join(','),
                createdFrom: fromISO,
                createdTo: toISO,
                plants: selectedPlants.join(',')
            });
            
            const response = await fetch(`/api/integration-messages?${params}`);

            // Read response as text to safely handle non-JSON error bodies
            const contentType = (response.headers.get('content-type') || '').toLowerCase();
            const rawBody = await response.text();

            let parsed: any = null;
            if (rawBody) {
                try {
                    parsed = JSON.parse(rawBody);
                } catch (_jsonErr) {
                    // Non-JSON body; we'll create a friendly error below
                }
            }

            if (!response.ok) {
                const fallbackMsg = rawBody
                    ? rawBody.replace(/\s+/g, ' ').trim().slice(0, 300)
                    : `Request failed with status ${response.status} ${response.statusText || ''}`.trim();
                const errMsg = (parsed && (parsed.error || parsed.message)) || fallbackMsg || 'Failed to fetch messages';
                throw new Error(errMsg);
            }

            if (!parsed || typeof parsed !== 'object') {
                const hint = contentType.includes('application/json')
                    ? 'Invalid JSON received from server.'
                    : 'Server returned non-JSON response.';
                throw new Error(`${hint} Please retry or contact support.`);
            }

            allMessages = parsed.messages || [];
            
            console.log(`✅ Total records fetched: ${allMessages.length}`);
            
            // Calculate statistics
            calculateStatistics(allMessages);
            
            // Reset to first page and update display
            currentPage = 0;
            updateDisplayedMessages();
        } catch (error: any) {
            console.error('❌ Error loading data:', error);
            validationError = `Failed to load data: ${error.message || 'Please try again.'}`;
        } finally {
            isLoading = false;
        }
    }

    // Navigate to different page
    function goToPage(page: number) {
        currentPage = page;
        updateDisplayedMessages();
    }

    // Pagination helper
    function getPaginationPages(): number[] {
        const pages: number[] = [];
        const maxVisible = 5;
        
        let start = Math.max(0, currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(totalPages, start + maxVisible);
        
        if (end - start < maxVisible) {
            start = Math.max(0, end - maxVisible);
        }
        
        for (let i = start; i < end; i++) {
            pages.push(i);
        }
        
        return pages;
    }
    
    // Format date for display
    function formatDate(dateString: string): string {
        return new Date(dateString).toLocaleString();
    }

    // Initialize date-time pickers with DD-MM-YYYY HH:mm format
    onMount(async () => {
        const { default: flatpickr } = await import('flatpickr');
        const options = {
            enableTime: true,
            dateFormat: 'd-m-Y H:i',
            time_24hr: true
        } as const;

        flatpickr('#created-from', {
            ...options,
            defaultDate: parseCustomDateTime(createdFrom) ?? undefined,
            onChange: (_dates, dateStr) => { createdFrom = dateStr; }
        });

        flatpickr('#created-to', {
            ...options,
            defaultDate: parseCustomDateTime(createdTo) ?? undefined,
            onChange: (_dates, dateStr) => { createdTo = dateStr; }
        });
    });
</script>

<div class="container">
    <h1>DCMLP Monitor Integration Messages Summary-Productive</h1>
    
    {#if validationError}
        <div class="validation-error">
            <strong>⚠️ Validation Error:</strong> {validationError}
        </div>
    {/if}

    <!-- Filters Section -->
    <div class="filters">
        <div class="filter-group">
            <label>Message Types:</label>
            <div class="multiselect">
                <button 
                    class="multiselect-trigger" 
                    onclick={() => showMessageTypeDropdown = !showMessageTypeDropdown}
                >
                    {selectedMessageTypes.length} selected
                    <span class="arrow">{showMessageTypeDropdown ? '▲' : '▼'}</span>
                </button>
                {#if showMessageTypeDropdown}
                    <div class="multiselect-dropdown">
                        {#each messageTypeOptions as type}
                            <label class="checkbox-option">
                                <input 
                                    type="checkbox" 
                                    checked={selectedMessageTypes.includes(type)}
                                    onchange={() => toggleMessageType(type)}
                                />
                                <span>{type}</span>
                            </label>
                        {/each}
                    </div>
                {/if}
            </div>
        </div>

        <div class="filter-group">
            <label>Statuses:</label>
            <div class="multiselect">
                <button 
                    class="multiselect-trigger" 
                    onclick={() => showStatusDropdown = !showStatusDropdown}
                >
                    {selectedStatuses.length} selected
                    <span class="arrow">{showStatusDropdown ? '▲' : '▼'}</span>
                </button>
                {#if showStatusDropdown}
                    <div class="multiselect-dropdown">
                        {#each statusOptions as status}
                            <label class="checkbox-option">
                                <input 
                                    type="checkbox" 
                                    checked={selectedStatuses.includes(status)}
                                    onchange={() => toggleStatus(status)}
                                />
                                <span>{status}</span>
                            </label>
                        {/each}
                    </div>
                {/if}
            </div>
        </div>

        <div class="filter-group">
            <label>Plants:</label>
            <div class="multiselect">
                <button 
                    class="multiselect-trigger" 
                    onclick={() => showPlantDropdown = !showPlantDropdown}
                >
                    {selectedPlants.length > 0 ? `${selectedPlants.length} selected` : 'Select plants'}
                    <span class="arrow">{showPlantDropdown ? '▲' : '▼'}</span>
                </button>
                {#if showPlantDropdown}
                    <div class="multiselect-dropdown">
                        {#each plantOptions as plant}
                            <label class="checkbox-option">
                                <input 
                                    type="checkbox" 
                                    checked={selectedPlants.includes(plant)}
                                    onchange={() => togglePlant(plant)}
                                />
                                <span>{plant}</span>
                            </label>
                        {/each}
                    </div>
                {/if}
            </div>
        </div>

        <div class="filter-group">
            <label for="created-from">Created From:</label>
            <input 
                id="created-from"
                type="text"
                bind:value={createdFrom}
                class="date-input"
                placeholder="e.g. 14-01-2026 09:30"
                inputmode="numeric"
                autocomplete="off"
            />
        </div>

        <div class="filter-group">
            <label for="created-to">Created To:</label>
            <input 
                id="created-to"
                type="text" 
                bind:value={createdTo}
                class="date-input"
                placeholder="e.g. 14-01-2026 18:00"
                inputmode="numeric"
                autocomplete="off"
            />
        </div>

        <div class="filter-actions">
            <button class="apply-btn" onclick={applyFilters} disabled={isLoading}>
                {isLoading ? 'Loading...' : 'Apply Filters'}
            </button>
        </div>
    </div>

    <!-- Statistics Section -->
    {#if totalMessages > 0}
        <div class="statistics">
            <h2>Data Statistics</h2>
            
            <div class="stat-cards">
                <div class="stat-card">
                    <div class="stat-label">Total Messages</div>
                    <div class="stat-value">{totalMessages}</div>
                </div>
                
                <div class="stat-card success">
                    <div class="stat-label">Completed</div>
                    <div class="stat-value">{completedCount}</div>
                    <div class="stat-percentage">{completedPercentage.toFixed(2)}%</div>
                </div>
                
                <div class="stat-card error">
                    <div class="stat-label">Failed</div>
                    <div class="stat-value">{failedCount}</div>
                    <div class="stat-percentage">{failedPercentage.toFixed(2)}%</div>
                </div>
            </div>
            
            <div class="message-type-stats">
                <h3 style="margin-top:1.5rem;">Message Type Breakdown by Plant</h3>
                <div class="plant-table-container">
                    <table class="stats-table">
                        <thead>
                            <tr>
                                <th>Plant</th>
                                <th class="message-type-header">Message Type</th>
                                <th>Count</th>
                                <th>Completed %</th>
                                <th>Failed %</th>
                            </tr>
                        </thead>
                        <tbody>
                            {#each selectedPlants as plant}
                                {#if plantMessageTypeStats[plant] && Object.keys(plantMessageTypeStats[plant]).length > 0}
                                    {#each Object.entries(plantMessageTypeStats[plant]).sort((a, b) => a[0].localeCompare(b[0])) as [type, stats], i}
                                        {#if i === 0}
                                            <tr class="plant-separator"><td colspan="5"></td></tr>
                                        {/if}
                                        <tr>
                                            {#if i === 0}
                                                <td class="plant-cell" rowspan={Object.keys(plantMessageTypeStats[plant]).length}>{plant}</td>
                                            {/if}
                                            <td class="type-cell">{type}</td>
                                            <td class="count-cell">{stats.total}</td>
                                            <td class="completed-cell">{stats.total > 0 ? ((stats.completed / stats.total) * 100).toFixed(2) : '0.00'}% ({stats.completed})</td>
                                            <td class="failed-cell">
                                                <span class={stats.total > 0 && ((stats.failed / stats.total) * 100) > 5 ? 'failed-high' : ''}>
                                                    {stats.total > 0 ? ((stats.failed / stats.total) * 100).toFixed(2) : '0.00'}%
                                                </span>
                                                
                                                ({stats.failed})
                                            </td>
                                        </tr>
                                    {/each}
                                {:else}
                                    <tr>
                                        <td class="plant-cell">{plant}</td>
                                        <td colspan="4"><div class="no-data">No records for this plant</div></td>
                                    </tr>
                                {/if}
                            {/each}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    {/if}

    

    
</div>

<style>
    .container {
        padding: 0rem;
        max-width: 90%;
        margin: 0 auto;
    }

    h1 {
        margin-bottom: 1.5rem;
        color: #333;
    }

    .error {
        background-color: #fee;
        border: 1px solid #fcc;
        padding: 1rem;
        border-radius: 4px;
        margin-bottom: 1rem;
        color: #c33;
    }

    .validation-error {
        background-color: #fff3cd;
        border: 1px solid #ffecb5;
        padding: 1rem;
        border-radius: 4px;
        margin-bottom: 1rem;
        color: #856404;
    }

    .statistics {
        background-color: #f8f9fa;
        padding: 1.5rem;
        border-radius: 8px;
        margin-bottom: 1.5rem;
        border: 1px solid #dee2e6;
    }

    .statistics h2 {
        margin-top: 0;
        margin-bottom: 1rem;
        color: #333;
        font-size: 1.5rem;
    }

    .statistics h3 {
        margin-top: 1.5rem;
        margin-bottom: 0.75rem;
        color: #555;
        font-size: 1.2rem;
    }

    .stat-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-bottom: 1.5rem;
    }

    .stat-card {
        background: white;
        padding: 1.5rem;
        border-radius: 6px;
        border: 2px solid #dee2e6;
        text-align: center;
    }

    .stat-card.success {
        border-color: #28a745;
        background: linear-gradient(135deg, #f8fff9 0%, #e6f9ea 100%);
    }

    .stat-card.error {
        border-color: #dc3545;
        background: linear-gradient(135deg, #fff8f8 0%, #ffe6e6 100%);
    }

    .stat-label {
        font-size: 0.9rem;
        color: #666;
        margin-bottom: 0.5rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .stat-value {
        font-size: 2rem;
        font-weight: bold;
        color: #333;
        margin-bottom: 0.25rem;
    }

    .stat-percentage {
        font-size: 1.2rem;
        color: #666;
    }

    .message-type-stats {
        background: white;
        padding: 1rem;
        border-radius: 6px;
        border: 1px solid #dee2e6;
    }

    .type-stats-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }

    .type-stat-item {
        display: flex;
        flex-direction: column;
        padding: 1rem;
        background: #f8f9fa;
        border-radius: 4px;
        border-left: 4px solid #007bff;
    }

    .type-name {
        font-weight: 600;
        color: #333;
        font-size: 1.05rem;
        margin-bottom: 0.75rem;
    }

    .type-stats-details {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }

    .type-main-stats {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    .type-count {
        font-weight: bold;
        color: #007bff;
        font-size: 1.5rem;
    }

    .type-percentage {
        color: #666;
        font-size: 0.9rem;
    }

    .type-status-breakdown {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        padding-left: 1rem;
        border-left: 2px solid #dee2e6;
    }

    .status-item {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
    }

    .status-completed {
        color: #28a745;
        font-weight: 600;
        font-size: 0.95rem;
    }

    .status-failed {
        color: #dc3545;
        font-weight: 600;
        font-size: 0.95rem;
    }

    .status-detail {
        color: #666;
        font-size: 0.85rem;
        padding-left: 1.5rem;
    }

    .stats {
        display: flex;
        gap: 2rem;
        margin-bottom: 1rem;
        padding: 1rem;
        background-color: #f5f5f5;
        border-radius: 4px;
    }

    .stats p {
        margin: 0;
    }

    .table-container {
        overflow-x: auto;
        margin-bottom: 1rem;
        border: 1px solid #ddd;
        border-radius: 4px;
    }

    /* Plant breakdown styles */
    .plant-section { margin: 1rem 0 1.5rem; }
    .plant-header {
        margin: 0 0 0.75rem 0;
        color: #007bff;
        font-size: 1rem;
        font-weight: 600;
        padding: 0.5rem 0.75rem;
        background: linear-gradient(135deg, #e7f3ff 0%, #f0f8ff 100%);
        border-left: 4px solid #007bff;
        border-radius: 4px;
    }
    .plant-table-container { overflow-x: auto; }
    .stats-table { width: 100%; border-collapse: collapse; background-color: white; border: 1px solid #dee2e6; border-radius: 4px; }
    .stats-table thead { background-color: #f8f9fa; }
    .stats-table th, .stats-table td { border: 1px solid #dee2e6; }
    .stats-table th { padding: 0.6rem 0.75rem; text-align: left; font-weight: 700; color: #222; font-size: 0.95rem; }
    .stats-table td { padding: 0.6rem 0.75rem; font-size: 0.85rem; color: #333; }
    /* Standard vertical separator after Plant column (same as others) */
    .stats-table td.plant-cell, .stats-table th:first-child { border-right: 1px solid #dee2e6; }
    .stats-table tbody tr:hover { background-color: #f8f9fa; }
    .type-cell { font-weight: 500; color: #333; white-space: normal; }
    .stats-table th.message-type-header { white-space: normal; }
    .plant-cell { font-weight: 600; color: #333; }
    /* Shaded separator row between plant groups */
    .plant-separator td { background-color: #eef1f5; height: 6px; padding: 0; border-top: 1px solid #c4c9cf; border-bottom: 1px solid #c4c9cf; }
    .count-cell, .completed-cell, .failed-cell { white-space: nowrap; }
    .count-cell { text-align: left; font-weight: 600; color: #007bff; }
    .completed-cell { text-align: left; color: #28a745; font-weight: 600; }
    .failed-cell { text-align: left; color: #333; font-weight: 600; }
    .failed-high { color: #dc3545; }
    .no-data { padding: 0.6rem 0.75rem; color: #6c757d; background-color: #f9fafb; border: 1px dashed #dee2e6; border-radius: 4px; font-style: italic; }

    table {
        width: 100%;
        border-collapse: collapse;
        background-color: white;
    }

    thead {
        background-color: #f8f9fa;
        position: sticky;
        top: 0;
    }

    th {
        padding: 0.75rem;
        text-align: left;
        font-weight: 600;
        border-bottom: 2px solid #dee2e6;
        white-space: nowrap;
    }

    td {
        padding: 0.75rem;
        border-bottom: 1px solid #dee2e6;
    }

    tbody tr:hover {
        background-color: #f8f9fa;
    }

    .status {
        display: inline-block;
        padding: 0.25rem 0.5rem;
        border-radius: 3px;
        font-size: 0.875rem;
        font-weight: 500;
    }

    .status-completed {
        background-color: #d4edda;
        color: #155724;
    }

    .status-failed {
        background-color: #f8d7da;
        color: #721c24;
    }

    

    button {
        padding: 0.5rem 1rem;
        border: 1px solid #ddd;
        background-color: white;
        cursor: pointer;
        border-radius: 4px;
        transition: all 0.2s;
    }

    button:hover:not(:disabled) {
        background-color: #f8f9fa;
        border-color: #999;
    }

    button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    button.active {
        background-color: #007bff;
        color: white;
        border-color: #007bff;
    }

    /* Filters Styles */
    .filters {
        display: flex;
        gap: 1rem;
        align-items: flex-end;
        margin-bottom: 1.5rem;
        padding: 1rem;
        background-color: white;
        border: 1px solid #ddd;
        border-radius: 4px;
        flex-wrap: wrap;
    }

    .filter-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        min-width: 250px;
    }

    .filter-group label {
        font-weight: 600;
        font-size: 0.875rem;
        color: #333;
    }

    .date-input {
        padding: 0.5rem;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 0.875rem;
        transition: border-color 0.2s;
    }

    .date-input:focus {
        outline: none;
        border-color: #007bff;
    }

    .filter-actions {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        justify-content: flex-end;
    }

    .multiselect {
        position: relative;
    }

    .multiselect-trigger {
        width: 100%;
        padding: 0.5rem 1rem;
        border: 1px solid #ddd;
        background-color: white;
        cursor: pointer;
        border-radius: 4px;
        text-align: left;
        display: flex;
        justify-content: space-between;
        align-items: center;
        transition: all 0.2s;
    }

    .multiselect-trigger:hover {
        border-color: #999;
    }

    .arrow {
        font-size: 0.7rem;
        color: #666;
    }

    .multiselect-dropdown {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        margin-top: 0.25rem;
        background-color: white;
        border: 1px solid #ddd;
        border-radius: 4px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        max-height: 200px;
        overflow-y: auto;
    }

    .checkbox-option {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        cursor: pointer;
        transition: background-color 0.2s;
    }

    .checkbox-option:hover {
        background-color: #f8f9fa;
    }

    .checkbox-option input[type="checkbox"] {
        cursor: pointer;
    }

    .checkbox-option span {
        flex: 1;
        font-size: 0.875rem;
    }

    .apply-btn {
        padding: 0.5rem 1.5rem;
        background-color: #28a745;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 600;
        transition: background-color 0.2s;
        height: fit-content;
    }

    .apply-btn:hover {
        background-color: #218838;
    }

    .clear-btn {
        padding: 0.5rem 1.5rem;
        background-color: #6c757d;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 600;
        transition: background-color 0.2s;
        height: fit-content;
    }

    .clear-btn:hover {
        background-color: #5a6268;
    }
</style>
