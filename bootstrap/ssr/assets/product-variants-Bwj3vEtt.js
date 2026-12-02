import { t as Button } from "./button-m3XY3oyL.js";
import { t as Input } from "./input-CN3fJ5Fz.js";
import { i as DropdownMenuItem, n as DropdownMenuContent, s as DropdownMenuTrigger, t as DropdownMenu } from "./dropdown-menu-CNsJ9JYe.js";
import { t as Badge } from "./badge-BIQsoiAq.js";
import { a as SelectItem, i as SelectContent, n as PerPageSelect, o as SelectTrigger, r as Select, s as SelectValue, t as PaginationLabel } from "./pagination-N_rMRvWe.js";
import { Head, Link, router } from "@inertiajs/react";
import { useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Box, Edit, LayoutGrid, MoreVertical, Package, Plus, RotateCcw, Search, SlidersHorizontal, Trash2, XCircle } from "lucide-react";
//#region resources/js/pages/admin/product-variants/index.tsx
var fmt = (v) => new Intl.NumberFormat("id-ID", {
	style: "currency",
	currency: "IDR",
	minimumFractionDigits: 0
}).format(Number(v)).replace("Rp", "Rp ");
function ProductVariantsIndex({ variants, product, filters, stats: totals }) {
	const [search, setSearch] = useState(filters.search ?? "");
	const indexUrl = product ? `/admin/products/${product.id}/variants` : "/admin/product-variants";
	const applyFilter = (key, value) => router.get(indexUrl, {
		...filters,
		[key]: value,
		page: 1
	}, {
		preserveState: true,
		replace: true
	});
	const resetFilters = () => router.get(indexUrl, {}, { preserveState: false });
	const handleSearch = (e) => {
		e.preventDefault();
		applyFilter("search", search);
	};
	const doAction = (url, method = "post") => router[method](url, {}, { preserveScroll: true });
	const stats = [
		{
			title: "Total Variants",
			val: totals.total,
			sub: "registered",
			icon: Package,
			iconBg: "bg-white/20",
			iconColor: "text-white",
			cardBg: "bg-gradient-to-br from-[#151515] to-[#2a1c17] text-white",
			valColor: "text-white",
			titleColor: "text-white/90",
			subColor: "text-white/60",
			featured: true
		},
		{
			title: "Active",
			val: totals.active,
			sub: "variants active",
			icon: Box,
			iconBg: "bg-emerald-100",
			iconColor: "text-emerald-600",
			cardBg: "bg-white",
			valColor: "text-zinc-900",
			titleColor: "text-zinc-600",
			subColor: "text-zinc-400",
			accent: "from-emerald-400 to-emerald-500"
		},
		{
			title: "Inactive",
			val: totals.inactive,
			sub: "variants inactive",
			icon: XCircle,
			iconBg: "bg-zinc-100",
			iconColor: "text-zinc-600",
			cardBg: "bg-white",
			valColor: "text-zinc-900",
			titleColor: "text-zinc-600",
			subColor: "text-zinc-400",
			accent: "from-zinc-400 to-zinc-500"
		},
		{
			title: "Low Stock",
			val: totals.low_stock,
			sub: "= 5 items available",
			icon: SlidersHorizontal,
			iconBg: "bg-rose-100",
			iconColor: "text-rose-600",
			cardBg: "bg-white",
			valColor: "text-zinc-900",
			titleColor: "text-zinc-600",
			subColor: "text-zinc-400",
			accent: "from-rose-400 to-rose-500"
		}
	];
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Head, { title: product ? `${product.name} Variants` : "Product Variants" }), /* @__PURE__ */ jsxs("div", {
		className: "flex flex-1 flex-col gap-6 p-4 md:p-6",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col items-start justify-between gap-4 md:flex-row md:items-end",
				children: [/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsx("p", {
						className: "mb-1 text-[11px] font-bold tracking-widest text-[#151515]/50 uppercase",
						children: "Catalog Management"
					}),
					/* @__PURE__ */ jsx("h1", {
						className: "font-serif text-3xl leading-tight text-zinc-900",
						children: product ? `${product.name} Variants` : "Product Variants"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-1 text-sm text-zinc-400",
						children: "Manage variant SKUs, colors, sizes, and stock availability."
					})
				] }), /* @__PURE__ */ jsx("div", {
					className: "flex shrink-0 items-center gap-2",
					children: /* @__PURE__ */ jsx(Link, {
						href: `/admin/product-variants/create${product ? `?product_id=${product.id}` : ""}`,
						children: /* @__PURE__ */ jsxs(Button, {
							size: "sm",
							className: "h-9 gap-1.5 bg-primary text-white shadow-sm hover:bg-primary/90",
							children: [/* @__PURE__ */ jsx(Plus, { className: "h-3.5 w-3.5" }), " Add Variant"]
						})
					})
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-2 gap-3 md:grid-cols-4",
				children: stats.map((m, i) => /* @__PURE__ */ jsxs("div", {
					className: [
						"relative overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-0.5",
						m.featured ? "border-transparent shadow-lg shadow-[#151515]/20" : "border-zinc-100 shadow-sm hover:shadow-md",
						m.cardBg
					].join(" "),
					children: [
						!m.featured && m.accent && /* @__PURE__ */ jsx("div", { className: "absolute top-0 right-0 left-0 h-0.5 bg-gradient-to-r " + m.accent }),
						m.featured && /* @__PURE__ */ jsx("div", { className: "absolute -top-5 -right-5 h-20 w-20 rounded-full bg-white/10" }),
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-col gap-3 p-4",
							children: [/* @__PURE__ */ jsx("div", {
								className: "flex items-center justify-between",
								children: /* @__PURE__ */ jsx("div", {
									className: "flex h-8 w-8 items-center justify-center rounded-xl " + m.iconBg,
									children: /* @__PURE__ */ jsx(m.icon, { className: "h-4 w-4 " + m.iconColor })
								})
							}), /* @__PURE__ */ jsxs("div", { children: [
								/* @__PURE__ */ jsx("div", {
									className: "text-2xl leading-none font-bold tracking-tight " + m.valColor,
									children: m.val
								}),
								/* @__PURE__ */ jsx("div", {
									className: "mt-1.5 text-[11px] font-semibold " + m.titleColor,
									children: m.title
								}),
								/* @__PURE__ */ jsx("div", {
									className: "mt-0.5 text-[10px] " + m.subColor,
									children: m.sub
								})
							] })]
						})
					]
				}, i))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-sm",
				children: [
					/* @__PURE__ */ jsxs("form", {
						onSubmit: handleSearch,
						className: "flex flex-wrap items-end gap-3 border-b border-zinc-100 bg-zinc-50/40 px-5 py-4",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "relative min-w-[200px] flex-1",
								children: [/* @__PURE__ */ jsx(Search, { className: "absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" }), /* @__PURE__ */ jsx(Input, {
									value: search,
									onChange: (e) => setSearch(e.target.value),
									placeholder: "Search SKU, product...",
									className: "h-9 rounded-lg border-zinc-200 bg-white pl-9 text-sm shadow-sm"
								})]
							}),
							/* @__PURE__ */ jsxs(FilterSelect, {
								label: "Status",
								value: filters.status || "all",
								onChange: (v) => applyFilter("status", v === "all" ? "" : v),
								children: [
									/* @__PURE__ */ jsx(SelectItem, {
										value: "all",
										children: "All Status"
									}),
									/* @__PURE__ */ jsx(SelectItem, {
										value: "active",
										children: "Active"
									}),
									/* @__PURE__ */ jsx(SelectItem, {
										value: "inactive",
										children: "Inactive"
									})
								]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "ml-auto flex gap-2",
								children: [/* @__PURE__ */ jsxs(Button, {
									type: "submit",
									size: "sm",
									className: "h-9 gap-1.5 bg-primary text-white hover:bg-primary/90",
									children: [/* @__PURE__ */ jsx(Search, { className: "h-3.5 w-3.5" }), " Search"]
								}), /* @__PURE__ */ jsxs(Button, {
									type: "button",
									variant: "ghost",
									size: "sm",
									className: "h-9 gap-1.5 text-zinc-500 hover:text-zinc-700",
									onClick: resetFilters,
									children: [/* @__PURE__ */ jsx(RotateCcw, { className: "h-3.5 w-3.5" }), " Reset"]
								})]
							})
						]
					}),
					/* @__PURE__ */ jsx("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ jsxs("table", {
							className: "w-full text-left text-sm",
							children: [/* @__PURE__ */ jsx("thead", {
								className: "border-b border-zinc-100 bg-zinc-50/50 text-xs text-zinc-500",
								children: /* @__PURE__ */ jsxs("tr", { children: [
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3 font-medium",
										children: "No"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3 font-medium",
										children: "Variant Info"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3 font-medium",
										children: "Color / Size"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3 font-medium",
										children: "Price"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3 font-medium",
										children: "Stock Summary"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3 font-medium",
										children: "Status"
									}),
									/* @__PURE__ */ jsx("th", {
										className: "px-5 py-3 text-right font-medium",
										children: "Action"
									})
								] })
							}), /* @__PURE__ */ jsxs("tbody", {
								className: "divide-y divide-zinc-100",
								children: [variants.data.length === 0 && /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
									colSpan: 7,
									className: "px-5 py-8 text-center text-zinc-500",
									children: /* @__PURE__ */ jsxs("div", {
										className: "flex flex-col items-center justify-center gap-2",
										children: [/* @__PURE__ */ jsx(Package, { className: "h-8 w-8 text-zinc-300" }), /* @__PURE__ */ jsx("p", { children: "No variants found." })]
									})
								}) }), variants.data.map((v, index) => {
									return /* @__PURE__ */ jsxs("tr", {
										className: "group transition-colors hover:bg-zinc-50/50",
										children: [
											/* @__PURE__ */ jsx("td", {
												className: "px-5 py-3 text-xs font-medium text-zinc-400",
												children: (variants.from ?? 1) + index
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-5 py-3",
												children: /* @__PURE__ */ jsxs("div", {
													className: "flex items-center gap-3",
													children: [v.image_url ? /* @__PURE__ */ jsx("img", {
														src: v.image_url,
														alt: v.sku,
														className: "h-10 w-10 rounded-lg border border-zinc-200 object-cover"
													}) : /* @__PURE__ */ jsx("div", {
														className: "flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100",
														children: /* @__PURE__ */ jsx(LayoutGrid, { className: "h-4 w-4 text-zinc-400" })
													}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
														className: "font-medium text-zinc-900",
														children: v.sku
													}), /* @__PURE__ */ jsx("p", {
														className: "max-w-[150px] truncate text-xs text-zinc-500",
														title: v.product || "",
														children: v.product || "-"
													})] })]
												})
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-5 py-3",
												children: /* @__PURE__ */ jsxs("div", {
													className: "flex flex-col gap-1",
													children: [/* @__PURE__ */ jsxs("div", {
														className: "flex items-center gap-2",
														children: [v.color_hex && /* @__PURE__ */ jsx("span", {
															className: "h-3 w-3 rounded-full border border-zinc-200",
															style: { backgroundColor: v.color_hex }
														}), /* @__PURE__ */ jsx("span", {
															className: "text-zinc-700",
															children: v.color_name || "-"
														})]
													}), /* @__PURE__ */ jsx("span", {
														className: "w-fit rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-500",
														children: v.size || "-"
													})]
												})
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-5 py-3",
												children: /* @__PURE__ */ jsx("span", {
													className: "font-medium text-zinc-900",
													children: fmt(v.sale_price ?? v.regular_price ?? 0)
												})
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-5 py-3",
												children: /* @__PURE__ */ jsxs("div", {
													className: "flex flex-col gap-1",
													children: [/* @__PURE__ */ jsxs("span", {
														className: "font-medium text-zinc-900",
														children: [
															v.available_stock,
															" ",
															/* @__PURE__ */ jsx("span", {
																className: "text-xs font-normal text-zinc-500",
																children: "available"
															})
														]
													}), /* @__PURE__ */ jsxs("span", {
														className: "text-[10px] text-zinc-400",
														children: [
															v.reserved_stock,
															" ",
															"reserved / ",
															v.stock,
															" ",
															"total"
														]
													})]
												})
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-5 py-3",
												children: /* @__PURE__ */ jsx(Badge, {
													variant: "secondary",
													className: v.is_active ? "border-emerald-100 bg-emerald-50 text-emerald-700" : "border-zinc-200 bg-zinc-100 text-zinc-600",
													children: v.is_active ? "Active" : "Inactive"
												})
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-5 py-3 text-right",
												children: /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
													asChild: true,
													children: /* @__PURE__ */ jsx(Button, {
														variant: "ghost",
														size: "icon",
														className: "h-8 w-8 text-zinc-400 hover:text-zinc-600",
														children: /* @__PURE__ */ jsx(MoreVertical, { className: "h-4 w-4" })
													})
												}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
													align: "end",
													className: "w-40",
													children: [
														/* @__PURE__ */ jsx(DropdownMenuItem, {
															asChild: true,
															children: /* @__PURE__ */ jsxs(Link, {
																href: `/admin/product-variants/${v.id}/stock-adjustment`,
																className: "flex w-full items-center gap-2",
																children: [
																	/* @__PURE__ */ jsx(SlidersHorizontal, { className: "h-3.5 w-3.5" }),
																	" ",
																	"Adjust Stock"
																]
															})
														}),
														/* @__PURE__ */ jsx(DropdownMenuItem, {
															asChild: true,
															children: /* @__PURE__ */ jsxs(Link, {
																href: `/admin/product-variants/${v.id}/edit`,
																className: "flex w-full items-center gap-2",
																children: [
																	/* @__PURE__ */ jsx(Edit, { className: "h-3.5 w-3.5" }),
																	" ",
																	"Edit Variant"
																]
															})
														}),
														/* @__PURE__ */ jsxs(DropdownMenuItem, {
															onClick: () => {
																if (confirm(`Delete variant ${v.sku}?`)) doAction(`/admin/product-variants/${v.id}`, "delete");
															},
															className: "gap-2 text-red-600 focus:bg-red-50 focus:text-red-600",
															children: [
																/* @__PURE__ */ jsx(Trash2, { className: "h-3.5 w-3.5" }),
																" ",
																"Delete"
															]
														})
													]
												})] })
											})
										]
									}, v.id);
								})]
							})]
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between border-t border-zinc-100 bg-zinc-50/40 px-5 py-3.5",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-xs text-zinc-400",
							children: variants.from && variants.to ? `Showing ${variants.from}-${variants.to} of ${variants.total} variants` : "No variants"
						}), /* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-1",
							children: [variants.links.map((link, i) => {
								const label = /* @__PURE__ */ jsx(PaginationLabel, { label: link.label });
								return /* @__PURE__ */ jsx("button", {
									disabled: !link.url,
									onClick: () => link.url && router.get(link.url),
									className: ["flex h-8 min-w-8 items-center justify-center rounded-lg px-2.5 text-xs font-medium transition-colors", link.active ? "bg-primary text-white shadow-sm" : !link.url ? "cursor-not-allowed text-zinc-300" : "text-zinc-500 hover:bg-zinc-100"].join(" "),
									children: label
								}, i);
							}), /* @__PURE__ */ jsx(PerPageSelect, { paginator: variants })]
						})]
					})
				]
			})
		]
	})] });
}
function FilterSelect({ label, value, onChange, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1",
		children: [/* @__PURE__ */ jsx("span", {
			className: "px-0.5 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase",
			children: label
		}), /* @__PURE__ */ jsxs(Select, {
			value,
			onValueChange: onChange,
			children: [/* @__PURE__ */ jsx(SelectTrigger, {
				className: "h-9 w-[130px] rounded-lg border-zinc-200 bg-white text-xs shadow-sm",
				children: /* @__PURE__ */ jsx(SelectValue, {})
			}), /* @__PURE__ */ jsx(SelectContent, { children })]
		})]
	});
}
//#endregion
export { ProductVariantsIndex as default };

//# sourceMappingURL=product-variants-Bwj3vEtt.js.map