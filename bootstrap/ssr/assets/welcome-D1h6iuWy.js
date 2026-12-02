import { n as normalizeWhatsappPhone } from "./utils-CM5gn1VR.js";
import { a as contact, d as login, g as newProduct, l as home, p as myOrder, t as about, u as list } from "./routes-CTi3DR2Y.js";
import { n as shipping, t as ShopLayout } from "./shop-layout-R-R-4GfU.js";
import { t as ShopProductCard } from "./ShopProductCard-DgMAlBOe.js";
import { Head, Link, usePage } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { ArrowRight, Backpack, ChevronLeft, ChevronRight, Grid2X2, MessageCircle, Mountain, Package, Tag, Truck } from "lucide-react";
//#region resources/js/pages/welcome.tsx
var defaultBanner = {
	id: 0,
	title: "Jelajahi perlengkapan AxeGear untuk trail, enduro, dan aktivitas outdoor",
	subtitle: null,
	image_desktop_url: "/img/all-product.webp",
	image_mobile_url: null,
	button_text: null,
	button_url: null
};
var sorts = [
	{
		label: "Terbaru",
		sort: "latest",
		order: "desc"
	},
	{
		label: "Terlaris",
		sort: "best_seller",
		order: "desc"
	},
	{
		label: "Harga Terendah",
		sort: "price",
		order: "asc"
	},
	{
		label: "Harga Tertinggi",
		sort: "price",
		order: "desc"
	}
];
var formatCount = new Intl.NumberFormat("id-ID");
function HomeLink({ href, className, children }) {
	return /^https?:\/\//i.test(href) ? /* @__PURE__ */ jsx("a", {
		href,
		className,
		children
	}) : /* @__PURE__ */ jsx(Link, {
		href,
		className,
		children
	});
}
function Hero({ banners, contactHref }) {
	const slides = banners.filter((banner) => Boolean(banner?.image_desktop_url || banner?.image_mobile_url));
	const total = slides.length;
	const [index, setIndex] = useState(0);
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const banner = total > 0 ? slides[index % total] : defaultBanner;
	const href = banner.button_url && /^(?:\/(?![/\\])|https?:\/\/)/i.test(banner.button_url) ? banner.button_url : list.url();
	useEffect(() => {
		if (total < 2 || hovered || focused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const timer = window.setInterval(() => setIndex((current) => (current + 1) % total), 5e3);
		return () => window.clearInterval(timer);
	}, [
		total,
		hovered,
		focused
	]);
	return /* @__PURE__ */ jsxs("section", {
		className: "shop-home-hero",
		"aria-label": "Koleksi AxeGear",
		onMouseEnter: () => setHovered(true),
		onMouseLeave: () => setHovered(false),
		onFocus: () => setFocused(true),
		onBlur: (event) => {
			if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
		},
		children: [/* @__PURE__ */ jsxs("div", {
			className: "shop-home-hero-media",
			children: [/* @__PURE__ */ jsx(HomeLink, {
				href,
				className: "shop-home-hero-link",
				children: /* @__PURE__ */ jsxs("picture", { children: [banner.image_mobile_url && /* @__PURE__ */ jsx("source", {
					media: "(max-width: 767px)",
					srcSet: banner.image_mobile_url
				}), /* @__PURE__ */ jsx("img", {
					src: banner.image_desktop_url ?? banner.image_mobile_url ?? defaultBanner.image_desktop_url ?? void 0,
					alt: banner.title,
					fetchPriority: "high"
				})] })
			}), total > 1 && /* @__PURE__ */ jsxs("div", {
				className: "shop-home-hero-controls",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-label": "Banner sebelumnya",
					onClick: () => setIndex((current) => (current + total - 1) % total),
					children: /* @__PURE__ */ jsx(ChevronLeft, {
						size: 20,
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-label": "Banner berikutnya",
					onClick: () => setIndex((current) => (current + 1) % total),
					children: /* @__PURE__ */ jsx(ChevronRight, {
						size: 20,
						"aria-hidden": "true"
					})
				})]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "shop-home-hero-caption",
			children: [
				/* @__PURE__ */ jsx("h2", { children: banner.title }),
				banner.subtitle && /* @__PURE__ */ jsx("p", { children: banner.subtitle }),
				/* @__PURE__ */ jsxs("div", {
					className: "shop-home-actions",
					children: [/* @__PURE__ */ jsx(HomeLink, {
						href,
						className: "shop-button shop-button-primary",
						children: banner.button_text || "Jelajahi Koleksi"
					}), /* @__PURE__ */ jsx(HomeLink, {
						href: contactHref,
						className: "shop-button",
						children: "Hubungi CS Sebelum Order"
					})]
				})
			]
		})]
	});
}
function CategoryTile({ href, name, label, image, promo = false, all = false }) {
	return /* @__PURE__ */ jsxs(Link, {
		className: "shop-home-category",
		href,
		"data-promo": promo || void 0,
		children: [/* @__PURE__ */ jsx("div", {
			className: "shop-home-category-image",
			"data-all": all || void 0,
			children: image ? /* @__PURE__ */ jsx("img", {
				src: image,
				alt: "",
				loading: "lazy",
				decoding: "async"
			}) : /* @__PURE__ */ jsx(promo ? Tag : Grid2X2, {
				size: 40,
				"aria-hidden": "true"
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "shop-home-category-label",
			children: [
				/* @__PURE__ */ jsx("h3", { children: name }),
				/* @__PURE__ */ jsx("p", { children: label }),
				/* @__PURE__ */ jsxs("span", {
					className: "shop-home-section-link",
					children: ["Lihat Produk ", /* @__PURE__ */ jsx(ArrowRight, {
						size: 13,
						"aria-hidden": "true"
					})]
				})
			]
		})]
	});
}
function carouselBounds(scroller) {
	return {
		previous: scroller.scrollLeft > 1,
		next: scroller.scrollLeft < scroller.scrollWidth - scroller.clientWidth - 1
	};
}
function BestSellers({ products, isAuthenticated }) {
	const carousel = useRef(null);
	const [{ previous, next }, setBounds] = useState({
		previous: false,
		next: false
	});
	useEffect(() => {
		const scroller = carousel.current;
		if (!scroller) return;
		const observer = new ResizeObserver(() => setBounds(carouselBounds(scroller)));
		observer.observe(scroller);
		return () => observer.disconnect();
	}, [products.length]);
	function move(direction) {
		const scroller = carousel.current;
		const firstCard = scroller?.firstElementChild;
		if (!scroller || !firstCard) return;
		const step = firstCard.getBoundingClientRect().width + parseFloat(getComputedStyle(scroller).columnGap);
		scroller.scrollBy({
			left: step * direction,
			behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
		});
	}
	return /* @__PURE__ */ jsx("section", {
		className: "shop-home-section shop-home-best",
		"aria-labelledby": "home-best-sellers",
		children: /* @__PURE__ */ jsxs("div", {
			className: "shop-container",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "shop-home-section-head",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
					id: "home-best-sellers",
					children: "Best Sellers"
				}), /* @__PURE__ */ jsx("p", { children: "Produk favorit pelanggan AxeGear" })] }), products.length > 0 && /* @__PURE__ */ jsxs("div", {
					className: "shop-home-carousel-buttons",
					children: [/* @__PURE__ */ jsx("button", {
						type: "button",
						"aria-label": "Best Sellers sebelumnya",
						"aria-controls": "home-best-carousel",
						disabled: !previous,
						onClick: () => move(-1),
						children: /* @__PURE__ */ jsx(ChevronLeft, {
							size: 18,
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						"aria-label": "Best Sellers berikutnya",
						"aria-controls": "home-best-carousel",
						disabled: !next,
						onClick: () => move(1),
						children: /* @__PURE__ */ jsx(ChevronRight, {
							size: 18,
							"aria-hidden": "true"
						})
					})]
				})]
			}), products.length > 0 ? /* @__PURE__ */ jsx("div", {
				id: "home-best-carousel",
				className: "shop-home-carousel",
				ref: carousel,
				tabIndex: 0,
				"aria-label": "Daftar produk Best Sellers",
				onScroll: (event) => setBounds(carouselBounds(event.currentTarget)),
				children: products.map((product) => /* @__PURE__ */ jsx(ShopProductCard, {
					product: {
						...product,
						title: product.name
					},
					isAuthenticated,
					placement: "home"
				}, product.id + ":" + product.is_wishlisted))
			}) : /* @__PURE__ */ jsx("p", {
				className: "shop-home-empty",
				children: "Belum ada produk Best Sellers."
			})]
		})
	});
}
function HomeInformation({ contactHref, orderHref }) {
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		/* @__PURE__ */ jsx("section", {
			className: "shop-home-trust",
			"aria-labelledby": "home-trust",
			children: /* @__PURE__ */ jsxs("div", {
				className: "shop-container",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "shop-home-centered",
					children: [/* @__PURE__ */ jsx("p", {
						className: "shop-home-eyebrow",
						children: "Kenapa Belanja di AxeGear"
					}), /* @__PURE__ */ jsx("h2", {
						id: "home-trust",
						children: "Bantuan Belanja dan Pesanan AxeGear"
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "shop-home-trust-grid",
					children: [/* @__PURE__ */ jsxs("div", { children: [
						/* @__PURE__ */ jsx(Package, {
							size: 32,
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ jsx("h3", { children: "Lacak Pesanan" }),
						/* @__PURE__ */ jsx("p", { children: "Lihat status pesanan dan pengiriman dari akun Anda." }),
						/* @__PURE__ */ jsx(Link, {
							className: "shop-button",
							href: orderHref,
							children: "Cek Pesanan"
						})
					] }), /* @__PURE__ */ jsxs("div", { children: [
						/* @__PURE__ */ jsx(MessageCircle, {
							size: 32,
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ jsx("h3", { children: "Bantuan Belanja" }),
						/* @__PURE__ */ jsx("p", { children: "Tanyakan stok, pilihan ukuran, atau detail produk ke tim AxeGear." }),
						/* @__PURE__ */ jsx(HomeLink, {
							href: contactHref,
							className: "shop-button shop-button-primary",
							children: "Hubungi CS"
						})
					] })]
				})]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "shop-home-story",
			"aria-labelledby": "home-story",
			children: /* @__PURE__ */ jsx("div", {
				className: "shop-container",
				children: /* @__PURE__ */ jsxs("div", {
					className: "shop-home-story-inner",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "shop-home-centered",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "shop-home-eyebrow",
									children: "AxeGear Performance Gear"
								}),
								/* @__PURE__ */ jsx("h2", {
									id: "home-story",
									children: "Perlengkapan untuk Perjalanan Berikutnya"
								}),
								/* @__PURE__ */ jsx("p", { children: "Temukan perlengkapan untuk trail, enduro, dan aktivitas outdoor dalam koleksi AxeGear." }),
								/* @__PURE__ */ jsxs("div", {
									className: "shop-home-story-highlights",
									children: [/* @__PURE__ */ jsxs(Link, {
										href: list.url(),
										children: [
											/* @__PURE__ */ jsx(Backpack, {
												size: 16,
												"aria-hidden": "true"
											}),
											" ",
											"Perlengkapan trail dan enduro"
										]
									}), /* @__PURE__ */ jsxs(HomeLink, {
										href: contactHref,
										children: [
											/* @__PURE__ */ jsx(MessageCircle, {
												size: 16,
												"aria-hidden": "true"
											}),
											" ",
											"Bantuan stok dan ukuran"
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ jsx("div", {
							className: "shop-home-story-grid",
							children: [
								{
									icon: Backpack,
									eyebrow: "Perlengkapan",
									title: "Katalog AxeGear",
									description: "Jelajahi tas, hydropack, dan aksesori untuk aktivitas Anda.",
									href: list.url(),
									label: "Lihat Katalog"
								},
								{
									icon: Package,
									eyebrow: "Koleksi Terbaru",
									title: "Produk Baru",
									description: "Lihat perlengkapan yang baru hadir dalam koleksi AxeGear.",
									href: newProduct.url(),
									label: "Lihat Produk Baru"
								},
								{
									icon: Mountain,
									eyebrow: "Profil Merek",
									title: "Tentang AxeGear",
									description: "Kenali AxeGear dan koleksi perlengkapannya.",
									href: about.url(),
									label: "Tentang Kami"
								}
							].map(({ icon: Icon, eyebrow, title, description, href, label }) => /* @__PURE__ */ jsxs("article", {
								className: "shop-home-story-card",
								children: [
									/* @__PURE__ */ jsx("span", {
										className: "shop-home-story-tag",
										children: eyebrow
									}),
									/* @__PURE__ */ jsx("span", {
										className: "shop-home-story-icon",
										children: /* @__PURE__ */ jsx(Icon, {
											size: 22,
											"aria-hidden": "true"
										})
									}),
									/* @__PURE__ */ jsx("h3", { children: title }),
									/* @__PURE__ */ jsx("p", { children: description }),
									/* @__PURE__ */ jsxs(Link, {
										href,
										children: [label, /* @__PURE__ */ jsx(ArrowRight, {
											size: 14,
											"aria-hidden": "true"
										})]
									})
								]
							}, title))
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "shop-home-story-footer shop-home-centered",
							children: [
								/* @__PURE__ */ jsx("h3", { children: "Temukan Perlengkapan AxeGear Anda" }),
								/* @__PURE__ */ jsx("p", { children: "Jelajahi koleksi atau hubungi kami untuk informasi produk." }),
								/* @__PURE__ */ jsxs("div", {
									className: "shop-home-actions",
									children: [/* @__PURE__ */ jsx(HomeLink, {
										href: contactHref,
										className: "shop-button shop-home-gold",
										children: "Hubungi AxeGear"
									}), /* @__PURE__ */ jsxs(Link, {
										href: list.url(),
										className: "shop-button",
										children: ["Jelajahi Koleksi", /* @__PURE__ */ jsx(ArrowRight, {
											size: 14,
											"aria-hidden": "true"
										})]
									})]
								})
							]
						})
					]
				})
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "shop-home-features",
			"aria-label": "Pengiriman dan bantuan",
			children: /* @__PURE__ */ jsx("div", {
				className: "shop-container",
				children: /* @__PURE__ */ jsxs("div", {
					className: "shop-home-feature-grid",
					children: [/* @__PURE__ */ jsxs(Link, {
						href: shipping.url(),
						children: [
							/* @__PURE__ */ jsx(Truck, {
								size: 27,
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ jsx("h2", { children: "Pengiriman" }),
							/* @__PURE__ */ jsx("p", { children: "Lihat informasi pengiriman pesanan AxeGear." })
						]
					}), /* @__PURE__ */ jsxs(HomeLink, {
						href: contactHref,
						children: [
							/* @__PURE__ */ jsx(MessageCircle, {
								size: 27,
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ jsx("h2", { children: "Bantuan Belanja" }),
							/* @__PURE__ */ jsx("p", { children: "Hubungi tim AxeGear untuk pertanyaan seputar produk dan pesanan." })
						]
					})]
				})
			})
		})
	] });
}
function Welcome({ heroBanners, ctaBanner, mostLoved, homeCategories, homePromoCount, homeProducts, homeSort }) {
	const { auth, shop } = usePage().props;
	const phone = normalizeWhatsappPhone(shop?.contact_phone);
	const contactHref = phone ? "https://wa.me/" + phone : contact.url();
	const isAuthenticated = Boolean(auth.user);
	return /* @__PURE__ */ jsxs(ShopLayout, { children: [/* @__PURE__ */ jsx(Head, { title: "AxeGear" }), /* @__PURE__ */ jsxs("div", {
		className: "shop-home",
		children: [
			/* @__PURE__ */ jsx("h1", {
				className: "sr-only",
				children: "AxeGear Performance Gear"
			}),
			/* @__PURE__ */ jsx(Hero, {
				banners: heroBanners,
				contactHref
			}),
			/* @__PURE__ */ jsx("section", {
				className: "shop-home-section shop-home-categories",
				"aria-labelledby": "home-categories",
				children: /* @__PURE__ */ jsxs("div", {
					className: "shop-container",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "shop-home-section-head",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							id: "home-categories",
							children: "Kategori Produk"
						}), /* @__PURE__ */ jsx("p", { children: "Pilihan kategori AxeGear" })] }), /* @__PURE__ */ jsxs(Link, {
							href: list.url(),
							className: "shop-home-section-link",
							children: ["Lihat semua", /* @__PURE__ */ jsx(ArrowRight, {
								size: 14,
								"aria-hidden": "true"
							})]
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "shop-home-grid",
						children: [
							/* @__PURE__ */ jsx(CategoryTile, {
								href: list.url(),
								name: "Semua",
								label: "Lihat semua produk",
								all: true
							}),
							/* @__PURE__ */ jsx(CategoryTile, {
								href: list.url({ query: { type: "discount" } }),
								name: "Promo",
								label: formatCount.format(homePromoCount) + " produk",
								image: ctaBanner?.image_desktop_url,
								promo: true
							}),
							homeCategories.map((category) => /* @__PURE__ */ jsx(CategoryTile, {
								href: list.url({ query: { category: category.slug } }),
								name: category.name,
								label: formatCount.format(category.products_count) + " produk",
								image: category.image_url
							}, category.id))
						]
					})]
				})
			}),
			/* @__PURE__ */ jsx(BestSellers, {
				products: mostLoved,
				isAuthenticated
			}),
			/* @__PURE__ */ jsx("section", {
				className: "shop-home-section shop-home-arrivals",
				"aria-labelledby": "home-arrivals",
				children: /* @__PURE__ */ jsxs("div", {
					className: "shop-container",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "shop-home-section-head",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							id: "home-arrivals",
							children: "Our New Arrivals"
						}), /* @__PURE__ */ jsx("p", { children: "Jelajahi koleksi perlengkapan AxeGear" })] }), /* @__PURE__ */ jsx("nav", {
							className: "shop-home-tabs shop-chip-row",
							"aria-label": "Urutan produk beranda",
							children: sorts.map(({ label, sort, order }) => /* @__PURE__ */ jsx(Link, {
								href: sort === "latest" ? home.url() : home.url({ query: {
									sort,
									order
								} }),
								only: ["homeProducts", "homeSort"],
								preserveScroll: true,
								preserveState: true,
								"aria-current": homeSort.sort === sort && homeSort.order === order ? "true" : void 0,
								children: label
							}, label))
						})]
					}), homeProducts.length > 0 ? /* @__PURE__ */ jsx("div", {
						className: "shop-home-grid",
						children: homeProducts.map((product) => /* @__PURE__ */ jsx(ShopProductCard, {
							product,
							isAuthenticated,
							placement: "home"
						}, product.id + ":" + product.is_wishlisted))
					}) : /* @__PURE__ */ jsx("p", {
						className: "shop-home-empty",
						children: "Belum ada produk yang tersedia."
					})]
				})
			}),
			/* @__PURE__ */ jsx(HomeInformation, {
				contactHref,
				orderHref: isAuthenticated ? myOrder.url() : login.url()
			})
		]
	})] });
}
//#endregion
export { Welcome as default };

//# sourceMappingURL=welcome-D1h6iuWy.js.map