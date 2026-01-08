export const validateRwandaPhoneNumber = (phoneNumber: string): string | undefined => {
    // Remove any whitespace
    const cleaned = phoneNumber.trim();

    // Check if empty
    if (!cleaned) {
        return 'Phone number is required';
    }

    // Check if it's exactly 10 characters
    if (cleaned.length !== 10) {
        return 'Phone number must be exactly 10 digits';
    }

    // Check if it contains only digits
    if (!/^\d{10}$/.test(cleaned)) {
        return 'Phone number must contain only numeric digits';
    }

    // Check if it starts with valid Rwanda prefixes (Airtel/MTN)
    const validPrefixes = ['078', '079', '072', '073'];
    const hasValidPrefix = validPrefixes.some(prefix => cleaned.startsWith(prefix));

    if (!hasValidPrefix) {
        return 'We only support Airtel/MTN Rwanda phone numbers (078, 079, 072, 073)';
    }

    return undefined;
};
