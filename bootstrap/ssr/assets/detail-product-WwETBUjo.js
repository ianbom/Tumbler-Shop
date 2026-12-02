import { a as contact, r as cart, s as detail, u as list } from "./routes-CTi3DR2Y.js";
import { t as ShopLayout } from "./shop-layout-R-R-4GfU.js";
import { t as HTMLRender } from "./HTMLRender-BqFJmmP7.js";
import { t as addProductVariantToCart } from "./CartController-D97dlJ-c.js";
import { n as destroyProduct, r as store } from "./WishlistController-hWc8fMkG.js";
import { Head, Link, router, useForm } from "@inertiajs/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { ArrowUpRight, ChevronDown, ChevronUp, Headphones, Heart, MessageCircle, Minus, Package, PackageCheck, Plus, ShieldCheck, Truck, X } from "lucide-react";
import { toast } from "sonner";
import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";
//#region resources/js/components/ui/collapsible.tsx
function Collapsible({ ...props }) {
	return /* @__PURE__ */ jsx(CollapsiblePrimitive.Root, {
		"data-slot": "collapsible",
		...props
	});
}
function CollapsibleTrigger({ ...props }) {
	return /* @__PURE__ */ jsx(CollapsiblePrimitive.CollapsibleTrigger, {
		"data-slot": "collapsible-trigger",
		...props
	});
}
function CollapsibleContent({ ...props }) {
	return /* @__PURE__ */ jsx(CollapsiblePrimitive.CollapsibleContent, {
		"data-slot": "collapsible-content",
		...props
	});
}
//#endregion
//#region resources/js/pages/customer/products/detail-product.tsx
var formatPrice = (value) => new Intl.NumberFormat("id-ID", {
	style: "currency",
	currency: "IDR",
	maximumFractionDigits: 0
}).format(value);
var uniqueValues = (values) => Array.from(new Set(values.filter(Boolean)));
function DetailProduct({ product, relatedProducts, recentProducts }) {
	return /* @__PURE__ */ jsx(DetailProductContent, {
		product,
		relatedProducts,
		recentProducts
	}, product.id);
}
function DetailProductContent({ product, relatedProducts, recentProducts }) {
	const variants = useMemo(() => [...product.variants].sort((left, right) => {
		const leftAvailable = left.available_stock > 0 ? 1 : 0;
		const rightAvailable = right.available_stock > 0 ? 1 : 0;
		if (leftAvailable !== rightAvailable) return rightAvailable - leftAvailable;
		return left.id - right.id;
	}), [product.variants]);
	const gallery = useMemo(() => {
		const images = product.images.length > 0 ? product.images : [];
		if (images.length > 0) return images;
		return [];
	}, [product]);
	const colorVariants = useMemo(() => variants.filter((variant) => variant.color_name || variant.color_hex).filter((variant, index, variants) => variants.findIndex((candidate) => candidate.color_name === variant.color_name && candidate.color_hex === variant.color_hex) === index), [variants]);
	const initialVariant = useMemo(() => variants.find((variant) => variant.available_stock > 0) ?? variants[0], [variants]);
	const [mainImage, setMainImage] = useState(gallery[0]?.url ?? null);
	const [selectedVariantId, setSelectedVariantId] = useState(initialVariant?.id ?? null);
	const [quantity, setQuantity] = useState(1);
	const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
	const [isWishlisted, setIsWishlisted] = useState(product.is_wishlisted);
	const [isWishlistProcessing, setIsWishlistProcessing] = useState(false);
	const cartForm = useForm({ quantity: 1 });
	const selectedVariant = useMemo(() => variants.find((variant) => variant.id === selectedVariantId) ?? initialVariant, [
		initialVariant,
		selectedVariantId,
		variants
	]);
	const selectedColor = selectedVariant?.color_name ?? "";
	selectedVariant?.size;
	useMemo(() => uniqueValues(variants.filter((variant) => selectedColor === "" || variant.color_name === selectedColor).map((variant) => variant.size)), [selectedColor, variants]);
	const variantPrice = selectedVariant?.sale_price ?? selectedVariant?.regular_price ?? (product.sale_price ?? product.price) + (selectedVariant?.additional_price ?? 0);
	const basePrice = selectedVariant?.regular_price ?? product.price + (selectedVariant?.additional_price ?? 0);
	const selectedAvailableStock = selectedVariant?.available_stock ?? product.available_stock;
	const selectedCartQuantity = selectedVariant?.cart_quantity ?? 0;
	const remainingStock = Math.max(0, selectedAvailableStock - selectedCartQuantity);
	const maxQuantity = Math.max(1, selectedAvailableStock);
	const effectiveQuantity = Math.min(quantity, maxQuantity);
	const cartStockExceeded = selectedVariant !== void 0 && selectedCartQuantity + effectiveQuantity > selectedAvailableStock;
	const isAvailable = product.available_stock > 0 && selectedAvailableStock > 0;
	const productDescription = product.description || product.short_description;
	const railProducts = relatedProducts.length > 0 ? relatedProducts : recentProducts;
	const decreaseQuantity = () => {
		const nextQuantity = Math.max(1, effectiveQuantity - 1);
		setQuantity(nextQuantity);
		cartForm.setData("quantity", nextQuantity);
	};
	const increaseQuantity = () => {
		const nextQuantity = Math.min(maxQuantity, effectiveQuantity + 1);
		setQuantity(nextQuantity);
		cartForm.setData("quantity", nextQuantity);
	};
	const selectVariant = (variantId) => {
		setSelectedVariantId(variantId);
		setQuantity(1);
		cartForm.setData("quantity", 1);
		const nextVariant = variants.find((variant) => variant.id === variantId);
		if (nextVariant?.image_url) setMainImage(nextVariant.image_url);
	};
	const addProductVariantToCart$1 = (event) => {
		event.preventDefault();
		if (!selectedVariant || !isAvailable || cartForm.processing) return;
		if (cartStockExceeded) {
			toast.error("Cart quantity exceeds available stock.");
			return;
		}
		cartForm.setData("quantity", effectiveQuantity);
		cartForm.submit(addProductVariantToCart(selectedVariant.id), { preserveScroll: true });
	};
	const buyItNow = () => {
		if (!selectedVariant || !isAvailable || cartForm.processing) return;
		if (selectedCartQuantity > 0) {
			router.visit(cart.url());
			return;
		}
		if (cartStockExceeded) {
			toast.error("Cart quantity exceeds available stock.");
			return;
		}
		cartForm.setData("quantity", effectiveQuantity);
		cartForm.submit(addProductVariantToCart(selectedVariant.id), {
			preserveScroll: true,
			onSuccess: () => router.visit(cart.url())
		});
	};
	const toggleWishlist = () => {
		if (isWishlistProcessing) return;
		setIsWishlistProcessing(true);
		const options = {
			preserveScroll: true,
			onSuccess: () => setIsWishlisted((current) => !current),
			onFinish: () => setIsWishlistProcessing(false)
		};
		if (isWishlisted) {
			router.delete(destroyProduct.url(product.id), options);
			return;
		}
		router.post(store.url(product.id), {}, options);
	};
	return /* @__PURE__ */ jsxs(ShopLayout, { children: [
		/* @__PURE__ */ jsx(Head, { title: `${product.title} - AxeGear` }),
		/* @__PURE__ */ jsx("main", {
			className: "bg-white text-[#1A1A1A]",
			children: /* @__PURE__ */ jsxs("div", {
				className: "mx-auto max-w-[1760px] px-4 py-5 md:px-8 md:py-6",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { product }),
					/* @__PURE__ */ jsxs("div", {
						className: "grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-x-12 lg:gap-y-6 xl:grid-cols-[940px_1fr]",
						children: [
							/* @__PURE__ */ jsx(FadeInOnScroll, {
								className: "lg:col-start-1 lg:row-start-1",
								children: /* @__PURE__ */ jsx(ProductGallery, {
									gallery,
									mainImage,
									productTitle: product.title,
									onSelectImage: setMainImage
								})
							}),
							/* @__PURE__ */ jsx(FadeInOnScroll, {
								className: "lg:col-start-2 lg:row-span-2 lg:row-start-1",
								delay: 80,
								children: /* @__PURE__ */ jsxs("section", {
									className: "pt-1 lg:pt-6",
									children: [
										/* @__PURE__ */ jsx(ProductHeader, {
											product,
											price: variantPrice,
											basePrice,
											isWishlisted,
											isWishlistProcessing,
											onToggleWishlist: toggleWishlist
										}),
										colorVariants.length > 0 && /* @__PURE__ */ jsx(StylePicker, {
											variants,
											colorVariants,
											selectedColor,
											onSelectVariant: selectVariant
										}),
										/* @__PURE__ */ jsxs("form", {
											onSubmit: addProductVariantToCart$1,
											className: "mt-5 border-y border-[#CFCFCF] py-4",
											children: [
												/* @__PURE__ */ jsxs("div", {
													className: "grid gap-3 sm:grid-cols-[92px_160px_1fr] sm:items-center",
													children: [
														/* @__PURE__ */ jsx("label", {
															className: "text-sm font-black",
															children: "Quantity"
														}),
														/* @__PURE__ */ jsx(QuantityControl, {
															quantity: effectiveQuantity,
															onDecrease: decreaseQuantity,
															onIncrease: increaseQuantity,
															disableDecrease: quantity <= 1,
															disableIncrease: effectiveQuantity >= maxQuantity || !isAvailable
														}),
														/* @__PURE__ */ jsx("button", {
															type: "submit",
															disabled: !isAvailable || !selectedVariant || cartForm.processing,
															className: "h-12 bg-[#F58220] px-8 text-sm font-black tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#E67312] disabled:bg-[#CFCFCF] disabled:text-[#707070]",
															children: cartForm.processing ? "Adding..." : "Add to Cart"
														})
													]
												}),
												cartForm.errors.product_variant_id && /* @__PURE__ */ jsx("p", {
													className: "mt-3 text-sm font-bold text-[#C81E1E]",
													children: cartForm.errors.product_variant_id
												}),
												selectedCartQuantity > 0 && /* @__PURE__ */ jsx("p", {
													className: `mt-3 text-sm font-bold ${cartStockExceeded ? "text-[#C81E1E]" : "text-[#707070]"}`,
													children: cartStockExceeded ? "Cart quantity exceeds available stock." : `In cart: ${selectedCartQuantity}. Remaining stock: ${remainingStock}.`
												})
											]
										}),
										/* @__PURE__ */ jsx("button", {
											type: "button",
											onClick: buyItNow,
											disabled: !isAvailable || !selectedVariant || cartForm.processing,
											className: "sr-only",
											children: "Buy it now"
										}),
										/* @__PURE__ */ jsx("div", {
											className: "hidden lg:block",
											children: /* @__PURE__ */ jsx(ProductShoppingInformation, {})
										})
									]
								})
							}),
							/* @__PURE__ */ jsx(ProductSpecs, {
								product,
								productDescription
							}),
							/* @__PURE__ */ jsx("div", {
								className: "lg:hidden",
								children: /* @__PURE__ */ jsx(ProductShoppingInformation, {})
							})
						]
					}),
					/* @__PURE__ */ jsx(OtherStyles, { products: railProducts })
				]
			})
		}),
		isSizeGuideOpen && /* @__PURE__ */ jsx(SizeGuideModal, { onClose: () => setIsSizeGuideOpen(false) })
	] });
}
function Breadcrumb({ product }) {
	return /* @__PURE__ */ jsxs("nav", {
		className: "mb-6 flex flex-wrap items-center gap-3 text-sm font-medium text-[#1A1A1A]",
		children: [
			/* @__PURE__ */ jsx(Link, {
				href: list.url(),
				className: "hover:text-[#F58220]",
				children: "Shop"
			}),
			/* @__PURE__ */ jsx("span", {
				className: "text-[#707070]",
				children: "/"
			}),
			product.category && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Link, {
				href: list.url({ query: { category: product.category_slug } }),
				className: "hover:text-[#F58220]",
				children: product.category
			}), /* @__PURE__ */ jsx("span", {
				className: "text-[#707070]",
				children: "/"
			})] }),
			/* @__PURE__ */ jsx("span", { children: product.collection ?? product.title })
		]
	});
}
function ProductGallery({ gallery, mainImage, productTitle, onSelectImage }) {
	const thumbnailRef = useRef(null);
	const activeIndex = gallery.findIndex((image) => image.url === mainImage);
	useEffect(() => {
		const container = thumbnailRef.current;
		const activeThumbnail = container?.querySelector("[aria-pressed=\"true\"]");
		if (!container || !activeThumbnail) return;
		container.scrollTo({
			left: activeThumbnail.offsetLeft - (container.clientWidth - activeThumbnail.offsetWidth) / 2,
			top: activeThumbnail.offsetTop - (container.clientHeight - activeThumbnail.offsetHeight) / 2,
			behavior: "smooth"
		});
	}, [gallery, mainImage]);
	return /* @__PURE__ */ jsxs("section", {
		className: "grid min-w-0 gap-4 md:grid-cols-[110px_1fr]",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "order-2 flex min-w-0 items-center gap-3 md:order-1 md:flex-col",
			children: [
				gallery.length > 0 && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => onSelectImage(gallery[activeIndex - 1].url),
					disabled: activeIndex <= 0,
					className: "flex h-11 w-11 shrink-0 items-center justify-center transition-colors hover:text-[#F58220] disabled:cursor-not-allowed disabled:text-[#CFCFCF]",
					"aria-label": "Previous product image",
					children: /* @__PURE__ */ jsx(ChevronUp, {
						className: "-rotate-90 md:rotate-0",
						size: 22,
						strokeWidth: 1.8
					})
				}),
				/* @__PURE__ */ jsx("div", {
					ref: thumbnailRef,
					className: "relative flex min-w-0 flex-1 gap-3 overflow-x-auto pb-1 md:max-h-[540px] md:w-full md:flex-none md:flex-col md:items-center md:overflow-x-hidden md:overflow-y-auto md:pb-0",
					children: gallery.map((image, index) => /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => onSelectImage(image.url),
						"aria-label": `View ${image.alt || productTitle}, image ${index + 1}`,
						"aria-pressed": mainImage === image.url,
						className: `h-[84px] w-[100px] shrink-0 border bg-white p-2 transition-colors md:h-[90px] md:w-full md:max-w-[104px] ${mainImage === image.url ? "border-[#F58220]" : "border-[#D8D8D8] hover:border-[#1A1A1A]"}`,
						children: /* @__PURE__ */ jsx("img", {
							src: image.url,
							alt: image.alt,
							className: "h-full w-full object-contain",
							loading: "lazy",
							decoding: "async"
						})
					}, `${image.url}-${index}`))
				}),
				gallery.length > 0 && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => onSelectImage(gallery[activeIndex + 1].url),
					disabled: activeIndex < 0 || activeIndex >= gallery.length - 1,
					className: "flex h-11 w-11 shrink-0 items-center justify-center transition-colors hover:text-[#F58220] disabled:cursor-not-allowed disabled:text-[#CFCFCF]",
					"aria-label": "Next product image",
					children: /* @__PURE__ */ jsx(ChevronDown, {
						className: "-rotate-90 md:rotate-0",
						size: 22,
						strokeWidth: 1.8
					})
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "group relative order-1 flex min-h-[420px] items-center justify-center border border-[#D8D8D8] bg-white p-5 md:order-2 lg:min-h-[560px] xl:min-h-[640px]",
			children: [mainImage ? /* @__PURE__ */ jsx("img", {
				src: mainImage,
				alt: productTitle,
				className: "h-full max-h-[620px] w-full object-contain transition-transform duration-700 group-hover:scale-[1.02]",
				decoding: "async"
			}) : /* @__PURE__ */ jsx("p", {
				className: "text-sm font-bold text-[#707070]",
				children: "No product image available."
			}), mainImage && /* @__PURE__ */ jsx(Fragment$1, {})]
		})]
	});
}
function ProductHeader({ product, price, basePrice, isWishlisted, isWishlistProcessing, onToggleWishlist }) {
	const hasSale = product.sale_price !== null || price < basePrice;
	return /* @__PURE__ */ jsxs("header", {
		className: "relative pr-14",
		children: [
			(product.collection ?? product.category) && /* @__PURE__ */ jsx("p", {
				className: "mb-3 text-xs font-black tracking-[0.08em] text-[#F58220] uppercase",
				children: product.collection ?? product.category
			}),
			/* @__PURE__ */ jsx("h1", {
				className: "max-w-[720px] text-[30px] leading-[0.98] font-black tracking-normal text-[#1A1A1A] uppercase md:text-[38px]",
				children: product.title
			}),
			product.short_description && /* @__PURE__ */ jsx("p", {
				className: "mt-3 max-w-[620px] text-sm leading-6 font-medium text-[#707070]",
				children: product.short_description
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onToggleWishlist,
				disabled: isWishlistProcessing,
				className: "absolute top-8 right-0 flex h-11 w-11 items-center justify-center text-[#1A1A1A] transition-colors hover:text-[#F58220] disabled:opacity-45",
				"aria-label": isWishlisted ? "Remove product from wishlist" : "Add product to wishlist",
				children: /* @__PURE__ */ jsx(Heart, {
					size: 29,
					fill: isWishlisted ? "currentColor" : "none",
					strokeWidth: 1.7
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-5 flex flex-wrap items-end gap-3",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-[28px] leading-none font-black tabular-nums",
					children: formatPrice(price)
				}), hasSale && /* @__PURE__ */ jsx("span", {
					className: "text-base font-bold text-[#9A9A9A] tabular-nums line-through",
					children: formatPrice(basePrice)
				})]
			})
		]
	});
}
function StylePicker({ variants, colorVariants, selectedColor, onSelectVariant }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "mt-6",
		children: [/* @__PURE__ */ jsx("h2", {
			className: "mb-3 text-sm font-black uppercase",
			children: "Other styles"
		}), /* @__PURE__ */ jsx("div", {
			className: "grid grid-cols-3 gap-3 sm:grid-cols-4",
			children: colorVariants.slice(0, 8).map((variant) => {
				const colorAvailable = variants.some((candidate) => candidate.color_name === (variant.color_name ?? "") && candidate.available_stock > 0);
				const isSelected = selectedColor === (variant.color_name ?? "");
				const variantImage = variant.image_url;
				return /* @__PURE__ */ jsxs("button", {
					type: "button",
					disabled: !colorAvailable,
					onClick: () => {
						onSelectVariant(variants.find((candidate) => candidate.color_name === variant.color_name && candidate.available_stock > 0)?.id ?? variant.id);
					},
					className: `border bg-white p-2 text-left transition-colors ${isSelected ? "border-[#F58220]" : "border-[#D8D8D8] hover:border-[#1A1A1A]"} ${!colorAvailable ? "cursor-not-allowed opacity-45" : ""}`,
					children: [/* @__PURE__ */ jsx("span", {
						className: "block aspect-[1.7] bg-[#F8F8F8] p-1",
						children: variantImage && /* @__PURE__ */ jsx("img", {
							src: variantImage,
							alt: variant.color_name ?? "",
							className: "h-full w-full object-contain",
							loading: "lazy",
							decoding: "async"
						})
					}), (variant.color_name ?? variant.color_hex) && /* @__PURE__ */ jsx("span", {
						className: "mt-2 block truncate text-[11px] font-black uppercase",
						children: variant.color_name ?? variant.color_hex
					})]
				}, `${variant.color_name}-${variant.color_hex}`);
			})
		})]
	});
}
function QuantityControl({ quantity, onDecrease, onIncrease, disableDecrease, disableIncrease }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "inline-grid h-12 w-[150px] grid-cols-3 border border-[#CFCFCF] bg-white text-base font-black",
		children: [
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onDecrease,
				disabled: disableDecrease,
				className: "flex items-center justify-center text-[#9A9A9A] transition-colors hover:bg-[#F8F8F8] hover:text-[#1A1A1A] disabled:opacity-35",
				"aria-label": "Decrease quantity",
				children: /* @__PURE__ */ jsx(Minus, {
					size: 18,
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ jsx("span", {
				className: "flex items-center justify-center tabular-nums",
				children: quantity
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onIncrease,
				disabled: disableIncrease,
				className: "flex items-center justify-center transition-colors hover:bg-[#FFF3E8] hover:text-[#F58220] disabled:opacity-35",
				"aria-label": "Increase quantity",
				children: /* @__PURE__ */ jsx(Plus, {
					size: 20,
					strokeWidth: 2.4
				})
			})
		]
	});
}
function ProductShoppingInformation() {
	const [openSection, setOpenSection] = useState(null);
	const benefits = [
		{
			title: "Secure Shopping",
			icon: ShieldCheck
		},
		{
			title: "Careful Packaging",
			icon: PackageCheck
		},
		{
			title: "Customer Support",
			icon: Headphones
		}
	];
	const shippingInformation = [{
		title: "Shipping Information",
		body: "Shipping options and delivery costs are calculated during checkout.",
		icon: Truck
	}, {
		title: "Order Processing",
		body: "Orders are prepared for shipment after payment confirmation.",
		icon: Package
	}];
	return /* @__PURE__ */ jsxs("section", {
		"aria-label": "Shopping information",
		className: "mt-5 space-y-4",
		children: [
			/* @__PURE__ */ jsx("ul", {
				className: "grid grid-cols-3 divide-x divide-[#E5E5E5] py-3",
				children: benefits.map(({ title, icon: Icon }) => /* @__PURE__ */ jsxs("li", {
					className: "flex min-w-0 flex-col items-center gap-2 px-2 text-center",
					children: [/* @__PURE__ */ jsx(Icon, {
						"aria-hidden": "true",
						className: "h-5 w-5 text-[#F58220]",
						strokeWidth: 1.7
					}), /* @__PURE__ */ jsx("span", {
						className: "text-xs leading-4 font-semibold",
						children: title
					})]
				}, title))
			}),
			/* @__PURE__ */ jsx("section", {
				"aria-label": "Shipping and order information",
				className: "divide-y divide-[#E5E5E5] rounded-lg border border-[#E5E5E5] bg-white",
				children: shippingInformation.map(({ title, body, icon: Icon }) => /* @__PURE__ */ jsxs("div", {
					className: "flex items-start gap-3 p-4",
					children: [/* @__PURE__ */ jsx(Icon, {
						"aria-hidden": "true",
						className: "mt-0.5 h-5 w-5 shrink-0 text-[#F58220]",
						strokeWidth: 1.7
					}), /* @__PURE__ */ jsxs("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ jsx("h3", {
							className: "text-sm font-semibold",
							children: title
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-xs leading-5 text-[#707070]",
							children: body
						})]
					})]
				}, title))
			}),
			/* @__PURE__ */ jsx("section", {
				"aria-label": "Product information",
				className: "border-t border-[#E5E5E5]",
				children: [
					{
						title: "Product Care Guide",
						content: [
							"Clean the product gently using appropriate cleaning materials.",
							"Avoid prolonged exposure to excessive moisture and direct heat.",
							"Store in a clean, dry environment when not in use."
						]
					},
					{
						title: "Shipping & Delivery",
						content: [
							"Shipping options are displayed during checkout.",
							"Delivery costs depend on the destination and selected shipping service.",
							"Order details can be reviewed before completing checkout."
						]
					},
					{
						title: "Returns & Exchanges",
						content: "For questions about returns, exchanges, or order issues, please contact our customer support team."
					}
				].map((item) => {
					const isOpen = openSection === item.title;
					return /* @__PURE__ */ jsxs(Collapsible, {
						open: isOpen,
						onOpenChange: (nextOpen) => setOpenSection(nextOpen ? item.title : null),
						className: "border-b border-[#E5E5E5]",
						children: [/* @__PURE__ */ jsx("h3", { children: /* @__PURE__ */ jsxs(CollapsibleTrigger, {
							className: "flex min-h-12 w-full items-center justify-between gap-3 py-4 text-left text-sm font-semibold transition-colors hover:text-[#707070] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A]",
							children: [item.title, isOpen ? /* @__PURE__ */ jsx(Minus, {
								"aria-hidden": "true",
								className: "h-4 w-4 shrink-0"
							}) : /* @__PURE__ */ jsx(Plus, {
								"aria-hidden": "true",
								className: "h-4 w-4 shrink-0"
							})]
						}) }), /* @__PURE__ */ jsx(CollapsibleContent, {
							className: "overflow-hidden duration-200 motion-safe:data-[state=closed]:animate-collapsible-up motion-safe:data-[state=open]:animate-collapsible-down",
							children: /* @__PURE__ */ jsx("div", {
								className: "pb-4 text-xs leading-5 text-[#707070]",
								children: Array.isArray(item.content) ? /* @__PURE__ */ jsx("ul", {
									className: "list-disc space-y-2 pl-4",
									children: item.content.map((text) => /* @__PURE__ */ jsx("li", { children: text }, text))
								}) : /* @__PURE__ */ jsx("p", { children: item.content })
							})
						})]
					}, item.title);
				})
			}),
			/* @__PURE__ */ jsx("section", {
				"aria-label": "Customer support",
				className: "rounded-lg border border-[#E5E5E5] bg-white p-4",
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ jsx(MessageCircle, {
						"aria-hidden": "true",
						className: "mt-0.5 h-5 w-5 shrink-0 text-[#F58220]",
						strokeWidth: 1.7
					}), /* @__PURE__ */ jsxs("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ jsx("h3", {
								className: "text-sm font-semibold",
								children: "Need Help?"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-1 text-xs leading-5 text-[#707070]",
								children: "Have questions about this product? Our team is here to help."
							}),
							/* @__PURE__ */ jsxs(Link, {
								href: contact.url(),
								className: "mt-3 inline-flex min-h-11 items-center gap-2 rounded-md border border-[#E5E5E5] bg-[#FAFAFA] px-3 text-xs font-semibold transition-colors hover:border-[#F58220] hover:bg-[#FFF7F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A]",
								children: ["Chat With Us", /* @__PURE__ */ jsx(ArrowUpRight, {
									"aria-hidden": "true",
									className: "h-4 w-4"
								})]
							})
						]
					})]
				})
			})
		]
	});
}
function ProductSpecs({ product, productDescription }) {
	const description = productDescription?.trim();
	const metadata = [["Product Line", product.product_line], ["Style Name", product.style_name]].filter(([, value]) => value?.trim());
	if (!description && metadata.length === 0) return null;
	return /* @__PURE__ */ jsx(FadeInOnScroll, {
		className: "lg:col-start-1 lg:row-start-2",
		delay: 40,
		children: /* @__PURE__ */ jsxs("section", {
			className: "border-t border-[#E5E5E5] py-6 sm:py-8",
			children: [
				/* @__PURE__ */ jsx("h2", {
					className: "text-lg font-black uppercase sm:text-xl",
					children: "Product Description"
				}),
				description && /* @__PURE__ */ jsx(HTMLRender, {
					html: description,
					className: "mt-4 text-sm leading-7 font-medium break-words text-[#2E2E2E] sm:text-base [&_a]:text-[#F58220] [&_h1]:text-xl [&_h2]:text-lg [&_ol]:mt-3 [&_p+p]:mt-3 [&_strong]:font-black [&_strong]:text-[#1A1A1A] [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
				}),
				metadata.length > 0 && /* @__PURE__ */ jsx("dl", {
					className: "mt-6 grid gap-4 border-t border-[#E5E5E5] pt-5 sm:grid-cols-2 sm:gap-6",
					children: metadata.map(([label, value]) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
						className: "text-xs font-bold tracking-wide text-[#707070] uppercase",
						children: label
					}), /* @__PURE__ */ jsx("dd", {
						className: "mt-1 text-sm font-bold break-words text-[#1A1A1A] sm:text-base",
						children: value
					})] }, label))
				})
			]
		})
	});
}
function OtherStyles({ products }) {
	if (products.length === 0) return null;
	return /* @__PURE__ */ jsxs(FadeInOnScroll, {
		className: "mt-6",
		children: [/* @__PURE__ */ jsx("h2", {
			className: "mb-2 text-2xl font-black tracking-normal uppercase",
			children: "Other Recommendations"
		}), /* @__PURE__ */ jsx("div", {
			className: "grid gap-5 md:grid-cols-3 xl:grid-cols-6",
			children: products.slice(0, 6).map((product) => /* @__PURE__ */ jsxs(Link, {
				href: detail.url({ query: { product: product.slug } }),
				className: "group border border-[#D8D8D8] bg-white p-4 transition-colors hover:border-[#1A1A1A]",
				children: [/* @__PURE__ */ jsx("div", {
					className: "aspect-[1.7] bg-[#F8F8F8] p-2",
					children: product.image && /* @__PURE__ */ jsx("img", {
						src: product.image,
						alt: product.title,
						className: "h-full w-full object-contain transition-transform duration-500 group-hover:scale-105",
						loading: "lazy",
						decoding: "async"
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "mt-4 flex items-end justify-between gap-3",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "line-clamp-2 text-sm leading-tight font-black uppercase",
						children: product.title
					}), /* @__PURE__ */ jsx("span", {
						className: "shrink-0 text-sm font-black tabular-nums",
						children: formatPrice(product.sale_price ?? product.price)
					})]
				})]
			}, product.id))
		})]
	});
}
function SizeGuideModal({ onClose }) {
	return /* @__PURE__ */ jsx("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Size guide",
		onClick: onClose,
		children: /* @__PURE__ */ jsxs("div", {
			className: "relative max-h-[90vh] w-full max-w-3xl overflow-hidden bg-white shadow-[0_24px_60px_rgba(26,26,26,0.22)]",
			onClick: (event) => event.stopPropagation(),
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between border-b border-[#CFCFCF] px-5 py-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "text-sm font-black tracking-[0.08em] uppercase",
					children: "Size Guide"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-1 text-sm font-medium text-[#707070]",
					children: "Use this guide before selecting a size."
				})] }), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onClose,
					className: "flex h-10 w-10 items-center justify-center border border-[#CFCFCF] hover:border-[#F58220] hover:text-[#F58220]",
					"aria-label": "Close size guide",
					children: /* @__PURE__ */ jsx(X, { size: 18 })
				})]
			}), /* @__PURE__ */ jsx("div", {
				className: "max-h-[calc(90vh-80px)] overflow-auto bg-[#F8F8F8] p-4",
				children: /* @__PURE__ */ jsx("img", {
					src: "/size-guide.webp",
					alt: "Size guide",
					className: "mx-auto h-auto w-full max-w-full object-contain"
				})
			})]
		})
	});
}
function FadeInOnScroll({ children, className = "", delay = 0 }) {
	const [visible, setVisible] = useState(false);
	const ref = useRef(null);
	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				setVisible(true);
				observer.unobserve(entry.target);
			}
		}, {
			rootMargin: "0px 0px -12% 0px",
			threshold: .16
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, []);
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: `${className} transition-all duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 ${visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`,
		style: { transitionDelay: `${delay}ms` },
		children
	});
}
//#endregion
export { DetailProduct as default };

//# sourceMappingURL=detail-product-WwETBUjo.js.map