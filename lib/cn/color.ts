export const getLightnessFromRgb = (r: number, g: number, b: number) => {
    const normalizedR = r / 255;
    const normalizedG = g / 255;
    const normalizedB = b / 255;
    const max = Math.max(normalizedR, normalizedG, normalizedB);
    const min = Math.min(normalizedR, normalizedG, normalizedB);
    const l = (max + min) / 2;
    return Math.round(l * 100);
}