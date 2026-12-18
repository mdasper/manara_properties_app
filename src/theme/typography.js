export const fontFamilies = {
    inter: {
        regular: 'Inter_400Regular',
        medium: 'Inter_500Medium',
        semibold: 'Inter_600SemiBold',
        bold: 'Inter_700Bold',
    },
    display: {
        regular: 'PlusJakartaSans_600SemiBold',
        medium: 'PlusJakartaSans_600SemiBold',
        semibold: 'PlusJakartaSans_700Bold',
        bold: 'PlusJakartaSans_700Bold',
    },
    tamil: {
        regular: 'NotoSansTamil_400Regular',
        medium: 'NotoSansTamil_500Medium',
        semibold: 'NotoSansTamil_600SemiBold',
        bold: 'NotoSansTamil_700Bold',
    },
};
export const typography = {
    display: {
        fontSize: 34,
        lineHeight: 40,
        fontFamily: fontFamilies.display.bold,
        letterSpacing: -0.6,
    },
    title: {
        fontSize: 26,
        lineHeight: 32,
        fontFamily: fontFamilies.display.bold,
        letterSpacing: -0.4,
    },
    heading: {
        fontSize: 20,
        lineHeight: 28,
        fontFamily: fontFamilies.display.semibold,
    },
    body: {
        fontSize: 16,
        lineHeight: 24,
        fontFamily: fontFamilies.inter.regular,
    },
    small: {
        fontSize: 14,
        lineHeight: 20,
        fontFamily: fontFamilies.inter.regular,
    },
    caption: {
        fontSize: 12,
        lineHeight: 16,
        fontFamily: fontFamilies.inter.medium,
    },
};
export const getFontFamily = (language, weight = 'regular', isDisplay = false) => {
    if (language === 'ta')
        return fontFamilies.tamil[weight];
    return isDisplay ? fontFamilies.display[weight] : fontFamilies.inter[weight];
};
