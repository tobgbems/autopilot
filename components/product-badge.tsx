import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/constants";
import { PRODUCTS } from "@/lib/constants";

export function ProductBadge({ product }: { product: Product }) {
  const meta = PRODUCTS[product];
  return (
    <Badge
      style={{
        borderColor: meta.color,
        color: meta.color,
      }}
      variant="outline"
    >
      {product}
    </Badge>
  );
}
