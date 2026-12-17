import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { defaultProducts, fetchProducts, type Product } from "./products";

type Catalogue = { items: Product[]; /** the server has answered, or cannot be reached */ settled: boolean };
const ProductsContext = createContext<Catalogue>({ items: defaultProducts, settled: false });

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Catalogue>({ items: defaultProducts, settled: false });
  useEffect(() => {
    fetchProducts().then((d) => setState({ items: d ?? defaultProducts, settled: true }));
  }, []);
  return <ProductsContext.Provider value={state}>{children}</ProductsContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useProducts = () => useContext(ProductsContext);
