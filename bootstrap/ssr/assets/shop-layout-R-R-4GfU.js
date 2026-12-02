import { n as normalizeWhatsappPhone } from "./utils-CM5gn1VR.js";
import { n as queryParams } from "./wayfinder-CYR_hMAD.js";
import { a as contact, c as gallery, d as login, g as newProduct, h as myWishlist, i as checkout, l as home, m as myProfile, n as blog, p as myOrder, r as cart, s as detail, t as about, u as list } from "./routes-CTi3DR2Y.js";
import { t as Toaster } from "./sonner-ByfnscM6.js";
import { Link, router, usePage } from "@inertiajs/react";
import { useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { ChevronDown, Heart, Menu, MessageCircle, Phone, Search, ShoppingBag, User, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
//#region resources/js/components/Footer.tsx
function Footer({ categories, collections, help, contactHref, contactPhone }) {
	const categoryLinks = [{
		href: list.url({ query: { type: "featured" } }),
		label: "★ Produk Unggulan"
	}, ...categories];
	const popularLinks = [
		...collections,
		...categories,
		{
			href: list.url({ query: { sort: "best_seller" } }),
			label: "Best Sellers"
		}
	];
	const contactLabel = contactPhone ? "Chat CS WhatsApp (+" + contactPhone + ")" : "Hubungi Kami";
	return /* @__PURE__ */ jsx("footer", {
		id: "contact",
		className: "shop-footer",
		children: /* @__PURE__ */ jsxs("div", {
			className: "shop-container shop-footer-inner",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "shop-footer-grid",
					children: [
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Link, {
							className: "shop-footer-brand",
							href: home.url(),
							children: "AxeGear"
						}), /* @__PURE__ */ jsx("p", { children: "Perlengkapan untuk trail, enduro, dan aktivitas outdoor. Temukan produk yang sesuai dengan kebutuhan berkendara Anda." })] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", { children: "Kategori & Koleksi" }), /* @__PURE__ */ jsx("ul", { children: categoryLinks.slice(0, 8).map(({ href, label }) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
							href,
							children: label
						}) }, href)) })] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", { children: "Bantuan & Layanan" }), /* @__PURE__ */ jsx("ul", { children: help.map(({ href, label }) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
							href,
							children: label
						}) }, href)) })] }),
						/* @__PURE__ */ jsxs("div", { children: [
							/* @__PURE__ */ jsx("h2", { children: "Customer Care" }),
							/* @__PURE__ */ jsx("p", {
								className: "shop-footer-note",
								children: "Hubungi tim AxeGear untuk bantuan ukuran, stok, dan pesanan."
							}),
							contactPhone ? /* @__PURE__ */ jsxs("a", {
								className: "shop-footer-contact",
								href: contactHref,
								children: [/* @__PURE__ */ jsx(MessageCircle, {
									size: 18,
									"aria-hidden": "true"
								}), contactLabel]
							}) : /* @__PURE__ */ jsxs(Link, {
								className: "shop-footer-contact",
								href: contactHref,
								children: [/* @__PURE__ */ jsx(MessageCircle, {
									size: 18,
									"aria-hidden": "true"
								}), contactLabel]
							}),
							/* @__PURE__ */ jsx("h3", { children: "Metode Pembayaran" }),
							/* @__PURE__ */ jsx("span", {
								className: "shop-footer-payment",
								children: "QRIS"
							})
						] })
					]
				}),
				/* @__PURE__ */ jsxs("nav", {
					className: "shop-footer-popular",
					"aria-label": "Koleksi populer",
					children: [/* @__PURE__ */ jsx("h2", { children: "Koleksi Populer" }), /* @__PURE__ */ jsx("div", { children: popularLinks.map(({ href, label }) => /* @__PURE__ */ jsx(Link, {
						href,
						children: label
					}, href)) })]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "shop-footer-bottom",
					children: [/* @__PURE__ */ jsxs("p", { children: [
						"© ",
						(/* @__PURE__ */ new Date()).getFullYear(),
						" AxeGear. Seluruh hak cipta dilindungi."
					] }), /* @__PURE__ */ jsx("p", { children: "AxeGear · Performance Gear" })]
				})
			]
		})
	});
}
//#endregion
//#region resources/js/components/Navbar.tsx
var rupiah = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
function formatPrice(amount) {
	return "Rp " + rupiah.format(amount);
}
var catalogHref = list.url();
var featuredHref = list.url({ query: { type: "featured" } });
var bestSellersHref = list.url({ query: { sort: "best_seller" } });
function ShopSearch({ mobile, initialValue }) {
	const [search, setSearch] = useState(initialValue);
	function submit(event) {
		event.preventDefault();
		const term = search.trim();
		router.get(list.url({ query: term ? { search: term } : {} }));
	}
	return /* @__PURE__ */ jsxs("form", {
		role: "search",
		"aria-label": "Pencarian toko",
		action: catalogHref,
		onSubmit: submit,
		className: mobile ? "shop-search shop-search-mobile" : "shop-search shop-search-desktop",
		children: [
			/* @__PURE__ */ jsx("button", {
				type: "submit",
				className: "shop-search-icon",
				"aria-label": "Cari",
				children: /* @__PURE__ */ jsx(Search, {
					size: 16,
					"aria-hidden": "true"
				})
			}),
			/* @__PURE__ */ jsx("input", {
				"aria-label": "Cari produk",
				name: "search",
				type: "search",
				placeholder: "Cari produk...",
				value: search,
				onChange: (event) => setSearch(event.target.value)
			}),
			mobile && /* @__PURE__ */ jsx("button", {
				type: "submit",
				className: "shop-search-submit",
				children: "Cari"
			})
		]
	});
}
function NavigationDropdown({ label, links }) {
	return /* @__PURE__ */ jsxs("details", {
		name: "shop-navigation",
		className: "shop-nav-dropdown",
		onBlur: (event) => {
			if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
		},
		onKeyDown: (event) => {
			if (event.key === "Escape") {
				event.currentTarget.open = false;
				event.currentTarget.querySelector("summary")?.focus();
			}
		},
		children: [/* @__PURE__ */ jsxs("summary", {
			className: "shop-nav-link",
			children: [label, /* @__PURE__ */ jsx(ChevronDown, {
				size: 11,
				"aria-hidden": "true"
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "shop-nav-popover",
			children: links.map(({ href, label: title }) => /* @__PURE__ */ jsx(Link, {
				href,
				onClick: (event) => event.currentTarget.closest("details")?.removeAttribute("open"),
				children: title
			}, href))
		})]
	});
}
function CartDrawer({ count, isAuthenticated }) {
	const [preview, setPreview] = useState(null);
	const [loading, setLoading] = useState(false);
	function loadCart() {
		if (!isAuthenticated || loading) return;
		setPreview(null);
		setLoading(true);
		router.reload({
			only: ["shopCart"],
			onSuccess: (page) => setPreview(page.props.shopCart ?? null),
			onFinish: () => setLoading(false)
		});
	}
	return /* @__PURE__ */ jsxs(Dialog.Root, {
		onOpenChange: (open) => {
			if (open) loadCart();
		},
		children: [/* @__PURE__ */ jsxs(Dialog.Trigger, {
			className: "shop-icon-button",
			"aria-label": "Keranjang belanja",
			children: [/* @__PURE__ */ jsx(ShoppingBag, {
				size: 20,
				"aria-hidden": "true"
			}), count > 0 && /* @__PURE__ */ jsx("span", {
				className: "shop-icon-count",
				children: count
			})]
		}), /* @__PURE__ */ jsxs(Dialog.Portal, { children: [/* @__PURE__ */ jsx(Dialog.Overlay, { className: "shop-overlay" }), /* @__PURE__ */ jsxs(Dialog.Content, {
			className: "shop-surface shop-drawer shop-cart",
			"aria-describedby": void 0,
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "shop-cart-head",
					children: [/* @__PURE__ */ jsxs(Dialog.Title, { children: [
						/* @__PURE__ */ jsx(ShoppingBag, {
							size: 19,
							"aria-hidden": "true"
						}),
						" ",
						"Keranjang Belanja"
					] }), /* @__PURE__ */ jsx(Dialog.Close, {
						className: "shop-icon-button",
						"aria-label": "Tutup keranjang",
						children: /* @__PURE__ */ jsx(X, { size: 18 })
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "shop-cart-body",
					children: loading ? /* @__PURE__ */ jsx("p", {
						className: "shop-cart-empty",
						role: "status",
						children: "Memuat keranjang…"
					}) : isAuthenticated && !preview ? /* @__PURE__ */ jsxs("div", {
						className: "shop-cart-empty",
						role: "status",
						children: [/* @__PURE__ */ jsx("p", { children: "Keranjang gagal dimuat." }), /* @__PURE__ */ jsx("button", {
							className: "shop-cart-start",
							type: "button",
							onClick: loadCart,
							children: "Coba lagi"
						})]
					}) : !preview?.cartItems.length ? /* @__PURE__ */ jsxs("div", {
						className: "shop-cart-empty",
						children: [
							/* @__PURE__ */ jsx(ShoppingBag, {
								size: 44,
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ jsx("p", { children: "Keranjang belanja Anda kosong" }),
							/* @__PURE__ */ jsx(Dialog.Close, {
								asChild: true,
								children: /* @__PURE__ */ jsx(Link, {
									className: "shop-cart-start",
									href: catalogHref,
									children: "Mulai Belanja"
								})
							})
						]
					}) : /* @__PURE__ */ jsx("ul", {
						className: "shop-cart-items",
						children: preview.cartItems.map((item) => /* @__PURE__ */ jsxs("li", { children: [
							item.image ? /* @__PURE__ */ jsx("img", {
								src: item.image,
								alt: ""
							}) : /* @__PURE__ */ jsx(ShoppingBag, {
								size: 30,
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ jsxs("div", { children: [
								item.product_slug ? /* @__PURE__ */ jsx(Dialog.Close, {
									asChild: true,
									children: /* @__PURE__ */ jsx(Link, {
										href: detail.url({ query: { product: item.product_slug } }),
										children: item.title
									})
								}) : item.title,
								/* @__PURE__ */ jsx("p", { children: [item.color, item.size].filter(Boolean).join(" / ") }),
								/* @__PURE__ */ jsxs("p", { children: [
									item.quantity,
									" ×",
									" ",
									formatPrice(item.subtotal / item.quantity)
								] })
							] }),
							/* @__PURE__ */ jsx("strong", { children: formatPrice(item.subtotal) })
						] }, item.id))
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "shop-cart-foot",
					children: [/* @__PURE__ */ jsxs("p", { children: [/* @__PURE__ */ jsx("span", { children: "Subtotal" }), /* @__PURE__ */ jsx("strong", { children: formatPrice(preview?.summary.subtotal ?? 0) })] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Dialog.Close, {
						asChild: true,
						children: /* @__PURE__ */ jsx(Link, {
							className: "shop-button",
							href: isAuthenticated ? cart.url() : login.url(),
							children: "Lihat Keranjang"
						})
					}), /* @__PURE__ */ jsx(Dialog.Close, {
						asChild: true,
						children: /* @__PURE__ */ jsx(Link, {
							className: "shop-button shop-button-primary",
							href: isAuthenticated ? checkout.url() : login.url(),
							children: "Checkout"
						})
					})] })]
				})
			]
		})] })]
	});
}
function Navbar({ cartCount, wishlistCount, categories, help, isAuthenticated, currentUrl, contactPhone }) {
	const [pathname, query] = currentUrl.split("?");
	const search = pathname === catalogHref ? new URLSearchParams(query).get("search") ?? "" : "";
	const wishlistHref = isAuthenticated ? myWishlist.url() : login.url();
	const accountHref = isAuthenticated ? myProfile.url() : login.url();
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("div", {
		className: "shop-topbar",
		children: /* @__PURE__ */ jsx("div", {
			className: "shop-marquee",
			children: [0, 1].map((copy) => /* @__PURE__ */ jsx("div", {
				className: "shop-marquee-group",
				"aria-hidden": copy > 0,
				children: [
					0,
					1,
					2,
					3
				].map((index) => /* @__PURE__ */ jsxs("span", {
					"aria-hidden": index > 0,
					children: [
						"Perlengkapan trail, enduro, dan outdoor AxeGear",
						/* @__PURE__ */ jsx("b", {
							"aria-hidden": "true",
							children: "✦"
						}),
						contactPhone ? "CS WhatsApp: " + contactPhone : "Belanja online AxeGear",
						/* @__PURE__ */ jsx("b", {
							"aria-hidden": "true",
							children: "✦"
						})
					]
				}, index))
			}, copy))
		})
	}), /* @__PURE__ */ jsxs("header", {
		className: "shop-header",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "shop-container shop-header-inner",
			children: [
				/* @__PURE__ */ jsxs(Link, {
					className: "shop-brand",
					href: home.url(),
					"aria-label": "Beranda AxeGear",
					children: [/* @__PURE__ */ jsx("span", {
						className: "shop-brand-mark",
						"aria-hidden": "true"
					}), /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("span", {
						className: "shop-brand-name",
						children: "AxeGear"
					}), /* @__PURE__ */ jsx("span", {
						className: "shop-brand-tagline",
						children: "Performance Gear"
					})] })]
				}),
				/* @__PURE__ */ jsxs("nav", {
					className: "shop-nav",
					"aria-label": "Navigasi utama",
					children: [
						/* @__PURE__ */ jsx(Link, {
							className: "shop-nav-link",
							href: home.url(),
							children: "Home"
						}),
						/* @__PURE__ */ jsx(Link, {
							className: "shop-nav-link",
							href: catalogHref,
							"aria-current": pathname === catalogHref ? "page" : void 0,
							children: "Shop Katalog"
						}),
						categories.length > 0 && /* @__PURE__ */ jsx(NavigationDropdown, {
							label: "Kategori",
							links: categories
						}),
						/* @__PURE__ */ jsx(Link, {
							className: "shop-nav-link shop-nav-accent",
							href: featuredHref,
							children: "★ Unggulan"
						}),
						/* @__PURE__ */ jsx(NavigationDropdown, {
							label: "Bantuan",
							links: help
						}),
						/* @__PURE__ */ jsx(Link, {
							className: "shop-nav-link",
							href: bestSellersHref,
							children: "Best Sellers"
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "shop-header-actions",
					children: [
						/* @__PURE__ */ jsx(ShopSearch, { initialValue: search }, search),
						/* @__PURE__ */ jsx(Link, {
							className: "shop-icon-button",
							href: accountHref,
							"aria-label": isAuthenticated ? "Akun saya" : "Masuk",
							children: /* @__PURE__ */ jsx(User, {
								size: 20,
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ jsxs(Link, {
							className: "shop-icon-button",
							href: wishlistHref,
							"aria-label": "Wishlist saya",
							children: [/* @__PURE__ */ jsx(Heart, {
								size: 20,
								"aria-hidden": "true"
							}), wishlistCount > 0 && /* @__PURE__ */ jsx("span", {
								className: "shop-icon-count",
								children: wishlistCount
							})]
						}),
						/* @__PURE__ */ jsx(CartDrawer, {
							count: cartCount,
							isAuthenticated
						}),
						/* @__PURE__ */ jsxs(Dialog.Root, { children: [/* @__PURE__ */ jsx(Dialog.Trigger, {
							className: "shop-icon-button shop-menu-trigger",
							"aria-label": "Menu",
							children: /* @__PURE__ */ jsx(Menu, {
								size: 20,
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ jsxs(Dialog.Portal, { children: [/* @__PURE__ */ jsx(Dialog.Overlay, { className: "shop-overlay" }), /* @__PURE__ */ jsxs(Dialog.Content, {
							className: "shop-surface shop-drawer shop-menu",
							"aria-describedby": void 0,
							children: [/* @__PURE__ */ jsxs("div", {
								className: "shop-menu-head",
								children: [/* @__PURE__ */ jsx(Dialog.Title, { children: "AxeGear" }), /* @__PURE__ */ jsx(Dialog.Close, {
									className: "shop-icon-button",
									"aria-label": "Tutup menu",
									children: /* @__PURE__ */ jsx(X, { size: 20 })
								})]
							}), /* @__PURE__ */ jsxs("nav", {
								"aria-label": "Navigasi mobile",
								className: "shop-menu-nav",
								children: [[
									{
										href: home.url(),
										label: "Home"
									},
									{
										href: catalogHref,
										label: "Shop Katalog"
									},
									{
										href: featuredHref,
										label: "★ Unggulan"
									},
									{
										href: bestSellersHref,
										label: "Best Sellers"
									},
									{
										href: wishlistHref,
										label: "♡ Wishlist Saya"
									}
								].map(({ href, label }) => /* @__PURE__ */ jsx(Dialog.Close, {
									asChild: true,
									children: /* @__PURE__ */ jsx(Link, {
										href,
										children: label
									})
								}, label)), [{
									label: "Kategori",
									links: categories
								}, {
									label: "Bantuan",
									links: help
								}].map(({ label, links }) => links.length > 0 && /* @__PURE__ */ jsxs("div", {
									className: "shop-menu-categories",
									children: [/* @__PURE__ */ jsx("h2", { children: label }), links.map(({ href, label: title }) => /* @__PURE__ */ jsx(Dialog.Close, {
										asChild: true,
										children: /* @__PURE__ */ jsx(Link, {
											href,
											children: title
										})
									}, href))]
								}, label))]
							})]
						})] })] })
					]
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "shop-container",
			children: /* @__PURE__ */ jsx(ShopSearch, {
				mobile: true,
				initialValue: search
			}, search)
		})]
	})] });
}
//#endregion
//#region resources/js/routes/policy/index.ts
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/privacy-policy'
*/
var privacy = (options) => ({
	url: privacy.url(options),
	method: "get"
});
privacy.definition = {
	methods: ["get", "head"],
	url: "/privacy-policy"
};
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/privacy-policy'
*/
privacy.url = (options) => {
	return privacy.definition.url + queryParams(options);
};
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/privacy-policy'
*/
privacy.get = (options) => ({
	url: privacy.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/privacy-policy'
*/
privacy.head = (options) => ({
	url: privacy.url(options),
	method: "head"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/privacy-policy'
*/
var privacyForm = (options) => ({
	action: privacy.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/privacy-policy'
*/
privacyForm.get = (options) => ({
	action: privacy.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/privacy-policy'
*/
privacyForm.head = (options) => ({
	action: privacy.url({ [options?.mergeQuery ? "mergeQuery" : "query"]: {
		_method: "HEAD",
		...options?.query ?? options?.mergeQuery ?? {}
	} }),
	method: "get"
});
privacy.form = privacyForm;
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/no-return-policy'
*/
var noReturn = (options) => ({
	url: noReturn.url(options),
	method: "get"
});
noReturn.definition = {
	methods: ["get", "head"],
	url: "/no-return-policy"
};
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/no-return-policy'
*/
noReturn.url = (options) => {
	return noReturn.definition.url + queryParams(options);
};
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/no-return-policy'
*/
noReturn.get = (options) => ({
	url: noReturn.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/no-return-policy'
*/
noReturn.head = (options) => ({
	url: noReturn.url(options),
	method: "head"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/no-return-policy'
*/
var noReturnForm = (options) => ({
	action: noReturn.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/no-return-policy'
*/
noReturnForm.get = (options) => ({
	action: noReturn.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/no-return-policy'
*/
noReturnForm.head = (options) => ({
	action: noReturn.url({ [options?.mergeQuery ? "mergeQuery" : "query"]: {
		_method: "HEAD",
		...options?.query ?? options?.mergeQuery ?? {}
	} }),
	method: "get"
});
noReturn.form = noReturnForm;
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/shipping-policy'
*/
var shipping = (options) => ({
	url: shipping.url(options),
	method: "get"
});
shipping.definition = {
	methods: ["get", "head"],
	url: "/shipping-policy"
};
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/shipping-policy'
*/
shipping.url = (options) => {
	return shipping.definition.url + queryParams(options);
};
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/shipping-policy'
*/
shipping.get = (options) => ({
	url: shipping.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/shipping-policy'
*/
shipping.head = (options) => ({
	url: shipping.url(options),
	method: "head"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/shipping-policy'
*/
var shippingForm = (options) => ({
	action: shipping.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/shipping-policy'
*/
shippingForm.get = (options) => ({
	action: shipping.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/shipping-policy'
*/
shippingForm.head = (options) => ({
	action: shipping.url({ [options?.mergeQuery ? "mergeQuery" : "query"]: {
		_method: "HEAD",
		...options?.query ?? options?.mergeQuery ?? {}
	} }),
	method: "get"
});
shipping.form = shippingForm;
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/terms-conditions'
*/
var terms = (options) => ({
	url: terms.url(options),
	method: "get"
});
terms.definition = {
	methods: ["get", "head"],
	url: "/terms-conditions"
};
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/terms-conditions'
*/
terms.url = (options) => {
	return terms.definition.url + queryParams(options);
};
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/terms-conditions'
*/
terms.get = (options) => ({
	url: terms.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/terms-conditions'
*/
terms.head = (options) => ({
	url: terms.url(options),
	method: "head"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/terms-conditions'
*/
var termsForm = (options) => ({
	action: terms.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/terms-conditions'
*/
termsForm.get = (options) => ({
	action: terms.url(options),
	method: "get"
});
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/terms-conditions'
*/
termsForm.head = (options) => ({
	action: terms.url({ [options?.mergeQuery ? "mergeQuery" : "query"]: {
		_method: "HEAD",
		...options?.query ?? options?.mergeQuery ?? {}
	} }),
	method: "get"
});
terms.form = termsForm;
Object.assign(privacy, privacy), Object.assign(noReturn, noReturn), Object.assign(shipping, shipping), Object.assign(terms, terms);
//#endregion
//#region resources/js/layouts/shop-layout.tsx
function ShopLayout({ children }) {
	const { url, props } = usePage();
	const shop = props.shop;
	const isAuthenticated = Boolean(props.auth.user);
	const categories = (shop?.categories ?? []).map(({ slug, name }) => ({
		label: name,
		href: list.url({ query: { category: slug } })
	}));
	const collections = (shop?.featured_collections ?? []).map(({ slug, name }) => ({
		label: name,
		href: list.url({ query: { collection: slug } })
	}));
	const help = [
		{
			label: "Cek Status Pesanan",
			href: isAuthenticated ? myOrder.url() : login.url()
		},
		{
			label: "Hubungi Kami",
			href: contact.url()
		},
		{
			label: "Kebijakan Pengiriman",
			href: shipping.url()
		},
		{
			label: "Kebijakan Retur",
			href: noReturn.url()
		},
		{
			label: "Syarat & Ketentuan",
			href: terms.url()
		}
	];
	const phone = normalizeWhatsappPhone(shop?.contact_phone);
	const contactHref = phone ? "https://wa.me/" + phone : contact.url();
	return /* @__PURE__ */ jsxs("div", {
		className: "shop-surface shop-layout",
		children: [
			/* @__PURE__ */ jsx("a", {
				href: "#shop-main",
				className: "shop-skip-link",
				children: "Lewati ke konten"
			}),
			/* @__PURE__ */ jsx(Navbar, {
				cartCount: shop?.cart_count ?? 0,
				wishlistCount: shop?.wishlist_count ?? 0,
				categories,
				help,
				currentUrl: url,
				isAuthenticated,
				contactPhone: phone ? "+" + phone : null
			}),
			/* @__PURE__ */ jsx("main", {
				id: "shop-main",
				className: "shop-main",
				tabIndex: -1,
				children
			}),
			/* @__PURE__ */ jsx(Footer, {
				categories,
				collections: [
					...collections,
					{
						label: "Produk Baru",
						href: newProduct.url()
					},
					{
						label: "Tentang AxeGear",
						href: about.url()
					},
					{
						label: "Galeri",
						href: gallery.url()
					},
					{
						label: "Jurnal",
						href: blog.url()
					}
				],
				help,
				contactHref,
				contactPhone: phone
			}),
			phone ? /* @__PURE__ */ jsxs("a", {
				className: "shop-contact-widget",
				href: contactHref,
				"aria-label": "Chat CS WhatsApp",
				children: [/* @__PURE__ */ jsx(MessageCircle, {
					size: 33,
					"aria-hidden": "true"
				}), /* @__PURE__ */ jsx(Phone, {
					className: "shop-contact-handset",
					size: 15,
					"aria-hidden": "true"
				})]
			}) : /* @__PURE__ */ jsx(Link, {
				className: "shop-contact-widget",
				href: contactHref,
				"aria-label": "Hubungi AxeGear",
				children: /* @__PURE__ */ jsx(MessageCircle, {
					size: 30,
					"aria-hidden": "true"
				})
			}),
			/* @__PURE__ */ jsx(Toaster, {})
		]
	});
}
//#endregion
export { shipping as n, ShopLayout as t };

//# sourceMappingURL=shop-layout-R-R-4GfU.js.map