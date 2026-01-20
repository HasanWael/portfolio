/**
 * Error Handling Utilities for CMS
 */

export interface ErrorResult {
    success: false;
    error: string;
}

export interface SuccessResult {
    success: true;
}

export type ActionResult = SuccessResult | ErrorResult;

/**
 * Wraps an async function with standardized error handling
 */
export async function handleAction<T>(
    action: () => Promise<T>,
    errorMessage = 'An error occurred'
): Promise<ActionResult> {
    try {
        await action();
        return { success: true };
    } catch (error) {
        const message = error instanceof Error ? error.message : errorMessage;
        console.error('Action error:', error);
        return { success: false, error: message };
    }
}

/**
 * Extracts error message from various error types
 */
export function getErrorMessage(error: unknown, defaultMessage = 'An unknown error occurred'): string {
    if (error instanceof Error) {
        return error.message;
    }
    if (typeof error === 'string') {
        return error;
    }
    return defaultMessage;
}

/**
 * Logs error with context
 */
export function logError(context: string, error: unknown): void {
    const message = getErrorMessage(error);
    console.error(`[${context}] Error:`, message, error);
}
