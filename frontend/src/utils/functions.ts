export function formatTimeAgo(timestamp: any) {
    const diffMs = Date.now() - new Date(timestamp).getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return "Edited just now";
    if (diffMinutes < 60) return `Edited ${diffMinutes} min ago`;
    if (diffHours < 24) return `Edited ${diffHours} hr ago`;
    return `Edited ${diffDays} days ago`;
}

export const getInitials = (name: string) => {
    if (!name) return "";
    const words = name.split(" ");
    return words.length > 1
        ? words[0][0].toUpperCase() + words[1][0].toUpperCase()
        : words[0][0].toUpperCase();
};

export function formatDate(dateString: string) {
    const date = new Date(dateString);

    // Define formatting options
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: '2-digit' };

    // Format date
    return date.toLocaleDateString('en-GB', options).replace(',', '');
}

export function getKeyboardModifier(): string {
    // Detect operating system based on user agent
    const userAgent = navigator.userAgent.toLowerCase();

    if (userAgent.includes('mac')) {
        return 'Cmd';
    } else if (userAgent.includes('win')) {
        return 'Ctrl';
    } else if (userAgent.includes('linux') || userAgent.includes('ubuntu')) {
        return 'Ctrl';
    } else {
        // Default fallback - assume Ctrl for unknown systems
        return 'Ctrl';
    }
}