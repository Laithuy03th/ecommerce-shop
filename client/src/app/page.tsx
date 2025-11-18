import ProductList from "@/components/ProductList";
import Image from "next/image";

const Homepage = async ({
  searchParams,
}: {
  searchParams: Promise<{ category: string }>;
}) => {
  const category = (await searchParams).category;
  return (
   <div className=" bg-gradient-to-r from-green-100 via-emerald-200 to-teal-100 animate-gradient-x">
  <div className="relative aspect-[3/1] mb-12">
    <Image src="/featured.jpg" alt="Featured Product" fill className="object-cover" />
  </div>
  <ProductList category={category} params="homepage" />
</div>
  );
};

export default Homepage;
