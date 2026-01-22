import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const CLIENT_ID = process.env.CLIENT_ID || '';
const CLIENT_SECRET = process.env.CLIENT_SECRET || '';
const AUTH_URL = process.env.AUTH_URL || '';
const API_URL = "https://api.eu20.dmc.cloud.sap/";

interface IntegrationMessage {
    id: string;
    messageType: string;
    overallStatus: string
    createdDateTime: string;
    modifiedDateTime: string;
    plant?: string;
    productionOrder?: string;
    operation?: string;
    [key: string]: any;
}

interface ApiResponse {
    content: IntegrationMessage[];
    totalPages: number;
    totalElements: number;
    number: number;
    size: number;
}

// Function to get access token - matches oauth-api-client.js exactly
async function getAccessToken(): Promise<string> {
    try {
        // Create pair of client ID and Client secret
        const pair = CLIENT_ID + ':' + CLIENT_SECRET;
        const auth = Buffer.from(pair).toString('base64');

        // For getting a temporary access token we use combination of client_id and client_secret
        const headers = { "authorization": "Basic " + auth };
        
        const response = await fetch(AUTH_URL, {
            method: 'POST',
            headers: headers
        });
        
        console.log('Auth Response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Authentication failed: ${response.status} - ${errorText}`);
        }

        const responseData = await response.json();
        const bearer_token = responseData['access_token'];

        console.log('✅ Access token obtained successfully');
        return bearer_token;
    } catch (error: any) {
        console.error('❌ Error getting access token:', error.message);
        throw error;
    }
}

// Function to call API with access token - matches oauth-api-client.js
async function callAPI(
    accessToken: string,
    endpoint: string,
    queryParams: Record<string, string>
): Promise<ApiResponse> {
    try {
        // Build URL with query parameters
        const url = new URL(endpoint);
        Object.keys(queryParams).forEach(key => {
            url.searchParams.append(key, queryParams[key]);
        });

        const requestHeaders = {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        };

        console.log(`📡 GET ${url.toString()}`);

        const response = await fetch(url.toString(), {
            method: 'GET',
            headers: requestHeaders
        });
        
        console.log('API Response Status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API call failed: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        return data;
    } catch (error: any) {
        console.error('❌ Error calling API:', error.message);
        throw error;
    }
}

export const GET: RequestHandler = async ({ url }) => {
    try {
        if (!CLIENT_ID || !CLIENT_SECRET || !AUTH_URL || !API_URL) {
            throw new Error('Missing required environment variables: CLIENT_ID, CLIENT_SECRET, AUTH_URL, API_URL');
        }
        const messageTypes = url.searchParams.get('messageTypes') || '';
        const overallStatuses = url.searchParams.get('overallStatuses') || 'COMPLETED,FAILED';
        const createdFrom = url.searchParams.get('createdFrom') || '';
        const createdTo = url.searchParams.get('createdTo') || '';
        const plants = url.searchParams.get('plants') || '';

        console.log('🔐 Starting OAuth 2.0 authentication...');
        
        // Step 1: Get access token
        const accessToken = await getAccessToken();
        console.log('Token preview:', accessToken.substring(0, 20) + '...');
        
        // Step 2: Fetch all pages of integration messages - matches oauth-api-client.js
        console.log('\n📡 Fetching Integration Messages...');
        const baseUrl = API_URL.replace(/\/[^/]*$/, ''); // Remove last path segment if any
        const endpoint = `${baseUrl}/integration/v1/integrationMessages`;
        
        const pageSize = 1000;
        const maxConcurrent = 5; // Fetch 5 pages at a time
        
        // Build query params for first request
        const queryParams: Record<string, string> = {
            messageTypes: messageTypes,
            overallStatuses: overallStatuses,
            size: pageSize.toString(),
            page: '0'
        };
        
        // Add optional parameters
        if (createdFrom) {
            queryParams['createdOnFrom'] = createdFrom;
        }
        if (createdTo) {
            queryParams['createdOnTo'] = createdTo;
        }
        if (plants) {
            queryParams['plants'] = plants;
        }
        
        // First, get the first page to know total pages
        console.log('Fetching first page to determine total pages...');
        const firstResponse = await callAPI(accessToken, endpoint, queryParams);
        
        const totalPages = firstResponse.totalPages || 1;
        const totalElements = firstResponse.totalElements || 0;
        console.log(`📊 Total pages: ${totalPages}, Total records: ${totalElements}`);
        
        let allMessages = firstResponse.content || [];
        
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
                
                const batchPromises = batch.map(page => {
                    const pageQueryParams = { ...queryParams, page: page.toString() };
                    return callAPI(accessToken, endpoint, pageQueryParams);
                });
                
                const batchResults = await Promise.all(batchPromises);
                
                batchResults.forEach((response: ApiResponse) => {
                    const messages = response.content || [];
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

        return json({
            messages: allMessages,
            totalCount: allMessages.length,
            totalPages: totalPages
        });

    } catch (error: any) {
        console.error('❌ Process failed:', error.message);
        return json(
            { error: error.message || 'Failed to fetch integration messages' },
            { status: 500 }
        );
    }
};
