"use client";

import useCartStore from "@/stores/cartStore";
import { ProductType } from "@/types";
import { ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";

const ProductCard = ({ product }: { product: ProductType }) => {
  // State để lưu size và color được chọn, mặc định lấy phần tử đầu tiên
  const [productTypes, setProductTypes] = useState({
    size: product.sizes[0],
    color: product.colors[0],
  });

  const { addToCart } = useCartStore();

  // Hàm cập nhật state khi chọn size hoặc color
  const handleProductType = ({
    type,
    value,
  }: {
    type: "size" | "color";
    value: string;
  }) => {
    setProductTypes((prev) => ({
      ...prev,
      [type]: value,
    }));
  };

  // Hàm xử lý khi nhấn "Add to Cart"
  const handleAddToCart = () => {
    addToCart({
      ...product,
      quantity: 1,
      selectedSize: productTypes.size,
      selectedColor: productTypes.color,
    });
    toast.success("Product added to cart");
  };

  return (
    // CARD WRAPPER:
    // 'group' cho phép các element con bên trong sử dụng 'group-hover:'
    // 'transition-all' và 'hover:shadow-2xl' tạo hiệu ứng "nổi" lên khi hover
    <div className="group w-full max-w-sm overflow-hidden rounded-xl bg-white shadow-lg transition-all duration-300 hover:shadow-2xl">
      
      {/* IMAGE CONTAINER */}
      {/* 'aspect-[3/4]' tạo tỷ lệ ảnh 3:4 phổ biến cho thời trang */}
      <div className="relative aspect-[3/4] overflow-hidden">
        {/* ANIMATED IMAGE - CROSS-FADE EFFECT */}
        {/* Render tất cả ảnh, nhưng chỉ hiển thị ảnh có màu được chọn */}
        {product.colors.map((color) => (
          <Image
            key={color}
            src={product.images[color]}
            alt={product.name}
            fill
            className={`
              object-cover 
              transition-opacity duration-500 ease-in-out
              group-hover:scale-105 
              ${
                productTypes.color === color
                  ? "opacity-100" // Hiện ảnh này
                  : "opacity-0" // Ẩn ảnh này
              }
            `}
          />
        ))}
        {/* Link Overlay: Một link vô hình phủ lên trên ảnh */}
        <Link
          href={`/products/${product.id}`}
          className="absolute inset-0 z-10"
        >
          {/* Thẻ 'span' này giúp hỗ trợ screen-reader đọc */}
          <span className="sr-only">View product details</span>
        </Link>
      </div>

      {/* PRODUCT DETAIL */}
      <div className="flex flex-col gap-5 p-5">
        {/* Info (Name & Description) */}
        <div>
          <Link href={`/products/${product.id}`}>
            <h3 className="text-lg font-semibold text-gray-800 transition-colors duration-300 hover:text-black">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 text-sm text-gray-500">
            {product.shortDescription}
          </p>
        </div>

        {/* PRODUCT OPTIONS */}
        <div className="flex flex-col gap-4">
          {/* SIZES (Sử dụng button thay vì select) */}
          <div>
            <span className="text-sm font-medium text-gray-600">Size</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => handleProductType({ type: "size", value: size })}
                  className={`
                    flex h-9 w-9 items-center justify-center rounded-md border text-xs font-medium 
                    transition-all duration-200
                    ${
                      productTypes.size === size
                        ? "border-gray-900 bg-gray-900 text-white" // Trạng thái "selected"
                        : "border-gray-300 bg-white text-gray-700 hover:border-gray-500" // Trạng thái "default"
                    }
                  `}
                >
                  {size.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* COLORS (Swatch) */}
          <div>
            <span className="text-sm font-medium text-gray-600">Color</span>
            <div className="mt-2 flex items-center gap-2">
              {product.colors.map((color) => (
                <button
                  key={color}
                  onClick={() =>
                    handleProductType({ type: "color", value: color })
                  }
                  // 'ring-offset-1' tạo khoảng cách nhỏ giữa ring và màu
                  className={`
                    h-6 w-6 rounded-full border border-gray-200 p-0.5
                    transition-all duration-200
                    ${
                      productTypes.color === color
                        ? "ring-2 ring-gray-900 ring-offset-1" // Trạng thái "selected"
                        : "hover:border-gray-400" // Trạng thái "default"
                    }
                  `}
                >
                  {/* Màu bên trong */}
                  <div
                    className="h-full w-full rounded-full"
                    style={{ backgroundColor: color }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PRICE AND ADD TO CART BUTTON */}
        {/* 'border-t' tạo đường kẻ phân cách */}
        <div className="flex items-center justify-between border-t border-gray-100 pt-4">
          {/* Price */}
          <p className="text-xl font-bold text-gray-900">
            ${product.price.toFixed(2)}
          </p>

          {/* Add to Cart Button (với animation) */}
          <button
            onClick={handleAddToCart}
            className="flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white
            shadow-md transition-all duration-300 ease-out 
            hover:-translate-y-0.5 hover:scale-105 hover:bg-gray-800 hover:shadow-lg 
            active:scale-95 active:shadow-sm"
          >
            <ShoppingCart className="h-4 w-4" />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;