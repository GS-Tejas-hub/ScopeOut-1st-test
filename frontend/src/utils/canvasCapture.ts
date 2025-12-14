import html2canvas from 'html2canvas';

export interface CanvasCaptureOptions {
    width?: number;
    height?: number;
    quality?: number;
    backgroundColor?: string;

}

/**
 * Captures a screenshot of the canvas area and returns it as a base64 string
 * @param canvasElement - The canvas container element to capture
 * @param options - Capture options
 * @returns Promise<string> - Base64 encoded image data
 */
export const captureCanvasScreenshot = async (
    canvasElement: HTMLElement,
    options: CanvasCaptureOptions = {}
): Promise<string> => {
    const {
        width = 400, // Reduced from 800 to 400 for smaller file size
        height = 300, // Reduced from 600 to 300 for smaller file size
        quality = 0.6, // Reduced from 0.8 to 0.6 for smaller file size
        backgroundColor = '#F2F2F3'
    } = options;

    try {
        // Try to find the ReactFlow viewport first
        const reactFlowViewport = canvasElement.querySelector('.react-flow__viewport') as HTMLElement;
        const reactFlowPane = canvasElement.querySelector('.react-flow__pane') as HTMLElement;
        const targetElement = reactFlowViewport || reactFlowPane || canvasElement;

        console.log('Capturing screenshot of element:', targetElement.className);

        const canvas = await html2canvas(targetElement, {
            width: Math.min(targetElement.offsetWidth || width, 400), // Cap at 400px
            height: Math.min(targetElement.offsetHeight || height, 300), // Cap at 300px
            backgroundColor,
            scale: 0.5, // Reduced from 1 to 0.5 for much smaller file size
            useCORS: true,
            allowTaint: true,
            foreignObjectRendering: true,
            logging: false,
            scrollX: 0,
            scrollY: 0,
            windowWidth: Math.min(targetElement.offsetWidth || width, 400),
            windowHeight: Math.min(targetElement.offsetHeight || height, 300),
            onclone: (clonedDoc) => {
                // Ensure the cloned document has the same styles
                const clonedCanvas = clonedDoc.querySelector('.react-flow__viewport') as HTMLElement;
                if (clonedCanvas) {
                    clonedCanvas.style.transform = 'none';
                    clonedCanvas.style.position = 'relative';
                    clonedCanvas.style.overflow = 'visible';
                }
            }
        });

        // Convert canvas to base64 with lower quality
        const base64Image = canvas.toDataURL('image/jpeg', quality);

        // Check if the base64 string is too large (> 1MB)
        const sizeInBytes = (base64Image.length * 3) / 4;
        const sizeInMB = sizeInBytes / (1024 * 1024);

        if (sizeInMB > 1) {
            console.warn(`Thumbnail size is ${sizeInMB.toFixed(2)}MB, which is too large. Skipping thumbnail.`);
            return ''; // Return empty string if too large
        }

        console.log('Screenshot captured successfully, size:', canvas.width, 'x', canvas.height, `(${sizeInMB.toFixed(2)}MB)`);
        return base64Image;
    } catch (error) {
        console.error('Error capturing canvas screenshot:', error);
        // Return empty string instead of throwing error to prevent autosave failure
        return '';
    }
};

/**
 * Captures canvas screenshot and returns as File object
 * @param canvasElement - The canvas container element to capture
 * @param options - Capture options
 * @returns Promise<File> - File object containing the screenshot
 */
export const captureCanvasAsFile = async (
    canvasElement: HTMLElement,
    options: CanvasCaptureOptions = {}
): Promise<File> => {
    const base64Image = await captureCanvasScreenshot(canvasElement, options);

    // Convert base64 to File
    const response = await fetch(base64Image);
    const blob = await response.blob();

    const file = new File([blob], 'canvas-thumbnail.jpg', {
        type: 'image/jpeg',
        lastModified: Date.now()
    });

    return file;
};

/**
 * Captures canvas screenshot and returns as Blob
 * @param canvasElement - The canvas container element to capture
 * @param options - Capture options
 * @returns Promise<Blob> - Blob containing the screenshot
 */
export const captureCanvasAsBlob = async (
    canvasElement: HTMLElement,
    options: CanvasCaptureOptions = {}
): Promise<Blob> => {
    const base64Image = await captureCanvasScreenshot(canvasElement, options);

    const response = await fetch(base64Image);
    return response.blob();
};
