export const getRandomColor = (name?: string) => {
    // Generate a consistent color based on the name
    const colors = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', 
        '#98D8C8', '#F06292', '#7986CB', '#9575CD',
        '#4DB6AC', '#FFB74D', '#FF8A65', '#A1887F'
    ];
    
    // Return a default color if name is undefined or empty
    if (!name) {
        return colors[0]; // Default to first color
    }
    
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
};

export const getInitials = (name?: string) => {
    // Handle undefined, null, or empty string
    if (!name || name.trim() === '') return 'JF';
    
    const parts = name.trim().split(' ').filter(part => part.length > 0);
    
    if (parts.length === 0) return '??';
    if (parts.length === 1) {
        return parts[0].substring(0, 2).toUpperCase();
    }
    
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};