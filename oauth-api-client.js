// OAuth 2.0 Client Credentials Flow API Client

const CLIENT_ID = "sb-b177b62d-0138-465e-afdd-7b0f30025408!b8088|dmc-services!b330";
const CLIENT_SECRET = "ea4cefe6-39f5-4256-a770-d7bc06e8b983$zZ_sdjZsMjQrAKmzJhztbS1wA9sZWYozKS_zD1QYFJo=";
const AUTH_URL ="https://rb-dcmlp.authentication.eu20.hana.ondemand.com/oauth/token?grant_type=client_credentials";
const API_URL = "https://api.eu20.dmc.cloud.sap/";

// Function to get access token using Client Credentials
async function getAccessToken() {
    try {
        // Create pair of client ID and Client secret
        const pair = CLIENT_ID + ':' + CLIENT_SECRET;
        const auth = Buffer.from(pair).toString('base64');

        // For getting a temporary access token we use combination of client_id and client_secret
        const application_url = AUTH_URL;
        const headers = { "authorization": "Basic " + auth };
        
        const response = await fetch(application_url, {
            method: 'POST',
            headers: headers
        });
        
        console.log('Response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Authentication failed: ${response.status} - ${errorText}`);
        }

        const responseData = await response.json();
        const bearer_token = responseData['access_token'];

        // Write expiration date to env variable
        const file_path = "_static_variables.json";
        const expiration_time = responseData['expires_in'];
        const expiration_datetime_token = new Date(Date.now() + expiration_time * 1000).toISOString();
        
        // Write to file
        console.log(`Writing current token expiration datetime (${expiration_datetime_token}) to file ${file_path}`);
        const data = {
            "BEARER_TOKEN_EXPIRY_DATE": expiration_datetime_token,
            "BEARER_TOKEN": bearer_token
        };
        
        const fs = require('fs');
        fs.writeFileSync(file_path, JSON.stringify(data, null, 2));

        console.log('✅ Access token obtained successfully');
        return bearer_token;
    } catch (error) {
        console.error('❌ Error getting access token:', error.message);
        throw error;
    }
}

// Function to call API with access token and optional parameters
async function callAPI(accessToken, endpoint = '', options = {}) {
    try {
        const {
            method = 'GET',
            headers = {},
            queryParams = {},
            body = null
        } = options;

        // Build URL with query parameters
        const url = new URL(endpoint);
        Object.keys(queryParams).forEach(key => {
            url.searchParams.append(key, queryParams[key]);
        });

        // Merge custom headers with default headers
        const requestHeaders = {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            ...headers
        };

        // Build fetch options
        const fetchOptions = {
            method: method,
            headers: requestHeaders
        };

        // Add body if provided and method is not GET
        if (body && method !== 'GET') {
            fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
        }

        console.log(`📡 ${method} ${url.toString()}`);

        const response = await fetch(url.toString(), fetchOptions);
        console.log('API Response Status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API call failed: ${response.status} - ${errorText}`);
        }

        const contentType = response.headers.get('Content-Type');
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            return data;
        } else {
            const text = await response.text();
            return text;
        }
    } catch (error) {
        console.error('❌ Error calling API:', error.message);
        throw error;
    }
}

// Function to make POST request to API
async function postToAPI(accessToken, endpoint, data) {
    try {
        const url = endpoint || API_URL;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        console.log('API POST Response Status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API POST failed: ${response.status} - ${errorText}`);
        }

        const contentType = response.headers.get('Content-Type');
        if (contentType && contentType.includes('application/json')) {
            const responseData = await response.json();
            return responseData;
        } else {
            const text = await response.text();
            return text;
        }
    } catch (error) {
        console.error('❌ Error posting to API:', error.message);
        throw error;
    }
}

// Function to export data to CSV
function exportToCSV(data, filename) {
    const fs = require('fs');
    
    if (!data || data.length === 0) {
        console.log('⚠️ No data to export');
        return;
    }
    
    // Get all unique keys from all objects
    const headers = [...new Set(data.flatMap(obj => Object.keys(obj)))];
    
    // Create CSV header
    const csvHeader = headers.join(',');
    
    // Create CSV rows
    const csvRows = data.map(obj => {
        return headers.map(header => {
            const value = obj[header];
            // Handle null, undefined, objects, and arrays
            if (value === null || value === undefined) return '';
            if (typeof value === 'object') return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
            // Escape quotes and wrap in quotes if contains comma or newline
            const stringValue = String(value);
            if (stringValue.includes(',') || stringValue.includes('\n') || stringValue.includes('"')) {
                return `"${stringValue.replace(/"/g, '""')}"`;
            }
            return stringValue;
        }).join(',');
    });
    
    // Combine header and rows
    const csv = [csvHeader, ...csvRows].join('\n');
    
    // Write to file
    fs.writeFileSync(filename, csv);
    console.log(`✅ Exported ${data.length} records to ${filename}`);
}

// Main execution
async function main() {
    try {
        console.log('🔐 Starting OAuth 2.0 authentication...');
        
        // Step 1: Get access token
        const accessToken = await getAccessToken();
        console.log('Token preview:', accessToken.substring(0, 20) + '...');
        
        // Step 2: Fetch all pages of integration messages
        console.log('\n📡 Fetching Integration Messages...');
        const baseUrl = API_URL.replace(/\/[^/]*$/, ''); // Remove last path segment if any
        const endpoint = `${baseUrl}/integration/v1/integrationMessages`;
        
        const messageTypes = 'Production Order Yield Confirmation,Production Order Scrap Confirmation,Order Download';
        const overallStatuses = 'COMPLETED,FAILED';
        const pageSize = 1000;
        const maxConcurrent = 5; // Fetch 5 pages at a time
        const nowISO = new Date().toISOString();
        console.log('iso date',nowISO);
        // First, get the first page to know total pages
        console.log('Fetching first page to determine total pages...');
        const firstResponse = await callAPI(accessToken, endpoint, {
            headers: {
                createdOnFrom: nowISO,
                createdOnTo: nowISO
            },
            queryParams: {
                messageTypes: messageTypes,
                overallStatuses: overallStatuses,
                size: pageSize.toString(),
                page: '0',
                createdOnFrom: "2026-01-01T00:00:53.719Z",
                createdOnTo: "2026-01-12T07:00:53.719Z"
            }
        });
        
        const totalPages = firstResponse.totalPages || 1;
        const totalElements = firstResponse.totalElements || 0;
        console.log(`📊 Total pages: ${totalPages}, Total records: ${totalElements}`);
        
        let allMessages = firstResponse.content || firstResponse.data || [];
        
        if (totalPages === 1) {
            console.log('✓ All data fetched in single page');
        } else {
            // Fetch remaining pages in batches
            const remainingPages = [];
            for (let page = 1; page < totalPages; page++) {
                remainingPages.push(page);
            }
            
            let fetchedPages = 1;
            
            // Process pages in batches
            for (let i = 0; i < remainingPages.length; i += maxConcurrent) {
                const batch = remainingPages.slice(i, i + maxConcurrent);
                
                const batchPromises = batch.map(page => 
                    callAPI(accessToken, endpoint, {
                        headers: {
                            createdOnFrom: nowISO,
                            createdOnTo: nowISO
                        },
                        queryParams: {
                            messageTypes: messageTypes,
                            overallStatuses: overallStatuses,
                            size: pageSize.toString(),
                            page: page.toString(),
                            createdOnFrom: "2026-01-01T00:00:53.719Z",
                            createdOnTo: "2026-01-12T07:00:53.719Z"
                        }
                    })
                );
                
                const batchResults = await Promise.all(batchPromises);
                
                batchResults.forEach((response, idx) => {
                    const messages = response.content || response.data || response;
                    if (Array.isArray(messages)) {
                        allMessages = allMessages.concat(messages);
                    }
                    fetchedPages++;
                });
                
                // Progress update
                const progress = ((fetchedPages / totalPages) * 100).toFixed(1);
                console.log(`Progress: ${fetchedPages}/${totalPages} pages (${progress}%) - ${allMessages.length} records fetched`);
            }
        }
        
        console.log(`\n✅ Total records fetched: ${allMessages.length}`);
        
        //Step 3: Export to CSV
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
        const filename = `integration_messages_${timestamp}.csv`;
        exportToCSV(allMessages, filename);
        
    } catch (error) {
        console.error('\n❌ Process failed:', error.message);
        process.exit(1);
    }
}

// Run the main function
main();

// Export functions for reuse
export { getAccessToken, callAPI, postToAPI };
