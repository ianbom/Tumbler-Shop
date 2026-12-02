import { l as home, u as list } from "./routes-CTi3DR2Y.js";
import { t as ShopLayout } from "./shop-layout-R-R-4GfU.js";
import { t as ShopProductCard } from "./ShopProductCard-DgMAlBOe.js";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowLeft, ArrowRight, ListFilter, Search, ShoppingBag, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
//#region resources/js/pages/customer/products/list-product.tsx
var defaultFilters = {
	search: "",
	category: "",
	collection: "",
	type: "all",
	availability: "all",
	price: "all",
	min_price: null,
	max_price: null,
	color: "",
	size: "",
	sort: "latest",
	order: "desc",
	per_page: 12
};
var sortChips = [
	{
		value: "latest",
		order: "desc",
		label: "Terbaru"
	},
	{
		value: "best_seller",
		order: "desc",
		label: "Terlaris"
	},
	{
		value: "price",
		order: "asc",
		label: "Harga: rendah ke tinggi"
	},
	{
		value: "price",
		order: "desc",
		label: "Harga: tinggi ke rendah"
	}
];
var numberFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
function catalogUrl(filters, page = 1) {
	const query = Object.fromEntries(Object.entries(filters).filter(([key, value]) => value !== defaultFilters[key]));
	return list.url({ query: {
		...query,
		...page > 1 ? { page } : {}
	} });
}
function Chip({ children, active, href, sort, promo }) {
	return /* @__PURE__ */ jsx(Link, {
		href,
		className: "shop-chip",
		"data-sort": sort || void 0,
		"data-promo": promo || void 0,
		"aria-current": active ? "true" : void 0,
		preserveScroll: true,
		children
	});
}
function FilterForm({ filters, counts, onApply }) {
	const { errors } = usePage().props;
	const [search, setSearch] = useState(filters.search);
	const [minPrice, setMinPrice] = useState(filters.min_price?.toString() ?? "");
	const [maxPrice, setMaxPrice] = useState(filters.max_price?.toString() ?? "");
	const [error, setError] = useState("");
	const availability = [
		{
			value: "all",
			label: "Semua",
			count: counts.all
		},
		{
			value: "in_stock",
			label: "Ready stock",
			count: counts.in_stock
		},
		{
			value: "promo",
			label: "Promo",
			count: counts.promo
		},
		...filters.availability === "out_of_stock" ? [{
			value: "out_of_stock",
			label: "Stok habis",
			count: counts.all - counts.in_stock
		}] : []
	];
	function apply(nextAvailability) {
		const min = minPrice === "" ? null : Number(minPrice);
		const max = maxPrice === "" ? null : Number(maxPrice);
		if (min !== null && max !== null && min > max) {
			setError("Harga maksimum harus sama dengan atau lebih besar dari harga minimum.");
			return;
		}
		const term = search.trim();
		onApply({
			...filters,
			search: term,
			collection: term ? "" : filters.collection,
			availability: nextAvailability,
			price: min !== null || max !== null ? "all" : filters.price,
			min_price: min,
			max_price: max
		});
	}
	function submit(event) {
		event.preventDefault();
		apply(filters.availability);
	}
	return /* @__PURE__ */ jsxs("form", {
		action: list.url(),
		className: "shop-filter-form",
		onSubmit: submit,
		children: [
			/* @__PURE__ */ jsxs("fieldset", { children: [/* @__PURE__ */ jsx("legend", { children: "Cari" }), /* @__PURE__ */ jsxs("div", {
				className: "shop-filter-search",
				children: [/* @__PURE__ */ jsx("input", {
					name: "search",
					type: "search",
					"aria-label": "Nama produk",
					placeholder: "Nama produk...",
					value: search,
					onChange: (event) => setSearch(event.target.value)
				}), /* @__PURE__ */ jsx("button", {
					type: "submit",
					"aria-label": "Cari produk",
					children: /* @__PURE__ */ jsx(Search, {
						size: 16,
						"aria-hidden": "true"
					})
				})]
			})] }),
			/* @__PURE__ */ jsxs("fieldset", { children: [/* @__PURE__ */ jsx("legend", { children: "Ketersediaan" }), availability.map(({ value, label, count }) => /* @__PURE__ */ jsxs("label", {
				className: "shop-filter-radio",
				children: [
					/* @__PURE__ */ jsx("input", {
						type: "radio",
						name: "availability",
						value,
						checked: filters.availability === value,
						onChange: (event) => {
							if (event.currentTarget.form?.reportValidity()) apply(value);
						}
					}),
					/* @__PURE__ */ jsx("span", { children: label }),
					/* @__PURE__ */ jsxs("span", { children: [
						"(",
						numberFormat.format(count),
						")"
					] })
				]
			}, value))] }),
			/* @__PURE__ */ jsxs("fieldset", { children: [
				/* @__PURE__ */ jsx("legend", { children: "Harga" }),
				/* @__PURE__ */ jsxs("div", {
					className: "shop-price-fields",
					children: [/* @__PURE__ */ jsxs("label", { children: ["Min (Rp)", /* @__PURE__ */ jsx("input", {
						name: "min_price",
						type: "number",
						inputMode: "numeric",
						min: "0",
						max: "9999999999999",
						step: "1",
						placeholder: "0",
						value: minPrice,
						onChange: (event) => {
							setError("");
							setMinPrice(event.target.value);
						}
					})] }), /* @__PURE__ */ jsxs("label", { children: ["Max (Rp)", /* @__PURE__ */ jsx("input", {
						name: "max_price",
						type: "number",
						inputMode: "numeric",
						min: "0",
						max: "9999999999999",
						step: "1",
						placeholder: "500000",
						value: maxPrice,
						onChange: (event) => {
							setError("");
							setMaxPrice(event.target.value);
						}
					})] })]
				}),
				(error || errors.min_price || errors.max_price) && /* @__PURE__ */ jsx("p", {
					className: "shop-filter-error",
					role: "alert",
					children: error || errors.min_price || errors.max_price
				}),
				/* @__PURE__ */ jsx("button", {
					type: "submit",
					className: "shop-button shop-button-primary",
					children: "Terapkan"
				})
			] })
		]
	});
}
function Pagination({ filters, current, last }) {
	if (last < 2) return null;
	const start = Math.max(1, current - 2);
	const end = Math.min(last, current + 2);
	return /* @__PURE__ */ jsxs("nav", {
		"aria-label": "Paginasi katalog",
		className: "shop-pagination",
		children: [
			current > 1 ? /* @__PURE__ */ jsxs(Link, {
				href: catalogUrl(filters, Math.min(current - 1, last)),
				"aria-label": "Sebelumnya",
				children: [/* @__PURE__ */ jsx(ArrowLeft, {
					size: 13,
					"aria-hidden": "true"
				}), /* @__PURE__ */ jsx("span", { children: "Sebelumnya" })]
			}) : /* @__PURE__ */ jsxs("span", {
				"aria-disabled": "true",
				"aria-label": "Sebelumnya",
				children: [/* @__PURE__ */ jsx(ArrowLeft, {
					size: 13,
					"aria-hidden": "true"
				}), /* @__PURE__ */ jsx("span", { children: "Sebelumnya" })]
			}),
			Array.from({ length: Math.max(0, end - start + 1) }, (_, index) => {
				const page = start + index;
				return page === current ? /* @__PURE__ */ jsx("span", {
					"aria-current": "page",
					children: page
				}, page) : /* @__PURE__ */ jsx(Link, {
					href: catalogUrl(filters, page),
					"aria-label": "Halaman " + page,
					children: page
				}, page);
			}),
			current < last ? /* @__PURE__ */ jsxs(Link, {
				href: catalogUrl(filters, current + 1),
				"aria-label": "Berikutnya",
				children: [/* @__PURE__ */ jsx("span", { children: "Berikutnya" }), /* @__PURE__ */ jsx(ArrowRight, {
					size: 13,
					"aria-hidden": "true"
				})]
			}) : /* @__PURE__ */ jsxs("span", {
				"aria-disabled": "true",
				"aria-label": "Berikutnya",
				children: [/* @__PURE__ */ jsx("span", { children: "Berikutnya" }), /* @__PURE__ */ jsx(ArrowRight, {
					size: 13,
					"aria-hidden": "true"
				})]
			})
		]
	});
}
function ListProduct({ products, filters, options, availabilityCounts }) {
	const { auth, shop } = usePage().props;
	const categories = shop?.categories ?? [];
	const [filterOpen, setFilterOpen] = useState(false);
	const category = categories.find(({ slug }) => slug === filters.category);
	const collection = options.collections.find(({ slug }) => slug === filters.collection);
	const title = category?.name ?? collection?.name ?? {
		featured: "Produk Unggulan",
		new_arrival: "Produk Baru",
		best_seller: "Best Sellers",
		discount: "Promo"
	}[filters.type] ?? "Semua Produk";
	const sortActive = ({ value, order }) => filters.sort === value && filters.order === order;
	const legacySort = sortChips.some(sortActive) ? void 0 : options.sorts.find(sortActive);
	const allCategories = {
		...filters,
		category: "",
		collection: "",
		type: "all"
	};
	const filterKey = JSON.stringify(filters);
	const hasFilters = catalogUrl(filters) !== list.url();
	const hasLegacyFilters = filters.color !== "" || filters.size !== "" || filters.price !== "all";
	function applyFilters(next) {
		router.get(catalogUrl(next), {}, {
			preserveScroll: true,
			preserveState: true,
			onSuccess: () => setFilterOpen(false)
		});
	}
	return /* @__PURE__ */ jsxs(ShopLayout, { children: [
		/* @__PURE__ */ jsx(Head, { title: title + " | Katalog AxeGear" }),
		/* @__PURE__ */ jsx("header", {
			className: "shop-catalog-header",
			children: /* @__PURE__ */ jsxs("div", {
				className: "shop-container",
				children: [
					/* @__PURE__ */ jsxs("nav", {
						"aria-label": "Breadcrumb",
						className: "shop-crumb",
						children: [
							/* @__PURE__ */ jsx(Link, {
								href: home.url(),
								children: "Beranda"
							}),
							/* @__PURE__ */ jsx("span", {
								"aria-hidden": "true",
								children: "/"
							}),
							/* @__PURE__ */ jsx("strong", {
								"aria-current": "page",
								children: "Belanja"
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "shop-catalog-title",
						children: [/* @__PURE__ */ jsx("h1", { children: title }), /* @__PURE__ */ jsxs("span", {
							"aria-live": "polite",
							children: [numberFormat.format(products.total), " produk"]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "shop-sort",
						children: [/* @__PURE__ */ jsx("span", { children: "Urutkan" }), /* @__PURE__ */ jsx("div", {
							className: "shop-chip-row",
							"aria-label": "Urutan produk",
							children: [...sortChips, ...legacySort ? [legacySort] : []].map((sort) => /* @__PURE__ */ jsx(Chip, {
								active: sortActive(sort),
								href: catalogUrl({
									...filters,
									sort: sort.value,
									order: sort.order
								}),
								sort: true,
								children: sort.label
							}, sort.value + ":" + sort.order))
						})]
					}),
					/* @__PURE__ */ jsxs("nav", {
						className: "shop-chip-row shop-categories",
						"aria-label": "Kategori produk",
						children: [
							/* @__PURE__ */ jsx(Chip, {
								active: !filters.category && !filters.collection && filters.type === "all",
								href: catalogUrl(allCategories),
								children: "Semua"
							}),
							/* @__PURE__ */ jsx(Chip, {
								active: filters.type === "discount" && !filters.category,
								href: catalogUrl({
									...allCategories,
									type: "discount"
								}),
								promo: true,
								children: "Promo"
							}),
							collection && /* @__PURE__ */ jsx(Chip, {
								active: true,
								href: catalogUrl(filters),
								children: collection.name
							}),
							categories.map(({ id, name, slug }) => /* @__PURE__ */ jsx(Chip, {
								active: filters.category === slug,
								href: catalogUrl({
									...allCategories,
									category: slug
								}),
								children: name
							}, id))
						]
					})
				]
			})
		}),
		/* @__PURE__ */ jsx("div", {
			className: "shop-container",
			children: /* @__PURE__ */ jsxs("div", {
				className: "shop-catalog-layout",
				children: [/* @__PURE__ */ jsx("aside", {
					className: "shop-catalog-sidebar",
					"aria-label": "Filter produk",
					children: /* @__PURE__ */ jsx(FilterForm, {
						filters,
						counts: availabilityCounts,
						onApply: applyFilters
					}, filterKey)
				}), /* @__PURE__ */ jsxs("section", {
					className: "shop-catalog-results",
					"aria-label": "Hasil katalog",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "shop-catalog-toolbar",
							children: [
								/* @__PURE__ */ jsxs(Dialog.Root, {
									open: filterOpen,
									onOpenChange: setFilterOpen,
									children: [/* @__PURE__ */ jsxs(Dialog.Trigger, {
										className: "shop-filter-trigger",
										children: [/* @__PURE__ */ jsx(ListFilter, {
											size: 16,
											"aria-hidden": "true"
										}), "Filter"]
									}), /* @__PURE__ */ jsxs(Dialog.Portal, { children: [/* @__PURE__ */ jsx(Dialog.Overlay, { className: "shop-overlay" }), /* @__PURE__ */ jsxs(Dialog.Content, {
										className: "shop-surface shop-drawer shop-filter-drawer",
										"aria-describedby": void 0,
										children: [/* @__PURE__ */ jsxs("div", {
											className: "shop-filter-head",
											children: [/* @__PURE__ */ jsx(Dialog.Title, { children: "Filter" }), /* @__PURE__ */ jsx(Dialog.Close, {
												className: "shop-icon-button",
												"aria-label": "Tutup filter",
												children: /* @__PURE__ */ jsx(X, { size: 19 })
											})]
										}), /* @__PURE__ */ jsx(FilterForm, {
											filters,
											counts: availabilityCounts,
											onApply: applyFilters
										}, filterKey)]
									})] })]
								}),
								hasLegacyFilters && /* @__PURE__ */ jsx(Link, {
									className: "shop-reset-filters",
									href: catalogUrl({
										...filters,
										color: "",
										size: "",
										price: "all"
									}),
									preserveScroll: true,
									children: "Hapus filter tambahan"
								}),
								/* @__PURE__ */ jsxs("span", { children: [
									"Halaman ",
									products.current_page,
									" /",
									" ",
									products.last_page
								] })
							]
						}),
						products.data.length > 0 ? /* @__PURE__ */ jsx("div", {
							className: "shop-product-grid",
							children: products.data.map((product) => /* @__PURE__ */ jsx(ShopProductCard, {
								product,
								isAuthenticated: Boolean(auth.user)
							}, product.id + ":" + String(product.is_wishlisted)))
						}) : /* @__PURE__ */ jsxs("div", {
							className: "shop-catalog-empty",
							children: [
								/* @__PURE__ */ jsx(ShoppingBag, {
									size: 42,
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ jsx("h2", { children: "Produk tidak ditemukan" }),
								hasFilters && /* @__PURE__ */ jsx(Link, {
									href: list.url(),
									className: "shop-button",
									children: "Atur ulang filter"
								})
							]
						}),
						/* @__PURE__ */ jsx(Pagination, {
							filters,
							current: products.current_page,
							last: products.last_page
						})
					]
				})]
			})
		})
	] });
}
//#endregion
export { ListProduct as default };

//# sourceMappingURL=list-product-BUK-IGVd.js.map