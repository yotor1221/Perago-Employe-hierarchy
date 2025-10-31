
import { HttpErrorResponse } from '@angular/common/http';

export function extractBackendErrorMessage(error: any): string {
    if (error instanceof HttpErrorResponse) {
        if (error.error) {
            // Check if error.error is a plain string (like your backend sends for InvalidOperationException)
            if (typeof error.error === 'string') {
                return error.error;
            }
            // Check for structured errors (e.g., Problem Details from ASP.NET Core)
            if (error.error.detail) { // Common for ASP.NET Core Problem Details
                return error.error.detail;
            }
            if (error.error.message) { // Older or different custom error structure
                return error.error.message;
            }
        }

        // Handle common HTTP client error statuses if no specific message from backend payload
        switch (error.status) {
            case 0:
                return 'Network Error: Unable to connect to the server.';
            case 400:
                return 'Bad Request: The server could not understand your request.';
            case 401:
                return 'Unauthorized: You are not authorized to perform this action.';
            case 403:
                return 'Forbidden: You do not have permission to access this resource.';
            case 404:
                return 'Not Found: The requested resource could not be found.';
            case 500:
                return 'Internal Server Error: Something went wrong on the server.';
            default:
                // Fallback to error.message if available, otherwise a generic HTTP error
                return `HTTP Error ${error.status}: ${error.statusText || 'Unknown HTTP error'}`;
        }
    }

    // Fallback for non-HttpErrorResponse objects or other unexpected errors
    if (error && error.message) {
        return error.message;
    }
    return 'invalid operation. Please try again.';
}
