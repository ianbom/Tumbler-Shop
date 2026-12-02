import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
//#region resources/js/lib/utils.ts
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function toUrl(url) {
	return typeof url === "string" ? url : url.url;
}
function normalizeWhatsappPhone(value) {
	const digits = (value ?? "").replace(/[\s()+.-]/g, "");
	const phone = digits.startsWith("0") ? "62" + digits.slice(1) : digits;
	return /^[1-9]\d{7,14}$/.test(phone) ? phone : null;
}
//#endregion
export { normalizeWhatsappPhone as n, toUrl as r, cn as t };

//# sourceMappingURL=utils-CM5gn1VR.js.map