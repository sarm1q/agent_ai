import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Returns "#ffffff" or "#1a1a1a" depending on the perceived brightness
 * of the background colour, so that text placed on top remains readable.
 *
 * @param {string} hex - CSS colour like "#FF0000" or "rgb(255,0,0)"
 * @returns {string} Contrasting text colour
 */
export function contrastTextColor(hex) {
    if (!hex || typeof hex !== 'string') return '#1a1a1a';
    // Parse hex (#RGB, #RRGGBB, #RRGGBBAA)
    let r = 0, g = 0, b = 0;
    const m = hex.match(/^#?([0-9a-f]{1,2})([0-9a-f]{1,2})([0-9a-f]{1,2})$/i);
    if (m) {
        const [, rs, gs, bs] = m;
        r = parseInt(rs.length === 1 ? rs + rs : rs, 16);
        g = parseInt(gs.length === 1 ? gs + gs : gs, 16);
        b = parseInt(bs.length === 1 ? bs + bs : bs, 16);
    } else if (hex.startsWith('rgb')) {
        const parts = hex.match(/[\d.]+/g);
        if (parts) { r = +parts[0]; g = +parts[1]; b = +parts[2]; }
    }
    const ch = c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    const l = 0.2126 * ch(r / 255) + 0.7152 * ch(g / 255) + 0.0722 * ch(b / 255);
    return l > 0.179 ? '#1a1a1a' : '#ffffff';
}
