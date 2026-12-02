import { d as login, s as detail, u as list } from "./routes-CTi3DR2Y.js";
import { n as destroyProduct, r as store } from "./WishlistController-hWc8fMkG.js";
import { Link, router, useHttp } from "@inertiajs/react";
import { useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
//#region resources/js/components/ShopProductCard.tsx
var rupiah = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
var formatPrice = (price) => "Rp " + rupiah.format(price);
function ShopProductCard({ product, isAuthenticated, placement = "catalog" }) {
	const [isWishlisted, setIsWishlisted] = useState(product.is_wishlisted);
	const wishlist = useHttp();
	const ProductHeading = placement === "home" ? "h3" : "h2";
	const productHref = detail.url({ query: { product: product.slug } });
	const soldOut = product.available_stock <= 0;
	const onSale = product.sale_price !== null && product.sale_price < product.price;
	const discount = onSale && product.label?.endsWith("%") ? "-" + product.label : null;
	const badge = product.is_featured ? "Unggulan" : product.badge === "SALE" ? null : product.badge;
	async function toggleWishlist() {
		if (!isAuthenticated) {
			router.visit(login.url());
			return;
		}
		const previous = isWishlisted;
		setIsWishlisted(!previous);
		try {
			await wishlist.submit(previous ? destroyProduct(product.id) : store(product.id));
			router.reload({ only: placement === "home" ? [
				"shop",
				"homeProducts",
				"mostLoved"
			] : ["shop"] });
		} catch {
			setIsWishlisted(previous);
			toast.error("Wishlist gagal diperbarui.");
		}
	}
	return /* @__PURE__ */ jsxs("article", {
		className: "shop-product",
		"data-sold-out": soldOut || void 0,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "shop-product-media",
			children: [
				/* @__PURE__ */ jsxs(Link, {
					className: "shop-product-image",
					href: productHref,
					"aria-label": product.title,
					children: [product.image ? /* @__PURE__ */ jsx("img", {
						src: product.image,
						alt: "",
						loading: "lazy",
						decoding: "async"
					}) : /* @__PURE__ */ jsx(ShoppingBag, {
						size: 42,
						"aria-hidden": "true"
					}), placement === "home" && /* @__PURE__ */ jsx("span", {
						className: "shop-home-product-view",
						children: "Lihat Detail"
					})]
				}),
				badge && /* @__PURE__ */ jsx("span", {
					className: "shop-product-badge",
					children: badge
				}),
				soldOut ? /* @__PURE__ */ jsxs("span", {
					className: "shop-sold-out-stamp",
					"aria-hidden": "true",
					children: [
						"Sold",
						/* @__PURE__ */ jsx("br", {}),
						"Out"
					]
				}) : onSale && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
					className: "shop-sale-ribbon",
					children: "Sale"
				}), discount && /* @__PURE__ */ jsx("span", {
					className: "shop-discount",
					children: discount
				})] }),
				/* @__PURE__ */ jsx("button", {
					className: "shop-wishlist",
					type: "button",
					"aria-label": "Wishlist: " + product.title,
					"aria-pressed": isWishlisted,
					disabled: wishlist.processing,
					onClick: toggleWishlist,
					children: /* @__PURE__ */ jsx(Heart, {
						size: 16,
						"aria-hidden": "true"
					})
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "shop-product-body",
			children: [
				product.category && /* @__PURE__ */ jsx(Link, {
					className: "shop-product-category",
					href: list.url({ query: { category: product.category_slug } }),
					children: product.category
				}),
				/* @__PURE__ */ jsx(ProductHeading, {
					className: "shop-product-name",
					children: /* @__PURE__ */ jsx(Link, {
						href: productHref,
						children: product.title
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "shop-product-foot",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "shop-product-prices",
						children: [/* @__PURE__ */ jsx("span", {
							"data-sale": onSale || void 0,
							children: formatPrice(product.sale_price ?? product.price)
						}), onSale && /* @__PURE__ */ jsx("del", { children: formatPrice(product.price) })]
					}), soldOut ? /* @__PURE__ */ jsx("span", {
						className: "shop-product-action",
						"aria-disabled": "true",
						children: "Stok Habis"
					}) : /* @__PURE__ */ jsx(Link, {
						className: "shop-product-action",
						href: productHref,
						children: "Pilih Varian"
					})]
				})
			]
		})]
	});
}
//#endregion
export { ShopProductCard as t };

//# sourceMappingURL=ShopProductCard-DgMAlBOe.js.map